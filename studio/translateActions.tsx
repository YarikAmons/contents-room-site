import { useState } from 'react';
import type { DocumentActionComponent, DocumentActionProps } from 'sanity';
import { TranslateIcon } from '@sanity/icons/Translate';

export const TRANSLATABLE = ['siteSettings', 'project', 'servicePackage'];

async function translate(id: string, force = false) {
  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, force }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error === 'not-configured' ? 'Автопереклад ще не налаштовано в Cloudflare' : `Помилка ${res.status}`);
  return data as { translated: number };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Публікація з автоперекладом: спершу перекладаємо змінене, потім публікуємо.
// Якщо переклад недоступний, документ все одно публікується (англійська тоді = українська).
export function withAutoTranslate(publish: DocumentActionComponent): DocumentActionComponent {
  const Action: DocumentActionComponent = (props: DocumentActionProps) => {
    const original = publish(props);
    const [busy, setBusy] = useState(false);
    if (!original) return original;
    return {
      ...original,
      label: busy ? 'Перекладаю…' : original.label,
      disabled: original.disabled || busy,
      onHandle: async () => {
        if (props.draft) {
          setBusy(true);
          try {
            const { translated } = await translate(props.id);
            if (translated) await wait(1500); // даємо чернетці оновитися перед публікацією
          } catch (e) {
            console.warn('Автопереклад пропущено:', (e as Error).message);
          } finally {
            setBusy(false);
          }
        }
        original.onHandle?.();
      },
    };
  };
  Action.action = publish.action;
  return Action;
}

// Окрема кнопка «Перекласти все заново» — перезаписує англійські поля, зокрема ручні правки
export const RetranslateAction: DocumentActionComponent = (props) => {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  return {
    label: state === 'busy' ? 'Перекладаю…' : 'Перекласти англійською заново',
    icon: TranslateIcon,
    disabled: state === 'busy',
    onHandle: async () => {
      setState('busy');
      try {
        const { translated } = await translate(props.id, true);
        setMessage(props.draft
          ? `Перекладено полів: ${translated}. Перевірте блок English і натисніть Publish.`
          : `Перекладено полів: ${translated}. Сайт оновиться сам за 1–2 хвилини.`);
        setState('done');
      } catch (e) {
        setMessage((e as Error).message);
        setState('error');
      }
    },
    dialog: state === 'done' || state === 'error'
      ? { type: 'popover', content: message, onClose: () => setState('idle') }
      : undefined,
  };
};
