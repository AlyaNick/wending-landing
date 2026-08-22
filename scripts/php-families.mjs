#!/usr/bin/env node
// Готовит php/families.php — список гостей для бота на хостинге.
//
//   npm run php:data
//
// Почему .php, а не .json: файл лежит рядом с сайтом, и json любой бы
// скачал по прямой ссылке вместе со всеми именами. PHP-файл сервер
// выполняет, наружу он ничего не отдаёт.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const families = JSON.parse(readFileSync(join(root, 'src/data/families.json'), 'utf8'))

const php = `<?php
// Сгенерировано автоматически: npm run php:data
// Правьте src/data/families.json, а не этот файл.

return ${toPhp(families, 0)};
`

function toPhp(value, depth) {
  const pad = '    '.repeat(depth + 1)
  const close = '    '.repeat(depth)

  if (Array.isArray(value)) {
    if (!value.length) return '[]'
    return `[\n${value.map((item) => `${pad}${toPhp(item, depth + 1)},`).join('\n')}\n${close}]`
  }

  if (value && typeof value === 'object') {
    const rows = Object.entries(value)
      .map(([key, item]) => `${pad}'${escape(key)}' => ${toPhp(item, depth + 1)},`)
    return `[\n${rows.join('\n')}\n${close}]`
  }

  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'number') return String(value)
  return `'${escape(String(value))}'`
}

function escape(text) {
  return text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
}

writeFileSync(join(root, 'php/families.php'), php)
console.log(`php/families.php обновлён — семей: ${Object.keys(families).length}`)
