<script setup>

import { ref, watch } from 'vue'



const props = defineProps({

  open: { type: Boolean, default: false },

})



const emit = defineEmits(['close'])



const submitted = ref(false)

const guests = ref(2)



watch(() => props.open, (isOpen) => {

  if (!isOpen) submitted.value = false

})



function close() {

  emit('close')

}



function stop(e) {

  e.stopPropagation()

}



function submit() {

  submitted.value = true

}



function decGuests() {

  guests.value = Math.max(1, guests.value - 1)

}



function incGuests() {

  guests.value = Math.min(20, guests.value + 1)

}

</script>



<template>

  <Teleport to="body">

    <div v-if="open" class="modal" @click="close">

      <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="rsvp-title" @click="stop">

        <button type="button" class="modal__close" aria-label="Закрыть" @click="close">

          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">

            <path d="M6 6l12 12M18 6L6 18" />

          </svg>

        </button>



        <div v-if="!submitted" class="modal__form">
          <p class="modal__eyebrow">приглашение</p>
          <h3 id="rsvp-title" class="modal__title">Заполните карточку</h3>
          <p class="modal__lead">Пара минут — и мы всё про вас знаем. Обещаем использовать это только во благо стола.</p>

          <form class="form" @submit.prevent="submit">
            <label class="form__field">
              <span class="form__label">Семейство</span>
              <input class="form__input" type="text" placeholder="Семейство Ивановых" />
            </label>

            <div class="form__field">
              <span class="form__label">Количество гостей</span>
              <div class="form__counter">
                <button type="button" class="form__counter-btn" @click="decGuests">−</button>
                <span class="form__counter-value">{{ guests }}</span>
                <button type="button" class="form__counter-btn" @click="incGuests">+</button>
              </div>
            </div>

            <label class="form__field form__field--wide">
              <span class="form__label">Пара слов о себе</span>
              <textarea class="form__input form__textarea" rows="1" placeholder="Кто вы, откуда и чем опасны за столом"></textarea>
            </label>

            <label class="form__field">
              <span class="form__label">Пожелания</span>
              <textarea class="form__input form__textarea" rows="1" placeholder="Песня, без которой не уйдёте с танцпола"></textarea>
            </label>

            <label class="form__field">
              <span class="form__label">Предпочтения в еде</span>
              <input class="form__input" type="text" placeholder="Веган · без глютена · ем всё, что не убежало" />
            </label>

            <label class="form__field">
              <span class="form__label">Предпочтения по напиткам</span>
              <input class="form__input" type="text" placeholder="Сухое красное · только чай · приятно удивите" />
            </label>

            <button type="submit" class="form__submit form__field--wide">Отправить приглашение</button>
          </form>
        </div>



        <div v-else class="modal__success">

          <div class="modal__check" aria-hidden="true">

            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">

              <path d="M5 13l4 4L19 7" />

            </svg>

          </div>

          <h3 class="modal__title">Готово, спасибо!</h3>

          <p class="modal__lead">Мы получили вашу карточку и уже придумываем, где вас посадить. До встречи 5 сентября!</p>

          <button type="button" class="modal__btn-secondary" @click="close">Закрыть</button>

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
  background: rgba(18, 26, 18, 0.58);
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
  width: min(820px, 100%);
  max-height: calc(100dvh - 24px);
  background: var(--paper);
  border: 3px solid var(--ink);
  border-radius: 12px;
  padding: clamp(22px, 3.5vw, 36px);
  box-shadow:
    10px 12px 0 color-mix(in srgb, var(--gold) 45%, transparent),
    0 40px 100px -30px rgba(20, 30, 20, 0.6);
  overflow: visible;
}



@media (max-height: 720px) {
  .modal {
    align-items: flex-start;
    overflow-y: auto;
  }
}

.modal__close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 100px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--soft);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background var(--transition);
}



.modal__close:hover {

  background: color-mix(in srgb, var(--accent) 8%, transparent);

}



.modal__eyebrow {

  font-size: 11px;

  letter-spacing: 0.3em;

  text-transform: uppercase;

  font-weight: 600;

  color: var(--eyebrow);

}



.modal__title {
  margin: 10px 0 4px;
  font-family: var(--font-serif);
  font-weight: 600;
  font-size: clamp(24px, 3.6vw, 32px);
  color: var(--ink);
}

.modal__lead {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.55;
  color: var(--soft);
}

.form {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 640px) {
  .form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 18px;
    row-gap: 14px;
  }

  .form__field--wide {
    grid-column: 1 / -1;
  }
}



.form__field {

  display: flex;

  flex-direction: column;

  gap: 8px;

  text-align: left;

}



.form__label {

  font-size: 11px;

  letter-spacing: 0.16em;

  text-transform: uppercase;

  color: var(--soft);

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



.form__textarea {
  resize: none;
  min-height: 52px;
}

.form__counter {
  display: flex;
  align-items: center;
  gap: 16px;
}

.form__counter-btn {

  width: 44px;

  height: 44px;

  border-radius: 100px;

  border: 1px solid var(--line);

  background: #fff;

  color: var(--accent);

  font-size: 22px;

  line-height: 1;

  transition: background var(--transition);

}



.form__counter-btn:hover {

  background: color-mix(in srgb, var(--accent) 8%, transparent);

}



.form__counter-value {

  font-family: var(--font-serif);

  font-size: 28px;

  min-width: 40px;

  text-align: center;

  color: var(--ink);

}



.form__submit {
  margin-top: 2px;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 14px;
  letter-spacing: 0.04em;
  color: #f6f1e6;
  background: var(--accent);
  border: none;
  border-radius: 100px;
  padding: 14px 16px;
  min-height: 48px;
  transition: transform 0.2s;
}



.form__submit:hover {

  transform: translateY(-2px);

}



.modal__success {

  text-align: center;

  padding: 24px 8px;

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



.modal__btn-secondary {

  margin-top: 30px;

  font-family: var(--font-sans);

  font-weight: 600;

  font-size: 14px;

  color: var(--accent);

  background: transparent;

  border: 1px solid var(--line);

  border-radius: 100px;

  padding: 14px 34px;

  min-height: 48px;

  transition: background var(--transition);

}



.modal__btn-secondary:hover {

  background: color-mix(in srgb, var(--accent) 8%, transparent);

}

</style>

