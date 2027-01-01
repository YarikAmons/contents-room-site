import { defineArrayMember, defineField, defineType } from 'sanity';
import { en, translatedFrom } from './english';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Головна, про мене, контакти',
  type: 'document',
  groups: [
    { name: 'hero', title: 'Головний екран', default: true },
    { name: 'about', title: 'Про мене' },
    { name: 'services', title: 'Послуги' },
    { name: 'contact', title: 'Контакти' },
    { name: 'en', title: 'English 🇬🇧' },
  ],
  fields: [
    defineField({ name: 'brand', title: 'Назва бренду', type: 'string', group: 'hero', initialValue: "contents room" }),
    defineField({ name: 'kicker', title: 'Рядок над заголовком', type: 'string', group: 'hero', initialValue: "Юлія · AI-контент для брендів" }),
    defineField({ name: 'heroTitle', title: 'Заголовок', type: 'string', group: 'hero', initialValue: "Візуали й відео, які продають продукт" }),
    defineField({ name: 'heroText', title: 'Текст під заголовком', type: 'text', rows: 3, group: 'hero', initialValue: "Створюю предметні фото, рекламні Reels і сезонні кампанії за допомогою AI. Без студії, моделей і реквізиту, за дні замість тижнів." }),
    defineField({ name: 'showShowreel', title: 'Показувати відео справа на головному екрані', type: 'boolean', group: 'hero', initialValue: true }),
    defineField({
      name: 'showreel', title: 'Шоурил (вертикальне відео або фото)', type: 'object', group: 'hero',
      description: 'Щоб замінити — завантажте інше відео. Щоб прибрати — вимкніть перемикач вище.',
      hidden: ({ document }) => document?.showShowreel === false,
      fields: [
        defineField({ name: 'video', title: 'Відео', type: 'file', options: { accept: 'video/mp4,video/quicktime' } }),
        defineField({ name: 'image', title: 'Або фото', type: 'image' }),
        defineField({ name: 'poster', title: 'Обкладинка відео', type: 'image' }),
      ],
    }),
    defineField({ name: 'name', title: 'Ім’я', type: 'string', group: 'about', initialValue: "Юлія" }),
    defineField({ name: 'aboutTitle', title: 'Заголовок', type: 'string', group: 'about', initialValue: "Про мене" }),
    defineField({ name: 'aboutText', title: 'Текст', type: 'text', rows: 6, group: 'about', initialValue: "Я Юля, креаторка AI-контенту. Поєдную генерацію, дизайн і монтаж, щоб продукт виглядав так, ніби його знімала велика студія. Працювала з Millennium, Jay&Joy, Trendy Nails та e-commerce брендами з України й Польщі. Мені важливо не просто «згенерувати картинку», а зробити візуал, який продає: з правильним світлом, текстурою продукту й упізнаваним стилем бренду." }),
    defineField({ name: 'photoImage', title: 'Фото', type: 'image', group: 'about', options: { hotspot: true } }),
    defineField({ name: 'skills', title: 'Навички', type: 'array', of: [{ type: 'string' }], group: 'about', initialValue: ["AI-предметка", "Дизайн упаковки", "Рекламні Reels", "Сезонні кампанії"] }),
    defineField({ name: 'servicesNote', title: 'Примітка біля послуг', type: 'text', rows: 2, group: 'services', initialValue: "Ціна залежить від кількості сцен і складності продукту. Точну вартість назву після короткого брифу." }),
    defineField({
      name: 'calculator', title: 'Ціни в калькуляторі, $', type: 'object', group: 'services', options: { columns: 2 },
      description: 'Знижка діє, коли замовляють фото разом із відео або кілька відео. Якщо змінюєте ціну тут, змініть її й у картках розділу «Послуги».',
      fields: [
        defineField({ name: 'photo', title: 'Фото', type: 'number', placeholder: '5', validation: (r) => r.min(0) }),
        defineField({ name: 'video', title: 'Відео до 15 с', type: 'number', placeholder: '50', validation: (r) => r.min(0) }),
        defineField({ name: 'photoDiscount', title: 'Фото зі знижкою', type: 'number', placeholder: '3', validation: (r) => r.min(0) }),
        defineField({ name: 'videoDiscount', title: 'Відео зі знижкою', type: 'number', placeholder: '40', validation: (r) => r.min(0) }),
      ],
    }),
    defineField({
      name: 'process', title: 'Етапи роботи', type: 'array', group: 'services',
      initialValue: [{"title": "Бриф", "text": "Ви надсилаєте фото продукту, задачу й приклади, які подобаються.", "_key": "step0", "_type": "step"}, {"title": "Концепція", "text": "Мудборд і перші ескізи сцен за 1–2 дні.", "_key": "step1", "_type": "step"}, {"title": "Виробництво", "text": "Генерація, ретуш, монтаж. Два кола правок включено.", "_key": "step2", "_type": "step"}, {"title": "Готові файли", "text": "Формати під сайт, маркетплейси, Instagram і рекламу.", "_key": "step3", "_type": "step"}],
      of: [defineArrayMember({ type: 'object', name: 'step', fields: [
        defineField({ name: 'title', title: 'Етап', type: 'string' }),
        defineField({ name: 'text', title: 'Опис', type: 'string' }),
        en('title', 'Етап', 'string'),
        en('text', 'Опис', 'string'),
      ] })],
    }),
    defineField({
      name: 'telegramChatIds', title: 'Telegram ID для заявок', type: 'string', group: 'contact',
      description: 'Куди надсилати нові заявки. Щоб дізнатися свій ID, напишіть боту @userinfobot у Telegram. Кілька ID — через кому. Також напишіть /start своєму боту.',
    }),
    defineField({
      name: 'legalName', title: 'Власник сайту (для політики конфіденційності)', type: 'string', group: 'contact',
      description: 'ПІБ або «ФОП Прізвище Ім’я По батькові». Показується на сторінці «Політика конфіденційності».',
    }),
    defineField({
      name: 'privacyEmail', title: 'Email для питань щодо даних', type: 'string', group: 'contact',
      description: 'Куди клієнт може написати, щоб дізнатися про свої дані або попросити їх видалити.',
      validation: (r) => r.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { name: 'email' }).error('Схоже, це не email'),
    }),
    defineField({ name: 'contactKicker', title: 'Рядок над закликом', type: 'string', group: 'contact', initialValue: "Є продукт, який треба показати?" }),
    defineField({ name: 'contactTitle', title: 'Заклик', type: 'string', group: 'contact', initialValue: "Напишіть мені" }),
    defineField({ name: 'contactUrl', title: 'Куди веде заклик', type: 'url', group: 'contact', validation: (r) => r.uri({ scheme: ['https', 'mailto', 'tel'] }), initialValue: "https://instagram.com/contents_room.ai" }),
    defineField({
      name: 'links', title: 'Соцмережі й контакти', type: 'array', group: 'contact',
      initialValue: [{"label": "Instagram", "url": "https://instagram.com/contents_room.ai", "_key": "link0", "_type": "link"}, {"label": "Telegram", "url": "https://t.me/", "_key": "link1", "_type": "link"}, {"label": "Email", "url": "mailto:hello@example.com", "_key": "link2", "_type": "link"}],
      of: [defineArrayMember({ type: 'object', name: 'link', fields: [
        defineField({ name: 'label', title: 'Назва', type: 'string' }),
        defineField({ name: 'url', title: 'Посилання', type: 'url', validation: (r) => r.uri({ scheme: ['https', 'mailto', 'tel'] }) }),
      ] })],
    }),
    en('kicker', 'Рядок над заголовком', 'string', { group: 'en' }),
    en('heroTitle', 'Заголовок', 'string', { group: 'en' }),
    en('heroText', 'Текст під заголовком', 'text', { group: 'en' }),
    en('aboutTitle', 'Про мене: заголовок', 'string', { group: 'en' }),
    en('aboutText', 'Про мене: текст', 'text', { group: 'en' }),
    en('skills', 'Навички', 'stringList', { group: 'en' }),
    en('servicesNote', 'Примітка біля послуг', 'text', { group: 'en' }),
    en('contactKicker', 'Рядок над закликом', 'string', { group: 'en' }),
    en('contactTitle', 'Заклик', 'string', { group: 'en' }),
    translatedFrom,
  ],
  preview: { prepare: () => ({ title: 'Головна, про мене, контакти' }) },
});
