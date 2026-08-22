#!/usr/bin/env node
// Запечатывает src/data/families.json в public/guests.json.
//
//   npm run seal
//
// Зачем: сайт публичный, и всё, что попадает в страницу, читает любой
// желающий. Поэтому имена гостей в страницу не кладутся — только шифртекст.
// Расшифровать блок семьи можно лишь её персональным ключом из ссылки:
// ключ не хранится нигде, он есть только у той семьи, которой мы его дали.
//
// Схема: id = SHA-256(salt + ключ) — по нему карточка находит свой блок,
// но обратно ключ из id не достать. Сам блок шифруется AES-GCM на ключе,
// вытянутом из ключа семьи через PBKDF2 (200 000 итераций), — перебрать
// все шестизначные ключи такой ценой уже не выйдет.
//
// Файл families.json в git не попадает (см. .gitignore) и остаётся только
// у вас на диске — держите копию где-нибудь ещё.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { webcrypto as crypto } from 'node:crypto'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'src/data/families.json')
const target = join(root, 'public/guests.json')

export const SEAL = {
  iterations: 200000,
  hash: 'SHA-256',
  idBytes: 16,
}

const b64 = (bytes) => Buffer.from(bytes).toString('base64')

export async function familyId(key, salt) {
  const input = new Uint8Array([...salt, ...new TextEncoder().encode(key.toLowerCase())])
  const digest = await crypto.subtle.digest('SHA-256', input)
  return b64(new Uint8Array(digest).slice(0, SEAL.idBytes))
}

export async function deriveKey(key, salt) {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(key.toLowerCase()),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: SEAL.iterations, hash: SEAL.hash },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

async function main() {
  const families = JSON.parse(readFileSync(source, 'utf8'))
  const keys = Object.keys(families)

  if (!keys.length) {
    console.error('families.json пуст — запечатывать нечего')
    process.exit(1)
  }

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const entries = {}

  for (const key of keys) {
    const id = await familyId(key, salt)
    if (entries[id]) {
      console.error(`Два ключа дали одинаковый id — так не бывает, проверьте ${key}`)
      process.exit(1)
    }

    const iv = crypto.getRandomValues(new Uint8Array(12))
    const aesKey = await deriveKey(key, salt)
    const plain = new TextEncoder().encode(JSON.stringify(families[key]))
    const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plain)

    entries[id] = { iv: b64(iv), data: b64(new Uint8Array(sealed)) }
  }

  const out = {
    v: 1,
    salt: b64(salt),
    iterations: SEAL.iterations,
    // Порядок ключей перемешан: иначе по нему можно сопоставить блоки
    // с порядком семей в исходном файле.
    entries: Object.fromEntries(
      Object.entries(entries).sort(() => Math.random() - 0.5),
    ),
  }

  writeFileSync(target, `${JSON.stringify(out, null, 2)}\n`)
  console.log(`Запечатано семей: ${keys.length} → public/guests.json`)
  console.log('Имена и состав семей в опубликованный сайт не попадут.')

  // Частая заминка: файл положили в папку, а в карточке его не прописали —
  // тогда гость видит общую картинку и непонятно, почему.
  const attached = new Set(Object.values(families).map((family) => family.photo).filter(Boolean))
  const stray = readdirSync(join(root, 'public/photos'))
    .filter((file) => /^(guest|family)-/.test(file) && !attached.has(file))
  if (stray.length) {
    console.log('\nЛежат в public/photos, но ни к кому не привязаны:')
    for (const file of stray) console.log(`  · ${file}`)
    console.log('Допишите семье "photo": "<имя файла>" — иначе покажется общая картинка.')
  }

  const lost = Object.entries(families)
    .filter(([, family]) => family.photo && !existsSync(join(root, 'public/photos', family.photo)))
  if (lost.length) {
    console.log('\nВ карточке прописано фото, которого нет на диске:')
    for (const [key, family] of lost) console.log(`  · ${key} ${family.title} → ${family.photo}`)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
}
