#!/usr/bin/env node
// Готовит php/config.php из .env — чтобы на хостинге ничего не заполнять руками.
//
//   npm run php:config
//
// Файл содержит токен бота, поэтому в git не попадает (см. .gitignore)
// и лежит только у вас и на вашем сервере, где PHP его исполняет,
// а наружу не отдаёт.

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { webcrypto as crypto } from 'node:crypto'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const envPath = join(root, '.env')

if (!existsSync(envPath)) {
  console.error('Нет .env — заполните его по образцу .env.example')
  process.exit(1)
}

const raw = readFileSync(envPath, 'utf8')
const env = Object.fromEntries(
  raw.split('\n')
    .map((line) => line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/i))
    .filter(Boolean)
    .map((m) => [m[1], m[2].trim().replace(/^["']|["']$/g, '')]),
)

const token = env.TG_BOT_TOKEN || env.VITE_TG_BOT_TOKEN
const chatId = env.TG_CHAT_ID || env.VITE_TG_CHAT_ID

if (!token || !chatId) {
  console.error('В .env нужны TG_BOT_TOKEN и TG_CHAT_ID')
  process.exit(1)
}

// Секрет вебхука: одинаковый в .env и в config.php, иначе бот не поверит
// телеграму. Если его ещё нет — придумываем и дописываем в .env.
let secret = env.WEBHOOK_SECRET
if (!secret) {
  secret = Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString('base64url')
  const line = `WEBHOOK_SECRET=${secret}`
  const next = /^WEBHOOK_SECRET=.*$/m.test(raw)
    ? raw.replace(/^WEBHOOK_SECRET=.*$/m, line)
    : `${raw.trimEnd()}\n${line}\n`
  writeFileSync(envPath, next)
  console.log('Секрет вебхука создан и записан в .env')
}

const php = `<?php
// Сгенерировано автоматически: npm run php:config
// Правьте .env, а не этот файл. В git он не попадает.

return [
    'bot_token' => '${token}',
    'chat_id' => '${chatId}',

    // Пусто — адрес сайта определяется автоматически по домену,
    // с которого пришёл запрос. Можно вписать явно, если нужно.
    'site_url' => '',

    'allow_origin' => '*',
    'webhook_secret' => '${secret}',
];
`

writeFileSync(join(root, 'php/config.php'), php)
console.log('php/config.php готов — токен и chat_id взяты из .env')
