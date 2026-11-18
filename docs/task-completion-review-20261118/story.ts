import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from '../../src/App.vue';
import { save } from '../../src/save';
import { foundationSiteCheckpoint } from '../../tools/foundation-sites-checkpoint';
import { journeyPlayer } from '../../tools/foundation-journey-checkpoint';
import '../../src/style.css';
import '../../src/scene.css';
import '../../src/immersive.css';
import '../../src/readability.css';
if (location.port !== '5239') throw new Error('Isolated review port required');
const site = new URLSearchParams(location.search).get('site') || 'estate';
const run = new URLSearchParams(location.search).get('run') || '';
const key = `story-review-${site}-${run}`;
if (!sessionStorage.getItem(key)) {
 let initial = foundationSiteCheckpoint(site === 'snow' ? 'snow' : 'estate', true);
 if (site === 'inn') {
  const p = journeyPlayer(initial);
  p.act({kind:'travel',destination:'inn'});
  initial = p.state;
 }
 await save(initial);
 sessionStorage.setItem(key,'seeded');
}
createApp(App).use(createPinia()).mount('#app');
