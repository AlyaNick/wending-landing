// Постоянно работающая часть: телеграм-бот со ссылками и приёмник карточек.
//
// Живёт в Cloudflare Workers — это бесплатный сервер, который всегда включён.
// Ваш компьютер для него не нужен: телеграм сам стучится сюда при каждом
// сообщении боту, а сайт отправляет сюда заполненные карточки.
//
// Здесь же лежат токен бота и список гостей: код воркера виден только вам
// в личном кабинете Cloudflare, в отличие от страницы сайта.
//
// Маршруты:
//   POST /tg    — вебхук телеграма (кто пишет боту)
//   POST /rsvp  — карточка гостя с сайта
//   GET  /      — проверка, что воркер жив

import families from '../src/data/families.json'
import { formatRsvp, escapeHtml } from '../src/data/rsvp-message.js'

const KEY_PARAM = 'k'

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...extra },
  })

function cors(env) {
  return {
    'Access-Control-Allow-Origin': env.SITE_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  }
}

async function telegram(env, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!data.ok) throw new Error(`${method}: ${data.description}`)
  return data.result
}

const memberName = (entry) => (typeof entry === 'string' ? entry : entry?.name ?? '')

const linkFor = (env, key) => `${(env.SITE_URL || '').replace(/\/+$/, '')}/?${KEY_PARAM}=${key}`

function send(env, text, extra = {}) {
  return telegram(env, 'sendMessage', {
    chat_id: env.OWNER_ID,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra,
  })
}

// Карточка семьи: ссылка отдельным блоком — в телеграме такой блок
// копируется одним касанием.
function familyCard(env, key, family) {
  const link = linkFor(env, key)
  const notes = [
    family.alwaysComing ? 'отказ заблокирован' : null,
    family.defaultTransfer ? `трансфер: ${family.defaultTransfer}` : null,
  ].filter(Boolean)

  const text = [
    `<b>${escapeHtml(family.title)}</b>`,
    escapeHtml((family.members ?? []).map(memberName).join(', ')),
    notes.length ? `<i>${escapeHtml(notes.join(' · '))}</i>` : '',
    '',
    `<code>${escapeHtml(link)}</code>`,
    '',
    '<i>Нажмите на ссылку — она скопируется.</i>',
  ].filter((line) => line !== '').join('\n')

  return {
    text,
    reply_markup: {
      inline_keyboard: [[
        {
          text: '📤 Отправить',
          url: `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(`${family.title} — ваше приглашение`)}`,
        },
        { text: '👀 Открыть', url: link },
      ]],
    },
  }
}

function familyList() {
  const entries = Object.entries(families)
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

function search(query) {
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
  'Можно просто прислать часть названия — найду.',
  'Ссылка приходит блоком: одно касание — и она в буфере обмена.',
].join('\n')

async function handleUpdate(update, env) {
  const from = update.message?.chat?.id ?? update.callback_query?.from?.id
  // Бот личный: чужим не отвечаем.
  if (String(from) !== String(env.OWNER_ID)) {
    if (update.callback_query) {
      await telegram(env, 'answerCallbackQuery', { callback_query_id: update.callback_query.id })
    }
    return
  }

  if (update.callback_query) {
    const key = String(update.callback_query.data ?? '').replace(/^f:/, '')
    await telegram(env, 'answerCallbackQuery', { callback_query_id: update.callback_query.id })
    const family = families[key]
    if (!family) {
      await send(env, `Ключ ${escapeHtml(key)} больше не найден.`)
      return
    }
    const card = familyCard(env, key, family)
    await send(env, card.text, { reply_markup: card.reply_markup })
    return
  }

  const text = (update.message?.text ?? '').trim()
  if (!text) return

  if (/^\/(start|help)/i.test(text)) {
    await send(env, HELP)
    return
  }

  if (/^\/links?$/i.test(text)) {
    const list = familyList()
    await send(env, list.text, { reply_markup: list.reply_markup })
    return
  }

  const query = text.replace(/^\/link\s*/i, '')
  const found = search(query)

  if (!found.length) {
    await send(env, `По запросу «${escapeHtml(query)}» ничего не нашлось. /links — весь список.`)
    return
  }

  if (found.length > 6) {
    await send(env, `Нашлось ${found.length} — уточните запрос или откройте /links.`)
    return
  }

  for (const [key, family] of found) {
    const card = familyCard(env, key, family)
    await send(env, card.text, { reply_markup: card.reply_markup })
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors(env) })
    }

    if (url.pathname === '/tg' && request.method === 'POST') {
      // Секрет из setWebhook: чтобы вебхук не дёргал кто попало.
      if (env.WEBHOOK_SECRET
        && request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.WEBHOOK_SECRET) {
        return new Response('нет', { status: 403 })
      }
      const update = await request.json()
      try {
        await handleUpdate(update, env)
      } catch (err) {
        console.error('обновление не обработалось:', err.message)
      }
      // Телеграму всегда отвечаем 200, иначе он будет слать это же снова.
      return new Response('ok')
    }

    if (url.pathname === '/rsvp' && request.method === 'POST') {
      try {
        const payload = await request.json()
        if (!payload?.family) return json({ ok: false, error: 'пустая карточка' }, 400, cors(env))
        await send(env, formatRsvp(payload))
        return json({ ok: true }, 200, cors(env))
      } catch (err) {
        console.error('карточка не ушла:', err.message)
        return json({ ok: false, error: 'не отправилось' }, 502, cors(env))
      }
    }

    if (url.pathname === '/') {
      return new Response('Свадебный воркер на месте. Семей в списке: ' + Object.keys(families).length)
    }

    return new Response('не найдено', { status: 404 })
  },
}
