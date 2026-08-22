// Достаёт карточку семьи из запечатанного public/guests.json.
//
// В опубликованной странице лежит только шифртекст: имена гостей видит
// лишь тот, у кого есть персональный ключ из ссылки (?k=…). Файл собирается
// командой `npm run seal` из src/data/families.json, который в git не уходит.
//
// Расшифровка требует Web Crypto, а он доступен только в защищённом
// контексте: https или localhost. По http на IP в локальной сети
// (npm run dev:host) карточка не откроется — это ограничение браузера.

const SEALED_URL = `${import.meta.env.BASE_URL}guests.json`

let sealedPromise = null

function fromBase64(value) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0))
}

function loadSealed() {
  if (!sealedPromise) {
    sealedPromise = fetch(SEALED_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`guests.json: HTTP ${res.status}`)
        return res.json()
      })
      .catch((err) => {
        sealedPromise = null
        throw err
      })
  }
  return sealedPromise
}

async function familyId(key, salt) {
  const input = new Uint8Array([...salt, ...new TextEncoder().encode(key)])
  const digest = await crypto.subtle.digest('SHA-256', input)
  return btoa(String.fromCharCode(...new Uint8Array(digest).slice(0, 16)))
}

async function deriveKey(key, salt, iterations) {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(key),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  )
}

// Ключ → карточка семьи. null — ключа нет, он устарел или ссылка чужая.
export async function loadFamily(rawKey) {
  const key = String(rawKey ?? '').trim().toLowerCase()
  if (!key) return null

  if (!globalThis.crypto?.subtle) {
    console.error('[RSVP] Web Crypto недоступен: нужен https или localhost')
    return null
  }

  const sealed = await loadSealed()
  const salt = fromBase64(sealed.salt)
  const id = await familyId(key, salt)
  const entry = sealed.entries?.[id]
  if (!entry) return null

  try {
    const aesKey = await deriveKey(key, salt, sealed.iterations)
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(entry.iv) },
      aesKey,
      fromBase64(entry.data),
    )
    return JSON.parse(new TextDecoder().decode(plain))
  } catch (err) {
    // Совпал id, но не расшифровалось — значит файл пересобрали с другой солью.
    console.error('[RSVP] не удалось прочитать карточку:', err)
    return null
  }
}
