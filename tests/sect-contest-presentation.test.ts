// @vitest-environment happy-dom
import {createApp,h,shallowRef,nextTick} from 'vue';
import {createPinia} from 'pinia';
import {expect,it,vi} from 'vitest';
import {dispatch} from '../src/core';
import {contestCheckpoint} from '../tools/sect-contest-checkpoint';
import {journeyCheckpoint,journeyPlayer} from '../tools/foundation-journey-checkpoint';
import {findCombatRoute} from '../tools/foundation-tactics-audit';
import {moves,type Move} from '../src/expedition/content';
import {contestFoes} from '../src/sect-contest/content';
import type {ContestAction} from '../src/sect-contest/rules';
import {load,save} from '../src/save';
import App from '../src/App.vue';
import World from '../src/sect-contest/ContestWorld.vue';
vi.mock('../src/save',()=>({load:vi.fn(),save:vi.fn()}));
it('keeps the defeated named opponent for the settled final strike, then shows the next challenger',async()=>{
 let s=contestCheckpoint(true),serial=0;
 s=dispatch(s,{id:`present-${++serial}`,type:'sectContest',action:{kind:'enter'}});
 s=dispatch(s,{id:`present-${++serial}`,type:'sectContest',action:{kind:'fight'}});
 for(const move of ['guard','strike','discern'] as const)s=dispatch(s,{id:`present-${++serial}`,type:'sectContest',action:{kind:'move',move}});
 const game=shallowRef(s),lastMove=shallowRef<Move>('guard'),host=document.createElement('div');
 const app=createApp({render:()=>h(World,{game:game.value,lastMove:lastMove.value})});
 vi.useFakeTimers();app.mount(host);
 try {
  game.value=dispatch(s,{id:`present-${++serial}`,type:'sectContest',action:{kind:'move',move:'guard'}});await nextTick();
  expect(game.value.sectContest.results).toEqual(['win']);
  const settled=JSON.stringify(game.value);
  expect(host.querySelector('.combat-enemy img')?.getAttribute('alt')).toBe('许砚舟');
  await vi.advanceTimersByTimeAsync(450);
  expect(host.querySelector('.combat-enemy .combat-loss')?.textContent).toContain('140');
  await vi.advanceTimersByTimeAsync(600);
  expect(host.querySelector('.combat-field')).toBeNull();
  expect(host.querySelector('[data-hotspot="host"] img')?.getAttribute('alt')).toBe('温序');
  expect(JSON.stringify(game.value)).toBe(settled);
 }finally{app.unmount();vi.useRealTimers();}
});

function championFight() {
 let state=contestCheckpoint(true),serial=0;
 const act=(action:ContestAction)=>dispatch(state,{id:`champion-fight-${++serial}`,type:'sectContest',action});
 state=act({kind:'enter'});
 for(const foe of contestFoes){
  state=act({kind:'fight'});
  while(state.sectContest.duel){
   const move=foe.pattern[state.sectContest.duel.turn%foe.pattern.length]!;
   const next=act({kind:'move',move});
   if(next.sectContest.best===3)return {state,move};
   state=next;
  }
 }
 throw new Error('The champion checkpoint did not reach the deciding move');
}

