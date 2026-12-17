# contents room — сайт-портфоліо Юлі

Сайт (`web/`, Astro) + адмінка (`studio/`, Sanity Studio за адресою `/admin`). Обидва збираються однією командою `npm run build` і безкоштовно живуть на Cloudflare Pages.
Після кожної публікації в адмінці Cloudflare сам перезбирає сайт за 1–2 хвилини.

Поки Sanity не підключено, сайт показує приклад із `web/src/data/sample.json`.

## Запуск (тільки в браузері, ~30 хвилин, нічого встановлювати не треба)

Адмінка збирається разом із сайтом і живе за адресою `ваш-сайт/admin`.

1. **Sanity** — сховище для робіт і текстів.
   - Зайдіть на https://www.sanity.io/manage і увійдіть через Google.
   - Натисніть **Create new project**, назва `contents-room`, план Free. Dataset `production` створиться сам.
   - На сторінці проєкту скопіюйте **Project ID** (8 символів).

2. **Cloudflare Pages** — сайт.
   - Зареєструйтесь на https://dash.cloudflare.com.
   - **Workers & Pages → Create → Pages → Import an existing Git repository** → підключіть GitHub → оберіть `contents-room-site`.
   - Налаштування збірки: Framework preset — **None**, Build command — `npm run build`, Build output directory — `web/dist`, Root directory — порожньо.
   - **Environment variables** → додайте `SANITY_PROJECT_ID` = ваш Project ID.
   - **Save and Deploy**. За 2–3 хвилини сайт буде на адресі `назва.pages.dev`.
   - Якщо Cloudflare створив **Worker** (з Deploy command `npx wrangler deploy`), теж підходить: у репозиторії є `wrangler.jsonc`. Змінну `SANITY_PROJECT_ID` тоді додайте в **Settings → Build → Variables and secrets**, а адреса буде `назва.<акаунт>.workers.dev`.

3. **Дозволити адмінці вхід**
   - sanity.io/manage → ваш проєкт → **API → CORS origins → Add CORS origin**.
   - Вставте адресу сайту (напр. `https://contents-room-site.pages.dev`) і поставте галочку **Allow credentials**. Save.

4. **Перший вхід в адмінку**
   - Відкрийте `https://назва.pages.dev/admin` і увійдіть тим самим Google-акаунтом.
   - Відкрийте **Головна, про мене, контакти**: тексти вже заповнені. Поправте, що треба, і натисніть **Publish**.
   - sanity.io/manage → **Members → Invite** → email Юлі (роль Editor або Administrator).

5. **Автооновлення сайту після публікації**
   - Cloudflare → ваш Pages-проєкт → **Settings → Builds → Deploy hooks → Add deploy hook** (назва `sanity`, гілка `main`) → скопіюйте URL.
   - sanity.io/manage → **API → Webhooks → Create webhook**: URL — скопійований, Dataset — `production`, Trigger on — Create, Update, Delete, HTTP method — POST. Save.

6. **Домен** (за бажанням) — Cloudflare → **Domain Registration → Register** (~$10–12/рік), потім у Pages-проєкті **Custom domains → Set up a custom domain**. Додайте новий домен також у CORS origins (крок 3).

Поки в адмінці немає жодного проєкту, сайт показує приклади з `web/src/data/sample.json`. Щойно Юля опублікує перший проєкт, приклади зникнуть. Так само з пакетами послуг.

## Як Юлі додати проєкт

`ваш-сайт/admin` → **Проєкти** → «+» → назва, тип, опис → **Слайди каруселі**: перетягніть фото й відео (перший слайд — обкладинка) → **Publish**. Через 1–2 хвилини проєкт на сайті.

Відео: MP4 до ~50 МБ, 1080p. Великі ролики краще залити на YouTube і додати слайд «Відео (посилання)».

## Розробка

```bash
cd web && npm install && npm run dev     # сайт на http://localhost:4321
cd studio && npm install && SANITY_STUDIO_PROJECT_ID=id npm run dev  # адмінка на http://localhost:3333/admin
```
