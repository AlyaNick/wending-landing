#!/usr/bin/env node
// Телеграм-бот со ссылками для гостей.
//
//   npm run bot                      — адрес сайта берётся из SITE_URL в .env
//   npm run bot -- https://site.ru   — разовый адрес, .env не трогаем
//
// Бот отвечает только владельцу (VITE_TG_CHAT_ID из .env), остальным молчит.
// Работает на длинных опросах: пока скрипт запущен — бот отвечает,
// закрыли терминал — перестал. Хостинг не нужен.
//
// Команды:
//   /links          — список семей кнопками
//   /link <текст>   — поиск по названию или ключу
//   любой текст     — то же, что /link

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function readEnv() {
  let raw = ''
  try {
    raw = readFileSync(join(root, '.env'), 'utf8')
  } catch {
    return {}
  }
  const env = {}
  for (const line of raw.split('\n')) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/i)
    if (match) env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '')
  }
  return env
}

const env = readEnv()
const TOKEN = env.TG_BOT_TOKEN ?? env.VITE_TG_BOT_TOKEN
const OWNER = String(env.TG_CHAT_ID ?? env.VITE_TG_CHAT_ID ?? '')
const KEY_PARAM = 'k'
const SITE = (process.argv.slice(2).find((arg) => arg.startsWith('http')) ?? env.SITE_URL ?? 'https://example.com')
  .replace(/\/+$/, '')

if (!TOKEN || !OWNER) {
  console.error('В .env нужны TG_BOT_TOKEN и TG_CHAT_ID — см. .env.example')
  process.exit(1)
}

if (SITE.includes('example.com')) {
  console.warn('SITE_URL не задан: ссылки будут вести на example.com.')
  console.warn('Добавьте SITE_URL=https://ваш-адрес в .env или запустите: npm run bot -- https://ваш-адрес\n')
}

// families.json перечитывается на каждый запрос — правки видны без перезапуска.
function loadFamilies() {
  return JSON.parse(readFileSync(join(root, 'src/data/families.json'), 'utf8'))
}

async function api(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!data.ok) throw new Error(`${method}: ${data.description}`)
  return data.result
}

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const linkFor = (key) => `${SITE}/?${KEY_PARAM}=${key}`
const memberName = (entry) => (typeof entry === 'string' ? entry : entry?.name ?? '')


