<script setup>
import { ref, computed } from 'vue'
import { stories, storiesSection } from '../data/siteContent.js'

const current = ref(0)
const total = stories.length
const failed = ref({})
const viewportRef = ref(null)
const isDragging = ref(false)
const dragOffset = ref(0)
const pointerStartX = ref(0)

const SWIPE_THRESHOLD = 0.14

const counter = computed(() => {
  const n = (v) => String(v).padStart(2, '0')
  return `${n(current.value + 1)} — ${n(total)}`
})

const trackStyle = computed(() => ({
  transform: `translateX(calc(-${current.value * 100}% + ${dragOffset.value}px))`,
  transition: isDragging.value ? 'none' : 'transform 0.7s cubic-bezier(0.72, 0, 0.18, 1)',
}))

function prev() {
  current.value = (current.value - 1 + total) % total
}

function next() {
  current.value = (current.value + 1) % total
}

function onImageError(i) {
  failed.value = { ...failed.value, [i]: true }
}

function onPointerDown(event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return

  isDragging.value = true
  pointerStartX.value = event.clientX
  dragOffset.value = 0
  viewportRef.value?.setPointerCapture(event.pointerId)
}

function onPointerMove(event) {
  if (!isDragging.value) return
  dragOffset.value = event.clientX - pointerStartX.value
}

function finishDrag() {
  if (!isDragging.value) return

  const width = viewportRef.value?.offsetWidth ?? 0
  const threshold = width * SWIPE_THRESHOLD

  if (dragOffset.value <= -threshold) next()
  else if (dragOffset.value >= threshold) prev()

  isDragging.value = false
  dragOffset.value = 0
}

function onPointerUp(event) {
  if (!isDragging.value) return
  viewportRef.value?.releasePointerCapture(event.pointerId)
  finishDrag()
}
</script>



<template>

  <section id="stories" class="stories section-screen">

    <div class="stories__inner section-screen__inner reveal">

      <div class="stories__head">
        <header class="stories__header">
          <p class="stories__eyebrow">{{ storiesSection.eyebrow }}</p>
          <h2 class="stories__title">
            {{ storiesSection.title }}
            <span class="stories__title-accent">{{ storiesSection.titleAccent }}</span>
          </h2>
        </header>

        <div class="stories__nav">

          <button type="button" class="stories__btn" aria-label="Назад" @click="prev">

            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 6l-6 6 6 6" /></svg>

          </button>

          <button type="button" class="stories__btn" aria-label="Вперёд" @click="next">

            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 6l6 6-6 6" /></svg>

          </button>

        </div>

      </div>



      <div
        ref="viewportRef"
        class="stories__viewport"
        :class="{ 'stories__viewport--dragging': isDragging }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
      >
        <div class="stories__track" :style="trackStyle">

          <article v-for="(story, i) in stories" :key="story.num" class="stories__slide">

            <div class="stories__photo editorial-frame">

              <span class="stories__photo-num">{{ story.num }}</span>

              <img
                v-if="story.image && !failed[i]"
                :src="story.image"
                :alt="story.title"
                loading="lazy"
                draggable="false"
                @error="onImageError(i)"
              />

              <div v-else class="stories__photo-placeholder">

                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">

                  <rect x="3" y="4" width="18" height="16" rx="2" />

                  <circle cx="8.5" cy="9.5" r="1.6" />

                  <path d="M21 16l-5-5L5 20" />

                </svg>

                <span>фото · заглушка</span>

              </div>

            </div>

            <div class="stories__content">

              <span class="stories__tag">{{ story.tag }}</span>

              <h3 class="stories__card-title">{{ story.title }}</h3>

              <p class="stories__text">{{ story.text }}</p>

            </div>

          </article>

        </div>

      </div>



      <div class="stories__footer">

        <div class="stories__dots">

          <button

            v-for="(_, i) in stories"

            :key="i"

            type="button"

            class="stories__dot"

            :class="{ 'stories__dot--active': i === current }"

            :aria-label="`Слайд ${i + 1}`"

            @click="current = i"

          />

        </div>

        <span class="stories__counter">{{ counter }}</span>

      </div>

    </div>

  </section>

</template>



<style scoped>

.stories {

  padding-top: clamp(2.5rem, 6vw, 5rem);

  padding-bottom: clamp(2.5rem, 6vw, 5rem);

}



.stories__inner {

  overflow: hidden;

}



.stories__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: clamp(0.85rem, 1.8vw, 1.15rem);
  padding-bottom: clamp(0.5rem, 1vw, 0.65rem);
  border-bottom: 1px solid color-mix(in srgb, var(--line) 85%, transparent);
}

