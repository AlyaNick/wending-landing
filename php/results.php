<?php
// Итоги без телеграма: кто ответил, кто придёт, что пьют, кому нужен трансфер.
// Открывать по ссылке с ключом:
//   https://ваш-сайт/results.php?key=<webhook_secret из config.php>
// Без ключа страница ничего не показывает — гости на неё не попадут.

require __DIR__ . '/telegram.php';

$config = tg_config();
$families = require __DIR__ . '/families.php';
$key = $_GET['key'] ?? '';

if (empty($config['webhook_secret']) || !hash_equals($config['webhook_secret'], (string) $key)) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    exit('Нужен ключ: ?key=… (это webhook_secret из config.php)');
}

header('Content-Type: text/html; charset=utf-8');
$answers = rsvp_answers();

$people = 0;
$transfer = [];
$waiting = [];
$rows = [];

foreach ($families as $id => $family) {
    $answer = $answers[$id] ?? null;
    if (!$answer) {
        $waiting[] = $family['title'];
        continue;
    }

    $members = [];
    foreach ($answer['members'] ?? [] as $member) {
        $coming = !empty($member['attending']);
        $people += $coming ? 1 : 0;
        $members[] = ($coming ? '✅ ' : '❌ ') . htmlspecialchars($member['name'] ?? '')
            . ($coming && !empty($member['drink']) ? ' <span class="d">' . htmlspecialchars($member['drink']) . '</span>' : '');
    }

    if (!empty($answer['transfer']) && mb_strpos($answer['transfer'], 'рансфер') !== false) {
        $transfer[] = $family['title'];
    }

    $rows[] = [
        'title' => $family['title'],
        'members' => $members,
        'transfer' => $answer['transfer'] ?? '',
        'when' => $answer['savedAt'] ?? '',
        'delivered' => $answer['delivered'] ?? null,
    ];
}

?><!doctype html>
<html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Итоги — кто придёт</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #fdf5f3; color: #43303a; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  .sum { color: #7f5f6b; margin-bottom: 24px; line-height: 1.6; }
  .card { background: #fff; border: 1px solid #f0d3d9; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; }
  .card h2 { font-size: 16px; margin: 0 0 8px; }
  .m { line-height: 1.8; }
  .d { color: #9c4a63; font-size: 13px; }
  .meta { color: #a08; font-size: 12px; color: #7f5f6b; margin-top: 8px; }
  .wait { color: #7f5f6b; font-size: 14px; line-height: 1.7; }
</style>
<h1>Итоги</h1>
<p class="sum">
  Ответили: <b><?= count($rows) ?></b> из <?= count($families) ?> &nbsp;·&nbsp;
  придут человек: <b><?= $people ?></b>
  <?php if ($transfer): ?><br>Нужен трансфер: <?= htmlspecialchars(implode(', ', $transfer)) ?><?php endif ?>
</p>

<?php foreach ($rows as $row): ?>
  <div class="card">
    <h2><?= htmlspecialchars($row['title']) ?></h2>
    <div class="m"><?= implode('<br>', $row['members']) ?></div>
    <div class="meta">
      <?= $row['transfer'] ? '🚗 ' . htmlspecialchars($row['transfer']) . ' · ' : '' ?>
      <?= $row['when'] ? date('d.m.Y H:i', strtotime($row['when'])) : '' ?>
      <?= $row['delivered'] === false ? ' · в телеграм не ушло' : '' ?>
    </div>
  </div>
<?php endforeach ?>

<?php if ($waiting): ?>
  <p class="wait"><b>Ещё не ответили:</b><br><?= htmlspecialchars(implode(', ', $waiting)) ?></p>
<?php endif ?>