let champion:ReturnType<typeof championFight>|undefined;
it.each(['complete','skip','reduced'] as const)('shows the champion report after the deciding strike (%s)',async(mode)=>{
 const {state,move}=champion??=championFight();
 const matchMedia=window.matchMedia.bind(window);
 const media=vi.spyOn(window,'matchMedia').mockImplementation(query=>{
  const media=matchMedia(query);
  if(mode==='reduced'&&query==='(prefers-reduced-motion: reduce)')vi.spyOn(media,'matches','get').mockReturnValue(true);
  return media;
 });
 vi.useFakeTimers();
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 vi.mocked(save).mockResolvedValue();
 const host=document.body.appendChild(document.createElement('div'));
 const app=createApp(App).use(createPinia());
 const flush=async()=>{for(let i=0;i<12;i++)await nextTick();
  await vi.dynamicImportSettled();};
 app.mount(host);
 try {
  await flush();
  [...host.querySelectorAll('button')].find(b=>b.textContent?.includes('继续游戏'))!.click();
  await flush();
  expect(host.querySelector('.combat-enemy img')?.getAttribute('alt')).toBe('沈砺');
  [...host.querySelectorAll<HTMLButtonElement>('.contest-moves button')].find(b=>b.textContent?.trim().startsWith(moves[move]))!.click();
  await flush();
  expect(vi.mocked(save).mock.calls.at(-1)![0].sectContest.best).toBe(3);
  if(mode!=='reduced'){
   expect(host.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('approach');
   expect(host.querySelector('.feedback-layer, .receipt-dock, .combat-receipt-entry')).toBeNull();
   expect(host.querySelector('.immersive-shell')?.hasAttribute('inert')).toBe(false);
   if(mode==='skip')host.querySelector<HTMLButtonElement>('.combat-skip button')!.click();
   else await vi.advanceTimersByTimeAsync(960);
   await flush();
  }
  expect(host.querySelector('.combat-field')).toBeNull();
  expect(host.querySelector('.milestone-landscape')?.getAttribute('style')).toContain('sect-contest/tingsong-empty-v1.webp');
  if(mode!=='reduced'){
   expect(host.querySelector('.feedback-layer h2')?.textContent).toBe('收剑待榜');
   await vi.advanceTimersByTimeAsync(1100);
  }
  expect(host.querySelector('.feedback-layer')?.textContent).toContain('本届魁首');
  expect(host.querySelector('.honor-banner span')?.textContent).toBe(state.name);
 }finally{
  app.unmount();host.remove();media.mockRestore();vi.useRealTimers();
 }
});

it('shows a rank advancement after the arena finishes and returns to the board', async () => {
 const player = journeyPlayer(journeyCheckpoint());
 player.act({ kind: 'travel', destination: 'ferry' });
 player.fight('well');
 player.act({ kind: 'inherit', technique: 'spring' });
 player.fight('application');
 player.cultivate(190);
 expect(player.state.foundationJourney.cultivation).toBeLessThan(200);

 vi.useFakeTimers();
 vi.mocked(load).mockResolvedValue({ state: player.state, recovered: false });
 vi.mocked(save).mockResolvedValue();
 const host = document.body.appendChild(document.createElement('div'));
 const app = createApp(App).use(createPinia());
 const flush = async () => { for (let i = 0; i < 12; i++) await nextTick();
  await vi.dynamicImportSettled(); };
 const click = async (label: string, scope: ParentNode = host) => {
  const button = [...scope.querySelectorAll('button')].find(b => b.textContent?.trim().startsWith(label));
  expect(button, label).toBeDefined();
  expect(button!.disabled, label).toBe(false);
  button!.click();
  await flush();
 };
 app.mount(host);
 try {
  await flush();
  await click('继续游戏');
  await click('洞府修行');
  await click('案几 · 修行与杂务');
  await click('听松擂台');
  const arena = host.querySelector<HTMLElement>('.modal[data-panel="arena"]')!;
  await click('试剑石台', arena);
  await click('挑战罗砺', arena);
  const battle = vi.mocked(save).mock.calls.at(-1)![0];
  expect(battle.foundationJourney.duel?.id).toBe('rank1');
  const path = findCombatRoute(battle)!;
  for (const move of path.moves) await click(moves[move], arena.querySelector('.combat-commands')!);

  const result = vi.mocked(save).mock.calls.at(-1)![0].foundationJourney;
  expect(result.cultivation).toBeGreaterThanOrEqual(200);
  expect(result.board.wins).toEqual(['rank1']);
  expect(host.querySelector('.feedback-layer')).toBeNull();
  expect(arena.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('approach');
  arena.querySelector<HTMLButtonElement>('.combat-skip button')!.click();
  await flush();
  expect(host.querySelector('.feedback-layer')).not.toBeNull();
  await click('跳过演出');
  await click('收功起身');
  expect(host.querySelector('.modal[data-panel="arena"]')?.textContent).toContain('已获胜 1 场');
 } finally {
  app.unmount();
  host.remove();
  vi.useRealTimers();
 }
});
