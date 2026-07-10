<script setup>
const LEAF_SVG = 'M12 2C6 7 4 12 6 17c1 3.2 4 5 6 5s5-1.8 6-5c2-5 0-10-6-15Z'

const smallLeaves = Array.from({ length: 16 }, (_, i) => ({
  id: `s${i}`,
  left: Math.random() * 100,
  size: 12 + Math.random() * 20,
  duration: 10 + Math.random() * 13,
  delay: -Math.random() * 22,
  sway: 3 + Math.random() * 4,
  rotate: Math.random() * 360,
  opacity: 0.16 + Math.random() * 0.22,
  blur: false,
  spin: false,
}))

const bigLeaves = Array.from({ length: 3 }, (_, i) => ({
  id: `b${i}`,
  left: 8 + Math.random() * 84,
  size: 54 + Math.random() * 40,
  duration: 20 + Math.random() * 12,
  delay: -Math.random() * 26,
  sway: 5 + Math.random() * 3,
  rotate: 0,
  opacity: 0.13,
  blur: true,
  spin: 14 + Math.random() * 10,
}))

const leaves = [...smallLeaves, ...bigLeaves]
</script>

<template>
  <div class="falling-leaves" aria-hidden="true">
    <div
      v-for="leaf in leaves"
      :key="leaf.id"
      class="falling-leaves__item"
      :class="{ 'falling-leaves__item--big': leaf.blur }"
      :style="{
        left: `${leaf.left}%`,
        width: `${leaf.size}px`,
        height: `${leaf.size}px`,
        animationDuration: `${leaf.duration}s`,
        animationDelay: `${leaf.delay}s`,
      }"
    >
      <div
        class="falling-leaves__sway"
        :style="{
          animationDuration: `${leaf.sway}s`,
          animationDelay: `${leaf.delay}s`,
        }"
      >
        <svg
          viewBox="0 0 24 24"
          class="falling-leaves__svg"
          :class="{ 'falling-leaves__svg--spin': leaf.spin }"
          :style="{
            transform: leaf.rotate ? `rotate(${leaf.rotate}deg)` : undefined,
            opacity: leaf.opacity,
            animationDuration: leaf.spin ? `${leaf.spin}s` : undefined,
            animationDelay: leaf.spin ? `${leaf.delay}s` : undefined,
          }"
        >
          <path :d="LEAF_SVG" fill="var(--leaf)" />
          <path
            d="M12 4v15"
            stroke="color-mix(in srgb, var(--leaf) 55%, black)"
            stroke-width="0.7"
            fill="none"
          />
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.falling-leaves {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}

.falling-leaves__item {
  position: absolute;
  top: -14vh;
  animation: leafFall linear infinite;
  will-change: transform;
}

.falling-leaves__item--big {
  top: -18vh;
  filter: blur(0.4px);
}

.falling-leaves__sway {
  width: 100%;
  height: 100%;
  animation: leafSway ease-in-out infinite alternate;
  will-change: transform;
}

.falling-leaves__svg {
  display: block;
  width: 100%;
  height: 100%;
}

.falling-leaves__svg--spin {
  animation: leafSpin linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .falling-leaves {
    display: none;
  }
}
</style>
