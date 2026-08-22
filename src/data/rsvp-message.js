// Как выглядит заполненная карточка в телеграме.
// Один и тот же код используют сайт (прямая отправка) и воркер (через прокси),
// чтобы сообщения не расходились.

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function formatRsvp(payload) {
  const lines = [
    `<b>${escapeHtml(payload.family)}</b>`,
    payload.attending ? `✅ Придут: ${payload.guests}` : '❌ Не смогут прийти',
    '',
  ]

  for (const member of payload.members ?? []) {
    const mark = member.attending ? '•' : '×'
    const drink = member.attending && member.drink ? ` — ${escapeHtml(member.drink)}` : ''
    lines.push(`${mark} ${escapeHtml(member.name)}${drink}`)
  }

  if (payload.attending && payload.transfer) {
    lines.push('', `🚗 ${escapeHtml(payload.transfer)}`)
  }

  lines.push('', `<i>ключ: ${escapeHtml(payload.familyKey)}</i>`)
  return lines.join('\n')
}
