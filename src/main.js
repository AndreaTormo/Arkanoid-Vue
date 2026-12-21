/**
 * main.js
 * =======
 * Punto de entrada: crea la aplicación Vue con el componente raíz App
 * y la monta en el <div id="app"> de index.html.
 */

import { createApp } from 'vue';
import App from './App.vue';
import './styles/global.css';

createApp(App).mount('#app');
