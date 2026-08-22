<?php
// Вебхук телеграм-бота: работает на хостинге, компьютер не нужен.
// Телеграм сам стучится сюда, когда вы пишете боту.
//
// Куда класть: рядом с index.html. Затем включить вебхук:
//   npm run webhook -- https://ваш-сайт
// (скрипт добавит /tg сам — если файл лежит в корне, адрес будет
//  https://ваш-сайт/tg.php, его и укажите целиком).

require __DIR__ . '/telegram.php';

$config = tg_config();
$families = require __DIR__ . '/families.php';

// Секрет из setWebhook — чтобы вебхук не дёргал посторонний.
if (!empty($config['webhook_secret'])) {
    $sent = $_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN'] ?? '';
    if (!hash_equals($config['webhook_secret'], $sent)) {
        http_response_code(403);
        exit('нет');
    }
}

$update = json_decode(file_get_contents('php://input'), true);
if (!is_array($update)) {
    exit('ok');
}

$from = $update['message']['chat']['id'] ?? $update['callback_query']['from']['id'] ?? null;

// Бот личный: чужим не отвечаем.
if ((string) $from !== (string) $config['chat_id']) {
    if (isset($update['callback_query']['id'])) {
        tg_api('answerCallbackQuery', ['callback_query_id' => $update['callback_query']['id']]);
    }
    exit('ok');
}

// Адрес сайта: из конфига, а если там пусто — тот, по которому нас позвали.
// Так ссылки для гостей верные, даже если домен ещё не вписан.
$site = rtrim($config['site_url'] ?: (
    (($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['REQUEST_SCHEME'] ?? '') === 'https' ? 'https' : 'http')
    . '://' . ($_SERVER['HTTP_HOST'] ?? 'example.com')
), '/');
$linkFor = fn(string $key): string => $site . '/?k=' . $key;

function family_card(array $family, string $key, callable $linkFor): array
{
    $link = $linkFor($key);
    $notes = array_filter([
        !empty($family['alwaysComing']) ? 'отказ заблокирован' : null,
        !empty($family['defaultTransfer']) ? 'трансфер: ' . $family['defaultTransfer'] : null,
    ]);

    $people = implode(', ', array_map('tg_member_name', $family['members'] ?? []));

    $lines = array_filter([
        '<b>' . tg_esc($family['title']) . '</b>',
        tg_esc($people),
        $notes ? '<i>' . tg_esc(implode(' · ', $notes)) . '</i>' : '',
        '',
        '<code>' . tg_esc($link) . '</code>',
        '',
        '<i>Нажмите на ссылку — она скопируется.</i>',
    ], fn($line) => $line !== '');

    return [
        'text' => implode("\n", $lines),
        'reply_markup' => [
            'inline_keyboard' => [
                // copy_text — телеграм сам кладёт ссылку в буфер обмена
                [['text' => '📋 Скопировать ссылку', 'copy_text' => ['text' => $link]]],
                [
                    [
                        'text' => '📤 Поделиться',
                        'url' => 'https://t.me/share/url?url=' . rawurlencode($link)
                            . '&text=' . rawurlencode($family['title'] . ' — ваше приглашение'),
                    ],
                    ['text' => '👀 Открыть', 'url' => $link],
                ],
            ],
        ],
    ];
}

// Нажали кнопку в списке
if (isset($update['callback_query'])) {
    $query = $update['callback_query'];
    tg_api('answerCallbackQuery', ['callback_query_id' => $query['id']]);
    $key = preg_replace('/^f:/', '', (string) ($query['data'] ?? ''));

    if (!isset($families[$key])) {
        tg_send('Ключ ' . tg_esc($key) . ' больше не найден.');
        exit('ok');
    }

    $card = family_card($families[$key], $key, $linkFor);
    tg_send($card['text'], ['reply_markup' => $card['reply_markup']]);
    exit('ok');
}

$text = trim($update['message']['text'] ?? '');
if ($text === '') {
    exit('ok');
}

if (preg_match('~^/(start|help)~i', $text)) {
    tg_send(implode("\n", [
        '<b>Ссылки для гостей</b>',
        '',
        '/links — список всех семей кнопками',
        '/link Кошелев — поиск по названию, ключу или имени гостя',
        '/all — все ссылки одним сообщением',
        '/results — кто уже ответил и сколько придёт',
        '',
        'Можно просто прислать часть названия — найду.',
    ]));
    exit('ok');
}

