import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import {createApp,nextTick,type App as VueApp} from 'vue';
import {createPinia} from 'pinia';
import {afterEach,expect,it,vi} from 'vitest';
import App from '../src/App.vue';
import {dispatch,validState} from "../src/core";
import {foundationStep} from '../tools/foundation-playthrough';
import {moves} from '../src/expedition/content';
import {qiEnemy,qiPreview} from '../src/qi-journey/rules';
import {load,save} from '../src/save';
import {foundationCombatFixture} from '../tools/foundation-combat-fixture';
vi.mock('../src/save',()=>({load:vi.fn(),save:vi.fn()}));
let app:VueApp;
it('closing a foundation field victory keeps the player at the scene instead of opening the map',async()=>{
 vi.useFakeTimers();vi.mocked(save).mockResolvedValue();
 const state=foundationCombatFixture('well','spring','vial');
 state.foundationJourney.location='ferry';
 state.foundationJourney.duel!.enemy=1;
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 [...document.querySelectorAll('button')].find(b=>b.textContent?.includes('继续游戏'))!.click();await flush();
 document.querySelector<HTMLButtonElement>('.combat-commands button')!.click();await flush();
 expect(vi.mocked(save).mock.calls.at(-1)![0].foundationJourney.won).toContain('well');
 expect(document.querySelector('.feedback-layer')).toBeNull();
 expect(document.querySelector('.combat-enemy img')?.getAttribute('alt')).toContain('石偶');
 const report=document.querySelector<HTMLButtonElement>('.receipt-dock .receipt-inspect');
 expect(report).not.toBeNull();
 report!.click();await flush();
 expect(document.querySelector('.feedback-layer')).not.toBeNull();
 [...document.querySelectorAll('button')].find(b=>b.textContent?.includes('知晓结果'))!.click();await flush();
 expect(document.querySelector('[role="dialog"]')).toBeNull();
 expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('foundation');
});
async function flush(){for(let i=0;i<12;i++)await nextTick();}
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});
it('real App keeps battle commands clear, preserves receipt details and restores navigation after retreat',async()=>{
 vi.useFakeTimers();vi.mocked(save).mockResolvedValue();
 let state=createGame('战场布局','wood',42);
 for(let i=0;i<400&&!state.qiJourney.duel;i++)state=dispatch(state,{...foundationStep(state),id:`layout-${i}`});
 expect(state.qiJourney.duel).not.toBeNull();expect(validState(state)).toBe(true);
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 [...document.querySelectorAll('button')].find(b=>b.textContent?.includes('继续游戏'))!.click();await flush();
 expect(document.querySelector('.scene-combat')).not.toBeNull();
 expect(document.querySelector('.quick-dock')).toBeNull();
 expect(document.querySelector('.journey > nav')).toBeNull();
 expect(document.querySelector('[aria-label="案头 Esc"]')).not.toBeNull();
 const move=document.querySelector<HTMLButtonElement>('.combat-commands button:not([disabled])')!;
 expect(move).not.toBeNull();move.click();await flush();
 expect(save).toHaveBeenCalled();expect(document.querySelector('.combat-bar')).not.toBeNull();
 expect(document.querySelector('.receipt-dock')).toBeNull();
 const receipt=document.querySelector<HTMLButtonElement>('.combat-receipt-entry button');expect(receipt).not.toBeNull();
 receipt!.click();await flush();expect(document.querySelector('.feedback-layer')).not.toBeNull();
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await flush();
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await flush();
 expect(document.querySelector('.feedback-layer')).toBeNull();
 document.querySelector<HTMLButtonElement>('.combat-retreat')!.click();await flush();
 expect(document.querySelector('.scene-combat')).toBeNull();expect(document.querySelector('.quick-dock')).not.toBeNull();
});

it('real App retains the qi scene after a medicine preparation victory from public commands',async()=>{
 vi.useFakeTimers();vi.mocked(save).mockResolvedValue();
 let state=createGame('护药胜归','wood',42);
 for(let i=0;i<400&&!state.qiJourney.duel;i++)state=dispatch(state,{...foundationStep(state,true,'medicine'),id:`medicine-${i}`});
 expect(state.qiJourney.duel).not.toBeNull();expect(validState(state)).toBe(true);
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 [...document.querySelectorAll('button')].find(b=>b.textContent?.includes('继续游戏'))!.click();await flush();
 for(let i=0;i<20&&state.qiJourney.duel;i++){
  const enemy=qiEnemy(state)!;
  const action=(['strike','guard','discern'] as const).find(m=>qiPreview(state,m)!.damage>=state.qiJourney.duel!.enemy) ?? enemy.pattern[state.qiJourney.duel.turn%enemy.pattern.length]!;
  const labels=moves;
  const controls=[...document.querySelectorAll<HTMLButtonElement>('.combat-commands button')];
  const command=controls.find(b=>b.textContent?.includes(labels[action]));
  expect(command,action).toBeDefined();command!.click();await flush();
  state=vi.mocked(save).mock.calls.at(-1)![0];
  expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('qi');
 }
 expect(state.qiJourney.duel).toBeNull();
 expect(state.qiJourney.preparations[0]?.medicine).toBe(3);
 expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('qi');
});

it.each(['win', 'withdraw'] as const)('resumes the arena and shows the saved %s before its report and return', async (outcome) => {
 vi.useFakeTimers();
 vi.mocked(save).mockResolvedValue();
 const { arenaBattleCheckpoint } = await import('../tools/early-combat-checkpoint');
 const state = dispatch(arenaBattleCheckpoint(), {type:'arenaTurn',stance:'break',id:'arena-resume-turn'});
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 app=createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div')));
 await flush();
 const click = async (label: RegExp) => {
   const button = [...document.querySelectorAll('button')].find(b=>label.test(b.textContent?.trim() ?? ''));
   expect(button).toBeDefined();
   button!.click();
   await flush();
 };
 await click(/继续游戏/);
 expect(document.querySelector('.modal[data-panel="arena"] .duel-board')?.textContent).toContain('第 2 合');
 document.querySelector<HTMLButtonElement>('[aria-label="关闭面板"]')!.click();
 await flush();
 await click(/返回听松擂台/);
 await click(outcome === 'win' ? /^破势/ : /^主动认负/);
 const saved = vi.mocked(save).mock.calls.at(-1)![0];
 expect(saved.social.arena.wins).toBe(state.social.arena.wins + Number(outcome === 'win'));
 expect(saved.social.arena.duel).toBeNull();
 expect(document.querySelector('.arena-outcome')?.getAttribute('data-result')).toBe(outcome);
 expect(document.querySelector('.feedback-layer, [aria-label="剧情旅行"]')).toBeNull();
 const saves = vi.mocked(save).mock.calls.length;
 await click(/^查看本场战报$/);
 expect(document.querySelector('.feedback-layer')).not.toBeNull();
 await click(/^跳过演出/);
 await click(/^知晓结果/);
 await click(/^查看归途$/);
 expect(document.querySelector('[aria-label="剧情旅行"]')?.textContent).toContain('听松山居');
 expect(vi.mocked(save).mock.calls.length).toBe(saves);
});
