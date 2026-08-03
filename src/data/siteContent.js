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

// Все иллюстрации лежат в /public/photos/ и названы по смыслу:
// hero-* и <секция>-* — картинки секций, story-NN-* — хроники, gallery-NN-* — галерея.
// Каждый файл используется ровно один раз.
const ph = (name) => `/photos/${name}`

export const heroPhoto = {
  src: ph('hero-couple.png'),
  alt: 'Максим и Александра в свадебном образе',
}

export const aboutPhoto = {
  src: ph('about-venice-proposal.png'),
  alt: 'Максим делает предложение Александре в Венеции',
}

export const about = {
  eyebrow: '02 — о нас',
  title: '7 лет знакомы — и всё только',
  titleAccent: 'начинается.',
  paragraphs: [
    'Нам по 22. Мы знаем друг друга уже 7 лет, 4 из них — вместе.',
    '3 года Максим упрямо добивался Александры — и зимой, после ночных прогулок по чужому городу, куда нас свела практика, мы наконец перестали делать вид, что это просто совпадение.',
    'Потом были общие будни программистов, общий код и общие планы. Максим уехал служить на 2 года — мы пережили расстояние. Он вернулся — и с тех пор мы всегда рядом.',
    '5 сентября скажем «да» вслух, при свидетелях. Без лишнего пафоса, но по-настоящему — и очень хотим, чтобы среди них были именно вы.',
  ],
  sign: '— Максим и Александра',
}

export const scene = {
  eyebrow: 'по одной дороге',
  quoteBefore: 'Куда угодно, лишь бы',
  quoteAccent: 'вместе.',
  image: ph('scene-road-trip.png'),
  alt: 'Максим и Александра в ретро-кабриолете у моря',
}

export const rulesSection = {
  eyebrow: '03 — важные мелочи',
  title: 'Пара просьб, чтобы всем было',
  titleAccent: 'хорошо.',
}

export const rulesPhoto = {
  src: ph('rules-paris-dress.png'),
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
  src: ph('rsvp-seaside.png'),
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
    image: ph('story-01-rose.png'),
    title: 'Три года и одна роза',
    text: 'Три года Максим добивался моего внимания — терпеливо, настойчиво и с розой, как на этой картинке. Я делала вид, что ещё думаю. Он не сдавался. Спойлер: в итоге сказала «да» — и до сих пор смеёмся, что уговаривать пришлось целых три года.',
  },
  {
    num: '02',
    tag: 'тихая охота',
    image: ph('story-02-mushrooms.png'),
    title: 'Нашли гриб… или он нашёл нас?',
    text: 'Пошли в лес за грибами — а нашли один, зато размером с добрую избушку. До сих пор спорим, кто кого нашёл: мы гриб или гриб нас. На память сфотографировались и гордо принесли домой единственный трофей.',
  },
  {
    num: '03',
    tag: 'стройка',
    image: ph('story-03-egypt-blueprint.png'),
    title: 'Споры на стройке',
    text: 'Максим уже рисовал планы и говорил: «Вот тут будет идеально». Александра смотрела на чертёж и не соглашалась. Спорили, как на настоящей стройке — а стройка, если честно, страшная штука. Тогда они ещё не знали, что именно их ждёт впереди.',
  },
  { num: '04', tag: 'гастротур', image: ph('story-04-shawarma.png'), title: 'Шаурма, которая нас сплотила', text: 'Первое серьёзное решение как пары: одна большая шаурма на двоих или две поменьше. Взяли одну гигантскую — и поняли, что делить последний кусок мы не готовы даже в браке. Теперь заказываем по одной. Мир, дружба, сытость.' },
  { num: '05', tag: 'голубых кровей', image: ph('story-05-tsarina.png'), title: 'Он влюбился с первого взгляда', text: 'Максим уверяет, что в тот вечер Александра выглядела как настоящая царица. Судя по глазам-сердечкам и слегка отвисшей челюсти — так и было. Он до сих пор смотрит на неё примерно так же. Мы решили это увековечить.' },
  {
    num: '06',
    tag: 'с детства',
    image: ph('story-06-pink-bag.png'),
    title: 'Саша выросла — пакетик остался',
    text: 'В детстве Саша ходила с розовым пакетиком: формочки для песочницы, лопатка — и ни с кем не делилась. Выросла, а привычка та же. Пакетик по-прежнему розовый, только вместо формочек теперь Максим. Делиться не собирается. Он уже смирился.',
  },
  { num: '07', tag: 'электричка', image: ph('story-07-train-cards.png'), title: 'Дурак на весь вагон', text: 'В электричке заняться нечем — достали карты. Александра выиграла шесть партий подряд, Максим требовал реванш до самой конечной. Реванша он ждёт до сих пор. Свадьбу назначили, а счёт в картах — всё ещё нет.' },
  {
    num: '08',
    tag: 'дело закрыто',
    image: ph('story-08-mugshot.png'),
    title: 'Попались — приговор ЗАГС',
    text: 'Доказательства были неопровержимы: срок годности холостяка истёк, Максим попался с улыбкой, Александра уже держала табличку «Жениться!». Приговор — регистрация. Обжалованию не подлежит. Свидание назначено на 5 сентября.',
  },
  {
    num: '09',
    tag: 'без блефа',
    image: ph('story-09-forest-cards.png'),
    title: 'Наконец можно вскрыть карты',
    text: 'Долго можно было притворяться, что всё просто и прилично. Потом настал момент честно вскрыть карты: лес, огоньки, котёл у избушки — и Саша совсем не в привычной роли.',
  },
  {
    num: '10',
    tag: 'пани государыня',
    image: ph('story-10-kremlin.png'),
    title: 'Спасибо, пани государыня',
    text: 'Любим делать друг другу одолжения — от чая до мелочей. И всегда со словами: «спасибо, пани государыня». Не для красоты, а потому что друг другу правда приятно.',
  },
]

