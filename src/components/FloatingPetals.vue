<script setup>
// Нежные лепестки: медленно опускаются, покачиваются и мягко вращаются.
// Держим количество скромным — лаконично и со вкусом.
const PETAL = 'M12 2C6.5 5 4.5 11 8 17c1.8 3 3.2 4.4 4 5 0.8-0.6 2.2-2 4-5 3.5-6 1.5-12-4-15Z'

const tints = ['var(--rose)', 'var(--accent)', 'var(--gold)']

const smallPetals = Array.from({ length: 10 }, (_, i) => ({
  id: `s${i}`,
  left: Math.random() * 100,
  size: 11 + Math.random() * 16,
  duration: 16 + Math.random() * 14,
  delay: -Math.random() * 28,
  sway: 3.5 + Math.random() * 3,
  rotate: Math.random() * 360,
  opacity: 0.16 + Math.random() * 0.2,
  tint: tints[i % tints.length],
  blur: false,
  spin: 9 + Math.random() * 8,
}))

const bigPetals = Array.from({ length: 3 }, (_, i) => ({
  id: `b${i}`,
  left: 10 + Math.random() * 80,
  size: 34 + Math.random() * 26,
  duration: 26 + Math.random() * 12,
  delay: -Math.random() * 30,
  sway: 5 + Math.random() * 3,
  rotate: Math.random() * 360,
  opacity: 0.1,
  tint: tints[i % tints.length],
  blur: true,
  spin: 16 + Math.random() * 10,
}))

const petals = [...smallPetals, ...bigPetals]
</script>

<template>
  <div class="petals" aria-hidden="true">
    <div
      v-for="petal in petals"
      :key="petal.id"
      class="petals__item"
      :class="{ 'petals__item--big': petal.blur }"
      :style="{
        left: `${petal.left}%`,
        width: `${petal.size}px`,
        height: `${petal.size}px`,
        animationDuration: `${petal.duration}s`,
        animationDelay: `${petal.delay}s`,
      }"
    >
      <div
        class="petals__sway"
        :style="{
          animationDuration: `${petal.sway}s`,
          animationDelay: `${petal.delay}s`,
        }"
      >
        <svg
          viewBox="0 0 24 24"
          class="petals__svg"
          :style="{
            opacity: petal.opacity,
            animationDuration: `${petal.spin}s`,
            animationDelay: `${petal.delay}s`,
          }"
        >
          <path
            :d="PETAL"
            :fill="petal.tint"
            transform-origin="12 12"
            :transform="`rotate(${petal.rotate})`"
          />
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.petals {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}

.petals__item {
  position: absolute;
  top: -16vh;
  animation: petalFall linear infinite;
  will-change: transform;
}

.petals__item--big {
  top: -20vh;
  filter: blur(0.6px);
}

.petals__sway {
  width: 100%;
  height: 100%;
  animation: petalSway ease-in-out infinite alternate;
  will-change: transform;
}

.petals__svg {
  display: block;
  width: 100%;
  height: 100%;
  animation: petalSpin linear infinite;
  transform-origin: center;
}

@keyframes petalFall {
  to { transform: translateY(128vh); }
}

@keyframes petalSway {
  from { transform: translateX(-14px) rotate(-6deg); }
  to { transform: translateX(14px) rotate(6deg); }
}

@keyframes petalSpin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .petals {
    display: none;
  }
}
</style>
