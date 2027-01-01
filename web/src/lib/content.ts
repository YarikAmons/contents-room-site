import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import sample from '../data/sample.json';
import type { Lang } from './i18n';

export type Slide = { type: 'image' | 'video' | 'embed'; src: string; poster?: string; alt: string };
export type Project = {
  title: string; year: string; category: string; description: string;
  slides: Slide[]; links: { label: string; url: string }[];
};
export type Content = typeof sample & { projects: Project[] };

const projectId = import.meta.env.SANITY_PROJECT_ID;
const dataset = import.meta.env.SANITY_DATASET || 'production';

const query = `{
  "settings": *[_type == "siteSettings"][0]{
    ..., "photo": photoImage.asset->url, "showreel": showreel{ "type": select(defined(video) => "video", "image"),
      "src": coalesce(video.asset->url, image.asset->url), "poster": poster.asset->url }
  },
  "projects": *[_type == "project" && !(_id in path("drafts.**")) && show != false] | order(orderRank asc, year desc){
    title, title_en, year, category, description, description_en,
    "slides": slides[]{
      "type": select(_type == "videoFile" => "video", _type == "videoLink" => "embed", "image"),
      "src": select(_type == "videoFile" => file.asset->url, _type == "videoLink" => url, null),
      "poster": poster.asset->url, image, alt, alt_en
    },
    "links": coalesce(links, [])
  },
  "packages": *[_type == "servicePackage"] | order(orderRank asc){ ... }
}`;

// Для англійської версії підставляє поля з суфіксом _en (якщо заповнені), інакше лишає українські
function localize<T>(value: T, lang: Lang): T {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang)) as T;
  if (!value || typeof value !== 'object') return value;
  const out: any = {};
  for (const [k, v] of Object.entries(value)) {
    if (k.endsWith('_en')) continue;
    const en = (value as any)[`${k}_en`];
    const hasEn = en !== undefined && en !== null && en !== '' && !(Array.isArray(en) && !en.length);
    out[k] = localize(lang === 'en' && hasEn ? en : v, lang);
  }
  return out;
}

export async function getContent(lang: Lang = 'uk'): Promise<Content> {
  return localize(await load(), lang);
}

let cache: Promise<Content> | undefined;
const load = () => (cache ??= fetchContent());

async function fetchContent(): Promise<Content> {
  if (!projectId) return sample as Content; // без Sanity сайт показує приклад із sample.json
  const client = createClient({ projectId, dataset, apiVersion: '2025-01-01', useCdn: false });
  const builder = createImageUrlBuilder({ projectId, dataset });
  let data: any;
  try {
    data = await client.fetch(query);
  } catch (e) {
    console.warn('Не вдалося отримати дані з Sanity, показую приклад:', (e as Error).message);
    return sample as Content;
  }
  const fromCms = Object.fromEntries(Object.entries(data.settings || {}).filter(([, v]) => v !== null && v !== '' && !(Array.isArray(v) && !v.length)));
  const settings: any = { ...sample.settings, ...fromCms };
  // Ціни калькулятора, не заповнені в адмінці, беруться зі sample.json
  settings.calculator = { ...sample.settings.calculator };
  for (const [k, v] of Object.entries(data.settings?.calculator || {})) if (typeof v === 'number') settings.calculator[k] = v;
  // Якщо сторінку налаштовано в адмінці, шоурил береться тільки звідти (порожньо або вимкнено = без відео)
  if (data.settings) {
    settings.showreel = data.settings.showShowreel !== false && data.settings.showreel?.src ? data.settings.showreel : null;
  }
  const projects: Project[] = (data.projects || []).map((p: any) => ({
    ...p,
    slides: (p.slides || []).map((s: any) => ({
      type: s.type,
      src: s.type === 'image' ? builder.image(s.image).width(1080).height(1350).fit('crop').auto('format').url() : s.src,
      poster: s.poster ? `${s.poster}?w=1080&h=1350&fit=crop&auto=format` : undefined,
      alt: s.alt || p.title,
      alt_en: s.alt_en || p.title_en,
    })),
  }));
  // Поки в адмінці порожньо, показуємо приклади, щоб сайт не був пустим
  const shown = projects.length ? projects : (sample.projects as Project[]);
  const categories = [...new Set(shown.map((p) => p.category).filter(Boolean))];
  return { ...sample, settings, projects: shown, categories, packages: data.packages?.length ? data.packages : sample.packages } as Content;
}
