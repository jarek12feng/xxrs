import { createApp, h, ref, shallowRef } from 'vue';
import { dispatch, type Intent } from '../src/core';
import { createCultivator } from './cultivator-fixture';
import { goldenLateCheckpoint } from './golden-completion-checkpoint';
import EventScene from '../src/scene2d/EventScene.vue';
import SceneBackdrop from '../src/SceneBackdrop.vue';
import OpeningScene from '../src/scene2d/OpeningScene.vue';
import QiNarrativeScene from '../src/qi-journey/QiNarrativeScene.vue';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import ReunionScene from '../src/golden-reunion/ReunionScene.vue';
import '../src/style.css';
import '../src/scene.css';
import '../src/immersive.css';
import '../src/readability.css';
import '../src/panel-surfaces.css';

let opening = createCultivator('对白验收', 'wood', 42);
for (const action of ['inspect','depart'] as const) opening = dispatch(opening,{type:'adventure',action,id:action});
const merchant = createCultivator('对白验收', 'wood', 42);
merchant.stones = 200; merchant.qi = 120; merchant.social.gender = 'male';
let heroine = goldenLateCheckpoint();
for (const action of [{kind:'invite'}, {kind:'meet'}] as const) {
  heroine = dispatch(heroine,{id:`dialogue-${action.kind}`,type:'goldenStory',action:{kind:'reunion',action}});
}
const fixtures = { opening, merchant, heroine, teacher: merchant, event: opening, mentor: merchant };
const components = { opening: OpeningScene, merchant: QiJourneyPanel, heroine: ReunionScene, teacher: QiNarrativeScene };
createApp({ setup() {
  const mode = ref<keyof typeof fixtures>('opening');
  const game = shallowRef(structuredClone(opening));
  const large = ref(false); const width = ref(1280); const publish = ref(true); let serial = 0;
  function select(next: keyof typeof fixtures) { mode.value = next; game.value = structuredClone(fixtures[next]); }
  function act(intent: Intent) {
    const next = dispatch(game.value, {...intent,id:`dialogue-review-${++serial}`});
    if (publish.value) game.value = next;
  }
  return () => h('main', {class:large.value ? 'large-reading' : '', style:'max-width:none;margin:0;padding:0'}, [
    h('nav', { style:'display:flex;flex-wrap:wrap;gap:8px;padding:8px;background:#142b25;color:white' }, [
      ...(['opening','merchant','heroine','event','mentor','teacher'] as const).map((key, i) => h('button',{onClick:()=>select(key)},['开场初遇','坊市交易','古渡重逢','事件相谈','师门相谈','药坪问学'][i])),
      h('button',{onClick:()=>large.value=!large.value},large.value ? '正常字号' : '大字模式'),
      h('button',{onClick:()=>width.value=width.value===1280?1920:1280},`宽度 ${width.value}`),
      h('button',{onClick:()=>publish.value=!publish.value}, publish.value ? '保存成功' : '模拟保存失败'),
      h('span',`隔离样板，不读写存档 · ${game.value.month}月 · 回春散${game.value.growth.medicines.healing}`),
    ]),
    h('div',{class:'immersive-shell dialogue-review-stage',style:`width:min(100%, ${width.value}px);--review-stage-height:${width.value*9/16}px;position:relative;background:#10251d;color:#f6edda`},[
      mode.value === 'event' ? h(EventScene,{image:'/scenes/mist-path.jpg',title:'渡口相叙',body:'陆迟收起旧剑，递来家书。',speaker:'陆迟',speechTurns:['我爹进山采药，再没回来。我娘每年还在渡口留一盏灯。','我想筑基，不是要她再等一百年。是想有本事进山，把父亲带回家。']},()=>h('button',{onClick:()=>select('mentor')},'带信上路 · 一月')) : mode.value === 'mentor' ? h(SceneBackdrop,{image:'/scenes/apothecary.jpg',title:'药坪',speaker:'温蘅',quote:'来，替我看看这几味药。出山的事不急，先把自己的气息养稳。',liveSpeech:true,compact:true}) : h(components[mode.value],{key:mode.value,game:game.value,busy:false,onAct:act}),
    ]),
  ]);
}}).mount('#app');
