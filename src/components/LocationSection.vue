<script setup>

import SectionHeader from './SectionHeader.vue'

import { location, venues } from '../data/siteContent.js'

</script>



<template>

  <section id="location" class="location section-screen">

    <div class="location__inner section-screen__inner reveal">

      <div class="location__grid">

        <div class="location__info">

          <SectionHeader

            num="06"

            label="как добраться"

            title="Маршрут дня"

            align="left"

          />



          <ol class="location__venues">

            <li v-for="venue in venues" :key="venue.step">

              <a

                class="location__venue"

                :class="{

                  'location__venue--main': venue.main,

                  'location__venue--optional': venue.optional,

                }"

                :href="venue.routeUrl"

                target="_blank"

                rel="noopener noreferrer"

              >

                <span class="location__step">{{ venue.step }}</span>

                <p class="location__venue-title">{{ venue.title }}</p>

                <p

                  class="location__venue-time"

                  :class="{ 'location__venue-time--highlight': venue.highlightTime }"

                >{{ venue.time }}</p>

                <p class="location__venue-address">{{ venue.address }}</p>

                <p

                  v-if="venue.note"

                  class="location__venue-note"

                  :class="{ 'location__venue-note--accent': venue.optional || venue.main }"

                >{{ venue.note }}</p>

              </a>

            </li>

          </ol>

        </div>



        <div class="location__map editorial-frame">

          <p class="location__map-label">{{ location.name }}</p>

          <iframe

            title="Яндекс Карта — банкет"

            :src="location.mapUrl"

            loading="lazy"

            referrerpolicy="no-referrer-when-downgrade"

          />

        </div>

      </div>

    </div>

  </section>

</template>



<style scoped>

.location {

  position: relative;

  overflow: hidden;

  padding-top: clamp(2.5rem, 6vw, 5rem);

  padding-bottom: clamp(2.5rem, 6vw, 5rem);

  color: var(--on-dark);

  background:

    radial-gradient(90% 40% at 15% 0%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 58%),

    linear-gradient(165deg, var(--leaf) 0%, color-mix(in srgb, var(--accent) 80%, var(--rose)) 55%, var(--accent) 100%);

}



.location::before {

  content: '';

  position: absolute;

  inset: -15%;

  z-index: 0;

  pointer-events: none;

  background:

    radial-gradient(46% 26% at 26% 14%, color-mix(in srgb, var(--rose) 46%, transparent), transparent 68%),

    radial-gradient(52% 30% at 78% 62%, color-mix(in srgb, var(--gold) 22%, transparent), transparent 70%),

    radial-gradient(48% 26% at 18% 88%, color-mix(in srgb, var(--rose) 34%, transparent), transparent 70%);

  animation: locationGlow 18s ease-in-out infinite alternate;

  will-change: transform, opacity;

}



@keyframes locationGlow {

  from { transform: translate3d(-1.5%, -1.5%, 0) scale(1); opacity: 0.8; }

  to { transform: translate3d(1.5%, 1.5%, 0) scale(1.06); opacity: 1; }

}



@media (prefers-reduced-motion: reduce) {

  .location::before {

    animation: none;

  }

}



.location__inner {

  position: relative;

  z-index: 1;

}



.location__info :deep(.section-header__eyebrow) {

  color: color-mix(in srgb, var(--gold) 82%, var(--on-dark));

}



.location__info :deep(.section-header__title) {

  color: var(--on-dark);

}



.location__grid {

  display: grid;

  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));

  gap: clamp(30px, 4vw, 56px);

  align-items: stretch;

}



.location__info {

  display: flex;

  flex-direction: column;

}



.location__info :deep(.section-header) {

  margin-bottom: clamp(1.5rem, 3vw, 2rem);

}



.location__info :deep(.section-header__title) {

  font-size: clamp(2rem, 6vw, 4.2rem);

}



