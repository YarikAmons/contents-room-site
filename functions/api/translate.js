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

async function translate(env, source) {
  const messages = [
    {
      role: 'system',
      content:
        'You translate website copy for a Ukrainian AI content creator (product visuals, packaging, ad Reels) from Ukrainian to natural, concise marketing English. ' +
        'Return ONLY a JSON object with exactly the same keys as the input. Arrays stay arrays of the same length. ' +
        'Keep brand names (Millennium, Jay&Joy, Trendy Nails, Reels, Instagram) and placeholders in square brackets as they are; translate the words inside brackets, e.g. [ціна] -> [price]. Convert "грн" to "UAH".',
    },
    { role: 'user', content: JSON.stringify(source) },
  ];
  const out = await env.AI.run(MODEL, { messages, max_tokens: 2048, temperature: 0.2, response_format: { type: 'json_object' } });
  const text = typeof out?.response === 'string' ? out.response : JSON.stringify(out?.response ?? {});
  const match = text.match(/\{[\s\S]*\}/);
  return match ? JSON.parse(match[0]) : {};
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
