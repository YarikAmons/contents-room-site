import { defineArrayMember, defineField, defineType } from 'sanity';
import { en, translatedFrom } from './english';

export const project = defineType({
  name: 'project',
  title: 'Проєкт',
  type: 'document',
  fieldsets: [{ name: 'en', title: 'English 🇬🇧 (перекладається автоматично)', options: { collapsible: true, collapsed: true } }],
  fields: [
    defineField({ name: 'title', title: 'Назва', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'category', title: 'Тип', type: 'string',
      options: { list: ['Упаковка', 'Предметка', 'Відео'], layout: 'radio', direction: 'horizontal' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'year', title: 'Рік', type: 'string', initialValue: String(new Date().getFullYear()) }),
    defineField({ name: 'client', title: 'Клієнт', type: 'string' }),
    defineField({ name: 'description', title: 'Короткий опис', type: 'text', rows: 3, description: 'Одне-два речення під каруселлю' }),
    defineField({
      name: 'slides', title: 'Слайди каруселі', type: 'array',
      description: 'Перший слайд — обкладинка. Перетягуйте, щоб змінити порядок.',
      validation: (r) => r.min(1).required(),
      of: [
        defineArrayMember({
          name: 'imageSlide', title: 'Фото', type: 'object',
          fields: [
            defineField({ name: 'image', title: 'Фото', type: 'image', options: { hotspot: true }, validation: (r) => r.required() }),
            defineField({ name: 'alt', title: 'Що на фото (для пошуковиків)', type: 'string' }),
            en('alt', 'Що на фото', 'string'),
          ],
          preview: { select: { media: 'image', title: 'alt' }, prepare: ({ media, title }) => ({ media, title: title || 'Фото' }) },
        }),
        defineArrayMember({
          name: 'videoFile', title: 'Відео (файл)', type: 'object',
          fields: [
            defineField({ name: 'file', title: 'Відео MP4', type: 'file', options: { accept: 'video/mp4,video/quicktime' }, validation: (r) => r.required(), description: 'Бажано до 50 МБ, 1080p' }),
            defineField({ name: 'poster', title: 'Обкладинка відео', type: 'image' }),
            defineField({ name: 'alt', title: 'Опис', type: 'string' }),
            en('alt', 'Опис', 'string'),
          ],
          preview: { select: { media: 'poster', title: 'alt' }, prepare: ({ media, title }) => ({ media, title: title || 'Відео', subtitle: 'відео' }) },
        }),
        defineArrayMember({
          name: 'videoLink', title: 'Відео (посилання YouTube / Instagram)', type: 'object',
          fields: [
            defineField({ name: 'url', title: 'Посилання', type: 'url', validation: (r) => r.required() }),
            defineField({ name: 'poster', title: 'Обкладинка', type: 'image' }),
            defineField({ name: 'alt', title: 'Опис', type: 'string' }),
            en('alt', 'Опис', 'string'),
          ],
          preview: { select: { media: 'poster', title: 'url' }, prepare: ({ media, title }) => ({ media, title, subtitle: 'посилання' }) },
        }),
      ],
    }),
    defineField({
      name: 'links', title: 'Посилання', type: 'array',
      of: [defineArrayMember({
        type: 'object', name: 'link',
        fields: [
          defineField({ name: 'label', title: 'Текст', type: 'string' }),
          defineField({ name: 'url', title: 'Адреса', type: 'url' }),
        ],
      })],
    }),
    en('title', 'Назва', 'string', { fieldset: 'en' }),
    en('description', 'Короткий опис', 'text', { fieldset: 'en' }),
    translatedFrom,
    defineField({ name: 'show', title: 'Показувати на сайті', type: 'boolean', initialValue: true }),
    defineField({ name: 'orderRank', title: 'Порядок (менше — вище)', type: 'number', initialValue: 100 }),
  ],
  orderings: [{ title: 'Порядок на сайті', name: 'order', by: [{ field: 'orderRank', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', subtitle: 'category', media: 'slides.0.image' },
  },
});