if (preg_match('~^/links?$~i', $text)) {
    $rows = [];
    $chunk = [];
    foreach ($families as $key => $family) {
        $chunk[] = ['text' => $family['title'] ?? $key, 'callback_data' => 'f:' . $key];
        if (count($chunk) === 2) {
            $rows[] = $chunk;
            $chunk = [];
        }
    }
    if ($chunk) {
        $rows[] = $chunk;
    }

    tg_send('<b>Семьи</b> — всего ' . count($families) . ".\nВыберите, чью ссылку показать:", [
        'reply_markup' => ['inline_keyboard' => $rows],
    ]);
    exit('ok');
}

if (preg_match('~^/all$~i', $text)) {
    $lines = ['<b>Ссылки для гостей</b> — ' . count($families) . " карточек\n"];
    foreach ($families as $key => $family) {
        $people = implode(', ', array_map('tg_member_name', $family['members'] ?? []));
        $lines[] = '<b>' . tg_esc($family['title']) . '</b> — ' . tg_esc($people);
        $lines[] = '<code>' . tg_esc($linkFor($key)) . '</code>';
        $lines[] = '';
    }
    tg_send(implode("\n", $lines));
    exit('ok');
}

if (preg_match('~^/(results|итоги)$~iu', $text)) {
    $answers = rsvp_answers();

    $comingPeople = 0;
    $answered = 0;
    $blocks = [];
    $waiting = [];
    $transfer = [];

    foreach ($families as $key => $family) {
        $answer = $answers[$key] ?? null;
        if (!$answer) {
            $waiting[] = $family['title'];
            continue;
        }

        $answered++;
        $rows = [];
        foreach ($answer['members'] ?? [] as $member) {
            $mark = !empty($member['attending']) ? '•' : '×';
            $drink = !empty($member['attending']) && !empty($member['drink'])
                ? ' — ' . tg_esc($member['drink'])
                : '';
            $rows[] = $mark . ' ' . tg_esc($member['name'] ?? '') . $drink;
            if (!empty($member['attending'])) {
                $comingPeople++;
            }
        }

        if (!empty($answer['attending']) && !empty($answer['transfer'])
            && mb_strpos($answer['transfer'], 'рансфер') !== false) {
            $transfer[] = $family['title'];
        }

        $head = '<b>' . tg_esc($family['title']) . '</b> — '
            . (!empty($answer['attending'])
                ? '✅ ' . (int) ($answer['guests'] ?? 0)
                : '❌ не придут');
        $blocks[] = $head . "\n" . implode("\n", $rows);
    }

    $header = [
        '<b>Итоги</b>',
        'Ответили: ' . $answered . ' из ' . count($families),
        'Придут человек: ' . $comingPeople,
        $transfer ? 'Нужен трансфер: ' . tg_esc(implode(', ', $transfer)) : '',
        '',
    ];

    // Телеграм не принимает сообщения длиннее 4096 символов — режем на части.
    $chunk = implode("\n", array_filter($header, fn($line) => $line !== ''));
    foreach ($blocks as $block) {
        if (mb_strlen($chunk) + mb_strlen($block) > 3500) {
            tg_send($chunk);
            $chunk = '';
        }
        $chunk .= "\n\n" . $block;
    }

    if ($waiting) {
        $tail = "\n\n<i>Ещё не ответили: " . tg_esc(implode(', ', $waiting)) . '</i>';
        if (mb_strlen($chunk) + mb_strlen($tail) > 3500) {
            tg_send($chunk);
            $chunk = '';
        }
        $chunk .= $tail;
    }

    tg_send(trim($chunk) !== '' ? $chunk : 'Пока никто не заполнил карточку.');
    exit('ok');
}

// Поиск по названию, ключу или имени гостя
$needle = mb_strtolower(trim(preg_replace('~^/link\s*~i', '', $text)));
$found = [];
foreach ($families as $key => $family) {
    $haystack = mb_strtolower(implode(' ', array_merge(
        [$key, $family['title'] ?? ''],
        array_map('tg_member_name', $family['members'] ?? [])
    )));
    if ($needle !== '' && mb_strpos($haystack, $needle) !== false) {
        $found[$key] = $family;
    }
}

if (!$found) {
    tg_send('По запросу «' . tg_esc($needle) . '» ничего не нашлось. /links — весь список.');
    exit('ok');
}

if (count($found) > 6) {
    tg_send('Нашлось ' . count($found) . ' — уточните запрос или откройте /links.');
    exit('ok');
}

foreach ($found as $key => $family) {
    $card = family_card($family, $key, $linkFor);
    tg_send($card['text'], ['reply_markup' => $card['reply_markup']]);
}

exit('ok');
