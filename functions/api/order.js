// Приймає заявку з форми на сайті: надсилає в Telegram і зберігає в адмінці (Sanity).
// Змінні в Cloudflare Pages → Settings → Variables and Secrets:
//   SANITY_PROJECT_ID   — вже є
//   SANITY_WRITE_TOKEN  — токен Sanity з правами Editor (щоб заявки з'являлися в адмінці)
//   TELEGRAM_BOT_TOKEN  — токен бота від @BotFather (щоб приходили сповіщення)
// Telegram ID отримувача вказується в адмінці: «Головна, про мене, контакти» → Контакти.

const API = '2025-01-01';
const clip = (v, n) => String(v ?? '').trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ ok: false }, 400); }

  // Захист від ботів: приховане поле має бути порожнім, а форму не заповнюють за пів секунди
  if (body.website || Number(body.elapsed) < 1500) return json({ ok: true });

  const order = {
    name: clip(body.name, 100),
    contact: clip(body.contact, 200),
    package: clip(body.package, 100),
    message: clip(body.message, 2000),
    lang: body.lang === 'en' ? 'en' : 'uk',
  };
  if (!order.name || !order.contact) return json({ ok: false, error: 'missing' }, 400);

  const pid = env.SANITY_PROJECT_ID;
  const dataset = env.SANITY_DATASET || 'production';
  const results = [];

  if (pid && env.SANITY_WRITE_TOKEN) {
    results.push(fetch(`https://${pid}.api.sanity.io/v${API}/data/mutate/${dataset}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.SANITY_WRITE_TOKEN}` },
      body: JSON.stringify({ mutations: [{ create: { _type: 'order', ...order, status: 'new', createdAt: new Date().toISOString() } }] }),
    }).then((r) => r.ok));
  }

  if (env.TELEGRAM_BOT_TOKEN) {
    results.push(telegramChatIds(env, pid, dataset).then(async (ids) => {
      if (!ids.length) return false;
      const text = [
        '🆕 Нова заявка з сайту',
        `Пакет: ${order.package || '—'}`,
        `Мова сайту: ${order.lang === 'en' ? 'ENG' : 'УКР'}`,
        `Ім’я: ${order.name}`,
        `Контакт: ${order.contact}`,
        order.message ? `\n${order.message}` : '',
      ].join('\n');
      const sent = await Promise.all(ids.map((chat_id) =>
        fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id, text, disable_web_page_preview: true }),
        }).then((r) => r.ok)));
      return sent.some(Boolean);
    }));
  }

  const ok = (await Promise.all(results.map((p) => p.catch(() => false)))).some(Boolean);
  return json({ ok }, ok ? 200 : 502);
}

async function telegramChatIds(env, pid, dataset) {
  let raw = env.TELEGRAM_CHAT_ID || '';
  if (!raw && pid) {
    const q = encodeURIComponent('*[_id == "siteSettings"][0].telegramChatIds');
    const res = await fetch(`https://${pid}.api.sanity.io/v${API}/data/query/${dataset}?query=${q}`, {
      headers: env.SANITY_WRITE_TOKEN ? { Authorization: `Bearer ${env.SANITY_WRITE_TOKEN}` } : {},
    });
    if (res.ok) raw = (await res.json()).result || '';
  }
  return String(raw).split(/[\s,;]+/).filter((s) => /^-?\d+$/.test(s));
}

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
