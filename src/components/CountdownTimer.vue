<script setup>
import { computed } from 'vue'
import { useCountdown } from '../composables/useCountdown'

defineProps({
  unified: { type: Boolean, default: false },
})

const targetDate = new Date('2026-09-05T15:30:00')
const { days, hours, minutes, seconds, isFinished } = useCountdown(targetDate)

const units = computed(() => [
  { value: days.value, label: 'дней' },
  { value: hours.value, label: 'часов' },
  { value: minutes.value, label: 'минут' },
  { value: seconds.value, label: 'секунд' },
])
</script>

<template>
  <div class="countdown">
    <p v-if="isFinished" class="countdown__done">Мы уже женимся!</p>

    <div v-else class="countdown__row" :class="{ 'countdown__row--unified': unified }">
      <template v-if="unified">
        <div v-for="unit in units" :key="unit.label" class="countdown__unit">
          <span class="countdown__number">{{ String(unit.value).padStart(2, '0') }}</span>
          <span class="countdown__caption">{{ unit.label }}</span>
        </div>
      </template>
      <template v-else>
        <template v-for="(unit, i) in units" :key="unit.label">
          <div class="countdown__unit">
            <span class="countdown__number">{{ String(unit.value).padStart(2, '0') }}</span>
            <span class="countdown__caption">{{ unit.label }}</span>
          </div>
          <span v-if="i < units.length - 1" class="countdown__sep" aria-hidden="true"></span>
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
.countdown {
  margin-top: clamp(1.75rem, 5vw, 2.75rem);
}

.countdown__row {
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: clamp(0.5rem, 3vw, 1.75rem);
}

.countdown__unit {
  text-align: center;
  min-width: clamp(52px, 14vw, 72px);
}

.countdown__sep {
  width: 1px;
  background: currentColor;
  opacity: 0.28;
  align-self: stretch;
  margin: 0.25rem 0;
}

.countdown__number {
  display: block;
  font-family: var(--font-serif);
  font-size: clamp(1.75rem, 7vw, 3.5rem);
  font-weight: 500;
  line-height: 1;
  color: inherit;
}

.countdown__caption {
  display: block;
  margin-top: 0.5rem;
  font-size: clamp(0.55rem, 2vw, 0.65rem);
  letter-spacing: 0.22em;
  text-transform: uppercase;
  opacity: 0.78;
}

.countdown__done {
  font-family: var(--font-serif);
  font-size: clamp(1.25rem, 4vw, 1.75rem);
  font-style: italic;
}

.countdown__row--unified {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  width: 100%;
  max-width: 100%;
  padding: clamp(0.85rem, 2.5cqi, 1.35rem) clamp(0.5rem, 1.5cqi, 0.85rem);
  border-radius: 16px;
  background: color-mix(in srgb, var(--gold) 10%, rgba(255, 255, 255, 0.06));
  border: 1px solid color-mix(in srgb, var(--gold) 42%, transparent);
  box-shadow:
    0 10px 28px -14px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.countdown__row--unified .countdown__unit {
  min-width: 0;
  padding: clamp(0.35rem, 1cqi, 0.65rem) clamp(0.25rem, 0.8cqi, 0.45rem);
}

.countdown__row--unified .countdown__unit:not(:last-child) {
  border-right: 1px solid color-mix(in srgb, var(--gold) 32%, transparent);
}

@media (max-width: 480px) {
  .countdown__row--unified {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    padding: 0.65rem 0.3rem;
  }

  .countdown__row--unified .countdown__unit {
    padding: 0.2rem 0.1rem;
  }

  .countdown__row--unified .countdown__caption {
    letter-spacing: 0.06em;
    margin-top: 0.3rem;
  }
}
</style>
