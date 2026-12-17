import { defineField } from 'sanity';

// Англійські поля заповнюються автоматично при публікації (переклад з української).
// Їх можна поправити вручну: ручна правка зберігається, доки не зміниться український текст.
export const EN_NOTE = 'Заповнюється автоматично при публікації. Можна поправити вручну.';

export const en = (name: string, title: string, type: 'string' | 'text' | 'stringList', extra: Record<string, unknown> = {}) =>
  defineField({
    name: `${name}_en`,
    title: `${title} (EN)`,
    description: EN_NOTE,
    ...(type === 'stringList' ? { type: 'array', of: [{ type: 'string' }] } : { type, ...(type === 'text' ? { rows: 3 } : {}) }),
    ...extra,
  } as any);

// Службове поле: з якого українського тексту зроблено переклад (щоб перекладати лише змінене)
export const translatedFrom = defineField({ name: 'translatedFrom', type: 'text', hidden: true, readOnly: true });
