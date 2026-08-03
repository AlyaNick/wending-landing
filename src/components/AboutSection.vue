<script setup>
import { about, aboutPhoto } from '../data/siteContent.js'
import { ref } from 'vue'

const loaded = ref(false)
const failed = ref(false)
</script>

<template>
  <section id="about" class="about section-screen section-screen--tint">
    <div class="about__inner section-screen__inner reveal">
      <header class="about__head">
        <p class="about__eyebrow">{{ about.eyebrow }}</p>
        <h2 class="about__title">
          {{ about.title }}
          <span class="about__title-accent">{{ about.titleAccent }}</span>
        </h2>
      </header>

      <div class="about__layout">
        <figure class="about__photo editorial-frame">
          <img
            v-if="aboutPhoto.src && !failed"
            class="about__img"
            :class="{ 'about__img--loaded': loaded }"
            :src="aboutPhoto.src"
            :alt="aboutPhoto.alt"
            loading="lazy"
            @load="loaded = true"
            @error="failed = true"
          />
          <div v-else class="about__placeholder">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="8.5" cy="9.5" r="1.6" />
              <path d="M21 16l-5-5L5 20" />
            </svg>
            <span>фото · заглушка</span>
          </div>
        </figure>

        <div class="about__text">
          <p v-for="(paragraph, i) in about.paragraphs" :key="i">{{ paragraph }}</p>
          <p class="about__sign">{{ about.sign }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about.section-screen {
  padding-block: clamp(2.5rem, 5.5vw, 4.25rem);
}

.about__layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(1rem, 2vw, 1.35rem);
  align-items: start;
}

.about__photo {
  margin: 0;
  width: min(100%, 380px);
  aspect-ratio: 4 / 5;
}

.about__photo.editorial-frame:hover {
  transform: translateY(-3px);
}

.about__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 58%;
  opacity: 0;
  transition: opacity 0.6s ease;
}

.about__img--loaded {
  opacity: 1;
}

.about__placeholder {
  width: 100%;
  height: 100%;
  min-height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.85rem;
  background: linear-gradient(150deg, var(--leaf), var(--accent));
  color: rgba(255, 255, 255, 0.6);
}

.about__placeholder span {
  font-size: 10px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
}

.about__head {
  text-align: left;
  margin-bottom: clamp(0.85rem, 1.8vw, 1.15rem);
  padding-bottom: clamp(0.5rem, 1vw, 0.65rem);
  border-bottom: 1px solid color-mix(in srgb, var(--line) 85%, transparent);
}

.about__eyebrow {
  font-size: 13px;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--eyebrow);
  margin: 0 0 0.75rem;
}

.about__title {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 500;
  font-size: clamp(1.9rem, 4.3vw, 3rem);
  line-height: 1.08;
  letter-spacing: -0.015em;
  color: var(--ink);
}

.about__title-accent {
  display: block;
  font-style: italic;
  color: var(--accent);
  margin-top: 0.06em;
}

.about__text {
  display: flex;
  flex-direction: column;
  gap: clamp(0.75rem, 1.4vw, 1rem);
  max-width: 52ch;
}

.about__text p {
  margin: 0;
  font-size: clamp(1.0625rem, 1.5vw, 1.25rem);
  line-height: 1.8;
  color: color-mix(in srgb, var(--ink) 80%, var(--soft));
}

.about__sign {
  margin-top: 0.1rem !important;
  padding-top: clamp(0.6rem, 1.2vw, 0.85rem);
  border-top: 1px solid color-mix(in srgb, var(--gold) 35%, transparent);
  font-family: var(--font-serif);
  font-style: italic;
  font-size: clamp(1.3rem, 2.5vw, 1.75rem) !important;
  line-height: 1.3 !important;
  color: var(--accent) !important;
  text-align: left;
  text-align-last: auto;
}

@media (min-width: 768px) {
  .about__head {
    margin-bottom: clamp(1rem, 2vw, 1.35rem);
  }

  .about__layout {
    grid-template-columns: minmax(260px, 42%) minmax(0, 1fr);
    gap: clamp(1.15rem, 2.2vw, 1.75rem);
  }

  .about__photo {
    width: min(100%, clamp(320px, 38vw, 400px));
    justify-self: start;
  }

  .about__text {
    max-width: min(100%, 68ch);
    width: 100%;
  }

  .about__text p {
    text-align: justify;
    text-align-last: left;
    hyphens: auto;
  }

  .about__title-accent {
    display: inline;
    margin-top: 0;
  }

  .about__title {
    max-width: none;
    white-space: nowrap;
    font-size: clamp(1.75rem, 3vw, 2.75rem);
  }
}

@media (min-width: 1100px) {
  .about__photo {
    width: min(100%, 440px);
  }

  .about__title {
    font-size: clamp(1.9rem, 2.8vw, 2.9rem);
  }
}

@media (max-width: 767px) {
  .about__photo {
    margin-inline: auto;
  }
}
</style>
