import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../src/App.vue';
import {save} from '../src/save';
import {outerSeaCheckpoint} from './outer-sea-checkpoint';
import '../src/style.css';
import '../src/scene.css';
import '../src/immersive.css';
import '../src/readability.css';
import '../src/start-screen.css';
// Explicitly isolated developer origin only: never overwrite a normal player port.
if (location.hostname !== '127.0.0.1' || location.port !== '5236') throw new Error('验收页仅允许独立端口5236');
const button=document.createElement('button');
button.textContent='建立外海验收档并打开游戏（仅此独立端口）';
document.querySelector('#app')!.append(button);
button.onclick=async()=>{
 button.disabled=true;
 const game=outerSeaCheckpoint();
 game.stones=1200; // Isolated integration fixture funds one quoted passage.
 await save(game);
 button.remove();createApp(App).use(createPinia()).mount('#app');
};
