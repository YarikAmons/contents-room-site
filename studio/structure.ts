import type { StructureResolver } from 'sanity/structure';

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Вміст сайту')
    .items([
      S.listItem()
        .title('Заявки')
        .id('orders')
        .child(S.documentTypeList('order').title('Заявки').defaultOrdering([{ field: 'createdAt', direction: 'desc' }])),
      S.divider(),
      S.documentTypeListItem('project').title('Проєкти'),
      S.documentTypeListItem('servicePackage').title('Послуги'),
      S.divider(),
      S.listItem()
        .title('Головна, про мене, контакти')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
    ]);
