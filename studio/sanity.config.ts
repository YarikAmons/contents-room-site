import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemaTypes';
import { structure } from './structure';
import { importTool } from './importTool';
import sample from '../web/src/data/sample.json';
import { RetranslateAction, TRANSLATABLE, withAutoTranslate } from './translateActions';

// Шаблони пакетів з готовим текстом беруться з прикладів сайту
const packageTemplates = sample.packages.map((p, i) => ({
  id: `package-${i + 1}`,
  title: `Пакет «${p.name}» (з готовим текстом)`,
  schemaType: 'servicePackage',
  value: { ...Object.fromEntries(Object.entries(p).filter(([k]) => !k.endsWith('_en'))), orderRank: (i + 1) * 10 },
}));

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
