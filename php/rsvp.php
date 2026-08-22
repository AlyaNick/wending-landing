<?php
// Приёмник заполненных карточек: сайт шлёт сюда POST с JSON,
// а мы пересылаем это вам в телеграм. Токен остаётся на сервере.
//
// Куда класть: рядом с index.html сайта. Затем в .env проекта:
//   VITE_RSVP_ENDPOINT=https://ваш-сайт/rsvp.php
// и пересобрать сайт (npm run build).

require __DIR__ . '/telegram.php';

$config = tg_config();

header('Access-Control-Allow-Origin: ' . ($config['allow_origin'] ?: '*'));
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit(json_encode([
        'ok' => false,
        'error' => 'нужен POST',
        'version' => RSVP_VERSION,
    ], JSON_UNESCAPED_UNICODE));
}

// Ограничение на размер: карточка гостя весит меньше килобайта.
$raw = file_get_contents('php://input', false, null, 0, 16384);
$payload = json_decode($raw, true);

if (!is_array($payload) || empty($payload['family'])) {
    http_response_code(400);
    exit(json_encode(['ok' => false, 'error' => 'пустая карточка']));
}

// Пробуем отправить в телеграм. Некоторые хостинги не выпускают запросы
// к api.telegram.org — тогда просто отмечаем это в журнале.
$result = tg_send(tg_format_rsvp($payload));
$delivered = is_array($result) && !empty($result['ok']);

// Журнал — источник правды: ответ гостя сохраняется в любом случае.
rsvp_log($payload, $delivered);

if (!$delivered) {
    error_log('RSVP: телеграм недоступен, карточка сохранена в журнал');
}

// Гостю всегда «спасибо»: его дело сделано, доставка — наша забота.
echo json_encode(['ok' => true, 'delivered' => $delivered]);
