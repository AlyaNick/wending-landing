<script setup>
import { ref } from 'vue'
import { rules, rulesPhoto, rulesSection } from '../data/siteContent.js'

const loaded = ref(false)
const failed = ref(false)
</script>

<template>
  <section id="rules" class="rules section-screen section-screen--tint">
    <div class="rules__inner section-screen__inner reveal">
      <header class="rules__head">
        <p class="rules__eyebrow">{{ rulesSection.eyebrow }}</p>
        <h2 class="rules__title">
          {{ rulesSection.title }}
          <span class="rules__title-accent">{{ rulesSection.titleAccent }}</span>
        </h2>
      </header>

      <div class="rules__layout">
        <figure class="rules__photo editorial-frame">
          <img
            v-if="rulesPhoto.src && !failed"
            class="rules__img"
            :class="{ 'rules__img--loaded': loaded }"
            :src="rulesPhoto.src"
            :alt="rulesPhoto.alt"
            loading="lazy"
            @load="loaded = true"
            @error="failed = true"
          />
          <div v-else class="rules__placeholder" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="8.5" cy="9.5" r="1.6" />
              <path d="M21 16l-5-5L5 20" />
            </svg>
          </div>
        </figure>

        <div class="rules__panel">
          <ol class="rules__list">
            <li
              v-for="rule in rules"
              :key="rule.num"
              class="rules__item"
            >
              <span class="rules__num" aria-hidden="true">{{ rule.num }}</span>
              <div class="rules__body">
                <span class="rules__tag">{{ rule.tag }}</span>
                <p class="rules__text">{{ rule.text }}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rules.section-screen {
  padding-block: clamp(2.5rem, 5.5vw, 4.25rem);
}

.rules__head {
  text-align: left;
  margin-bottom: clamp(1rem, 2vw, 1.35rem);
  padding-bottom: clamp(0.5rem, 1vw, 0.65rem);
  border-bottom: 1px solid color-mix(in srgb, var(--line) 85%, transparent);
}

.rules__eyebrow {
  font-size: 12px;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--eyebrow);
  margin: 0 0 0.75rem;
}

.rules__title {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 500;
  font-size: clamp(1.65rem, 3.8vw, 2.65rem);
  line-height: 1.08;
  letter-spacing: -0.015em;
  color: var(--ink);
}

.rules__title-accent {
  display: block;
  font-style: italic;
  color: var(--accent);
  margin-top: 0.06em;
}

.rules__layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(1.25rem, 2.5vw, 2rem);
  align-items: start;
}

.rules__photo {
  margin: 0;
  width: 100%;
  aspect-ratio: 1;
  transform: rotate(-0.75deg);
  transition: transform 0.35s ease;
}

.rules__photo.editorial-frame:hover {
  transform: rotate(0deg) translateY(-3px);
}

.rules__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 42%;
  opacity: 0;
  transition: opacity 0.6s ease;
}

.rules__img--loaded {
  opacity: 1;
}

.rules__placeholder {
  width: 100%;
  height: 100%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(150deg, var(--leaf), var(--accent));
  color: rgba(253, 238, 240, 0.35);
}

.rules__panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.rules__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: clamp(0.7rem, 1.4vw, 0.95rem);
}

.rules__item {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: clamp(0.85rem, 1.6vw, 1.2rem);
  align-items: start;
  padding:
    clamp(1.05rem, 2vw, 1.35rem)
    clamp(1rem, 2vw, 1.35rem)
    clamp(1.05rem, 2vw, 1.35rem)
    clamp(1.15rem, 2.2vw, 1.5rem);
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--paper) 92%, white), var(--paper));
  border: 1px solid color-mix(in srgb, var(--line) 75%, transparent);
  border-radius: var(--radius-frame);
  box-shadow:
    0 14px 32px -26px rgba(120, 60, 78, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  transition: transform 0.32s ease, box-shadow 0.32s ease, border-color 0.32s ease;
}

.rules__item::before {
  content: '';
  position: absolute;
  inset-block: clamp(0.9rem, 1.8vw, 1.15rem);
  inset-inline-start: 0;
  width: 3px;
  border-radius: 0 2px 2px 0;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--gold) 90%, white),
    color-mix(in srgb, var(--gold) 35%, transparent)
  );
}

.rules__item:nth-child(odd) {
  transform: rotate(-0.35deg);
}

.rules__item:nth-child(even) {
  transform: rotate(0.35deg);
}

.rules__item:hover {
  transform: rotate(0deg) translateY(-3px);
  border-color: color-mix(in srgb, var(--gold) 45%, var(--line));
  box-shadow:
    0 22px 40px -24px rgba(120, 60, 78, 0.42),
    inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

.rules__num {
  font-family: var(--font-serif);
  font-size: clamp(1.85rem, 3.2vw, 2.35rem);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: color-mix(in srgb, var(--gold) 88%, var(--ink));
  line-height: 1;
  padding-top: 0.08em;
  opacity: 0.92;
}

.rules__body {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
  padding-top: 0.12em;
}

.rules__tag {
  display: inline-flex;
  align-self: flex-start;
  font-size: 10px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--eyebrow);
  padding-bottom: 0.5rem;
  border-bottom: 1px solid color-mix(in srgb, var(--gold) 38%, transparent);
}

.rules__text {
  margin: 0;
  font-family: var(--font-sans);
  font-size: clamp(0.9375rem, 1.45vw, 1.0625rem);
  font-weight: 500;
  line-height: 1.68;
  color: var(--soft);
  text-wrap: pretty;
}

@media (min-width: 768px) {
  .rules__title-accent {
    display: inline;
    margin-top: 0;
  }

  .rules__title {
    max-width: none;
    white-space: nowrap;
    font-size: clamp(1.5rem, 2.6vw, 2.35rem);
  }

  .rules__layout {
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    gap: clamp(1.5rem, 3vw, 2.75rem);
    align-items: center;
  }

  .rules__photo {
    max-width: min(100%, 520px);
    justify-self: center;
  }

  .rules__list {
    gap: clamp(0.75rem, 1.2vw, 1rem);
  }

  .rules__panel {
    align-self: center;
    width: 100%;
    max-width: 34rem;
  }
}

@media (min-width: 1100px) {
  .rules__title {
    font-size: clamp(1.65rem, 2.4vw, 2.5rem);
  }

  .rules__layout {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: clamp(2rem, 4vw, 3.5rem);
  }
}

@media (max-width: 767px) {
  .rules__photo {
    max-width: min(100%, 420px);
    margin-inline: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rules__photo.editorial-frame:hover {
    transform: rotate(-0.75deg);
  }

  .rules__item:nth-child(odd),
  .rules__item:nth-child(even),
  .rules__item:hover {
    transform: none;
  }
}
</style>
