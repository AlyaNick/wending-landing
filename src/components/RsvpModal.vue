<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'
import {
  familyPhoto,
  hasPhoto,
  loadFamily,
  rsvpCardPhoto,
  rsvpDrinkOptions,
  isAlcohol,
  noAlcoholNote,
  rsvpEndpoint,
  rsvpKeyParam,
  rsvpSection,
  rsvpTelegram,
  familyTransferOptions,
  wedding,
} from '../data/siteContent.js'
import { formatRsvp } from '../data/rsvp-message.js'

const props = defineProps({
  open: { type: Boolean, default: false },
})

const emit = defineEmits(['close'])

const familyKey = ref('')
const family = ref(null)
const unlocking = ref(false)
const members = ref([])
const transfer = ref('')

const photoLoaded = ref(false)
const photoFailed = ref(false)

const sending = ref(false)
const sendError = ref('')
const submitted = ref(false)

// Пока ключа нет, форму не показываем — только объяснение, что делать.
const unlocked = computed(() => Boolean(family.value))
// alwaysComing в families.json — семья, которой отказ не предлагаем:
// кнопки «Не смогу» у них заблокированы.
const alwaysComing = computed(() => Boolean(family.value?.alwaysComing))
// Если персональной картинки семьи ещё нет на диске, показываем общую,
// а не серую заглушку: photoFallback включается по ошибке загрузки.
const showPhoto = computed(() => unlocked.value && hasPhoto(family.value))
const photoFallback = ref(false)
const cardPhoto = computed(() => (
  photoFallback.value ? rsvpCardPhoto : familyPhoto(family.value)
))

function onPhotoError() {
  if (!photoFallback.value && cardPhoto.value.src !== rsvpCardPhoto.src) {
    photoFallback.value = true
    photoLoaded.value = false
    return
  }
  photoFailed.value = true
}
const solo = computed(() => members.value.length === 1)
const transferOptions = computed(() => familyTransferOptions(family.value))
// noAlcohol в families.json — гостю наливаем только безалкогольное.
const noAlcohol = computed(() => Boolean(family.value?.noAlcohol))
const drinkBlocked = (option, member) => (noAlcohol.value || member?.noAlcohol) && isAlcohol(option)
const coming = computed(() => members.value.some((member) => member.attending))
const guestCount = computed(() => members.value.filter((member) => member.attending).length)

// Ключ живёт в адресе (?k=…) — читаем его каждый раз при открытии карточки,
// чтобы ссылка работала и после навигации по якорям.
async function readFamily() {
  const key = new URLSearchParams(window.location.search).get(rsvpKeyParam) ?? ''
  familyKey.value = key.trim()
  family.value = null
  members.value = []
  // Картинка у каждой семьи может быть своя — сбрасываем состояние загрузки.
  photoLoaded.value = false
  photoFailed.value = false
  photoFallback.value = false

  if (!familyKey.value) return

  // Карточка лежит в странице зашифрованной, расшифровка занимает доли
  // секунды — на это время показываем «проверяем ссылку».
  const requested = familyKey.value
  unlocking.value = true
  try {
    const found = await loadFamily(requested)
    // Пока расшифровывали, карточку могли закрыть или открыть заново.
    if (requested !== familyKey.value) return
    family.value = found
  } catch (err) {
    console.error('[RSVP] карточка не открылась:', err)
  } finally {
    if (requested === familyKey.value) unlocking.value = false
  }

  // Участник — либо просто имя, либо {"name": "…", "noAlcohol": true},
  // если спиртное закрыто именно ему, а не всей семье.
  members.value = (family.value?.members ?? []).map((entry) => ({
    name: typeof entry === 'string' ? entry : entry.name,
    attending: true,
    drink: '',
    noAlcohol: typeof entry === 'object' && Boolean(entry.noAlcohol),
  }))
  // defaultTransfer из families.json — заранее выбранный вариант дороги.
  transfer.value = family.value?.defaultTransfer ?? ''
}

