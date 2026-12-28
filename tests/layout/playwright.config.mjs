import { defineConfig } from '@playwright/test';

const PORT = 3192;

export default defineConfig({
  testDir: '.',
  testMatch: '*.layout.mjs',
  workers: 4,
  fullyParallel: true,
  timeout: 60_000,
  reporter: 'list',
  outputDir: '../../node_modules/.cache/layout/results',
  use: { baseURL: `http://localhost:${PORT}/`, locale: 'zh-TW' },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    ...[431, 520, 600, 700].map((width) => ({ name: `w${width}`, use: { viewport: { width, height: 820 } } })),
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'short1280', use: { viewport: { width: 1280, height: 720 } } },
    { name: 'cg800', use: { viewport: { width: 800, height: 450 } } },
    { name: 'short1366', use: { viewport: { width: 1366, height: 768 } } },
  ],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    cwd: '../..',
    url: `http://localhost:${PORT}/`,
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
