import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../../src/App.vue';
import {save} from '../../src/save';
import {remainingSetbackCheckpoint} from './checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5252')throw new Error('Use isolated review port');
const run=new URLSearchParams(location.search).get('run')||'deer-zero';
if(!sessionStorage.getItem(run)){
 const s=remainingSetbackCheckpoint(run);
 await save(s);sessionStorage.setItem(run,'seeded');
}
createApp(App).use(createPinia()).mount('#app');
