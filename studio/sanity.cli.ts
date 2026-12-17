import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'your-project-id',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // Адмінка збирається разом із сайтом і доступна за адресою /admin
  project: { basePath: '/admin' },
  deployment: { autoUpdates: false },
});
