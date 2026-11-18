import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../../src/App.vue';
import {save} from '../../src/save';
import {commissionCheckpoint} from './checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5242')throw Error('Review requires isolated port 5242');
const query=new URLSearchParams(location.search);
const mode=query.get('mode')||'estate';
const key=`commission-review-v1-${mode}-${query.get('run')||''}`;
if(!sessionStorage.getItem(key)){await save(commissionCheckpoint(mode));sessionStorage.setItem(key,'seeded');}
createApp(App).use(createPinia()).mount('#app');
