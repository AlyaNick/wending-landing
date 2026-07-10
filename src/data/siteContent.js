export const wedding = {
  date: '05 · 09 · 2026',
  city: 'Бобруйск',
  dateFull: '5 сентября 2026',
  time: '15:30',
  hashtag: '#МаксимИАлександра2026',
}

function yandexMapEmbed({ query, lon, lat, zoom = 17 } = {}) {
  if (lon != null && lat != null) {
    const point = `${lon},${lat}`
    return `https://yandex.ru/map-widget/v1/?ll=${encodeURIComponent(point)}&z=${zoom}&l=map&pt=${encodeURIComponent(`${point},pm2rdm`)}&lang=ru_RU`
  }
  return `https://yandex.ru/map-widget/v1/?text=${encodeURIComponent(query)}&z=16&l=map&lang=ru_RU`
}

function yandexRoute(query, coords) {
  if (coords?.lat != null && coords?.lon != null) {
    return `https://yandex.ru/maps/?rtext=~${coords.lat},${coords.lon}&rtt=auto`
  }
  return `https://yandex.ru/maps/?rtext=~${encodeURIComponent(query)}&rtt=auto`
}

export const venues = [
  {
    step: '01',
    title: 'Выкуп невесты',
    time: 'время уточняйте',
    address: 'ул. Горького 38Г, кв. 30',
    note: 'Присутствие по желанию',
    optional: true,
    mapQuery: 'Бобруйск, ул. Горького 38Г',
  },
  {
    step: '02',
    title: 'ЗАГС',
    time: '15:30',
    highlightTime: true,
    address: 'Социалистическая ул., 94',
    mapQuery: 'Бобруйск, Социалистическая ул. 94',
  },
  {
    step: '03',
    title: 'Банкет «Атмосфера»',
    time: 'после регистрации',
    address: 'Социалистическая ул., 197, корп. 1',
    note: 'Здесь продолжим праздник — еда, танцы и тосты',
    main: true,
    mapQuery: 'Бобруйск, Социалистическая ул. 197, корп. 1',
    coords: { lat: 53.152997, lon: 29.242649 },
  },
]

export const location = {
  name: 'Банкет «Атмосфера»',
  address: 'Социалистическая ул., 197, корп. 1',
  city: 'Бобруйск · Беларусь',
  coords: { lat: 53.152997, lon: 29.242649 },
  mapUrl: yandexMapEmbed({ lon: 29.242649, lat: 53.152997, zoom: 17 }),
  routeUrl: yandexRoute('Бобруйск, Социалистическая ул. 197, корп. 1', { lat: 53.152997, lon: 29.242649 }),
}

venues.forEach((venue) => {
  venue.routeUrl = yandexRoute(venue.mapQuery, venue.coords)
})

// Иллюстрации: /public/example/ — hero и scene; /public/photos/ — остальное
const ex = (name) => `/example/${name}`
const ph = (name) => `/photos/${name}`

export const heroPhoto = {
  src: ex('story-royal.png'),
  alt: 'Максим и Александра',
}

export const aboutPhoto = {
  src: ph('about.png'),
  alt: 'Максим делает предложение Александре в Венеции',
}

export const about = {
  eyebrow: '02 — о нас',
  title: 'Семь лет знакомы — и всё только',
  titleAccent: 'начинается.',
  paragraphs: [
    'Нам по двадцать два. Мы знаем друг друга уже семь лет, четыре из них — вместе. Три года Максим упрямо добивался Александры — и зимой, после ночных прогулок по чужому городу, куда нас свела практика, мы наконец перестали делать вид, что это просто совпадение.',
    'Потом были общие будни программистов, общий код и общие планы. Максим уехал служить на два года — мы пережили расстояние. Он вернулся — и с тех пор мы всегда рядом.',
    '5 сентября скажем «да» вслух, при свидетелях. Без лишнего пафоса, но по-настоящему — и очень хотим, чтобы среди них были именно вы.',
  ],
  sign: '— Максим и Александра',
}

export const scene = {
  eyebrow: 'про нас двоих',
  quoteBefore: 'Нашли гриб… или он',
  quoteAccent: 'нашёл нас?',
  image: ex('story-mushroom.png'),
  alt: 'Максим и Александра в лесу',
}

export const rulesSection = {
  eyebrow: '03 — важные мелочи',
  title: 'Пара просьб, чтобы всем было',
  titleAccent: 'хорошо.',
}

export const rulesPhoto = {
  src: ph('rules-paris.png'),
  alt: 'Невеста в Париже — иллюстрация',
}

export const rsvpSection = {
  eyebrow: '04 — подтверждение',
  title: 'Придёте?',
  titleAccent: 'Очень на это надеемся.',
  text: 'Заполните карточку своего семейства — так мы поймём, сколько вас, чем угостить и где посадить, чтобы вечер удался.',
  cta: 'Заполнить приглашение',
}

export const rsvpPhoto = {
  src: ph('rsvp.png'),
  alt: 'Максим и Александра на море',
}

export const rules = [
  {
    num: '01',
    tag: 'дресс-код',
    text: 'Белый — только невесте. Выберите любой другой цвет.',
  },
  {
    num: '02',
    tag: 'вместо цветов',
    text: 'Пожалуйста, не дарите нам цветы. Если захочется порадовать — лучше шоколадку с добрыми пожеланиями.',
  },
  {
    num: '03',
    tag: 'главное',
    text: 'Приходите радоваться, участвовать во всём — с хорошим настроением.',
  },
]

