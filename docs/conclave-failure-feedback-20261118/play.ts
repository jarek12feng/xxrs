import {createApp} from 'vue';import {createPinia} from 'pinia';import App from '../../src/App.vue';import {save} from '../../src/save';import {conclaveFailureCheckpoint,type ReviewStage} from './checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5261')throw Error('Isolated conclave review only');
const query=new URLSearchParams(location.search),stage=query.get('stage')||'contest',key=`conclave-failure-${stage}-${query.get('run')||'1'}`;
if(!['contest','tournament','between','outer','inner'].includes(stage))throw Error('Unknown review stage');
if(!sessionStorage.getItem(key)){await save(conclaveFailureCheckpoint(stage as ReviewStage));sessionStorage.setItem(key,'seeded');}
createApp(App).use(createPinia()).mount('#app');
