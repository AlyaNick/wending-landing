<script setup>

defineProps({

  num: { type: String, required: true },

  label: { type: String, required: true },

  title: { type: String, required: true },

  accent: { type: String, default: '' },

  align: { type: String, default: 'center' },

})

</script>



<template>

  <header class="section-header" :class="`section-header--${align}`">

    <p class="section-header__eyebrow">{{ num }} — {{ label }}</p>

    <h2 class="section-header__title">

      <template v-if="accent">

        {{ title }} <span class="section-header__accent">{{ accent }}</span>

      </template>

      <template v-else>{{ title }}</template>

    </h2>

  </header>

</template>



<style scoped>

.section-header {

  margin-bottom: clamp(1.5rem, 3vw, 2rem);

}



.section-header--center {

  text-align: center;

  max-width: 640px;

  margin-left: auto;

  margin-right: auto;

}



.section-header--left {

  text-align: left;

  max-width: 640px;

}



.section-header__eyebrow {

  font-size: 12px;

  letter-spacing: 0.34em;

  text-transform: uppercase;

  font-weight: 600;

  color: var(--eyebrow);

  margin: 0 0 0.75rem;

}



.section-header__title {

  margin: 0;

  font-family: var(--font-serif);

  font-weight: 500;

  font-size: clamp(1.65rem, 3.8vw, 2.65rem);

  line-height: 1.08;

  letter-spacing: -0.015em;

  color: var(--ink);

}



.section-header__accent {

  display: block;

  font-style: italic;

  color: var(--accent);

  margin-top: 0.06em;

}

</style>

