import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../../src/App.vue';
import {save} from '../../src/save';
import {escortCheckpoint} from './checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5263')throw new Error('Use isolated review port');
const run=new URLSearchParams(location.search).get('run')||'near';
if(!sessionStorage.getItem(run)){
 const s=escortCheckpoint(run);
 await save(s);sessionStorage.setItem(run,'seeded');
}
createApp(App).use(createPinia()).mount('#app');
