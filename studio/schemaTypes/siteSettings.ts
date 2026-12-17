import { defineArrayMember, defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Головна, про мене, контакти',
  type: 'document',
  groups: [
    { name: 'hero', title: 'Головний екран', default: true },
    { name: 'about', title: 'Про мене' },
    { name: 'services', title: 'Послуги' },
    { name: 'contact', title: 'Контакти' },
  ],
  fields: [
    defineField({ name: 'brand', title: 'Назва бренду', type: 'string', group: 'hero', initialValue: 'contents room' }),
    defineField({ name: 'kicker', title: 'Рядок над заголовком', type: 'string', group: 'hero' }),
    defineField({ name: 'heroTitle', title: 'Заголовок', type: 'string', group: 'hero' }),
    defineField({ name: 'heroText', title: 'Текст під заголовком', type: 'text', rows: 3, group: 'hero' }),
    defineField({
      name: 'showreel', title: 'Шоурил (вертикальне відео або фото)', type: 'object', group: 'hero',
      fields: [
        defineField({ name: 'video', title: 'Відео', type: 'file', options: { accept: 'video/mp4,video/quicktime' } }),
        defineField({ name: 'image', title: 'Або фото', type: 'image' }),
        defineField({ name: 'poster', title: 'Обкладинка відео', type: 'image' }),
      ],
    }),
    defineField({ name: 'name', title: 'Ім’я', type: 'string', group: 'about', initialValue: 'Юлія' }),
    defineField({ name: 'aboutTitle', title: 'Заголовок', type: 'string', group: 'about', initialValue: 'Про мене' }),
    defineField({ name: 'aboutText', title: 'Текст', type: 'text', rows: 6, group: 'about' }),
    defineField({ name: 'photoImage', title: 'Фото', type: 'image', group: 'about', options: { hotspot: true } }),
    defineField({ name: 'skills', title: 'Навички', type: 'array', of: [{ type: 'string' }], group: 'about' }),
    defineField({ name: 'servicesNote', title: 'Примітка біля послуг', type: 'text', rows: 2, group: 'services' }),
    defineField({
      name: 'process', title: 'Етапи роботи', type: 'array', group: 'services',
      of: [defineArrayMember({ type: 'object', name: 'step', fields: [
        defineField({ name: 'title', title: 'Етап', type: 'string' }),
        defineField({ name: 'text', title: 'Опис', type: 'string' }),
      ] })],
    }),
    defineField({ name: 'contactKicker', title: 'Рядок над закликом', type: 'string', group: 'contact' }),
    defineField({ name: 'contactTitle', title: 'Заклик', type: 'string', group: 'contact' }),
    defineField({ name: 'contactUrl', title: 'Куди веде заклик', type: 'url', group: 'contact', validation: (r) => r.uri({ scheme: ['https', 'mailto', 'tel'] }) }),
    defineField({
      name: 'links', title: 'Соцмережі й контакти', type: 'array', group: 'contact',
      of: [defineArrayMember({ type: 'object', name: 'link', fields: [
        defineField({ name: 'label', title: 'Назва', type: 'string' }),
        defineField({ name: 'url', title: 'Посилання', type: 'url', validation: (r) => r.uri({ scheme: ['https', 'mailto', 'tel'] }) }),
      ] })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Головна, про мене, контакти' }) },
});
