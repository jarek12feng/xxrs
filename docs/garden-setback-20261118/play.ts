import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../../src/App.vue';
import {save} from '../../src/save';
import {migrateSave} from '../../src/core';
import start from '../foundation-completion-20261113/normal-save-month1240.json';
import {seaPlayer} from '../../tools/outer-sea-checkpoint';
import '../../src/style.css';
import '../../src/scene.css';
import '../../src/immersive.css';
import '../../src/readability.css';
if (location.port !== '5276') throw Error('请使用独立验收端口');
if (!sessionStorage.getItem('garden-review')) {
 const player=seaPlayer(migrateSave(start)!);
 player.work(1000);
 player.herbs(16);
 for(const action of [{kind:'prepare'}, {kind:'route',route:'alone'}, {kind:'fight'}] as const)
   player.send({type:'goldenCore',action});
 await save(player.state);
 sessionStorage.setItem('garden-review','started');
}
createApp(App).use(createPinia()).mount('#app');
