// Interface texts in both languages. Page content (projects, about, services) lives in the JSON files.
export const LANGS = ['en', 'ru'];

const en = {
  htmlLang: 'en',
  nav: { projects: 'Projects', ai: 'AI content', services: 'Services', about: 'About', contacts: 'Contacts', menu: 'Menu', close: 'Close' },
  langLabel: 'Language',
  footer: { title: 'Contacts', sub: "Let's work together", cta: 'Let\'s make your brand <em>impossible to scroll past</em>', rights: 'all rights reserved' },
  home: {
    projects: 'Projects', projectsSub: 'Selected work - new cases are coming',
    emptyTitle: 'Projects are <em>uploading</em>', emptyText: 'New cases in this category are on their way - check back soon',
    services: 'Services', servicesSub: 'From strategy to the last ad set', allServices: 'All services →',
  },
  soon: 'soon',
  about: {
    tag: '[ About ]', photo: '[ Your photo ]', place: '(annabé) - based worldwide', title: 'About',
    projects: 'Projects', projectsSub: 'Brands I have worked with', allProjects: 'All projects →',
    whatIDo: 'What I do', servicesN: 'Services', clients: 'Clients', clientsSub: 'Brands I have worked with', logo: '[ logo ]',
  },
  services: { tag: '[ What I do ]', title: 'Services' },
  ai: {
    tag: '[ AI content ]', title: 'AI <em>content</em>', titlePlain: 'AI content',
    lead: 'Visuals, 3D objects and video made with AI for brands and campaigns.',
    emptyTag: '[ First AI works are being added ]',
    emptyText: 'This page fills itself from the admin: upload a visual or a video, pick the project, and it appears here.',
    works: 'Shoots', worksSub: 'AI photoshoots and brand campaigns', open: 'Open case', soon: 'In production',
    upcoming: ['Cosmetics', 'AI model', 'Portrait'], back: 'All AI content', caseTag: 'AI case', problem: 'Problem', solution: 'Solution', result: 'Result', frames: 'frames',
  },
  work: {
    task: 'Task', role: 'My role', approach: 'Approach', feed: 'Feed', stories: 'Stories', ads: 'Ad creatives',
    scope: 'Scope of work', areas: 'areas', results: '[ Results ]', comingSoon: '[ Videos, feed and creatives are coming soon ]',
    client: 'Client', position: 'Position', year: 'Year', industry: 'Industry', services: 'Services',
    testimonial: '[ Testimonial ]', others: 'Other projects', keep: 'Keep exploring', allProjects: 'All projects →',
    close: 'Close', prev: 'Previous', next: 'Next', story: 'story', feedPost: 'feed post', adCreative: 'ad creative',
    built: 'What I built', directions: 'directions',
    videos: 'Videos', tapToPlay: 'tap to play', videosHint: 'Talking-head, cinematic and mascot cartoons', videosUploading: '[ Videos are uploading ]',
  },
  toTop: 'Back to top',
  ads: {
    title: 'Paid campaigns', sub: 'Meta - Google - TikTok',
    metaSub: '(Instagram - Facebook)',
    metaText: 'Campaigns for car launches, tariffs, promos, corporate and cargo carsharing. Each launch ran on its own budget - typically around $500, from $100 for quick tests to $2 500 for seasonal promos.',
    kpi: ['Campaigns launched', 'Impressions', 'Link clicks', 'Average cost per click', 'Average CTR'],
    cols: ['Campaign line', 'Launches', 'Impressions', 'Link clicks', 'CTR', 'Cost per click'],
    lines: ['Boosted posts', 'Corporate carsharing', 'Lada Largus', 'Promos & discounts', 'Lada Niva', 'New cars & tariffs', 'BMW X7', 'Website retargeting', 'Cargo carsharing', 'Airport'],
    best: 'Best cost per click',
    gtTitle: 'Google Ads and TikTok Ads', gtSub: '(screenshots from the ad accounts)',
    gtText: 'Search and performance campaigns on Google and destination-click campaigns on TikTok, both at around $0.02 - $0.04 per click.',
    mini: ['Google - conversions', 'Google - avg cost per click', 'TikTok - clicks', 'TikTok - impressions'],
    shots: ['Google Ads - clicks and impressions', 'Google Ads - conversions', 'TikTok Ads - clicks and impressions'],
  },
};

