<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'

const links = [
  { id: 'hero', label: 'Главная' },
  { id: 'about', label: 'О нас' },
  { id: 'rules', label: 'Детали' },
  { id: 'rsvp', label: 'RSVP' },
  { id: 'stories', label: 'История' },
  { id: 'location', label: 'Место' },
]

const activeId = ref('hero')
const isOpen = ref(false)
const isScrolled = ref(false)
const isHeroNav = ref(true)

watch(isOpen, (open) => {
  document.body.classList.toggle('nav-open', open)
})

function scrollTo(id) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
    activeId.value = id
    isOpen.value = false
  }
}

function onScroll() {
  isScrolled.value = window.scrollY > 48
  isHeroNav.value = window.scrollY < window.innerHeight * 0.65

  const scrollY = window.scrollY + 100
  for (let i = links.length - 1; i >= 0; i--) {
    const el = document.getElementById(links[i].id)
    if (el && el.offsetTop <= scrollY) {
      activeId.value = links[i].id
      break
    }
  }
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  document.body.classList.remove('nav-open')
})
</script>

<template>
  <nav
    class="nav"
    :class="{
      'nav--open': isOpen,
      'nav--scrolled': isScrolled,
      'nav--hero': isHeroNav && !isScrolled && !isOpen,
    }"
  >
    <div class="nav__bar">
      <a class="nav__brand" href="#hero" @click.prevent="scrollTo('hero')">
        М <span class="nav__brand-amp">&amp;</span> А
      </a>

      <ul id="nav-menu" class="nav__list nav__list--desktop">
        <li v-for="link in links" :key="link.id">
          <button
            class="nav__link"
            :class="{ 'nav__link--active': activeId === link.id }"
            @click="scrollTo(link.id)"
          >
            {{ link.label }}
          </button>
        </li>
      </ul>

      <button
        class="nav__burger"
        type="button"
        :aria-expanded="isOpen"
        aria-controls="nav-drawer"
        aria-label="Меню"
        @click="isOpen = !isOpen"
      >
        <span></span>
        <span></span>
      </button>
    </div>

    <Transition name="nav-drawer">
      <div v-if="isOpen" id="nav-drawer" class="nav__drawer">
        <ul class="nav__list nav__list--mobile">
          <li v-for="link in links" :key="`m-${link.id}`">
            <button
              class="nav__link nav__link--mobile"
              :class="{ 'nav__link--active': activeId === link.id }"
              @click="scrollTo(link.id)"
            >
              {{ link.label }}
            </button>
          </li>
        </ul>
      </div>
    </Transition>
  </nav>
</template>

<style scoped>
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  pointer-events: none;
}

.nav__bar {
  pointer-events: auto;
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  height: calc(var(--nav-height) + var(--safe-top));
  padding: var(--safe-top) var(--page-gutter) 0;
  background: transparent;
  transition: background var(--transition), box-shadow var(--transition);
}

.nav--hero .nav__bar {
  background: transparent;
}

.nav--scrolled .nav__bar,
.nav--open .nav__bar {
  background: var(--paper);
  box-shadow: 0 1px 0 var(--line);
}

.nav--hero:not(.nav--open) .nav__brand {
  color: var(--on-dark);
  text-shadow: 0 1px 12px rgba(74, 38, 52, 0.55);
}

.nav--hero:not(.nav--open) .nav__brand-amp {
  color: var(--gold);
}

.nav--hero:not(.nav--open) .nav__link {
  color: rgba(253, 238, 240, 0.88);
}

.nav--hero:not(.nav--open) .nav__burger span {
  background: var(--on-dark);
}

.nav--scrolled .nav__brand,
.nav--open .nav__brand {
  color: var(--soft);
  text-shadow: none;
}

.nav--scrolled .nav__brand-amp,
.nav--open .nav__brand-amp {
  color: var(--gold);
}

.nav--scrolled .nav__link,
.nav--open .nav__link {
  color: var(--soft);
  text-shadow: none;
}

.nav--scrolled .nav__burger span,
.nav--open .nav__burger span {
  background: var(--accent);
}

.nav__brand {
  font-family: var(--font-serif);
  font-size: 18px;
  letter-spacing: 0.14em;
  color: var(--ink);
  text-decoration: none;
  height: var(--nav-height);
  display: flex;
  align-items: center;
  transition: color var(--transition);
}

.nav__brand-amp {
  font-style: normal;
  color: var(--gold);
}

.nav__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav__list--desktop {
  display: flex;
  gap: 0.05rem;
  flex-wrap: nowrap;
  justify-content: flex-end;
}

.nav__link {
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.35rem 0.7rem;
  height: var(--nav-height);
  color: var(--soft);
  transition: color var(--transition);
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav__link--active,
.nav__link:hover {
  color: var(--accent);
}

.nav__burger {
  display: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  width: 40px;
  height: var(--nav-height);
  flex-shrink: 0;
}

.nav__burger span {
  display: block;
  width: 20px;
  height: 2px;
  background: var(--accent);
  border-radius: 2px;
  transition: transform 0.25s ease, background var(--transition);
}

.nav--open .nav__burger span:first-child {
  transform: translateY(4px) rotate(45deg);
}

.nav--open .nav__burger span:last-child {
  transform: translateY(-4px) rotate(-45deg);
}

.nav__drawer {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  z-index: 1;
  background: var(--paper);
  padding:
    calc(var(--nav-height) + var(--safe-top) + 0.75rem)
    var(--page-gutter)
    calc(1.25rem + var(--safe-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
}

.nav__list--mobile {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.nav__link--mobile {
  width: 100%;
  height: auto;
  min-height: 48px;
  font-size: 0.9375rem;
  letter-spacing: 0.08em;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  color: var(--soft) !important;
  justify-content: flex-start;
}

.nav__link--mobile.nav__link--active {
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  color: var(--accent) !important;
}

.nav-drawer-enter-active,
.nav-drawer-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.nav-drawer-enter-from,
.nav-drawer-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 900px) {
  .nav__list--desktop {
    display: none;
  }

  .nav__burger {
    display: flex;
  }
}

@media (min-width: 901px) {
  .nav__drawer {
    display: none;
  }
}
</style>
