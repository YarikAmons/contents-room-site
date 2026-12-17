import { defineField, defineType } from 'sanity';

export const order = defineType({
  name: 'order',
  title: 'Заявка',
  type: 'document',
  fields: [
    defineField({
      name: 'status', title: 'Статус', type: 'string', initialValue: 'new',
      options: { list: [{ title: 'Нова', value: 'new' }, { title: 'В роботі', value: 'progress' }, { title: 'Закрита', value: 'done' }], layout: 'radio', direction: 'horizontal' },
    }),
    defineField({ name: 'package', title: 'Пакет', type: 'string', readOnly: true }),
    defineField({ name: 'name', title: 'Ім’я', type: 'string', readOnly: true }),
    defineField({ name: 'contact', title: 'Контакт', type: 'string', readOnly: true }),
    defineField({ name: 'message', title: 'Повідомлення', type: 'text', rows: 5, readOnly: true }),
    defineField({ name: 'createdAt', title: 'Надіслано', type: 'datetime', readOnly: true }),
    defineField({ name: 'note', title: 'Нотатки', type: 'text', rows: 3 }),
  ],
  orderings: [{ title: 'Спершу нові', name: 'newest', by: [{ field: 'createdAt', direction: 'desc' }] }],
  preview: {
    select: { name: 'name', pkg: 'package', status: 'status', date: 'createdAt' },
    prepare: ({ name, pkg, status, date }) => ({
      title: `${status === 'new' ? '● ' : ''}${name || 'Без імені'}`,
      subtitle: [pkg, date && new Date(date).toLocaleDateString('uk-UA')].filter(Boolean).join(' · '),
    }),
  },
});
