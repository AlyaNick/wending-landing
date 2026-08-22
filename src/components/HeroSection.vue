<script setup>
import CountdownTimer from './CountdownTimer.vue'
import { wedding, heroPhoto } from '../data/siteContent.js'
import { ref } from 'vue'

const imageFailed = ref(false)

function scrollToRsvp() {
  document.getElementById('rsvp')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <section id="hero" class="hero section-screen section-screen--hero">
    <div class="hero__photo" aria-hidden="true">
      <div class="hero__media">
        <img
          v-if="heroPhoto.src && !imageFailed"
          class="hero__img"
          :src="heroPhoto.src"
          :alt="heroPhoto.alt"
          @error="imageFailed = true"
        />
        <div v-else class="hero__placeholder">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9.5" r="1.6" />
            <path d="M21 16l-5-5L5 20" />
          </svg>
        </div>
      </div>
      <div class="hero__photo-shade" aria-hidden="true"></div>
    </div>

    <div class="hero__panel">
      <div class="hero__content">
        <p class="hero__meta">
          <span>{{ wedding.date }} — {{ wedding.city }}</span>
          <span class="hero__time">{{ wedding.time }}</span>
        </p>

        <h1 class="hero__names">
          <span class="hero__name">Максим</span>
          <span class="hero__and">&amp;</span>
          <span class="hero__name">Александра</span>
        </h1>

        <p class="hero__tagline">
          Мы женимся. И очень хотим, чтобы этот день вы прожили рядом с нами.
        </p>

        <CountdownTimer unified />

        <button type="button" class="hero__cta" @click="scrollToRsvp">
          Подтвердить присутствие
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
            <path d="M5 12h13M12 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr;
  min-height: var(--screen-h);
  color: var(--on-dark);
  overflow: hidden;
}

.hero__photo {
  position: relative;
  min-height: clamp(340px, 56svh, 560px);
  overflow: hidden;
}

.hero__media {
  position: absolute;
  inset: 0;
  z-index: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .hero__media {
    animation: heroPar linear both;
    animation-timeline: scroll(root);
    animation-range: 0 70vh;
  }
}

.hero__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 48%;
  transform: scale(1.04);
  transform-origin: center center;
}

@media (prefers-reduced-motion: no-preference) {
  .hero__img {
    animation: heroPhotoDrift 60s ease-in-out infinite alternate;
  }
}

.hero__photo-shade {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background-color: rgba(74, 38, 52, 0.22);
  box-shadow: inset 0 0 120px rgba(60, 28, 42, 0.34);
}

.hero__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(
    150deg,
    color-mix(in srgb, var(--accent) 92%, black),
    var(--accent) 55%,
    color-mix(in srgb, var(--leaf) 80%, black)
  );
  color: rgba(253, 238, 240, 0.35);
}

.hero__panel {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  container-type: inline-size;
  container-name: hero-panel;
  padding:
    clamp(2rem, 5vw, 3rem)
    var(--page-gutter)
    clamp(2.5rem, 6vw, 3.5rem);
  background:
    radial-gradient(90% 70% at 15% 0%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 58%),
    var(--accent);
}

.hero__panel::before {
  content: '';
  position: absolute;
  inset: -25%;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(38% 34% at 26% 22%, color-mix(in srgb, var(--rose) 34%, transparent), transparent 68%),
    radial-gradient(44% 40% at 78% 82%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 70%);
  animation: heroGlow 18s ease-in-out infinite alternate;
  will-change: transform, opacity;
}

@keyframes heroGlow {
  from { transform: translate3d(-2%, -2%, 0) scale(1); opacity: 0.75; }
  to { transform: translate3d(2%, 2%, 0) scale(1.1); opacity: 1; }
}

.hero__content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: min(100%, 92%);
  min-width: 0;
  text-align: center;
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: clamp(0.5rem, 1.5cqi, 0.85rem);
  font-size: clamp(0.625rem, 2.2cqi + 0.35rem, 0.875rem);
  letter-spacing: clamp(0.16em, 0.14em + 0.12cqi, 0.3em);
  text-transform: uppercase;
  color: color-mix(in srgb, var(--on-dark) 92%, transparent);
  margin-bottom: clamp(16px, 3cqi, 28px);
  line-height: 1.6;
}