.location__venues {

  list-style: none;

  margin: 0;

  padding: 0;

  display: flex;

  flex-direction: column;

  gap: 2px;

  background: color-mix(in srgb, var(--on-dark) 26%, transparent);

  border: 1px solid color-mix(in srgb, var(--on-dark) 26%, transparent);

}



.location__venues li {

  list-style: none;

}



.location__venue {

  display: grid;

  grid-template-columns: auto 1fr auto;

  grid-template-rows: auto auto auto;

  align-items: center;

  column-gap: 0.75rem;

  row-gap: 0.3rem;

  padding: clamp(18px, 2.5vw, 24px);

  background: var(--paper);

  text-decoration: none;

  color: inherit;

  transition: transform 0.3s ease, box-shadow 0.3s ease;

  z-index: 1;

  position: relative;

}



.location__venue:hover {

  transform: translateY(-4px);

  box-shadow: 0 20px 40px -24px rgba(120, 60, 78, 0.35);

  z-index: 2;

}



.location__venue--main {

  background: color-mix(in srgb, var(--gold) 8%, var(--paper));

}



.location__step {

  grid-column: 1;

  grid-row: 1;

  font-family: var(--font-serif);

  font-size: clamp(1.75rem, 4vw, 2.1rem);

  line-height: 1;

  color: var(--gold);

  align-self: center;

}



.location__venue-title {

  grid-column: 2;

  grid-row: 1;

  margin: 0;

  font-family: var(--font-serif);

  font-size: clamp(1.05rem, 2.5vw, 1.35rem);

  font-weight: 600;

  color: var(--ink);

  line-height: 1.15;

  align-self: center;

}



.location__venue-time {

  grid-column: 3;

  grid-row: 1;

  margin: 0;

  font-size: clamp(0.78rem, 2vw, 0.88rem);

  font-weight: 500;

  letter-spacing: 0.06em;

  color: var(--soft);

  white-space: nowrap;

  align-self: center;

}



.location__venue-time--highlight {

  font-family: var(--font-sans);

  font-size: clamp(0.95rem, 2.2vw, 1.05rem);

  font-weight: 700;

  letter-spacing: 0.08em;

  color: var(--accent);

  background: color-mix(in srgb, var(--gold) 22%, transparent);

  padding: 0.3rem 0.75rem;

  border-radius: 100px;

  border: 1px solid color-mix(in srgb, var(--gold) 45%, transparent);

}



.location__venue-address {

  grid-column: 2 / 4;

  grid-row: 2;

  margin: 0;

  font-size: clamp(0.92rem, 2vw, 1rem);

  line-height: 1.4;

  color: var(--ink);

  font-weight: 500;

}



.location__venue-note {

  grid-column: 2 / 4;

  grid-row: 3;

  margin: 0;

  font-size: 0.82rem;

  line-height: 1.45;

  color: var(--soft);

}



.location__venue-note--accent {

  font-size: 10px;

  font-weight: 600;

  letter-spacing: 0.24em;

  text-transform: uppercase;

  color: var(--gold);

}



.location__map {

  transform: rotate(1.4deg);

  display: flex;

  flex-direction: column;

  min-height: min(420px, 70vw);

  aspect-ratio: 1 / 1;

}



.location__map-label {

  margin: 0;

  padding: 0.65rem 1rem;

  font-size: 10px;

  letter-spacing: 0.26em;

  text-transform: uppercase;

  color: var(--gold);

  background: var(--paper);

  border-bottom: 1px solid var(--line);

  flex-shrink: 0;

}



.location__map iframe {

  width: 100%;

  flex: 1;

  min-height: 0;

  border: 0;

  filter: grayscale(0.32) contrast(1.04);

}



@media (min-width: 1024px) {

  .location__grid {

    grid-template-columns: 1fr 1fr;

    align-items: stretch;

  }



  .location__map {

    min-height: 0;

    height: 100%;

  }

}

</style>