// Здесь собраны все картинки, которые не заняты в секциях и хрониках выше.
const COMIC = '798 / 1024'
const PORTRAIT = '3 / 4'

export const gallery = [
  { src: ph('gallery-01-evening-dance.jpg'), alt: 'Танцы на кухне под ноутбук — наши вечера', aspect: COMIC, rotate: 1.4 },
  { src: ph('gallery-02-moon-walk.jpg'), alt: 'Ночная прогулка: «твои глаза как звёзды»', aspect: COMIC, rotate: -1.6 },
  { src: ph('gallery-03-rooftop-pizza.jpg'), alt: 'Пицца на крыше под гирляндами', aspect: COMIC, rotate: 1.2 },
  { src: ph('gallery-04-face-masks.jpg'), alt: 'Тканевые маски вдвоём на кровати', aspect: COMIC, rotate: -1.2 },
  { src: ph('gallery-05-tasting.png'), alt: 'Дегустация с ложечки на кухне', aspect: COMIC, rotate: 1.8 },
  { src: ph('gallery-06-second-helping.jpg'), alt: 'Добавка супа на кухне', aspect: COMIC, rotate: -2 },
  { src: ph('gallery-07-not-sleeping.jpg'), alt: '«Я не сплю!» — под пледом на диване', aspect: COMIC, rotate: 1.6 },
  { src: ph('gallery-08-biceps.jpg'), alt: 'Он показывает бицепс, она держит кастрюлю', aspect: COMIC, rotate: -1.4 },
  { src: ph('gallery-09-night-idea.jpg'), alt: 'Ночная идея для конкурса в 3:15', aspect: COMIC, rotate: 1 },
  { src: ph('gallery-10-under-bed.jpg'), alt: 'Спрятался под кроватью — «я успокоилась»', aspect: COMIC, rotate: -1.8 },
  { src: ph('gallery-11-coding-nights.png'), alt: 'Ночной код вдвоём и гора энергетиков', aspect: PORTRAIT, rotate: 1.5 },
  { src: ph('gallery-12-cinema-scarf.png'), alt: 'Александра в шарфе в пустом кинозале', aspect: PORTRAIT, rotate: -1.1 },
  { src: ph('gallery-13-pulp-fiction.png'), alt: 'Постер «Криминальное чтиво: просто пара»', aspect: PORTRAIT, rotate: 1.7 },
  { src: ph('gallery-14-devil-smile.png'), alt: 'Александра с рожками — та самая улыбка', aspect: PORTRAIT, rotate: -1.5 },
  { src: ph('gallery-15-know-your-place.png'), alt: '«Знай своё место» — фирменный взгляд', aspect: PORTRAIT, rotate: 1.2 },
  { src: ph('gallery-16-cat-newlyweds.png'), alt: 'Кошка с рыбкой — тоже в ленте молодожёнов', aspect: PORTRAIT, rotate: -1.8 },
  { src: ph('gallery-17-space-walk.png'), alt: 'Скафандры у водопадов на далёкой планете', aspect: PORTRAIT, rotate: 1.3 },
  { src: ph('gallery-18-fantasy-duel.png'), alt: 'Инженер и огненная магичка', aspect: PORTRAIT, rotate: -1.4 },
  { src: ph('gallery-19-opera-square.png'), alt: 'Гусар ведёт лошадь с барышней у оперы', aspect: '4 / 3', rotate: 1.6 },
]
