import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from '../../src/App.vue';
import { save } from '../../src/save';
import { estateRevisitCheckpoint } from '../../tools/world-revisits-checkpoint';
import '../../src/style.css';
import '../../src/scene.css';
import '../../src/immersive.css';
import '../../src/readability.css';
// Use only on a dedicated origin; this deliberately seeds an isolated review save.
if (location.port !== '5238') throw new Error('Review requires isolated port 5238');
if (!sessionStorage.getItem('task-completion-review')) {
  await save(estateRevisitCheckpoint());
  sessionStorage.setItem('task-completion-review', 'seeded');
}
createApp(App).use(createPinia()).mount('#app');
