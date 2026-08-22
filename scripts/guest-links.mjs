#!/usr/bin/env node
// Печатает персональные ссылки для гостей из src/data/families.json.
//
//   npm run links                      — со ссылками на SITE_URL по умолчанию
//   npm run links -- https://site.ru   — свой адрес сайта
//   npm run links -- --key             — сгенерировать новый свободный ключ
//
// Заодно проверяет, что ключи не повторяются и семьи заполнены.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const families = JSON.parse(readFileSync(join(root, 'src/data/families.json'), 'utf8'))

const KEY_PARAM = 'k'
const DEFAULT_SITE = 'https://example.com'
const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789' // без похожих l/1 и o/0

const args = process.argv.slice(2)
const wantsKey = args.includes('--key')
const site = (args.find((arg) => arg.startsWith('http')) ?? DEFAULT_SITE).replace(/\/+$/, '')

const memberName = (entry) => (typeof entry === 'string' ? entry : entry?.name ?? '')

function newKey() {
  let key
  do {
    key = Array.from({ length: 6 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('')
  } while (key in families)
  return key
}

if (wantsKey) {
  console.log(newKey())
  process.exit(0)
}

const problems = []
const warnings = []
const seen = new Map()

for (const [key, family] of Object.entries(families)) {
  if (key !== key.toLowerCase()) problems.push(`${key}: ключ должен быть в нижнем регистре`)
  if (!family.title) problems.push(`${key}: нет title`)
  if (!family.members?.length) problems.push(`${key}: пустой список members`)

  // Одинаковые заголовки — норма (две ветки одной фамилии), но при рассылке
  // ссылки легко перепутать, поэтому напоминаем о таких парах.
  const title = family.title ?? '—'
  if (seen.has(title)) warnings.push(`${title}: одинаковый заголовок у ключей ${seen.get(title)} и ${key}`)
  seen.set(title, key)

  const members = (family.members ?? []).map(memberName).join(', ')
  const notes = [
    family.alwaysComing ? 'отказ заблокирован' : null,
    family.defaultTransfer ? `трансфер: ${family.defaultTransfer}` : null,
  ].filter(Boolean)
  console.log(`${title} (${members})${notes.length ? ` · ${notes.join(' · ')}` : ''}`)
  console.log(`  ${site}/?${KEY_PARAM}=${key}`)
  console.log('')
}

console.log(`Всего семей: ${Object.keys(families).length}`)

if (warnings.length) {
  console.log('\nОбратите внимание:')
  for (const warning of warnings) console.log(`  · ${warning}`)
}

if (problems.length) {
  console.error('\nПроблемы:')
  for (const problem of problems) console.error(`  · ${problem}`)
  process.exit(1)
}
