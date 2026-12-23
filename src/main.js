import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'bootstrap';
import './assets/style.css'; 
import CanvasJSChart from '@canvasjs/vue-charts';
import { registerSW } from 'virtual:pwa-register';

async function bootstrap() {
  if ('caches' in window) {
    try {
      await window.caches.delete('api-cache');
    } catch {
      // The app can still start when browser storage is unavailable.
    }
  }

  registerSW({ immediate: true });

  const app = createApp(App);
  app.use(router);
  app.use(CanvasJSChart);
  app.mount('#app');
}

bootstrap();
