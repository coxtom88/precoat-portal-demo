import {defineConfig} from 'vite';
export default defineConfig({build:{rollupOptions:{input:'portal.js',output:{entryFileNames:'assets/portal.js',assetFileNames:asset=>asset.name?.endsWith('.css')?'assets/portal.css':'assets/[name]-[hash][extname]'}}}});
