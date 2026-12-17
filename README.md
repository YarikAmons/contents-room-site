# contents room — сайт-портфоліо Юлі

Сайт (`web/`, Astro) + адмінка (`studio/`, Sanity). Сайт статичний і безкоштовно живе на Cloudflare Pages.
Після кожної публікації в адмінці Cloudflare сам перезбирає сайт за 1–2 хвилини.

Поки Sanity не підключено, сайт показує приклад із `web/src/data/sample.json`.

## Запуск (один раз, ~30 хвилин)

1. **Sanity (адмінка)**
   - Зареєструйтесь на https://www.sanity.io (безкоштовний план) і створіть проєкт `contents-room`, dataset `production`. Скопіюйте Project ID.
   - На комп’ютері:
     ```bash
     cd studio
     npm install
     SANITY_STUDIO_PROJECT_ID=ваш_id npx sanity login
     SANITY_STUDIO_PROJECT_ID=ваш_id npx sanity dataset import seed/content.ndjson production
     SANITY_STUDIO_PROJECT_ID=ваш_id npm run deploy
     ```
     Адмінка буде на https://contents-room.sanity.studio
   - sanity.io → Project → Members → Invite: запросіть Юлю.
   - sanity.io → Project → API → CORS origins: додайте адресу сайту.

2. **Cloudflare Pages (сайт)**
   - https://dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git → цей репозиторій.
   - Root directory: `web`, Build command: `npm run build`, Output: `dist`.
   - Environment variables: `SANITY_PROJECT_ID`, `SANITY_DATASET=production`, `SITE_URL=https://ваш-домен`.

3. **Автооновлення**
   - Cloudflare Pages → Settings → Builds → Deploy hooks → створіть хук, скопіюйте URL.
   - sanity.io → Project → API → Webhooks → Create: URL = хук Cloudflare, Trigger on: Create, Update, Delete, Filter: `_type in ["project","servicePackage","siteSettings"]`.

4. **Домен** — Cloudflare → Domain Registration → купіть домен (~$10–12/рік) і в Pages → Custom domains підключіть його.

## Як Юлі додати проєкт

Адмінка → **Проєкти** → «+» → назва, тип, опис → **Слайди каруселі**: перетягніть фото й відео (перший слайд — обкладинка) → **Publish**. Через 1–2 хвилини проєкт на сайті.

Відео: MP4 до ~50 МБ, 1080p. Великі ролики краще залити на YouTube і додати слайд «Відео (посилання)».

## Розробка

```bash
cd web && npm install && npm run dev     # сайт на http://localhost:4321
cd studio && npm install && npm run dev  # адмінка на http://localhost:3333
```