.stories__header {
  text-align: left;
  flex: 1 1 auto;
  min-width: min(100%, 280px);
}

.stories__eyebrow {
  font-size: 12px;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--eyebrow);
  margin: 0 0 0.75rem;
}

.stories__title {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 500;
  font-size: clamp(1.65rem, 3.8vw, 2.65rem);
  line-height: 1.08;
  letter-spacing: -0.015em;
  color: var(--ink);
}

.stories__title-accent {
  display: block;
  font-style: italic;
  color: var(--accent);
  margin-top: 0.06em;
}

.stories__nav {

  display: flex;

  gap: 14px;

}



.stories__btn {

  width: 52px;

  height: 52px;

  border-radius: 100px;

  border: 1px solid var(--line);

  background: var(--paper);

  color: var(--accent);

  display: flex;

  align-items: center;

  justify-content: center;

  transition: background 0.2s, color 0.2s;

}



.stories__btn:hover {

  background: var(--accent);

  color: var(--on-dark);

}



.stories__viewport {
  margin-top: clamp(1.25rem, 3vw, 2rem);
  overflow: hidden;
  padding: 14px;
  touch-action: pan-y;
  cursor: grab;
}

.stories__viewport--dragging {
  cursor: grabbing;
  user-select: none;
  -webkit-user-select: none;
}

.stories__track {
  display: flex;
  will-change: transform;
}



.stories__slide {

  min-width: 100%;

  display: grid;

  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));

  gap: clamp(24px, 3.5vw, 52px);

  align-items: center;

  padding: 0 clamp(4px, 2vw, 26px);

}



.stories__photo {

  position: relative;

  aspect-ratio: 4 / 5;

  transform: rotate(-1.6deg);

}



.stories__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 56%;
  pointer-events: none;
  -webkit-user-drag: none;
}



.stories__photo-num {

  position: absolute;

  top: 12px;

  left: 14px;

  font-family: var(--font-serif);

  font-size: 52px;

  color: rgba(255, 255, 255, 0.9);

  line-height: 1;

  text-shadow: 2px 2px 0 rgba(74, 38, 52, 0.5);

  z-index: 1;

  pointer-events: none;

}



.stories__photo-placeholder {

  width: 100%;

  height: 100%;

  min-height: 280px;

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  gap: 0.75rem;

  background: linear-gradient(145deg, var(--leaf), var(--accent));

  color: rgba(255, 255, 255, 0.65);

}



.stories__photo-placeholder span {

  font-size: 10px;

  letter-spacing: 0.28em;

  text-transform: uppercase;

}



.stories__content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: clamp(0.85rem, 2vw, 1.15rem);
  padding-block: clamp(0.5rem, 2vw, 1rem);
}



.stories__tag {
  align-self: flex-start;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--accent);
  padding-bottom: 0.55rem;
  border-bottom: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
}



.stories__card-title {
  font-family: var(--font-serif);
  font-size: clamp(1.75rem, 3.4vw, 2.6rem);
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.01em;
  color: var(--ink);
  text-wrap: balance;
}



.stories__text {
  max-width: 48ch;
  font-size: clamp(1.125rem, 1.6vw, 1.3rem);
  line-height: 1.75;
  color: color-mix(in srgb, var(--ink) 84%, var(--soft));
  text-wrap: pretty;
}



.stories__footer {

  display: flex;

  align-items: center;

  justify-content: space-between;

  margin-top: 26px;

  flex-wrap: wrap;

  gap: 16px;

}



.stories__dots {

  display: flex;

  gap: 9px;

}



.stories__dot {

  height: 8px;

  width: 8px;

  border-radius: 100px;

  border: none;

  padding: 0;

  background: color-mix(in srgb, var(--soft) 40%, transparent);

  transition: width 0.35s, background 0.35s;

}



.stories__dot--active {

  width: 30px;

  background: var(--gold);

}



.stories__counter {
  font-family: var(--font-serif);
  font-size: 15px;
  letter-spacing: 0.16em;
  color: var(--soft);
}

@media (min-width: 768px) {
  .stories__title-accent {
    display: inline;
    margin-top: 0;
  }

  .stories__title {
    max-width: none;
    white-space: nowrap;
    font-size: clamp(1.5rem, 2.6vw, 2.35rem);
  }
}

@media (min-width: 1100px) {
  .stories__title {
    font-size: clamp(1.65rem, 2.4vw, 2.5rem);
  }
}

</style>

