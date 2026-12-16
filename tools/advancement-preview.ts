/** Isolated display fixtures, no save access or persistent commands. */
import { createApp, h, ref } from 'vue';
import { createFileEffects } from '../src/file-effects';
import ActionFeedback from '../src/ActionFeedback.vue';
import { actionReceipt } from '../src/action-feedback';
import { advancementPair } from './advancement-fixture';

const realm = ref<0 | 1 | 2 | 3>(2), stage = ref<1 | 2 | 3>(1), serial = ref(0), audible = ref(false);
const effects = createFileEffects();
window.addEventListener('pagehide', () => effects.dispose());
document.addEventListener('visibilitychange', () => effects.hidden(document.hidden));

function receipt() {
  const { before, after } = advancementPair(realm.value, stage.value);
  return actionReceipt(before, after, { type:'advance', activity:'cultivate', months:1 })!;
}
function replay() { serial.value++; }
function sound() {
  audible.value = !audible.value;
  effects.settings(audible.value, .35);
  effects.unlock();
  replay();
}
createApp({
  render: () => h('main', [
    h('nav', [
      h('span', '隔离演出 · 不写存档'),
      h('button', { onClick:sound }, audible.value ? '关闭声音' : '开启声音并重播'),
      ...([0, 1, 2, 3] as const).map(r => h('button', {
        'aria-pressed':realm.value === r, onClick:() => { realm.value = r; replay(); },
      }, ['炼气','筑基','金丹','元婴'][r] + '晋升')),
      ...([1, 2, 3] as const).map(n => h('button', {
        'aria-pressed':stage.value === n, onClick:() => { stage.value = n; replay(); },
      }, ['中期','后期','圆满'][n - 1])),
    ]),
    h('div', { id:'preview' }, [h(ActionFeedback, {
      key:serial.value, receipt:receipt(), expanded:true,
      onSound:cue => effects.cue(cue), onStopSound:cue => effects.stopCue(cue), onClose:replay,
    })]),
  ]),
}).mount('#app');
