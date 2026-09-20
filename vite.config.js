import {defineConfig} from 'vite';
export default defineConfig({build:{outDir:'dist/client'},optimizeDeps:{esbuildOptions:{tsconfigRaw:{compilerOptions:{}}}}});
