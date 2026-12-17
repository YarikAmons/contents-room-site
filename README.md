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
   - **Workers & Pages → Create application** → унизу сторінки посилання **Get started / Continue to Pages** (не створюйте Worker!) → **Import an existing Git repository** → GitHub → `contents-room-site`.
   - Налаштування збірки: Framework preset — **None**, Build command — `npm run build`, Build output directory — `web/dist`, Root directory — порожньо.
   - **Environment variables** → додайте `SANITY_PROJECT_ID` = ваш Project ID.
   - **Save and Deploy**. За 2–3 хвилини сайт буде на адресі `назва.pages.dev`.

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

## Заявки з сайту

Кнопки «Замовити» відкривають форму. Заявка зберігається в адмінці (розділ **Заявки**) і приходить у Telegram.

1. **Telegram-бот:** напишіть [@BotFather](https://t.me/BotFather) → `/newbot` → назва → отримаєте токен. Відкрийте свого бота й натисніть **Start**.
2. **Ваш Telegram ID:** напишіть [@userinfobot](https://t.me/userinfobot), він відповість числом (Id).
3. **Токен Sanity:** sanity.io/manage → проєкт → **API → Tokens → Add API token**, назва `site-orders`, права **Editor** → скопіюйте.
4. Cloudflare Pages → **Settings → Variables and Secrets** → додайте як **Secret**: `TELEGRAM_BOT_TOKEN` і `SANITY_WRITE_TOKEN` → **Retry deployment**.
5. Адмінка → **Головна, про мене, контакти → Контакти → Telegram ID для заявок** → вставте ID (кілька — через кому) → **Publish**.

## Англійська версія і автопереклад

Сайт має дві мови: `/` (українська) і `/en/` (англійська), перемикач УКР / ENG у шапці.
В адмінці редагуйте лише українські тексти: при натисканні **Publish** змінені тексти автоматично перекладаються англійською (безкоштовно, Cloudflare Workers AI, ліміт ~40 перекладів на день).
Англійські поля видно в блоці / вкладці **English 🇬🇧** — їх можна поправити вручну; ручна правка зберігається, доки не зміниться український текст. Кнопка «⋯ → Перекласти англійською заново» перекладає все наново.

Налаштування (один раз): Cloudflare Pages → **Settings → Bindings → Add → Workers AI**, Variable name `AI` → Save → **Retry deployment**. Також потрібен `SANITY_WRITE_TOKEN` (див. «Заявки з сайту»).
