#!/usr/bin/env node
// Выкладывает собранный сайт на GitHub Pages.
//
//   npm run deploy
//
// Собирает dist локально (с вашим .env и вашим families.json) и отправляет
// его в ветку gh-pages репозитория. Исходники и список гостей туда не уходят:
// в ветке лежит только готовая страница с зашифрованными карточками.
//
// Один раз нужно включить Pages: GitHub → Settings → Pages →
// Source: «Deploy from a branch» → ветка gh-pages, папка / (root).

import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const BRANCH = 'gh-pages'

function run(cmd, args, cwd = root) {
  return execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
}

const remote = run('git', ['remote', 'get-url', 'origin'])
console.log(`Репозиторий: ${remote}`)

console.log('Собираю сайт…')
run('npm', ['run', 'build'])

if (!existsSync(join(dist, 'index.html'))) {
  console.error('В dist нет index.html — сборка не удалась')
  process.exit(1)
}

// Страховка: config.php с токеном на публичном GitHub Pages — недопустимо.
// Он появляется только после npm run build:host, а тут его быть не должно.
for (const file of ['config.php', 'families.php', 'answers.php']) {
  if (existsSync(join(dist, file))) {
    console.error(`В dist остался ${file} — на GitHub Pages его публиковать нельзя.`)
    console.error('Пересоберите обычной сборкой: npm run build')
    process.exit(1)
  }
}

// Pages без этого файла прогоняет содержимое через Jekyll и выкидывает всё,
// что начинается с подчёркивания.
writeFileSync(join(dist, '.nojekyll'), '')

// dist выкладывается отдельным репозиторием-однодневкой: так в gh-pages
// попадает только готовая страница, без истории и без исходников.
rmSync(join(dist, '.git'), { recursive: true, force: true })
run('git', ['init', '-q'], dist)
run('git', ['add', '-A'], dist)
run('git', ['-c', 'user.name=deploy', '-c', 'user.email=deploy@local', 'commit', '-qm', `Сайт от ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`], dist)
run('git', ['branch', '-M', BRANCH], dist)

console.log(`Отправляю в ${BRANCH}…`)
run('git', ['push', '-f', remote, `${BRANCH}:${BRANCH}`], dist)
rmSync(join(dist, '.git'), { recursive: true, force: true })

const pages = remote
  .replace(/^git@github\.com:/, 'https://')
  .replace(/^https:\/\/github\.com\//, 'https://')
  .replace(/\.git$/, '')
  .replace(/^https:\/\/([^/]+)\/(.+)$/, (_, owner, repo) => `https://${owner.split('.')[0]}.github.io/${repo}/`)

console.log('\nГотово. Через минуту сайт будет здесь:')
console.log(`  ${pages}`)
console.log('\nЕсли открывается 404 — включите Pages: Settings → Pages → ветка gh-pages, папка / (root).')
