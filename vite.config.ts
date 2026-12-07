import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const ROOT_DIR = import.meta.dirname;
const STATIC_ROOT_FILES = [
  'styles.css',
  'script.js',
  '404.html',
  '.nojekyll',
  'robots.txt',
  'CNAME.example',
];

export default defineConfig(() => {
  return {
    base: './',
    publicDir: false as const,
    plugins: [
      react(),
      tailwindcss(),
      // Copies static root assets and Pages files into dist/ so both
      // root branch deploys and dist/ Actions deploys work identically.
      {
        name: 'copy-static-pages-files',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(ROOT_DIR, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }

          for (const file of STATIC_ROOT_FILES) {
            const srcFile = path.resolve(ROOT_DIR, file);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, path.resolve(distDir, file));
            }
          }

          const rootAssets = path.resolve(ROOT_DIR, 'assets');
          const distAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(rootAssets)) {
            fs.cpSync(rootAssets, distAssets, {recursive: true, force: true});
          }

          // Copies src/assets into dist/ so root-relative URLs like
          // "/src/assets/images/..." (e.g. generate_image output) still resolve
          // in production builds. Do not remove.
          const srcAssets = path.resolve(ROOT_DIR, 'src/assets');
          const distSrcAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distSrcAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(ROOT_DIR, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
