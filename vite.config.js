import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const CRAZYGAMES_SDK = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';

/** CrazyGames 版：英文頁首、載入 SDK、換成 crazygames 入口，拿掉指向站內絕對路徑的圖示與 manifest，圖示改為空的 data URL，瀏覽器就不會去要 /favicon.ico。 */
const crazyGamesHtml = () => ({
  name: 'emberstair-crazygames-html',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html
      .replace('<html lang="zh-TW">', '<html lang="en">')
      .replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="data:," />')
      .replace(/\s*<link rel="(apple-touch-icon|manifest)"[^>]*>/g, '')
      .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, '<meta name="description" content="Emberstair: an original deck-building card climber." />')
      .replace(/<title>[^<]*<\/title>/, '<title>Emberstair</title>')
      .replace(/<noscript>[^<]*<\/noscript>/, '<noscript>Emberstair needs JavaScript to run.</noscript>')
      .replace('<script type="module" src="/src/index.jsx"></script>', `<script src="${CRAZYGAMES_SDK}"></script>\n    <script type="module" src="/src/crazygames/main.jsx"></script>`),
  },
});

export default defineConfig(({ mode }) => {
  const crazy = mode === 'crazygames';
  return {
    plugins: crazy ? [react(), crazyGamesHtml()] : [react()],
    publicDir: crazy ? false : 'public',
    build: {
      outDir: crazy ? 'dist-crazygames' : 'build',
    },
    server: {
      port: 3000,
      strictPort: true,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/setupTests.js',
      include: ['src/**/*.test.{js,jsx}'],
    },
  };
});