.hero__time {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.38em 0.9em;
  border-radius: 999px;
  font-family: var(--font-sans);
  font-size: 1.05em;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--accent);
  background: linear-gradient(
    135deg,
    var(--gold) 0%,
    color-mix(in srgb, var(--gold) 82%, #fff) 100%
  );
  box-shadow:
    0 4px 18px -6px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.hero__names {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(0.1em, 1.4cqi, 0.2em);
  font-family: var(--font-serif);
  font-weight: 600;
  line-height: 1;
  font-size: clamp(2rem, 10cqi + 0.75rem, 4.75rem);
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.hero__name {
  display: block;
  line-height: 0.92;
}

.hero__names > .hero__name:first-child {
  transform: translateY(-0.1em);
}

.hero__names > .hero__name:last-child {
  transform: translateY(-0.1em);
}

.hero__names > .hero__name:last-child {
  transform: translateY(-0.08em);
}

.hero__and {
  display: block;
  font-style: italic;
  font-weight: 500;
  color: var(--gold);
  font-size: 0.62em;
  line-height: 1;
  margin: 0;
}

.hero__tagline {
  max-width: min(100%, 34ch);
  margin: clamp(20px, 4cqi, 34px) auto 0;
  font-family: var(--font-serif);
  font-style: normal;
  font-size: clamp(1.15rem, 2.9cqi + 0.45rem, 1.6rem);
  line-height: 1.55;
  font-weight: 400;
  color: color-mix(in srgb, var(--on-dark) 90%, transparent);
}

.hero__tagline::before {
  content: '';
  display: block;
  width: 46px;
  height: 1px;
  margin: 0 auto clamp(14px, 2.5cqi, 20px);
  background: color-mix(in srgb, var(--gold) 72%, transparent);
}

.hero :deep(.countdown) {
  margin-top: clamp(3rem, 8cqi, 4.75rem);
  width: 100%;
}

.hero :deep(.countdown__row--unified) {
  max-width: min(100%, 92cqi);
  margin-inline: auto;
  background: none;
  border: none;
  box-shadow: none;
  padding: 0;
  gap: 0;
}

.hero :deep(.countdown__row--unified .countdown__unit) {
  padding: clamp(0.15rem, 1cqi, 0.5rem) clamp(0.15rem, 1.1cqi, 0.7rem);
}

.hero :deep(.countdown__row--unified .countdown__unit:not(:last-child)) {
  border-right: 1px solid color-mix(in srgb, var(--on-dark) 22%, transparent);
}

.hero :deep(.countdown__number) {
  color: color-mix(in srgb, var(--gold) 42%, var(--on-dark));
  font-weight: 500;
  font-size: clamp(1.9rem, 7.6cqi + 0.4rem, 3.55rem);
  text-shadow: 0 2px 14px rgba(60, 28, 42, 0.35);
}

.hero :deep(.countdown__caption) {
  color: color-mix(in srgb, var(--on-dark) 80%, transparent);
  font-size: clamp(0.56rem, 1.6cqi + 0.24rem, 0.8rem);
  letter-spacing: clamp(0.14em, 0.1em + 0.05cqi, 0.22em);
  margin-top: clamp(0.5rem, 1.4cqi, 0.78rem);
  font-weight: 500;
}

.hero :deep(.countdown__done) {
  color: var(--gold);
}

.hero__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  margin-top: clamp(4.5rem, 12cqi, 7.5rem);
  padding: 1rem 2.1rem;
  min-height: 54px;
  border-radius: 999px;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: clamp(0.9rem, 1.3cqi + 0.5rem, 1.05rem);
  letter-spacing: 0.02em;
  color: var(--accent);
  background: linear-gradient(135deg, #fdeef0 0%, #f6d3db 100%);
  box-shadow:
    0 18px 36px -16px rgba(60, 28, 42, 0.6),
    inset 0 1px 0 rgba(255, 255, 255, 0.7);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.hero__cta svg {
  transition: transform 0.25s ease;
}

.hero__cta:hover {
  transform: translateY(-2px);
  box-shadow:
    0 24px 44px -16px rgba(60, 28, 42, 0.66),
    inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

.hero__cta:hover svg {
  transform: translateX(3px);
}

.hero__cta:active {
  transform: translateY(0) scale(0.98);
}

@media (min-width: 960px) {
  .hero {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr;
  }

  .hero__photo {
    grid-column: 2;
    grid-row: 1;
    min-height: var(--screen-h);
    box-shadow: -12px 0 40px -8px rgba(120, 60, 78, 0.22);
  }

  .hero__photo-shade {
    background-color: rgba(74, 38, 52, 0.2);
    background-image: linear-gradient(
      90deg,
      rgba(60, 28, 42, 0.34) 0%,
      rgba(74, 38, 52, 0.22) 35%,
      rgba(74, 38, 52, 0.2) 100%
    );
    box-shadow: inset 0 0 100px rgba(60, 28, 42, 0.3);
  }

  .hero__panel {
    grid-column: 1;
    grid-row: 1;
    min-height: var(--screen-h);
    padding:
      calc(var(--nav-height) + var(--safe-top) + 1.75rem)
      clamp(1.5rem, 3vw, 2.5rem)
      clamp(1.75rem, 3vw, 2.5rem);
    justify-content: center;
    align-items: center;
  }

  .hero__content {
    max-width: min(100%, 88%);
    margin-inline: auto;
    text-align: center;
  }

  .hero__tagline {
    margin-inline: auto;
  }
}

@media (min-width: 1400px) {
  .hero__names {
    font-size: clamp(3.5rem, 9cqi + 0.5rem, 4.75rem);
  }
}

@media (max-width: 520px) {
  .hero__names {
    font-size: clamp(1.85rem, 11.5vw, 2.9rem);
  }
}

@media (max-width: 480px) {
  .hero :deep(.countdown__row--unified) {
    max-width: 100%;
    padding: 0;
  }

  .hero :deep(.countdown__row--unified .countdown__unit) {
    padding-inline: clamp(0.1rem, 1.2vw, 0.4rem);
  }

  .hero :deep(.countdown__number) {
    font-size: clamp(1.7rem, 8.6vw, 2.5rem);
  }

  .hero :deep(.countdown__caption) {
    font-size: clamp(0.46rem, 2.5vw, 0.62rem);
    letter-spacing: 0.04em;
    margin-top: 0.35rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__img {
    transform: none;
  }
}
</style>