watch(() => props.open, (isOpen) => {
  document.body.style.overflow = isOpen ? 'hidden' : ''
  if (isOpen) {
    window.addEventListener('keydown', onKeydown)
    readFamily()
  } else {
    window.removeEventListener('keydown', onKeydown)
    reset()
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

function reset() {
  submitted.value = false
  sending.value = false
  sendError.value = ''
  unlocking.value = false
  transfer.value = ''
  members.value = []
}

function close() {
  emit('close')
}

function stop(e) {
  e.stopPropagation()
}

function onKeydown(e) {
  if (e.key === 'Escape') close()
}

function setSolo(attending) {
  const member = members.value[0]
  if (!member || member.attending === attending) return
  toggleMember(member)
}

function toggleMember(member) {
  member.attending = !member.attending
  // Отказавшемуся напиток больше не нужен.
  if (!member.attending) member.drink = ''
}

// Трансфер — одиночный выбор: повторный клик по выбранной кнопке снимает ответ.
function pickTransfer(option) {
  transfer.value = transfer.value === option ? '' : option
}

async function submit() {
  if (!unlocked.value) return

  sending.value = true
  sendError.value = ''

  const payload = {
    familyKey: familyKey.value,
    family: family.value.title,
    attending: coming.value,
    guests: guestCount.value,
    members: members.value.map((member) => ({
      name: member.name,
      attending: member.attending,
      drink: member.attending ? member.drink : '',
    })),
    transfer: coming.value ? transfer.value : '',
    sentAt: new Date().toISOString(),
  }

  try {
    // Приёмник на своём сервере (rsvp.php, воркер) — предпочтительный путь:
    // токен там остаётся на сервере. Прямая отправка — только если его нет.
    if (rsvpEndpoint) {
      const res = await fetch(rsvpEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || data?.ok === false) {
        throw new Error(data?.error ?? `HTTP ${res.status}`)
      }
    } else if (rsvpTelegram.botToken && rsvpTelegram.chatId) {
      const res = await fetch(`https://api.telegram.org/bot${rsvpTelegram.botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: rsvpTelegram.chatId,
          text: formatRsvp(payload),
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || data?.ok === false) {
        throw new Error(data?.description ?? `HTTP ${res.status}`)
      }
    } else {
      // Канал отправки не настроен — карточка никуда не уходит.
      console.info('[RSVP] карточка заполнена, но приёмник не задан:', payload)
    }
    submitted.value = true
  } catch (err) {
    sendError.value = 'Не получилось отправить карточку. Попробуйте ещё раз или напишите нам напрямую.'
    console.error('[RSVP]', err)
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="modal" @click="close">
      <div
        class="modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rsvp-title"
        @click="stop"
      >
        <button type="button" class="modal__close" aria-label="Закрыть" @click="close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div class="modal__scroll">
          <figure v-if="showPhoto" class="modal__photo">
            <img
              v-if="cardPhoto.src && !photoFailed"
              class="modal__img"
              :class="{ 'modal__img--loaded': photoLoaded }"
              :src="cardPhoto.src"
              :alt="cardPhoto.alt"
              draggable="false"
              @load="photoLoaded = true"
              @error="onPhotoError"
            />
            <div v-else class="modal__photo-placeholder" aria-hidden="true">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="8.5" cy="9.5" r="1.6" />
                <path d="M21 16l-5-5L5 20" />
              </svg>
            </div>
          </figure>

          <div class="modal__pane">
            <div v-if="unlocking" class="modal__body modal__locked">
              <h3 id="rsvp-title" class="modal__title">Проверяем ссылку…</h3>
              <p class="modal__lead">Секунду — открываем вашу карточку.</p>
            </div>

            <div v-else-if="!unlocked" class="modal__body modal__locked">
              <h3 id="rsvp-title" class="modal__title">
                Увы <span class="modal__locked-emoji" aria-hidden="true">😢</span>
              </h3>
              <p class="modal__lead">
                Подтверждение для вас неактивно — обратитесь к нам за помощью,
                и мы пришлём вашу персональную ссылку.
              </p>
            </div>

            <div v-else-if="!submitted" class="modal__body">
              <h3 id="rsvp-title" class="modal__title modal__title--form">{{ family.title }}</h3>
              <p class="modal__lead">{{ family.phrase }}</p>

              <form class="form" novalidate @submit.prevent="submit">
                <!-- Один гость — вместо таблички два отдельных поля:
                     ответ и напиток. -->
                <template v-if="solo">
                  <fieldset class="form__field form__fieldset">
                    <legend class="form__label">Придёте?</legend>
                    <div class="form__choice">
                      <button
                        type="button"
                        class="form__choice-btn"
                        :class="{ 'form__choice-btn--active': members[0].attending }"
                        :aria-pressed="members[0].attending"
                        :disabled="alwaysComing"
                        @click="setSolo(true)"
                      >
                        Обязательно буду <span aria-hidden="true">😊</span>
                      </button>
                      <button
                        type="button"
                        class="form__choice-btn"
                        :class="{ 'form__choice-btn--active': !members[0].attending }"
                        :aria-pressed="!members[0].attending"
                        :disabled="alwaysComing"
                        :title="alwaysComing ? 'Для вас отказ не предусмотрен' : null"
                        @click="setSolo(false)"
                      >
                        Не смогу <span aria-hidden="true">😢</span>
                      </button>
                    </div>
                  </fieldset>

                  <label v-if="members[0].attending" class="form__field">
                    <span class="form__label">Напиток</span>
                    <select v-model="members[0].drink" class="form__input">
                      <option value="">Решу на месте</option>
                      <option
                        v-for="option in rsvpDrinkOptions"
                        :key="option"
                        :value="option"
                        :disabled="drinkBlocked(option, members[0])"
                      >
                        {{ option }}{{ drinkBlocked(option, members[0]) ? ` — ${noAlcoholNote}` : '' }}
                      </option>
                    </select>
                    <span v-if="noAlcohol || members[0].noAlcohol" class="form__hint">Спиртное не предлагаем — {{ noAlcoholNote }} 😄</span>
                  </label>
                </template>

                <fieldset v-else class="form__field form__fieldset">
                  <legend class="form__label">Придёте?</legend>

                  <ul class="members">
                    <li
                      v-for="member in members"
                      :key="member.name"
                      class="member"
                      :class="{ 'member--out': !member.attending }"
                    >
                      <span class="member__name">{{ member.name }}</span>

                      <select
                        v-model="member.drink"
                        class="form__input member__drink"
                        :disabled="!member.attending"
                        :aria-label="`Напиток — ${member.name}`"
                      >
                        <option value="">Напиток решу на месте</option>
                        <option
                          v-for="option in rsvpDrinkOptions"
                          :key="option"
                          :value="option"
                          :disabled="drinkBlocked(option, member)"
                        >
                          {{ option }}{{ drinkBlocked(option, member) ? ` — ${noAlcoholNote}` : '' }}
                        </option>
                      </select>

                      <button
                        type="button"
                        class="member__toggle"
                        :class="{ 'member__toggle--active': !member.attending }"
                        :aria-pressed="!member.attending"
                        :disabled="alwaysComing"
                        :title="alwaysComing ? 'Для вас отказ не предусмотрен' : null"
                        @click="toggleMember(member)"
                      >
                        Не смогу <span aria-hidden="true">😢</span>
                      </button>
                    </li>
                  </ul>

                  <p v-if="!alwaysComing" class="members__hint">
                    По умолчанию все идут. Нажмите «Не смогу» напротив того, кто не сможет прийти.
                  </p>
                </fieldset>

                <div v-if="coming" class="form__field">
                  <span class="form__label">Дорога от ЗАГСа до банкета</span>
                  <div class="form__chips">
                    <button
                      v-for="option in transferOptions"
                      :key="option"
                      type="button"
                      class="form__chip"
                      :class="{ 'form__chip--active': transfer === option }"
                      :aria-pressed="transfer === option"
                      @click="pickTransfer(option)"
                    >
                      {{ option }}
                    </button>
                  </div>
                </div>

                <p v-if="sendError" class="form__error">{{ sendError }}</p>

                <button type="submit" class="form__submit" :disabled="sending">
                  {{ sending ? 'Отправляем…' : 'Отправить карточку' }}
                </button>
              </form>
            </div>

            <div v-else class="modal__body modal__success">
              <div class="modal__check" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <h3 class="modal__title">{{ coming ? 'Готово, спасибо!' : 'Спасибо, что сказали' }}</h3>
              <p class="modal__lead">
                {{ coming
                  ? `Мы получили вашу карточку и уже придумываем, где вас посадить. До встречи ${wedding.dateFull}!`
                  : 'Жаль, что не получится. Будем скучать — и обязательно покажем фотографии.' }}
              </p>

              <div v-if="coming" class="modal__reminder" role="note">
                <span class="modal__reminder-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
                    <path d="M12 8.5v5" />
                    <circle cx="12" cy="16.8" r="0.9" fill="currentColor" stroke="none" />
                    <path d="M12 3.6 1.8 20.4h20.4L12 3.6Z" stroke-linejoin="round" />
                  </svg>
                </span>
                <p class="modal__reminder-text">{{ rsvpSection.reminder }}</p>
              </div>

              <button type="button" class="modal__btn-secondary" @click="close">Закрыть</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(74, 38, 52, 0.58);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(12px, 2.5vh, 24px) clamp(12px, 3vw, 24px);
  overflow: hidden;
  animation: fadeIn 0.3s ease both;
}

.modal__dialog {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(940px, 100%);
  max-height: calc(100dvh - 24px);
  background: var(--paper);
  border: 1px solid color-mix(in srgb, var(--accent) 18%, var(--line));
  border-radius: var(--radius-frame);
  box-shadow: 0 40px 100px -30px rgba(74, 38, 52, 0.55);
  overflow: hidden;
}

/* На телефоне прокручивается вся карточка вместе с фото: скроллит эта
   обёртка, а не отдельно панель формы. Кнопка закрытия лежит выше неё,
   поэтому остаётся на месте. */
.modal__scroll {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

/* Картинка семейства: на телефоне — баннер сверху, на широком экране —
   колонка во всю высоту карточки. */
.modal__photo {
  position: relative;
  margin: 0;
  flex: 0 0 auto;
  height: clamp(300px, 46vh, 440px);
  background: color-mix(in srgb, var(--accent) 12%, var(--paper));
  overflow: hidden;
}

.modal__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* Лица у иллюстраций в верхней трети — держим кадр выше центра. */
  object-position: center 30%;
  display: block;
  opacity: 0;
  transition: opacity 0.5s ease;
}

.modal__img--loaded {
  opacity: 1;
}

.modal__photo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: color-mix(in srgb, var(--accent) 45%, transparent);
}

.modal__pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
  container-type: inline-size;
  container-name: rsvp-pane;
}

.modal__body {
  flex: 1;
  min-height: 0;
  padding: clamp(22px, 3.5vw, 36px);
}

@media (min-width: 860px) {
  /* Широкий экран: фото — колонка во всю высоту, скроллится только форма. */
  .modal__scroll {
    flex-direction: row;
    align-items: stretch;
    overflow: hidden;
  }

  .modal__body {
    overflow-y: auto;
    overscroll-behavior: contain;
    max-height: calc(100dvh - 24px);
  }

  .modal__photo {
    flex: 0 0 42%;
    height: auto;
    align-self: stretch;
  }
}

.modal__close {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 1;
  width: 40px;
  height: 40px;
  border-radius: 100px;
  border: 1px solid var(--line);
  background: var(--paper);
  color: var(--soft);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background var(--transition);
}

.modal__close:hover {
  background: color-mix(in srgb, var(--accent) 8%, transparent);
}

.modal__title {
  margin: 10px 0 4px;
  font-family: var(--font-serif);
  font-weight: 600;
  font-size: clamp(24px, 3.6vw, 32px);
  color: var(--ink);
}

.modal__title--form {
  margin-top: 0;
  margin-bottom: 6px;
}

.modal__lead {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.55;
  color: var(--soft);
}

.modal__locked {
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;
  padding-block: clamp(32px, 6vw, 56px);
}

.modal__locked .modal__lead {
  margin-bottom: 0;
}

.modal__locked-emoji {
  font-size: 0.9em;
  line-height: 1;
}

/* Все поля идут одной колонкой — панель формы уже, чем весь диалог. */
.form {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

.form__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
  min-width: 0;
}

.form__fieldset {
  border: none;
  padding: 0;
  margin: 0;
}

/* legend не участвует во flex-раскладке fieldset, поэтому gap на него
   не действует — отступ до содержимого задаём вручную. */
.form__fieldset > .form__label {
  display: block;
  margin-bottom: 10px;
}

.form__label {
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--soft);
  padding: 0;
}

.form__error {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--accent);
}

.form__input {
  font-family: var(--font-sans);
  font-size: 16px;
  color: var(--ink);
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 13px 14px;
  width: 100%;
  transition: border-color var(--transition);
}

.form__input:focus {
  outline: none;
  border-color: var(--gold);
}

/* Карточка одиночного гостя: ответ — двумя кнопками, напиток — отдельным полем. */
.form__choice {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.form__choice-btn {
  flex: 1 1 150px;
  font-family: var(--font-sans);
  font-size: 15px;
  color: var(--ink);
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 100px;
  padding: 12px 18px;
  min-height: 48px;
  cursor: pointer;
  transition: border-color var(--transition), background var(--transition);
}

.form__choice-btn--active {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  font-weight: 600;
}

.form__choice-btn:disabled {
  cursor: not-allowed;
}

.form__choice-btn:disabled:not(.form__choice-btn--active) {
  opacity: 0.45;
}

.members {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.member {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  column-gap: 10px;
  row-gap: 8px;
  align-items: center;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: color-mix(in srgb, var(--gold) 6%, #fff);
  transition: opacity var(--transition), background var(--transition);
}

.member__name {
  grid-area: 1 / 1;
  font-family: var(--font-serif);
  font-size: 17px;
  color: var(--ink);
  min-width: 0;
  overflow-wrap: anywhere;
}

.member__drink {
  grid-area: 2 / 1 / 3 / 3;
  font-size: 15px;
  padding: 10px 12px;
}

.member__toggle {
  grid-area: 1 / 2;
  justify-self: end;
  font-family: var(--font-sans);
  font-size: 13px;
  white-space: nowrap;
  color: var(--soft);
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 100px;
  padding: 8px 14px;
  min-height: 38px;
  cursor: pointer;
  transition: border-color var(--transition), background var(--transition), color var(--transition);
}

.member__toggle:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--accent) 40%, var(--line));
}

.member__toggle:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.member__toggle--active {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
  font-weight: 600;
}

.member--out {
  background: color-mix(in srgb, var(--soft) 7%, #fff);
}

.member--out .member__name {
  text-decoration: line-through;
  color: var(--soft);
}

.member__drink:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.members__hint {
  margin: 10px 0 0;
  font-size: 12px;
  line-height: 1.45;
  color: color-mix(in srgb, var(--soft) 80%, transparent);
}

@container rsvp-pane (min-width: 440px) {
  .member {
    grid-template-columns: minmax(0, 1fr) minmax(140px, 0.9fr) auto;
    row-gap: 0;
  }

  .member__drink {
    grid-area: 1 / 2;
  }

  .member__toggle {
    grid-area: 1 / 3;
  }
}

.form__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.form__chip {
  font-family: var(--font-sans);
  font-size: 14px;
  color: var(--ink);
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 100px;
  padding: 10px 16px;
  min-height: 42px;
  cursor: pointer;
  transition: border-color var(--transition), background var(--transition);
}

.form__chip--active {
  border-color: var(--gold);
  background: color-mix(in srgb, var(--gold) 18%, transparent);
}

.form__submit {
  margin-top: 2px;
  /* Воздух под кнопкой, чтобы она не липла к краю прокрутки. */
  margin-bottom: clamp(24px, 6vw, 44px);
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 14px;
  letter-spacing: 0.04em;
  color: var(--on-dark);
  background: var(--accent);
  border: none;
  border-radius: 100px;
  padding: 14px 16px;
  min-height: 48px;
  cursor: pointer;
  transition: transform 0.2s;
}

.form__submit:hover:not(:disabled) {
  transform: translateY(-2px);
}

.form__submit:disabled {
  opacity: 0.6;
  cursor: default;
}

.modal__success {
  text-align: center;
  padding-block: clamp(32px, 6vw, 56px);
}

.modal__check {
  width: 68px;
  height: 68px;
  margin: 0 auto 24px;
  border-radius: 100px;
  background: color-mix(in srgb, var(--gold) 22%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
}

.modal__reminder {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  text-align: left;
  max-width: 46ch;
  margin: 28px auto 0;
  padding: 14px 18px;
  border: 1px solid color-mix(in srgb, var(--gold) 45%, var(--line));
  border-radius: var(--radius-frame);
  background: color-mix(in srgb, var(--gold) 12%, var(--paper));
}

.modal__reminder-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 100px;
  background: color-mix(in srgb, var(--gold) 30%, transparent);
  color: color-mix(in srgb, var(--accent) 85%, black);
}

.modal__reminder-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: var(--ink);
  text-wrap: pretty;
}

.modal__btn-secondary {
  margin-top: 30px;
  margin-bottom: clamp(8px, 3vw, 20px);
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 14px;
  color: var(--accent);
  background: transparent;
  border: 1px solid var(--line);
  border-radius: 100px;
  padding: 14px 34px;
  min-height: 48px;
  cursor: pointer;
  transition: background var(--transition);
}

.modal__btn-secondary:hover {
  background: color-mix(in srgb, var(--accent) 8%, transparent);
}

@media (prefers-reduced-motion: reduce) {
  .form__submit:hover:not(:disabled) {
    transform: none;
  }
}
</style>