const ru = {
  htmlLang: 'ru',
  nav: { projects: 'Проекты', ai: 'AI-контент', services: 'Услуги', about: 'Обо мне', contacts: 'Контакты', menu: 'Меню', close: 'Закрыть' },
  langLabel: 'Язык',
  footer: { title: 'Контакты', sub: 'Давайте работать вместе', cta: 'Сделаем ваш бренд таким, <em>что мимо не пролистать</em>', rights: 'все права защищены' },
  home: {
    projects: 'Проекты', projectsSub: 'Избранные работы - новые кейсы уже в пути',
    emptyTitle: 'Проекты <em>загружаются</em>', emptyText: 'Новые кейсы в этой категории скоро появятся - загляните позже',
    services: 'Услуги', servicesSub: 'От стратегии до последней рекламной кампании', allServices: 'Все услуги →',
  },
  soon: 'скоро',
  about: {
    tag: '[ Обо мне ]', photo: '[ Ваше фото ]', place: '(annabé) - работаю по всему миру', title: 'Обо мне',
    projects: 'Проекты', projectsSub: 'Бренды, с которыми я работала', allProjects: 'Все проекты →',
    whatIDo: 'Что я делаю', servicesN: 'Услуги', clients: 'Клиенты', clientsSub: 'Бренды, с которыми я работала', logo: '[ логотип ]',
  },
  services: { tag: '[ Что я делаю ]', title: 'Услуги' },
  ai: {
    tag: '[ AI-контент ]', title: 'AI-<em>контент</em>', titlePlain: 'AI-контент',
    lead: 'Визуалы, 3D-объекты и видео, созданные с помощью AI для брендов и кампаний.',
    emptyTag: '[ Первые AI-работы уже добавляются ]',
    emptyText: 'Эта страница заполняется из админки: загрузите визуал или видео, выберите проект - и работа появится здесь.',
    works: 'Съёмки', worksSub: 'AI-фотосессии и кампании брендов', open: 'Открыть кейс', soon: 'В работе',
    upcoming: ['Косметика', 'AI-модель', 'Портрет'], back: 'Весь AI-контент', caseTag: 'AI-кейс', problem: 'Проблема', solution: 'Решение', result: 'Результат', frames: 'кадров',
  },
  work: {
    task: 'Задача', role: 'Моя роль', approach: 'Подход', feed: 'Лента', stories: 'Сторис', ads: 'Рекламные креативы',
    scope: 'Объём работ', areas: 'направлений', results: '[ Результаты ]', comingSoon: '[ Видео, лента и креативы скоро появятся ]',
    client: 'Клиент', position: 'Должность', year: 'Год', industry: 'Сфера', services: 'Услуги',
    testimonial: '[ Отзыв ]', others: 'Другие проекты', keep: 'Смотрите дальше', allProjects: 'Все проекты →',
    close: 'Закрыть', prev: 'Назад', next: 'Вперёд', story: 'сторис', feedPost: 'пост в ленте', adCreative: 'рекламный креатив',
    built: 'Что я сделала', directions: 'направлений',
    videos: 'Видео', tapToPlay: 'нажмите, чтобы смотреть', videosHint: 'Говорящая голова, ролики и мультфильмы', videosUploading: '[ Видео загружаются ]',
  },
  toTop: 'Наверх',
  ads: {
    title: 'Рекламные кампании', sub: 'Meta - Google - TikTok',
    metaSub: '(Instagram - Facebook)',
    metaText: 'Кампании под запуски машин, тарифы, акции, корпоративный и грузовой каршеринг. У каждого запуска был свой бюджет - обычно около $500, от $100 на быстрые тесты до $2 500 на сезонные акции.',
    kpi: ['Запущено кампаний', 'Показы', 'Клики по ссылке', 'Средняя цена клика', 'Средний CTR'],
    cols: ['Направление', 'Запуски', 'Показы', 'Клики по ссылке', 'CTR', 'Цена клика'],
    lines: ['Продвижение публикаций', 'Корпоративный каршеринг', 'Lada Largus', 'Акции и скидки', 'Lada Niva', 'Новые машины и тарифы', 'BMW X7', 'Ретаргетинг на посетителей сайта', 'Грузовой каршеринг', 'Аэропорт'],
    best: 'Лучшая цена клика',
    gtTitle: 'Google Ads и TikTok Ads', gtSub: '(скриншоты из рекламных кабинетов)',
    gtText: 'Поисковые и performance-кампании в Google и кампании на клики по ссылке в TikTok - в обоих около $0,02 - $0,04 за клик.',
    mini: ['Google - конверсии', 'Google - средняя цена клика', 'TikTok - клики', 'TikTok - показы'],
    shots: ['Google Ads - клики и показы', 'Google Ads - конверсии', 'TikTok Ads - клики и показы'],
  },
};

export const UI = { en, ru };
export const t = (lang) => UI[lang] || en;
