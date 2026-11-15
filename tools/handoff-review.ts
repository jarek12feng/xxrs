import { createApp, h, ref, shallowRef } from 'vue';
import { dispatch, type Intent } from '../src/core';
import { createCultivator } from './cultivator-fixture';
import { goldenLateCheckpoint } from './golden-completion-checkpoint';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import ReunionScene from '../src/golden-reunion/ReunionScene.vue';
import HandoffActor from '../src/presentation/handoff/HandoffActor.vue';
import HandoffReceiver from '../src/presentation/handoff/HandoffReceiver.vue';
import { heroArt } from '../src/presentation/art';
import { handoffFrames, type HandoffProfile } from '../src/presentation/handoff/content';
import '../src/scene.css';
const merchant = createCultivator('交接验收', 'wood', 42);
merchant.stones = 200; merchant.qi = 120; merchant.social.gender = 'male';
let heroine = goldenLateCheckpoint();
for (const action of [{kind:'invite'}, {kind:'meet'}, {kind:'plan',approach:'ward'}, {kind:'anchor'}, {kind:'cross'}] as const) {
  heroine = dispatch(heroine,{id:`review-${action.kind}`,type:'goldenStory',action:{kind:'reunion',action}});
}
createApp({setup(){
  const mode = ref<'merchant'|'heroine'|'poses'>('merchant');
  const game = shallowRef(structuredClone(merchant));
  const width = ref('1280px'); let serial = 0;
  const outfit=ref(3);
  function select(next: typeof mode.value) {mode.value=next;game.value=structuredClone(next==='heroine'?heroine:merchant);}
  function act(intent: Intent) {game.value=dispatch(game.value,{...intent,id:`handoff-review-${++serial}`});}
  return ()=>h('main',[
    h('nav',{style:'display:flex;gap:12px;padding:12px;background:#142b25;color:white'},[
      ...(['merchant','heroine','poses'] as const).map((key,i)=>h('button',{onClick:()=>select(key)},['坊市样板','古渡样板','逐姿态检查'][i])),
      h('button',{onClick:()=>width.value=width.value==='1280px'?'1920px':'1280px'},'切换1280/1920宽度'),
      h('span','隔离验收 · 不读写用户存档'),
      ...['金丹','元婴'].map((label,i)=>h('button',{onClick:()=>{outfit.value=i+3;if(mode.value==='heroine')game.value={...structuredClone(heroine),realm:i+2};}},label)),
    ]),
    mode.value==='poses' ? h('div',{style:'background:#294438;padding:20px;display:grid;grid-template-columns:repeat(5,380px)'},
      ([outfit.value<2?'merchant':'su-tide-work'] as HandoffProfile[]).flatMap(profile=>handoffFrames(profile,false).map(({value})=>h('div',{style:'position:relative;height:410px'},[
        h('p',{style:'color:white'},`${profile} / ${value.phase}`),
        h(HandoffActor,{profile,frame:value,facing:profile==='merchant'?1:-1,fallbackFacing:1,fallback:'/art/companionship/shentinglan-work.webp',label:profile,style:`position:absolute;bottom:0;left:${profile==='merchant'?0:120}px;height:300px;width:225px`}),
        h(HandoffReceiver,{profile,frame:value,character:heroArt(outfit.value===1?'female':'male',outfit.value<2?0:outfit.value-1),label:'主角',facing:profile==='merchant'?-1:1,position:{x:0,y:100},style:`left:${profile==='merchant'?232:112}px;height:300px;width:225px`}),
      ])))) : h('div',{style:`width:${width.value};height:${width.value==='1280px'?720:1080}px;position:relative;overflow:hidden;background:#10251d;color:#f6edda`},[
      h(mode.value==='merchant'?QiJourneyPanel:ReunionScene,{key:mode.value,game:game.value,busy:false,onAct:act}),
    ]),
  ]);
}}).mount('#app');
