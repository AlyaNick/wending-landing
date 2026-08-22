<?php
// Проверка хостинга: открыть в браузере https://ваш-сайт/check.php
// Показывает, чего не хватает для работы формы и бота.
// Секретов не печатает. После настройки файл можно удалить.

header('Content-Type: text/plain; charset=utf-8');

$dir = __DIR__;
$ok = '  OK  ';
$no = ' НЕТ  ';

require_once __DIR__ . '/telegram.php';
echo "Версия файлов: " . (defined('RSVP_VERSION') ? RSVP_VERSION : 'старая, обновите telegram.php') . "\n";
echo "PHP: " . PHP_VERSION . "\n";
echo (version_compare(PHP_VERSION, '7.4', '>=') ? $ok : $no) . "версия 7.4 или новее (нужна для бота tg.php)\n";
echo (function_exists('curl_init') ? $ok : $no) . "расширение cURL\n";
echo (function_exists('mb_strlen') ? $ok : $no) . "расширение mbstring (нужно боту)\n";
echo (function_exists('json_encode') ? $ok : $no) . "JSON\n";
echo "\n";

foreach (['telegram.php', 'rsvp.php', 'tg.php', 'families.php', 'config.php'] as $file) {
    echo (is_file("$dir/$file") ? $ok : $no) . "файл $file\n";
}
echo "\n";

echo (is_writable($dir) ? $ok : $no) . "папка доступна для записи (нужна для журнала ответов)\n";

if (is_file("$dir/config.php")) {
    $config = require "$dir/config.php";
    echo (!empty($config['bot_token']) ? $ok : $no) . "в config.php заполнен bot_token\n";
    echo (!empty($config['chat_id']) ? $ok : $no) . "в config.php заполнен chat_id\n";
    echo (!empty($config['webhook_secret']) ? $ok : $no) . "в config.php заполнен webhook_secret\n";

    if (!empty($config['bot_token'])) {
        $url = 'https://api.telegram.org/bot' . $config['bot_token'] . '/getMe';
        $raw = function_exists('curl_init')
            ? (function () use ($url) {
                $ch = curl_init($url);
                curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15]);
                $out = curl_exec($ch);
                $err = curl_error($ch);
                curl_close($ch);
                return $out !== false ? $out : "ошибка cURL: $err";
            })()
            : @file_get_contents($url);

        $data = json_decode((string) $raw, true);
        if (!empty($data['ok'])) {
            echo $ok . "телеграм отвечает, бот @" . $data['result']['username'] . "\n";
        } else {
            echo $no . "телеграм недоступен или токен неверный: " . mb_substr((string) $raw, 0, 200) . "\n";
        }
    }
}

if (is_file("$dir/answers.php")) {
    $lines = max(0, count(file("$dir/answers.php", FILE_SKIP_EMPTY_LINES)) - 1);
    echo "\nЖурнал ответов: $lines записей\n";
} else {
    echo "\nЖурнал ответов пока пуст (файл answers.php появится после первой карточки)\n";
}
