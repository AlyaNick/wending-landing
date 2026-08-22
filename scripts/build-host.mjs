#!/usr/bin/env node
// Сборка для обычного хостинга (домен без подпапки) + PHP-часть.
//
//   npm run build:host
//
// Кладёт в dist/ готовый сайт, rsvp.php, tg.php, telegram.php и families.php.
// Останется закинуть содержимое dist/ на хостинг и создать там config.php.

import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const run = (cmd, args, env = {}) =>
  execFileSync(cmd, args, { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } })

// Предупреждаем, если сайт всё ещё настроен слать в телеграм напрямую:
// на своём хостинге это лишнее, а токен попадёт в исходники страницы.
const env = existsSync(join(root, '.env'))
  ? Object.fromEntries(
      readFileSync(join(root, '.env'), 'utf8')
        .split('\n')
        .map((line) => line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/i))
        .filter(Boolean)
        .map((m) => [m[1], m[2].trim()]),
    )
  : {}

// rsvp.php лежит рядом с index.html, поэтому адрес относительный:
// сайт найдёт приёмник на любом домене, вписывать ничего не нужно.
const endpoint = env.VITE_RSVP_ENDPOINT || '/rsvp.php'

if (env.VITE_TG_BOT_TOKEN) {
  console.warn('\n⚠  В .env остался VITE_TG_BOT_TOKEN.')
  console.warn('   Для своего хостинга он не нужен: карточки идут через rsvp.php.')
  console.warn('   Очищаю его для этой сборки, чтобы токен не попал в страницу.\n')
}

run('node', ['scripts/php-families.mjs'])
run('node', ['scripts/php-config.mjs'])
// BASE_PATH=/ — сайт лежит в корне домена, а не в подпапке как на GitHub Pages.
run('npx', ['vite', 'build'], {
  BASE_PATH: '/',
  VITE_RSVP_ENDPOINT: endpoint,
  // Прямая отправка на своём хостинге не нужна — токен в страницу не кладём.
  VITE_TG_BOT_TOKEN: '',
  VITE_TG_CHAT_ID: '',
})

const dist = join(root, 'dist')
if (!existsSync(dist)) {
  console.error('dist не собрался')
  process.exit(1)
}

mkdirSync(dist, { recursive: true })
const copied = []
for (const file of readdirSync(join(root, 'php'))) {
  // config.example.php — образец для людей, на сервере он не нужен
  if (!file.endsWith('.php') || file === 'config.example.php') continue
  copyFileSync(join(root, 'php', file), join(dist, file))
  copied.push(file)
}

console.log(`\nГотово. В dist/ добавлены: ${copied.join(', ')}`)
console.log('config.php уже заполнен — на хостинге настраивать нечего.')
console.log('Осталось: залить содержимое dist/ и включить бота:')
console.log('  npm run webhook -- https://ваш-сайт/tg.php')
