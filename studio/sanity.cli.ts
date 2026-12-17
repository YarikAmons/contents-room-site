import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'your-project-id',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // Адреса адмінки після `npm run deploy`: https://contents-room.sanity.studio
  studioHost: 'contents-room',
  deployment: { autoUpdates: true },
});
