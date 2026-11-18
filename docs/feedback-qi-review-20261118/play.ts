import { createApp } from 'vue';import { createPinia } from 'pinia';import App from '../../src/App.vue';import { save } from '../../src/save';import {qiReviewCheckpoint,qiComparisonCheckpoint,qiFailureCheckpoint} from './checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5241')throw Error('isolated review only');
const stage=new URLSearchParams(location.search).get('stage')||'scales',run=new URLSearchParams(location.search).get('run')||'a',key=`qi-feedback-${stage}-${run}`;
if(!sessionStorage.getItem(key)){const pair=/^compare-(beast|construct)-(on|off)$/.exec(stage);await save(pair?qiComparisonCheckpoint(pair[1] as 'beast'|'construct',pair[2]==='on'):stage==='failure'?qiFailureCheckpoint():qiReviewCheckpoint(stage));sessionStorage.setItem(key,'yes');}
createApp(App).use(createPinia()).mount('#app');
