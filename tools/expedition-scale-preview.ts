// Isolated public-command route; never reads or writes the normal player save.
import { createApp, h, shallowRef } from 'vue';
import { dispatch, validState, type Intent } from '../src/core';
import { expeditionSession } from './expedition-simulation';
import ExpeditionPanel from '../src/expedition/ExpeditionPanel.vue';
import '../src/style.css';
import '../src/scene.css';
const route = expeditionSession();
route.prepare();
route.send({ type: 'expedition', action: 'accept' });
route.send({ type: 'expedition', action: 'enter' });
route.fight();
route.send({ type: 'expedition', action: 'studyArray' });
route.send({ type: 'expedition', action: 'enter' });
const game = shallowRef(route.state);
let serial = 0;
createApp({ setup: () => () => h('main', [
  h('p', '隔离复验：公开命令路线；不读取、不覆盖正常存档。'),
  h(ExpeditionPanel, { game: game.value, busy: false, onAct: (intent: Intent) => {
    const next = dispatch(game.value, { ...intent, id: `scale-review-${++serial}` });
    if (!validState(next)) throw new Error('Invalid battle state');
    game.value = next;
  } }),
]) }).mount('#app');
