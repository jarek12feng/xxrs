import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../../src/App.vue';
import {save} from '../../src/save';
import {snowComparisonCheckpoint} from './checkpoint';
import '../../src/style.css';import '../../src/scene.css';import '../../src/immersive.css';import '../../src/readability.css';
if(location.port!=='5251')throw Error('Isolated snow review port only');
const query=new URLSearchParams(location.search),battle=query.get('battle')||'deer',group=query.get('group')||'none';
if(!['deer','rescue'].includes(battle)||!['none','public','protect'].includes(group))throw Error('Unknown snow comparison branch');
const key=`snow-comparison-${battle}-${group}-${query.get('run')||'1'}`;
if(!sessionStorage.getItem(key)){
 await save(snowComparisonCheckpoint(battle as 'deer'|'rescue',group as 'none'|'public'|'protect'));
 sessionStorage.setItem(key,'seeded');
}
createApp(App).use(createPinia()).mount('#app');
