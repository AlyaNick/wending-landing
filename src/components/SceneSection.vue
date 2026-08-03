<script setup>
import { ref } from 'vue'
import { scene } from '../data/siteContent.js'

const imageFailed = ref(false)
</script>

<template>
  <section class="scene">
    <div class="scene__photo" aria-hidden="true">
      <div class="scene__media">
        <img
          v-if="scene.image && !imageFailed"
          class="scene__img"
          :src="scene.image"
          :alt="scene.alt"
          loading="lazy"
          @error="imageFailed = true"
        />
        <div v-else class="scene__placeholder">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9.5" r="1.6" />
            <path d="M21 16l-5-5L5 20" />
          </svg>
        </div>
      </div>
      <div class="scene__photo-shade" aria-hidden="true"></div>
    </div>

    <div class="scene__panel">
      <div class="scene__content reveal">
        <p class="scene__eyebrow">{{ scene.eyebrow }}</p>
        <blockquote class="scene__quote">
          {{ scene.quoteBefore }}
          <span class="scene__quote-accent">{{ scene.quoteAccent }}</span>
        </blockquote>
      </div>
    </div>
  </section>
</template>

<style scoped>
.scene {
  position: relative;
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr;
  min-height: clamp(520px, 78svh, 720px);
  color: var(--on-dark);
  overflow: hidden;
}

.scene__photo {
  position: relative;
  min-height: clamp(280px, 48svh, 520px);
  overflow: hidden;
}

.scene__media {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.scene__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 58%;
  transform: scale(1.04);
  transform-origin: center center;
}

@media (prefers-reduced-motion: no-preference) {
  .scene__img {
    animation: heroPhotoDrift 60s ease-in-out infinite alternate;
  }
}

.scene__photo-shade {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background-color: rgba(74, 38, 52, 0.32);
  box-shadow: inset 0 0 120px rgba(60, 28, 42, 0.45);
}

.scene__placeholder {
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

.scene__panel {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  container-type: inline-size;
  container-name: scene-panel;
  padding:
    clamp(2rem, 5vw, 3rem)
    var(--page-gutter)
    clamp(2.5rem, 6vw, 3.5rem);
  background:
    radial-gradient(90% 70% at 85% 0%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 58%),
    var(--accent);
}

.scene__content {
  width: 100%;
  max-width: min(100%, 92%);
  min-width: 0;
  text-align: center;
}

.scene__eyebrow {
  font-size: clamp(0.625rem, 2cqi + 0.35rem, 0.75rem);
  letter-spacing: clamp(0.28em, 0.24em + 0.12cqi, 0.4em);
  text-transform: uppercase;
  color: var(--gold);
  margin-bottom: clamp(1rem, 3cqi, 1.35rem);
}

.scene__quote {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 500;
  font-style: italic;
  line-height: 1.05;
  font-size: clamp(1.75rem, 8cqi + 0.5rem, 4.6rem);
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.scene__quote-accent {
  color: var(--gold);
}

@media (min-width: 960px) {
  .scene {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr;
    min-height: clamp(560px, 80svh, 720px);
  }

  .scene__photo {
    grid-column: 1;
    grid-row: 1;
    min-height: 100%;
    box-shadow: 12px 0 40px -8px rgba(120, 60, 78, 0.25);
  }

  .scene__photo-shade {
    background-color: rgba(74, 38, 52, 0.28);
    background-image: linear-gradient(
      90deg,
      rgba(74, 38, 52, 0.32) 0%,
      rgba(74, 38, 52, 0.32) 65%,
      rgba(60, 28, 42, 0.42) 100%
    );
    box-shadow: inset 0 0 100px rgba(60, 28, 42, 0.4);
  }

  .scene__panel {
    grid-column: 2;
    grid-row: 1;
    min-height: 100%;
    padding:
      clamp(2rem, 4vw, 3rem)
      clamp(1.5rem, 3vw, 2.5rem)
      clamp(1.75rem, 3vw, 2.5rem);
  }

  .scene__content {
    max-width: min(100%, 88%);
    margin-inline: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene__img {
    transform: none;
  }
}
</style>
