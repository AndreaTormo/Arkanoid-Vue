/**
 * vite.config.js
 * ==============
 * Configuración de Vite. El plugin oficial de Vue permite usar
 * componentes de un solo fichero (.vue). No hace falta tocarlo.
 */
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
});
