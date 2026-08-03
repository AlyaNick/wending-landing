<template>
  <div class="page-backdrop" aria-hidden="true">
    <div class="page-backdrop__gradient"></div>
    <div class="page-backdrop__noise"></div>
  </div>
</template>

<style scoped>
.page-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.page-backdrop__gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(120% 78% at 50% -12%, color-mix(in srgb, var(--gold) 18%, transparent), transparent 58%),
    radial-gradient(110% 62% at 88% 108%, color-mix(in srgb, var(--accent) 15%, transparent), transparent 55%),
    linear-gradient(180deg, var(--bg), var(--bg2));
}

.page-backdrop__noise {
  position: absolute;
  inset: 0;
  opacity: 0.28;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E");
  background-size: 210px;
}
</style>
