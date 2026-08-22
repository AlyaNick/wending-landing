import { onMounted, onUnmounted } from 'vue'

export function useScrollReveal(selector = '.reveal') {
  let observer = null

  onMounted(() => {
    const elements = document.querySelectorAll(selector)
    if (!elements.length) return

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      // threshold строго 0: блок показывается, как только в кадр попал любой
      // его край. С долей вроде 0.12 высокие блоки (галерея в одну колонку
      // на телефоне выше экрана) не набирали нужный процент и не появлялись.
      { threshold: 0, rootMargin: '0px 0px -40px 0px' },
    )

    elements.forEach((el) => observer.observe(el))
  })

  onUnmounted(() => observer?.disconnect())
}
