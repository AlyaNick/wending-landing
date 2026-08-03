<script setup>
import { ref } from 'vue'
import PageBackdrop from './components/PageBackdrop.vue'
import ScrollProgress from './components/ScrollProgress.vue'
import FloatingPetals from './components/FloatingPetals.vue'
import AppNav from './components/AppNav.vue'
import HeroSection from './components/HeroSection.vue'
import AboutSection from './components/AboutSection.vue'
import SceneSection from './components/SceneSection.vue'
import RulesSection from './components/RulesSection.vue'
import RsvpBand from './components/RsvpBand.vue'
import StoriesCarousel from './components/StoriesCarousel.vue'
import LocationSection from './components/LocationSection.vue'
import GallerySection from './components/GallerySection.vue'
import RsvpModal from './components/RsvpModal.vue'
import { useScrollReveal } from './composables/useScrollReveal.js'
import { wedding } from './data/siteContent.js'

useScrollReveal()

const rsvpOpen = ref(false)
</script>

<template>
  <PageBackdrop />
  <ScrollProgress />
  <FloatingPetals />
  <AppNav />

  <main>
    <HeroSection />
    <AboutSection />
    <SceneSection />
    <RulesSection />
    <RsvpBand @open="rsvpOpen = true" />
    <StoriesCarousel />
    <LocationSection />
    <GallerySection />
  </main>

  <footer class="footer">
    <p class="footer__names">
      Максим <span class="footer__amp">&amp;</span> Александра
    </p>
    <p class="footer__date">{{ wedding.date }} — {{ wedding.city }}</p>
    <div class="footer__line"></div>
    <p class="footer__copy">Сделано с любовью · до встречи 5 сентября</p>
  </footer>

  <RsvpModal :open="rsvpOpen" @close="rsvpOpen = false" />
</template>

<style scoped>
.footer {
  text-align: center;
  background:
    radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--gold) 20%, transparent), transparent 60%),
    var(--accent);
  color: var(--on-dark);
  position: relative;
  padding:
    clamp(4.5rem, 11vw, 8.75rem)
    var(--page-gutter)
    calc(clamp(2.75rem, 7vw, 4.5rem) + var(--safe-bottom));
}

.footer__names {
  font-family: var(--font-serif);
  font-size: clamp(2.5rem, 9vw, 5.375rem);
  line-height: 1;
  font-weight: 500;
}

.footer__amp {
  font-style: italic;
  color: var(--gold);
}

.footer__date {
  margin-top: 22px;
  font-size: 13px;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  opacity: 0.8;
}

.footer__line {
  margin: 44px auto 0;
  height: 1px;
  width: 60px;
  background: rgba(246, 241, 230, 0.34);
}

.footer__copy {
  margin-top: 26px;
  font-size: 11px;
  letter-spacing: 0.14em;
  opacity: 0.6;
}
</style>
