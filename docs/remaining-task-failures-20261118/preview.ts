import {createApp} from 'vue';import {createPinia} from 'pinia';import App from '../../src/App.vue';import {save} from '../../src/save';import {lateFailureCheckpoint} from './late-checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5253')throw Error('Isolated review port only');
const q=new URLSearchParams(location.search),mode=q.get('mode')||'lizhao',key=`remaining-late-${mode}-${q.get('run')||'1'}`;
if(!sessionStorage.getItem(key)){await save(lateFailureCheckpoint(mode));sessionStorage.setItem(key,'seeded');}
createApp(App).use(createPinia()).mount('#app');