export const storiesSection = {
  eyebrow: '05 — мини-хроники',
  title: 'Как всё это докатилось до',
  titleAccent: 'свадьбы.',
}

export const stories = [
  {
    num: '01',
    tag: 'три года терпения',
    image: ph('story-folk.png'),
    title: 'Три года и одна роза',
    text: 'Три года Максим добивался моего внимания — терпеливо, настойчиво и с розой, как на этой картинке. Я делала вид, что ещё думаю. Он не сдавался. Спойлер: в итоге сказала «да» — и до сих пор смеёмся, что уговаривать пришлось целых три года.',
  },
  {
    num: '02',
    tag: 'стройка',
    image: ph('story-pyramid.png'),
    title: 'Споры на стройке',
    text: 'Максим уже рисовал планы и говорил: «Вот тут будет идеально». Александра смотрела на чертёж и не соглашалась. Спорили, как на настоящей стройке — а стройка, если честно, страшная штука. Тогда они ещё не знали, что именно их ждёт впереди.',
  },
  { num: '03', tag: 'гастротур', image: ph('story-shawarma.png'), title: 'Шаурма, которая нас сплотила', text: 'Первое серьёзное решение как пары: одна большая шаурма на двоих или две поменьше. Взяли одну гигантскую — и поняли, что делить последний кусок мы не готовы даже в браке. Теперь заказываем по одной. Мир, дружба, сытость.' },
  { num: '04', tag: 'голубых кровей', image: ph('story-royal.png'), title: 'Он влюбился с первого взгляда', text: 'Максим уверяет, что в тот вечер Александра выглядела как настоящая царица. Судя по глазам-сердечкам и слегка отвисшей челюсти — так и было. Он до сих пор смотрит на неё примерно так же. Мы решили это увековечить.' },
  {
    num: '05',
    tag: 'с детства',
    image: ph('story-bag.png'),
    title: 'Саша выросла — пакетик остался',
    text: 'В детстве Саша ходила с розовым пакетиком: формочки для песочницы, лопатка — и ни с кем не делилась. Выросла, а привычка та же. Пакетик по-прежнему розовый, только вместо формочек теперь Максим. Делиться не собирается. Он уже смирился.',
  },
  { num: '06', tag: 'электричка', image: ph('story-cards.png'), title: 'Дурак на весь вагон', text: 'В электричке заняться нечем — достали карты. Александра выиграла шесть партий подряд, Максим требовал реванш до самой конечной. Реванша он ждёт до сих пор. Свадьбу назначили, а счёт в картах — всё ещё нет.' },
  {
    num: '07',
    tag: 'дело закрыто',
    image: ph('story-mugshot.png'),
    title: 'Попались — приговор ЗАГС',
    text: 'Доказательства были неопровержимы: срок годности холостяка истёк, Максим попался с улыбкой, Александра уже держала табличку «Жениться!». Приговор — регистрация. Обжалованию не подлежит. Свидание назначено на 5 сентября.',
  },
  {
    num: '08',
    tag: 'без блефа',
    image: ph('story-cards-reveal.png'),
    title: 'Наконец можно вскрыть карты',
    text: 'Долго можно было притворяться, что всё просто и прилично. Потом настал момент честно вскрыть карты: лес, огоньки, котёл у избушки — и Саша совсем не в привычной роли.',
  },
  {
    num: '09',
    tag: 'пани государыня',
    image: ph('story-kremlin.png'),
    title: 'Спасибо, пани государыня',
    text: 'Любим делать друг другу одолжения — от чая до мелочей. И всегда со словами: «спасибо, пани государыня». Не для красоты, а потому что друг другу правда приятно.',
  },
]

export const gallery = [
  { src: ph('hero.png'), aspect: '3 / 4', rotate: -2 },
  { src: ph('about.png'), aspect: '4 / 5', rotate: 1.6 },
  { src: ph('scene.png'), aspect: '3 / 4', rotate: -1.4 },
  { src: ph('story-shawarma.png'), aspect: '4 / 5', rotate: 1.8 },
  { src: ph('story-royal.png'), aspect: '3 / 4', rotate: -1.6 },
  { src: ph('story-code.png'), aspect: '4 / 5', rotate: 1.2 },
  { src: ph('story-cards.png'), aspect: '3 / 4', rotate: -1.2 },
  { src: ph('gallery-01.png'), aspect: '4 / 5', rotate: 1.4 },
  { src: ph('gallery-02.png'), aspect: '3 / 4', rotate: -1.8 },
  { src: ph('gallery-03.png'), aspect: '4 / 5', rotate: 1 },
  { src: ph('gallery-04.png'), aspect: '3 / 4', rotate: -1 },
  { src: ph('gallery-05.png'), aspect: '4 / 5', rotate: 1.6 },
  { src: ph('gallery-06.png'), aspect: '1 / 1', rotate: -1.4 },
  { src: ph('gallery-07.png'), aspect: '3 / 4', rotate: 1.8 },
  { src: ph('gallery-08.png'), aspect: '4 / 5', rotate: -1.6 },
]
