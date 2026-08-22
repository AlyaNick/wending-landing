#!/usr/bin/env node
// Говорит телеграму, куда присылать сообщения боту.
//
//   npm run webhook -- https://wedding-rsvp.<ваш>.workers.dev
//   npm run webhook -- --off      — вернуться к локальному npm run bot
//
// Токен берётся из .env. После включения вебхука локальный скрипт бота
// работать не будет — телеграм отдаёт сообщения только одному получателю.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { webcrypto as crypto } from 'node:crypto'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const env = Object.fromEntries(
  readFileSync(join(root, '.env'), 'utf8')
    .split('\n')
    .map((line) => line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/i))
    .filter(Boolean)
    .map((m) => [m[1], m[2].trim().replace(/^["']|["']$/g, '')]),
)

const TOKEN = env.TG_BOT_TOKEN ?? env.VITE_TG_BOT_TOKEN
if (!TOKEN) {
  console.error('В .env нет TG_BOT_TOKEN')
  process.exit(1)
}

const args = process.argv.slice(2)
const off = args.includes('--off')
const base = args.find((arg) => arg.startsWith('http'))?.replace(/\/+$/, '')

async function api(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
  const data = await res.json()
  if (!data.ok) throw new Error(`${method}: ${data.description}`)
  return data.result
}

if (off) {
  await api('deleteWebhook', { drop_pending_updates: false })
  console.log('Вебхук выключен. Теперь работает локальный npm run bot.')
  process.exit(0)
}

if (!base) {
  const info = await api('getWebhookInfo')
  console.log('Сейчас вебхук:', info.url || 'не установлен (работает локальный бот)')
  if (info.last_error_message) console.log('Последняя ошибка:', info.last_error_message)
  console.log('\nВключить: npm run webhook -- https://wedding-rsvp.<ваш>.workers.dev')
  process.exit(0)
}

const secret = env.WEBHOOK_SECRET
  || Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString('base64url')

await api('setWebhook', {
  url: `${base}/tg`,
  secret_token: secret,
  allowed_updates: ['message', 'callback_query'],
})

await api('setMyCommands', {
  commands: [
    { command: 'links', description: 'Список семей со ссылками' },
    { command: 'link', description: 'Найти семью по названию' },
    { command: 'help', description: 'Как пользоваться' },
  ],
})

console.log(`Вебхук включён: ${base}/tg`)
if (!env.WEBHOOK_SECRET) {
  console.log('\nСохраните этот секрет — им воркер проверяет, что запрос от телеграма:')
  console.log(`  ${secret}`)
  console.log('\n  1. допишите в .env строку WEBHOOK_SECRET=<секрет выше>')
  console.log('  2. выполните: npx wrangler secret put WEBHOOK_SECRET')
}
