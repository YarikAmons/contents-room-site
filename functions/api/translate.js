// Автопереклад української → англійська для адмінки.
// Адмінка викликає це перед публікацією: функція читає чернетку документа, перекладає лише
// змінені українські поля (або порожні англійські) і записує результат у поля *_en.
// Потрібно: прив'язка Workers AI з назвою AI (Pages → Settings → Bindings) і SANITY_WRITE_TOKEN.

const API = '2025-01-01';
const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

const FIELDS = {
  siteSettings: {
    top: ['kicker', 'heroTitle', 'heroText', 'aboutTitle', 'aboutText', 'servicesNote', 'contactKicker', 'contactTitle'],
    lists: ['skills'],
    arrays: { process: ['title', 'text'] },
  },
  project: { top: ['title', 'description'], arrays: { slides: ['alt'] } },
  servicePackage: { top: ['name', 'tag', 'lead', 'price', 'time'], lists: ['items'] },
};

export async function onRequestPost({ request, env }) {
  if (!env.AI || !env.SANITY_WRITE_TOKEN || !env.SANITY_PROJECT_ID) return json({ ok: false, error: 'not-configured' }, 501);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false }, 400); }
  const id = String(body.id || '').replace(/^drafts\./, '');
  if (!/^[\w.-]{1,128}$/.test(id)) return json({ ok: false }, 400);
  const force = body.force === true;

  const sanity = sanityApi(env);
  const docs = await sanity.query('*[_id in [$draft, $id]]', { draft: `drafts.${id}`, id });
  const doc = docs.find((d) => d._id === `drafts.${id}`) || docs.find((d) => d._id === id);
  const cfg = doc && FIELDS[doc._type];
  if (!cfg) return json({ ok: true, translated: 0 });

  // Збираємо всі українські тексти з їхніми англійськими «парами»
  const entries = [];
  for (const f of cfg.top || []) if (typeof doc[f] === 'string') entries.push({ key: f, uk: doc[f], en: doc[`${f}_en`], set: `${f}_en` });
  for (const f of cfg.lists || []) if (Array.isArray(doc[f])) entries.push({ key: f, uk: doc[f], en: doc[`${f}_en`], set: `${f}_en`, list: true });
  for (const [arr, subs] of Object.entries(cfg.arrays || {})) {
    for (const item of doc[arr] || []) {
      for (const f of subs) {
        if (typeof item[f] === 'string' && item[f].trim()) {
          entries.push({ key: `${arr}.${item._key}.${f}`, uk: item[f], en: item[`${f}_en`], set: `${arr}[_key=="${item._key}"].${f}_en` });
        }
      }
    }
  }

  let from = {};
  try { from = JSON.parse(doc.translatedFrom || '{}'); } catch {}
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
  const todo = entries.filter((e) => !empty(e.uk) && (force || empty(e.en) || !same(from[e.key], e.uk)));
  if (!todo.length) return json({ ok: true, translated: 0 });

  const source = Object.fromEntries(todo.map((e) => [e.key, e.uk]));
  const result = await translate(env, source);

  const set = {};
  const newFrom = { ...from };
  for (const e of todo) {
    const v = result[e.key];
    if (e.list ? !Array.isArray(v) : typeof v !== 'string' || !v.trim()) continue;
    set[e.set] = e.list ? v.map(String) : v.trim();
    newFrom[e.key] = e.uk;
  }
  set.translatedFrom = JSON.stringify(newFrom);
  await sanity.mutate([{ patch: { id: doc._id, set } }]);
  return json({ ok: true, translated: Object.keys(set).length - 1 });
}

// Кожен текст перекладається окремим запитом, щоб у поле потрапляв лише чистий переклад.
// Відповідь перевіряється; якщо вона підозріла — запасний варіант: спеціалізована модель перекладу m2m100.
async function translate(env, source) {
  const out = {};
  await Promise.all(Object.entries(source).map(async ([key, value]) => {
    out[key] = Array.isArray(value)
      ? await Promise.all(value.map((v) => translateText(env, String(v))))
      : await translateText(env, String(value));
  }));
  return out;
}

const SYSTEM =
  'You are a professional translator. Translate the user message from Ukrainian into natural, concise marketing English for the website of an AI content creator (product visuals, packaging, ad Reels). ' +
  'Reply with the English translation ONLY: no quotes, no explanations, no notes, no alternatives. ' +
  'Keep brand and product names (Millennium, Jay&Joy, Trendy Nails, Coffee To Go, Reels, Instagram) unchanged. ' +
  'Translate words inside square brackets but keep the brackets, e.g. [ціна] -> [price]. Write "грн" as "UAH". "Предметка" means product photography.';

async function translateText(env, text) {
  if (!text.trim()) return text;
  try {
    const r = await env.AI.run(MODEL, {
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: text }],
      max_tokens: Math.min(1024, 64 + text.length * 2),
      temperature: 0,
    });
    const clean = cleanup(typeof r?.response === 'string' ? r.response : '');
    if (looksValid(text, clean)) return clean;
  } catch {}
  const m = await env.AI.run('@cf/meta/m2m100-1.2b', { text, source_lang: 'uk', target_lang: 'en' });
  return cleanup(m?.translated_text || text);
}

function cleanup(s) {
  let r = String(s).trim();
  r = r.replace(/^(english|translation|переклад)\s*:\s*/i, '');
  if (/^["“«].*["”»]$/s.test(r)) r = r.slice(1, -1).trim();
  return r;
}

// Переклад не має містити кирилиці, стрілок/міркувань і не має бути набагато довшим за оригінал
function looksValid(src, out) {
  if (!out) return false;
  if (/[а-яіїєґ]/i.test(out)) return false;
  if (/→|->|\btranslation is\b|\bso the\b/i.test(out) && !/→|->/.test(src)) return false;
  if (out.length > src.length * 3 + 40) return false;
  return true;
}

function sanityApi(env) {
  const base = `https://${env.SANITY_PROJECT_ID}.api.sanity.io/v${API}/data`;
  const ds = env.SANITY_DATASET || 'production';
  const headers = { Authorization: `Bearer ${env.SANITY_WRITE_TOKEN}`, 'Content-Type': 'application/json' };
  return {
    async query(q, params) {
      const qs = new URLSearchParams({ query: q, perspective: 'raw' });
      for (const [k, v] of Object.entries(params)) qs.set(`$${k}`, JSON.stringify(v));
      const r = await fetch(`${base}/query/${ds}?${qs}`, { headers });
      if (!r.ok) throw new Error(`query ${r.status}`);
      return (await r.json()).result || [];
    },
    async mutate(mutations) {
      const r = await fetch(`${base}/mutate/${ds}`, { method: 'POST', headers, body: JSON.stringify({ mutations }) });
      if (!r.ok) throw new Error(`mutate ${r.status}`);
    },
  };
}

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
