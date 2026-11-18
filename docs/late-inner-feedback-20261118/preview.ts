import {createApp} from 'vue';import {createPinia} from 'pinia';import App from '../../src/App.vue';import {save} from '../../src/save';import {innerFeedbackCheckpoint} from './checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5262')throw Error('Isolated review port only');
const q=new URLSearchParams(location.search),mode=q.get('mode')||'inner',key=`late-inner-${mode}-${q.get('run')||'1'}`;
if(!sessionStorage.getItem(key)){await save(mode==='han-vulnerable' ? (await import('../han-pursuit-feedback-20261118/battle-checkpoint')).vulnerablePatrol() : innerFeedbackCheckpoint(mode));sessionStorage.setItem(key,'seeded');}
createApp(App).use(createPinia()).mount('#app');
