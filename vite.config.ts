import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { gerarServiceWorker } from './sw/gerar';

/** RNF02: writes dist/sw.js with this build's version and file list (production build only). */
function serviceWorker(): Plugin {
  return {
    name: 'bymyself-service-worker',
    apply: 'build',
    generateBundle(_opcoes, bundle) {
      const modelo = readFileSync(path.resolve(import.meta.dirname, 'sw/sw.js'), 'utf-8');
      const { codigo } = gerarServiceWorker(modelo, Object.keys(bundle));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: codigo });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), serviceWorker()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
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
