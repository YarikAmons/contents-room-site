import { defineField, defineType } from 'sanity';

export const servicePackage = defineType({
  name: 'servicePackage',
  title: 'Пакет послуг',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Назва', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'tag', title: 'Підпис', type: 'string', description: 'Напр. «для маркетплейсів»' }),
    defineField({ name: 'featured', title: 'Виділити як популярний', type: 'boolean', initialValue: false }),
    defineField({ name: 'lead', title: 'Опис', type: 'text', rows: 2 }),
    defineField({ name: 'items', title: 'Що входить', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'price', title: 'Ціна', type: 'string', description: 'Напр. «від 5 000 грн»' }),
    defineField({ name: 'time', title: 'Термін', type: 'string' }),
    defineField({ name: 'orderRank', title: 'Порядок', type: 'number', initialValue: 100 }),
  ],
  preview: { select: { title: 'name', subtitle: 'price' } },
});
