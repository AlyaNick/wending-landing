<?php
// Общая часть для rsvp.php и tg.php: отправка в телеграм и оформление карточки.

// Метка сборки: по ней видно, обновились ли файлы на сервере.
define('RSVP_VERSION', '4 · журнал + мягкая ошибка');

// Любая неожиданная ошибка PHP должна доехать до сайта текстом,
// иначе в браузере видно только «HTTP 500» и непонятно, что чинить.
register_shutdown_function(function () {
    $error = error_get_last();
    if (!$error || !in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        return;
    }
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'ok' => false,
        'error' => 'PHP: ' . $error['message'],
        'file' => basename($error['file']) . ':' . $error['line'],
    ], JSON_UNESCAPED_UNICODE);
});

function tg_config(): array
{
    static $config = null;
    if ($config === null) {
        $path = __DIR__ . '/config.php';
        if (!is_file($path)) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
            exit(json_encode([
                'ok' => false,
                'error' => 'на сервере нет config.php рядом с rsvp.php',
            ], JSON_UNESCAPED_UNICODE));
        }
        $config = require $path;
    }
    return $config;
}

// Запрос к Telegram Bot API. cURL есть почти везде, иначе — потоки.
function tg_api(string $method, array $payload)
{
    $config = tg_config();
    $url = 'https://api.telegram.org/bot' . $config['bot_token'] . '/' . $method;
    $body = json_encode($payload, JSON_UNESCAPED_UNICODE);

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 6,
            CURLOPT_CONNECTTIMEOUT => 4,
        ]);
        $raw = curl_exec($ch);
        curl_close($ch);
    } else {
        $raw = @file_get_contents($url, false, stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/json\r\n",
                'content' => $body,
                'timeout' => 6,
                'ignore_errors' => true,
            ],
        ]));
    }

    return $raw === false ? null : json_decode($raw, true);
}

function tg_send(string $text, array $extra = [])
{
    $config = tg_config();
    return tg_api('sendMessage', array_merge([
        'chat_id' => $config['chat_id'],
        'text' => $text,
        'parse_mode' => 'HTML',
        'disable_web_page_preview' => true,
    ], $extra));
}

function tg_esc($value): string
{
    return htmlspecialchars((string) $value, ENT_NOQUOTES, 'UTF-8');
}

// Участник — либо строка, либо ['name' => '…', 'noAlcohol' => true]
function tg_member_name($entry): string
{
    return is_array($entry) ? (string) ($entry['name'] ?? '') : (string) $entry;
}

// Заполненная карточка гостя в виде сообщения.
// Формат тот же, что в src/data/rsvp-message.js.
function tg_format_rsvp(array $payload): string
{
    $lines = [
        '<b>' . tg_esc($payload['family'] ?? '—') . '</b>',
        !empty($payload['attending'])
            ? '✅ Придут: ' . (int) ($payload['guests'] ?? 0)
            : '❌ Не смогут прийти',
        '',
    ];

    foreach ($payload['members'] ?? [] as $member) {
        $mark = !empty($member['attending']) ? '•' : '×';
        $drink = !empty($member['attending']) && !empty($member['drink'])
            ? ' — ' . tg_esc($member['drink'])
            : '';
        $lines[] = $mark . ' ' . tg_esc($member['name'] ?? '') . $drink;
    }

    if (!empty($payload['attending']) && !empty($payload['transfer'])) {
        $lines[] = '';
        $lines[] = '🚗 ' . tg_esc($payload['transfer']);
    }

    $lines[] = '';
    $lines[] = '<i>ключ: ' . tg_esc($payload['familyKey'] ?? '') . '</i>';

    return implode("\n", $lines);
}

// Журнал ответов. Лежит рядом с сайтом, но скачать его нельзя:
// первая строка файла — команда PHP немедленно завершиться,
// поэтому по прямой ссылке из браузера он отдаёт пустоту.
// Внутри — по одной карточке в строке (JSON Lines), дописывается в конец.
function rsvp_log_path(): string
{
    return __DIR__ . '/answers.php';
}

function rsvp_log(array $payload, ?bool $delivered = null): void
{
    $path = rsvp_log_path();
    if (!is_file($path)) {
        file_put_contents($path, "<?php exit; // журнал ответов, читается скриптом ?>\n");
    }

    $payload['savedAt'] = date('c');
    if ($delivered !== null) {
        $payload['delivered'] = $delivered;
    }
    $line = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    file_put_contents($path, $line . "\n", FILE_APPEND | LOCK_EX);
}

// Последний ответ каждой семьи: если карточку заполнили дважды,
// считается свежая.
function rsvp_answers(): array
{
    $path = rsvp_log_path();
    if (!is_file($path)) {
        return [];
    }

    $answers = [];
    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $i => $line) {
        if ($i === 0 && strncmp($line, '<?php', 5) === 0) {
            continue;
        }
        $row = json_decode($line, true);
        if (is_array($row) && !empty($row['familyKey'])) {
            $answers[$row['familyKey']] = $row;
        }
    }

    return $answers;
}
