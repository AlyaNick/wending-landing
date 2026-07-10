<script setup>
import CountdownTimer from './CountdownTimer.vue'
import { wedding, heroPhoto } from '../data/siteContent.js'
import { ref } from 'vue'

const imageFailed = ref(false)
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

        <div class="hero__scroll" aria-hidden="true">
          <span>листайте</span>
          <svg width="16" height="24" viewBox="0 0 16 24" fill="none" stroke="currentColor" stroke-width="1.3">
            <path d="M8 2v18M2 14l6 6 6-6" />
          </svg>
        </div>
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
  color: #f6f1e6;
  overflow: hidden;
}

.hero__photo {
  position: relative;
  min-height: clamp(280px, 48svh, 520px);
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
  background-color: rgba(14, 22, 16, 0.32);
  box-shadow: inset 0 0 120px rgba(8, 14, 10, 0.45);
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
  color: rgba(246, 241, 230, 0.35);
}

.hero__panel {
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

.hero__content {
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
  color: var(--gold);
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
  margin: clamp(18px, 3.5cqi, 32px) auto 0;
  font-size: clamp(0.875rem, 2.6cqi + 0.35rem, 1.2rem);
  line-height: 1.65;
  font-weight: 300;
  opacity: 0.9;
}

.hero :deep(.countdown) {
  margin-top: clamp(1.25rem, 3.5cqi, 2.25rem);
  width: 100%;
}

.hero :deep(.countdown__row--unified) {
  max-width: min(100%, 88cqi);
  margin-inline: auto;
}

.hero :deep(.countdown__number) {
  color: var(--gold);
  font-weight: 600;
  font-size: clamp(1.35rem, 5.5cqi + 0.35rem, 2.85rem);
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
}

.hero :deep(.countdown__caption) {
  color: rgba(246, 241, 230, 0.88);
  font-size: clamp(0.45rem, 1.35cqi + 0.2rem, 0.68rem);
  letter-spacing: clamp(0.1em, 0.08em + 0.04cqi, 0.18em);
  margin-top: clamp(0.35rem, 1cqi, 0.55rem);
  font-weight: 500;
}

.hero :deep(.countdown__done) {
  color: var(--gold);
}

.hero__scroll {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: clamp(1.25rem, 3.5cqi, 2rem);
  opacity: 0.72;
  animation: bob 2.4s ease-in-out infinite;
  pointer-events: none;
}

.hero__scroll span {
  font-size: 10px;
  letter-spacing: 0.3em;
  text-transform: uppercase;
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
    box-shadow: -12px 0 40px -8px rgba(12, 18, 14, 0.25);
  }

  .hero__photo-shade {
    background-color: rgba(14, 22, 16, 0.28);
    background-image: linear-gradient(
      90deg,
      rgba(8, 14, 10, 0.42) 0%,
      rgba(14, 22, 16, 0.32) 35%,
      rgba(14, 22, 16, 0.32) 100%
    );
    box-shadow: inset 0 0 100px rgba(8, 14, 10, 0.4);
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

  .hero__scroll {
    margin-top: clamp(2rem, 5.5cqi, 3.5rem);
  }
}

@media (min-width: 1400px) {
  .hero__names {
    font-size: clamp(3.5rem, 9cqi + 0.5rem, 4.75rem);
  }
}

@media (max-width: 480px) {
  .hero :deep(.countdown__row--unified) {
    max-width: 100%;
    padding: 0.6rem 0.25rem;
  }

  .hero :deep(.countdown__number) {
    font-size: clamp(1.05rem, 5.8vw, 1.55rem);
  }

  .hero :deep(.countdown__caption) {
    font-size: clamp(0.38rem, 2.1vw, 0.5rem);
    letter-spacing: 0.06em;
    margin-top: 0.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__scroll {
    animation: none;
  }

  .hero__img {
    transform: none;
  }
}
</style>
