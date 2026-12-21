import { defineConfig } from '@playwright/test';

const PORT = 3192;

export default defineConfig({
  testDir: '.',
  testMatch: '*.layout.mjs',
  workers: 1,
  reporter: 'list',
  outputDir: '../../node_modules/.cache/layout/results',
  use: { baseURL: `http://localhost:${PORT}/`, locale: 'zh-TW' },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    cwd: '../..',
    url: `http://localhost:${PORT}/`,
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
