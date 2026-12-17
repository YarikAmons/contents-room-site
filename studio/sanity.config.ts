import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemaTypes';
import { structure } from './structure';
import { importTool } from './importTool';
import { RetranslateAction, TRANSLATABLE, withAutoTranslate } from './translateActions';

const packageTemplates = [
  {
    "id": "package-1",
    "title": "Пакет «Старт» (з готовим текстом)",
    "schemaType": "servicePackage",
    "value": {
      "name": "Старт",
      "tag": "для маркетплейсів",
      "featured": false,
      "lead": "Предметні AI-фото, щоб продукт виглядав дорого на сайті й у картці товару.",
      "items": [
        "5 візуалів продукту в різних сценах",
        "Білий фон + лайфстайл",
        "Формати 1:1, 4:5, 3:4",
        "2 кола правок"
      ],
      "price": "від [ціна] грн",
      "time": "3–5 днів",
      "orderRank": 10
    }
  },
  {
    "id": "package-2",
    "title": "Пакет «Бренд» (з готовим текстом)",
    "schemaType": "servicePackage",
    "value": {
      "name": "Бренд",
      "tag": "найчастіше обирають",
      "featured": true,
      "lead": "Комплект контенту на місяць для Instagram і реклами.",
      "items": [
        "10 візуалів продукту",
        "2 рекламні Reels 9:16 (15–30 с)",
        "Тексти на кадрах і музика",
        "Єдиний стиль під бренд"
      ],
      "price": "від [ціна] грн",
      "time": "7–10 днів",
      "orderRank": 20
    }
  },
  {
    "id": "package-3",
    "title": "Пакет «Кампанія» (з готовим текстом)",
    "schemaType": "servicePackage",
    "value": {
      "name": "Кампанія",
      "tag": "запуск або свято",
      "featured": false,
      "lead": "Серія під запуск продукту, Новий рік, Black Friday чи 14 лютого.",
      "items": [
        "Концепція кампанії й мудборд",
        "15+ візуалів і 3–4 ролики",
        "Візуал упаковки або мокапи",
        "Адаптації під банери й сторіс"
      ],
      "price": "від [ціна] грн",
      "time": "2–3 тижні",
      "orderRank": 30
    }
  }
];

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'your-project-id';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

export default defineConfig({
  name: 'contents-room',
  title: 'contents room · адмінка',
  basePath: '/admin',
  projectId,
  dataset,
  plugins: [structureTool({ structure }), visionTool()],
  tools: (prev) => [...prev, importTool],
  schema: {
    types: schemaTypes,
    // Налаштування сайту існують в одному екземплярі
    // Пакети послуг можна створити з готовим текстом: «+» → обрати пакет
    templates: (prev) => [
      ...prev.filter((t) => t.schemaType !== 'siteSettings'),
      ...packageTemplates,
    ],
  },
  document: {
    actions: (prev, { schemaType }) => {
      let actions = schemaType === 'siteSettings' ? prev.filter((a) => !['duplicate', 'delete', 'unpublish'].includes(a.action ?? '')) : prev;
      if (TRANSLATABLE.includes(schemaType)) {
        actions = actions.map((a) => (a.action === 'publish' ? withAutoTranslate(a) : a));
        actions = [...actions, RetranslateAction];
      }
      return actions;
    },
  },
});