// Телеграм отказывается вешать на кнопки локальные адреса — пока сайт
// не опубликован, показываем только копируемую ссылку.
const LOCAL_SITE = /^https?:\/\/(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(SITE)

function send(text, extra = {}) {
  return api('sendMessage', {
    chat_id: OWNER,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra,
  })
}

// Карточка семьи: ссылка отдельным блоком — в телеграме такой блок
// копируется одним касанием.
function familyCard(key, family) {
  const link = linkFor(key)
  const notes = [
    family.alwaysComing ? 'отказ заблокирован' : null,
    family.defaultTransfer ? `трансфер: ${family.defaultTransfer}` : null,
  ].filter(Boolean)

  const text = [
    `<b>${esc(family.title)}</b>`,
    esc((family.members ?? []).map(memberName).join(', ')),
    notes.length ? `<i>${esc(notes.join(' · '))}</i>` : '',
    '',
    `<code>${esc(link)}</code>`,
    '',
    LOCAL_SITE
      ? '<i>Нажмите на ссылку — она скопируется. Адрес локальный: откроется только на этом компьютере, кнопки «Отправить» и «Открыть» появятся после публикации сайта.</i>'
      : '<i>Нажмите на ссылку — она скопируется.</i>',
  ].filter((line) => line !== '').join('\n')

  if (LOCAL_SITE) return { text }

  return {
    text,
    reply_markup: {
      inline_keyboard: [
        [{ text: '📋 Скопировать ссылку', copy_text: { text: link } }],
        [
          {
            text: '📤 Поделиться',
            url: `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(`${family.title} — ваше приглашение`)}`,
          },
          { text: '👀 Открыть', url: link },
        ],
      ],
    },
  }
}

function familyList(families) {
  const entries = Object.entries(families)
  if (!entries.length) return { text: 'В families.json пока пусто.' }

  const rows = []
  for (let i = 0; i < entries.length; i += 2) {
    rows.push(entries.slice(i, i + 2).map(([key, family]) => ({
      text: family.title ?? key,
      callback_data: `f:${key}`,
    })))
  }

  return {
    text: `<b>Семьи</b> — всего ${entries.length}.\nВыберите, чью ссылку показать:`,
    reply_markup: { inline_keyboard: rows },
  }
}

function search(families, query) {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  return Object.entries(families).filter(([key, family]) => {
    const haystack = [key, family.title, ...(family.members ?? []).map(memberName)].join(' ').toLowerCase()
    return haystack.includes(needle)
  })
}

const HELP = [
  '<b>Ссылки для гостей</b>',
  '',
  '/links — список всех семей кнопками',
  '/link Кошелев — поиск по названию, ключу или имени гостя',
  '',
  '/all — все ссылки одним сообщением',
  '',
  'Можно просто прислать часть названия — найду.',
  'Ссылка приходит блоком: одно касание — и она в буфере обмена.',
].join('\n')

async function handleMessage(message) {
  const text = (message.text ?? '').trim()
  if (!text) return

  if (/^\/(start|help)/i.test(text)) {
    await send(HELP)
    return
  }

  const families = loadFamilies()

  if (/^\/(results|итоги)$/i.test(text)) {
    await send('Итоги считает бот на хостинге (tg.php) — там лежит журнал ответов. Локальный бот их не видит.')
    return
  }

  if (/^\/links?$/i.test(text)) {
    const list = familyList(families)
    await send(list.text, { reply_markup: list.reply_markup })
    return
  }

  const query = text.replace(/^\/link\s*/i, '')
  const found = search(families, query)

  if (!found.length) {
    await send(`По запросу «${esc(query)}» ничего не нашлось. /links — весь список.`)
    return
  }

  if (found.length > 6) {
    await send(`Нашлось ${found.length} — уточните запрос или откройте /links.`)
    return
  }

  for (const [key, family] of found) {
    const card = familyCard(key, family)
    await send(card.text, { reply_markup: card.reply_markup })
  }
}

async function handleCallback(query) {
  const key = String(query.data ?? '').replace(/^f:/, '')
  const families = loadFamilies()
  const family = families[key]

  await api('answerCallbackQuery', { callback_query_id: query.id })

  if (!family) {
    await send(`Ключ ${esc(key)} больше не найден — возможно, семью переименовали.`)
    return
  }

  const card = familyCard(key, family)
  await send(card.text, { reply_markup: card.reply_markup })
}

async function handle(update) {
  const from = update.message?.chat?.id ?? update.callback_query?.from?.id
  if (String(from) !== OWNER) {
    // Чужие сообщения игнорируем молча: бот личный.
    if (update.callback_query) {
      await api('answerCallbackQuery', { callback_query_id: update.callback_query.id })
    }
    return
  }

  if (update.message) await handleMessage(update.message)
  else if (update.callback_query) await handleCallback(update.callback_query)
}

async function main() {
  const me = await api('getMe', {})

  // npm run bot -- --all: прислать одним сообщением все ссылки и выйти.
  if (process.argv.includes('--all')) {
    const families = loadFamilies()
    const entries = Object.entries(families)
    const lines = [`<b>Ссылки для гостей</b> — ${entries.length} карточек\n`]
    for (const [key, family] of entries) {
      const people = (family.members ?? []).map(memberName).join(', ')
      lines.push(`<b>${esc(family.title)}</b> — ${esc(people)}`)
      lines.push(`<code>${esc(linkFor(key))}</code>`)
      lines.push('')
    }
    lines.push('<i>Нажмите на ссылку — она скопируется.</i>')
    await send(lines.join('\n'))
    console.log(`Отправил в чат ${entries.length} ссылок одним сообщением.`)
    return
  }

  // npm run bot -- --check: разово прислать список и выйти, ничего не слушая.
  if (process.argv.includes('--check')) {
    const families = loadFamilies()
    const list = familyList(families)
    await send(list.text, { reply_markup: list.reply_markup })
    const [key, family] = Object.entries(families)[0]
    const card = familyCard(key, family)
    await send(card.text, { reply_markup: card.reply_markup })
    console.log(`Отправил в чат список семей и пример карточки. Ссылки ведут на ${SITE}`)
    return
  }

  console.log(`Бот @${me.username} слушает. Ссылки ведут на ${SITE}`)
  console.log('Остановить — Ctrl+C\n')

  await api('setMyCommands', {
    commands: [
      { command: 'links', description: 'Список семей со ссылками' },
      { command: 'link', description: 'Найти семью по названию' },
      { command: 'help', description: 'Как пользоваться' },
    ],
  })

  let offset = 0
  for (;;) {
    try {
      const updates = await api('getUpdates', { offset, timeout: 50 })
      for (const update of updates) {
        offset = update.update_id + 1
        try {
          await handle(update)
        } catch (err) {
          console.error('Не смог ответить:', err.message)
        }
      }
    } catch (err) {
      console.error('Телеграм недоступен:', err.message, '— повтор через 5 с')
      await new Promise((resolve) => setTimeout(resolve, 5000))
    }
  }
}

main()
