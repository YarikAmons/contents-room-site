import { useState } from 'react';
import { useClient } from 'sanity';
import { Button } from '@sanity/ui';
import { DownloadIcon } from '@sanity/icons/Download';
import sample from '../web/src/data/sample.json';

// Переносить приклади з сайту (sample.json + файли з /media) в адмінку.
// Працює в браузері з правами того, хто увійшов. Повторний запуск нічого не дублює.
function ImportExamples() {
  const client = useClient({ apiVersion: '2025-01-01' });
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const say = (m: string) => setLog((l) => [...l, m]);

  async function upload(src: string, kind: 'image' | 'file') {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`Не вдалося завантажити ${src}`);
    const blob = await res.blob();
    const asset = await client.assets.upload(kind, blob, { filename: src.split('/').pop() });
    return { _type: kind, asset: { _type: 'reference', _ref: asset._id } };
  }

  async function run() {
    setBusy(true);
    setLog([]);
    try {
      const { showreel, photo, links, process, ...texts } = sample.settings as any;
      const settings: any = {
        _id: 'siteSettings', _type: 'siteSettings', ...texts,
        links: links.map((l: any, i: number) => ({ _key: `link${i}`, _type: 'link', ...l })),
        process: process.map((p: any, i: number) => ({ _key: `step${i}`, _type: 'step', ...p })),
      };
      if (showreel?.src) {
        say('Шоурил…');
        settings.showreel = {
          video: await upload(showreel.src, 'file'),
          ...(showreel.poster ? { poster: await upload(showreel.poster, 'image') } : {}),
        };
      }
      await client.createIfNotExists(settings);
      say('✓ Тексти головної, «про мене» й контактів');

      for (const [i, p] of sample.packages.entries()) {
        await client.createIfNotExists({ _id: `package-${i + 1}`, _type: 'servicePackage', ...p, orderRank: (i + 1) * 10 });
      }
      say('✓ Пакети послуг');

      for (const [i, p] of (sample.projects as any[]).entries()) {
        say(`${p.title}…`);
        const slides = [];
        for (const [k, s] of p.slides.entries()) {
          if (s.type === 'video') {
            slides.push({ _key: `s${k}`, _type: 'videoFile', alt: s.alt, file: await upload(s.src, 'file'),
              ...(s.poster ? { poster: await upload(s.poster, 'image') } : {}) });
          } else {
            slides.push({ _key: `s${k}`, _type: 'imageSlide', alt: s.alt, image: await upload(s.src, 'image') });
          }
        }
        await client.createIfNotExists({
          _id: `example-${i + 1}`, _type: 'project', title: p.title, title_en: p.title_en, year: p.year, category: p.category,
          description: p.description, description_en: p.description_en, slides, show: true, orderRank: (i + 1) * 10,
          links: (p.links || []).map((l: any, j: number) => ({ _key: `l${j}`, _type: 'link', ...l })),
        });
        say(`✓ ${p.title}`);
      }
      say('Готово! Відкрийте «Проєкти». Сайт оновиться після наступної збірки.');
    } catch (e) {
      say(`Помилка: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ padding: 32, maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 20, fontFamily: 'inherit' }}>
      <h1 style={{ margin: 0, fontSize: 24 }}>Перенести приклади в адмінку</h1>
      <p style={{ margin: 0, lineHeight: 1.5, opacity: 0.75 }}>
        Створить в адмінці ті самі проєкти, тексти й пакети послуг, що зараз показує сайт, з усіма фото й відео.
        Далі їх можна редагувати або видаляти як звичайні записи. Повторне натискання нічого не продублює.
      </p>
      <div>
        <Button icon={DownloadIcon} text={busy ? 'Переношу…' : 'Перенести приклади'} tone="primary" disabled={busy} onClick={run} />
      </div>
      {log.length > 0 && (
        <pre style={{ margin: 0, padding: 16, borderRadius: 8, border: '1px solid rgba(128,128,128,.3)', whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.6 }}>
          {log.join('\n')}
        </pre>
      )}
    </div>
  );
}

export const importTool = {
  name: 'import-examples',
  title: 'Імпорт прикладів',
  icon: DownloadIcon,
  component: ImportExamples,
};
