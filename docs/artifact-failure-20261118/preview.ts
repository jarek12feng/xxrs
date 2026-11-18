import {createApp} from 'vue';
import {createPinia} from 'pinia';
import App from '../../src/App.vue';
import {save} from '../../src/save';
import {artifactGrowthCheckpoint} from '../../tools/artifact-growth-checkpoint';
import {goldenCompletionPlayer} from '../../tools/golden-completion-checkpoint';
import '../../src/style.css';
import '../../src/scene.css';
import '../../src/immersive.css';
import '../../src/readability.css';
if(location.port !== '5262') throw Error('Isolated review port required');
if(!sessionStorage.getItem('artifact-recovery')) {
  const player = goldenCompletionPlayer(artifactGrowthCheckpoint());
  player.work(6000);
  await save(player.state);
  sessionStorage.setItem('artifact-recovery','started');
}
createApp(App).use(createPinia()).mount('#app');
