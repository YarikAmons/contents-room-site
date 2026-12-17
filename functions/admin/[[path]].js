// Адмінка — односторінковий застосунок: будь-яка адреса /admin/... віддає /admin/index.html,
// якщо такого файлу немає (напр. /admin/structure/project або /admin/import-examples після оновлення сторінки).
export async function onRequest({ request, next, env }) {
  const res = await next();
  if (res.status !== 404) return res;
  const url = new URL(request.url);
  url.pathname = '/admin/';
  url.search = '';
  return env.ASSETS.fetch(new Request(url.toString(), { headers: request.headers }));
}
