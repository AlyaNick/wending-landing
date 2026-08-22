<script setup>
import { ref } from 'vue'
import { rsvpPhoto, rsvpSection } from '../data/siteContent.js'

defineEmits(['open'])

const loaded = ref(false)
const failed = ref(false)
</script>

<template>
  <section id="rsvp" class="rsvp section-screen">
    <div class="rsvp__inner section-screen__inner reveal">
      <div class="rsvp__layout">
        <div class="rsvp__content">
          <header class="rsvp__head">
            <p class="rsvp__eyebrow">{{ rsvpSection.eyebrow }}</p>
            <h2 class="rsvp__title">
              {{ rsvpSection.title }}
              <span class="rsvp__title-accent">{{ rsvpSection.titleAccent }}</span>
            </h2>
          </header>

          <div class="rsvp__text">
            <p v-for="(paragraph, i) in rsvpSection.paragraphs" :key="i">
              {{ paragraph }}
            </p>
          </div>

          <div class="rsvp__action">
            <button type="button" class="rsvp__btn" @click="$emit('open')">
              {{ rsvpSection.cta }}
            </button>
            <p class="rsvp__note">{{ rsvpSection.note }}</p>
          </div>
        </div>

        <figure class="rsvp__photo editorial-frame">
          <img
            v-if="rsvpPhoto.src && !failed"
            class="rsvp__img"
            :class="{ 'rsvp__img--loaded': loaded }"
            :src="rsvpPhoto.src"
            :alt="rsvpPhoto.alt"
            loading="lazy"
            draggable="false"
            @load="loaded = true"
            @error="failed = true"
          />
          <div v-else class="rsvp__placeholder" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="8.5" cy="9.5" r="1.6" />
              <path d="M21 16l-5-5L5 20" />
            </svg>
          </div>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rsvp.section-screen {
  padding-block: clamp(2.75rem, 6vw, 4.5rem);
  background: var(--accent);
  color: var(--on-dark);
  position: relative;
  overflow-x: clip;
}

.rsvp.section-screen::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.55;
  background:
    radial-gradient(90% 120% at 15% 0%, color-mix(in srgb, var(--gold) 28%, transparent), transparent 58%),
    radial-gradient(70% 80% at 100% 100%, color-mix(in srgb, var(--leaf) 35%, transparent), transparent 62%);
}

.rsvp__inner {
  position: relative;
  z-index: 1;
}

.rsvp__layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(1.5rem, 3vw, 2.5rem);
  align-items: center;
}

.rsvp__content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: clamp(1rem, 2vw, 1.35rem);
  min-width: 0;
}

.rsvp__head {
  width: 100%;
  text-align: left;
  padding-bottom: clamp(0.65rem, 1.2vw, 0.85rem);
  border-bottom: 1px solid color-mix(in srgb, var(--gold) 30%, transparent);
}

.rsvp__eyebrow {
  font-size: 12px;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  font-weight: 600;
  color: color-mix(in srgb, var(--gold) 82%, var(--on-dark));
  margin: 0 0 0.75rem;
}

.rsvp__title {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 500;
  font-size: clamp(1.65rem, 3.8vw, 2.65rem);
  line-height: 1.08;
  letter-spacing: -0.015em;
  color: var(--on-dark);
}

.rsvp__title-accent {
  display: block;
  font-style: italic;
  color: var(--gold);
  margin-top: 0.06em;
}

.rsvp__text {
  display: flex;
  flex-direction: column;
  gap: 0.75em;
  max-width: 36ch;
  font-size: clamp(1rem, 1.6vw, 1.125rem);
  line-height: 1.72;
  color: color-mix(in srgb, var(--on-dark) 88%, transparent);
  text-wrap: pretty;
}

.rsvp__text p {
  margin: 0;
}

.rsvp__text p + p {
  font-size: 0.94em;
  color: color-mix(in srgb, var(--on-dark) 74%, transparent);
}

.rsvp__action {
  display: flex;
  align-items: center;
  gap: clamp(0.9rem, 2vw, 1.5rem);
  flex-wrap: wrap;
  width: 100%;
}

.rsvp__note {
  margin: 0;
  max-width: 26ch;
  font-size: 13px;
  line-height: 1.55;
  color: color-mix(in srgb, var(--on-dark) 60%, transparent);
  text-wrap: pretty;
}

.rsvp__btn {
  flex-shrink: 0;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 14px;
  letter-spacing: 0.04em;
  color: var(--ink);
  background: var(--gold);
  border: none;
  padding: 1rem 2rem;
  border-radius: 100px;
  min-height: 52px;
  cursor: pointer;
  box-shadow: 0 16px 34px -14px rgba(0, 0, 0, 0.5);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.rsvp__btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 22px 40px -14px rgba(0, 0, 0, 0.55);
}

.rsvp__photo {
  margin: 0;
  width: min(100%, 380px);
  aspect-ratio: 4 / 5;
  transform: rotate(1deg);
  transition: transform 0.35s ease;
}

.rsvp__photo.editorial-frame:hover {
  transform: rotate(0deg) translateY(-3px);
}

.rsvp__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 42%;
  opacity: 0;
  transition: opacity 0.6s ease;
}

.rsvp__img--loaded {
  opacity: 1;
}

.rsvp__placeholder {
  width: 100%;
  height: 100%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(150deg, var(--leaf), var(--accent));
  color: rgba(253, 238, 240, 0.35);
}

@media (min-width: 768px) {
  .rsvp__layout {
    grid-template-columns: minmax(0, 1fr) minmax(260px, 40%);
    gap: clamp(2rem, 4vw, 3.5rem);
  }

  .rsvp__title-accent {
    display: inline;
    margin-top: 0;
  }

  .rsvp__title {
    white-space: nowrap;
    font-size: clamp(1.5rem, 2.6vw, 2.35rem);
  }

  .rsvp__text {
    max-width: 42ch;
  }

  .rsvp__photo {
    width: min(100%, clamp(300px, 36vw, 400px));
    justify-self: end;
  }
}

@media (min-width: 1100px) {
  .rsvp__title {
    font-size: clamp(1.65rem, 2.4vw, 2.5rem);
  }

  .rsvp__photo {
    width: min(100%, 420px);
  }
}

@media (max-width: 767px) {
  .rsvp__photo {
    margin-inline: auto;
  }

  .rsvp__action {
    flex-direction: column;
    align-items: stretch;
    gap: 0.9rem;
  }

  .rsvp__btn {
    width: 100%;
  }

  .rsvp__note {
    max-width: none;
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rsvp__photo.editorial-frame:hover {
    transform: rotate(1deg);
  }

  .rsvp__btn:hover {
    transform: none;
  }
}
</style>
