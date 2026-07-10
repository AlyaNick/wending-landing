<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const progress = ref(0)

function onScroll() {
  const doc = document.documentElement
  const scrollTop = doc.scrollTop || document.body.scrollTop
  const scrollHeight = doc.scrollHeight - doc.clientHeight
  progress.value = scrollHeight > 0 ? scrollTop / scrollHeight : 0
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div
    class="scroll-progress"
    aria-hidden="true"
    :style="{ transform: `scaleX(${progress})` }"
  />
</template>

<style scoped>
.scroll-progress {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  width: 100%;
  z-index: 50;
  transform-origin: 0 50%;
  background: linear-gradient(
    90deg,
    var(--gold),
    color-mix(in srgb, var(--gold) 60%, var(--accent))
  );
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .scroll-progress {
    display: none;
  }
}
</style>
