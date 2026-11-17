import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../src/App.vue';
import {mistCheckpoint} from './mist-checkpoint';
import {save} from '../src/save';
import '../src/style.css';
import '../src/scene.css';
import '../src/immersive.css';
import '../src/readability.css';
import '../src/start-screen.css';
// The isolated origin is intentional: never seed or overwrite the user's 5173 save.
if(location.hostname==='127.0.0.1' && location.port==='5198') {
  const state=mistCheckpoint();
  state.injury=2;
  await save(state);
  createApp(App).use(createPinia()).mount('#app');
} else document.querySelector('#app')!.textContent='请在隔离端口5198运行验收页，不使用正式试玩存档。';
