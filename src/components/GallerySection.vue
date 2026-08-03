<script setup>
import { ref } from 'vue'
import SectionHeader from './SectionHeader.vue'
import { gallery } from '../data/siteContent.js'

const failed = ref({})

function onError(i) {
  failed.value = { ...failed.value, [i]: true }
}
</script>

<template>
  <section id="gallery" class="gallery section-screen section-screen--tint">
    <div class="gallery__inner section-screen__inner reveal">
      <SectionHeader
        num="07"
        label="галерея"
        title="Мгновения, которые мы уже"
        accent="словили"
        align="left"
      />
      <p class="gallery__lead">
        Наши маленькие истории — в картинках, которые мы нарисовали друг для друга.
      </p>

      <div class="gallery__grid">
        <div
          v-for="(item, i) in gallery"
          :key="i"
          class="gallery__item editorial-frame"
          :style="{ aspectRatio: item.aspect, transform: `rotate(${item.rotate}deg)` }"
        >
          <img
            v-if="!failed[i]"
            :src="item.src"
            :alt="item.alt || 'Максим и Александра'"
            loading="lazy"
            @error="onError(i)"
          />
          <div v-else class="gallery__placeholder">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="8.5" cy="9.5" r="1.6" />
              <path d="M21 16l-5-5L5 20" />
            </svg>
            <span>скоро · новый кадр</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.gallery__lead {
  margin: 1.25rem 0 clamp(2.75rem, 6vw, 4.5rem);
  max-width: 52ch;
  font-size: 15px;
  line-height: 1.72;
  color: var(--soft);
}

.gallery__grid {
  column-count: 3;
  column-gap: clamp(12px, 2vw, 20px);
  padding-inline: 2px 8px;
}

.gallery__item {
  break-inside: avoid;
  margin-bottom: clamp(12px, 2vw, 20px);
  cursor: default;
  transform-origin: center center;
  max-width: 100%;
}

.gallery__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 55%;
}

.gallery__placeholder,
.gallery__item--dashed {
  width: 100%;
  height: 100%;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--soft);
  background: color-mix(in srgb, var(--paper) 60%, transparent);
}

.gallery__item--dashed {
  border: 2.5px dashed var(--line);
  border-radius: var(--radius-frame);
  box-shadow: none;
}

.gallery__placeholder span,
.gallery__item--dashed span {
  font-size: 10px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
}

@media (max-width: 768px) {
  .gallery__grid {
    column-count: 2;
  }
}

@media (max-width: 480px) {
  .gallery__grid {
    column-count: 1;
  }
}
</style>
