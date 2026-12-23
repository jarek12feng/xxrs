import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import {createApp,nextTick,type App as VueApp} from 'vue';
import {createPinia} from 'pinia';
import {afterEach,expect,it,vi} from 'vitest';
import App from '../src/App.vue';
import {createGame as newLife,dispatch,validState} from "../src/core";
import {foundationStep} from '../tools/foundation-playthrough';
import {moves} from '../src/expedition/content';
import {qiEnemy,qiPreview} from '../src/qi-journey/rules';
import {load,save} from '../src/save';
import {listSlots,readSlot} from '../src/save-slots';
import {foundationCombatFixture} from '../tools/foundation-combat-fixture';
import {journeyCheckpoint,journeyPlayer} from '../tools/foundation-journey-checkpoint';
import {findCombatRoute} from '../tools/foundation-tactics-audit';
import {secretPactCheckpoint} from '../tools/secret-pact-checkpoint';
vi.mock('../src/save',()=>({load:vi.fn(),save:vi.fn()}));
vi.mock('../src/save-slots',()=>({listSlots:vi.fn(),readSlot:vi.fn(),writeSlot:vi.fn()}));
let app:VueApp;
it('auto plays a new character’s first ordinary qi encounter with valid saves and no extra calendar time',async()=>{
 vi.useFakeTimers();
 let state=newLife('药谷试招','wood',42);
 for(let i=0;i<500 && (!state.qiJourney.duel || state.qiJourney.trial);i++){
   const intent=foundationStep(state);
   if(intent.type==='learning') intent.equip=true;
   state=dispatch(state,{...intent,id:'natural-'+i});
 }
 expect(validState(state)).toBe(true);
 expect(state.qiJourney.duel).not.toBeNull();
 expect(state.qiJourney.trial).toBeNull();
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 vi.mocked(save).mockClear().mockResolvedValue();
 app=createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div')));
 await flush();
 for(const label of ['继续游戏','自动斗法','开始斗法','跳至结算']){
   const button=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes(label));
   expect(button,label).toBeDefined();
   button!.click();
   await flush();
 }
 await vi.advanceTimersByTimeAsync(3000);
 expect(save).toHaveBeenCalled();
 for(const [saved] of vi.mocked(save).mock.calls){
   expect(validState(saved)).toBe(true);
   expect(saved.month).toBe(state.month);
   expect(saved.herbs).toBe(state.herbs);
 }
 expect(vi.mocked(save).mock.calls.at(-1)![0].qiJourney.duel).toBeNull();
 expect(document.querySelector('.battle-settlement')).not.toBeNull();
 const record = document.querySelector('.battle-contribution')!;
 expect(record.textContent).toContain('削势 '+state.qiJourney.duel!.enemy);
 expect(record.textContent).toContain('续战');
 expect(record.textContent).toContain(vi.mocked(save).mock.calls.length+' 合');
});
it('waits for a saved turn during automatic combat and stops at the real App settlement',async()=>{
 vi.useFakeTimers();
 const state=foundationCombatFixture('deer','blade','sword');
 state.foundationJourney.location='snow';
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 vi.mocked(save).mockClear().mockResolvedValue();
 app=createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div')));
 await flush();
 const click=async (label:string)=>{
   const button=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes(label));
   expect(button,label).toBeDefined();
   button!.click();
   await flush();
 };
 await click('继续游戏');
 await click('自动斗法');
 let commit!:()=>void;
 vi.mocked(save).mockClear().mockImplementationOnce(()=>new Promise<void>(resolve=>{commit=resolve;}));
 await click('开始斗法');
 await click('跳至结算');
 await vi.advanceTimersByTimeAsync(3000);
 expect(save).toHaveBeenCalledTimes(1);
 expect(document.querySelector('.battle-settlement')).toBeNull();
 commit();
 await vi.advanceTimersByTimeAsync(3000);
 const saves=vi.mocked(save).mock.calls;
 expect(saves.length).toBeGreaterThan(1);
 expect(saves.at(-1)![0].foundationJourney.duel).toBeNull();
 expect(document.querySelector('.duel-plan')).toBeNull();
 expect(document.querySelector('.battle-settlement')).not.toBeNull();
 const count=saves.length;
 expect(document.querySelector('.battle-contribution')?.textContent).toContain(count+' 合');
 await vi.advanceTimersByTimeAsync(5000);
 expect(save).toHaveBeenCalledTimes(count);
});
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
 expect(document.querySelector('.battle-settlement')).toBeNull();
 await vi.advanceTimersByTimeAsync(1000);
 expect(document.querySelector('.battle-settlement')).not.toBeNull();
 document.querySelector<HTMLButtonElement>('.battle-settlement button')!.click();await flush();
 expect(document.querySelector('[role="dialog"]')).toBeNull();
 expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('foundation');
});
async function flush(){for(let i=0;i<12;i++)await nextTick(); await vi.dynamicImportSettled();}
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});

it('shows the deciding foundation strike before the realm advancement report', async () => {
 vi.useFakeTimers();
 vi.mocked(save).mockResolvedValue();
 const player = journeyPlayer(journeyCheckpoint());
 player.act({ kind: 'travel', destination: 'ferry' });
 player.fight('well');
 player.act({ kind: 'inherit', technique: 'spring' });
 player.fight('application');
 player.cultivate(199);
 player.act({ kind: 'battle', battle: 'exit' });
 const plan = findCombatRoute(player.state)!;
 for (const move of plan.moves.slice(0, -1)) player.act({ kind: 'move', move });
 vi.mocked(load).mockResolvedValue({ state: player.state, recovered: false });
 app = createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div')));
 await flush();
 [...document.querySelectorAll('button')].find(b => b.textContent?.includes('继续游戏'))!.click();
 await flush();
 const move = moves[plan.moves.at(-1)!];
 [...document.querySelectorAll<HTMLButtonElement>('.combat-commands button')]
  .find(b => b.textContent?.startsWith(move))!.click();
 await flush();
 const saved = vi.mocked(save).mock.calls.at(-1)![0];
 expect(saved.foundationJourney.won).toContain('exit');
 expect(saved.foundationJourney.cultivation).toBeGreaterThanOrEqual(200);
 expect(document.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('approach');
 expect(document.querySelector('.feedback-layer')).toBeNull();
 await vi.advanceTimersByTimeAsync(960);
 document.querySelector<HTMLButtonElement>('.feedback-layer .secondary')!.click();
 await flush();
 expect(document.querySelector('.feedback-layer')?.textContent).toContain('筑基中期');
});

it.each([
 { title: '照玄离府逆流', object: '封简石台', start: '让他受法', moves: ['护住阵脚', '辨明回流', '切开阵隙'] },
 { title: '断碑驿比剑', object: '院中旧约', start: '院中较量，胜后止争', moves: ['守势接招', '辨明剑影', '趁隙反击'] },
])('$title keeps unfinished exchanges on the field', async ({ title, object, start, moves }) => {
 vi.useFakeTimers();
 vi.mocked(save).mockResolvedValue();
 const player = journeyPlayer(secretPactCheckpoint());
 if (title === '断碑驿比剑') {
  const { send, act } = player;
  send({ type: 'secretPact', action: 'seize' });
  send({ type: 'secretPact', action: 'leave' });
  for (const action of ['guardFlow', 'readFlow', 'breakFlow'] as const) send({ type: 'secretPact', action });
  act({ kind: 'travel', destination: 'inn' });
  send({ type: 'secretPact', action: 'notice' });
  send({ type: 'wayfaring', action: { kind: 'visit', site: 'brokenStele' } });
  expect(player.state.secretPact.site).toBe('brokenStele');
 }
 vi.mocked(load).mockResolvedValue({ state: player.state, recovered: false });
 app = createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div')));
 await flush();

 const click = async (label: string, scope: ParentNode = document) => {
  const button = [...scope.querySelectorAll('button')].find(b => b.textContent?.trim().startsWith(label));
  expect(button, label).toBeDefined();
  expect(button!.disabled, label).toBe(false);
  button!.click();
  await flush();
 };
 await click('继续游戏');
 const field = document.querySelector('.secret-pact')!;
 await click(object, field);
 await click(start, field);
 for (const [turn, move] of moves.entries()) {
  const pact = vi.mocked(save).mock.calls.at(-1)![0].secretPact;
  expect(pact.hazard?.turn).toBe(turn);
  expect(document.querySelector('.feedback-layer')).toBeNull();
  expect(field.querySelector('.narrative-inspector [role="status"]')?.textContent).toContain(pact.last);
  await click(move, field);
  if (title === '断碑驿比剑' && turn < moves.length - 1) {
   expect(field.querySelector('.yard-hit'), move).not.toBeNull();
   await vi.advanceTimersByTimeAsync(450);
   expect(field.querySelector('.yard-hit')).toBeNull();
  }
 }
 const result = vi.mocked(save).mock.calls.at(-1)![0].secretPact;
 expect(result.hazard).toBeNull();
 expect(document.querySelector('.feedback-layer')).toBeNull();
 expect(document.querySelector('.battle-settlement')).toBeNull();
 if (title === '断碑驿比剑') {
  expect(result.settled).toBe(true);
  expect(field.querySelector('.yard-hit')).not.toBeNull();
 } else {
  expect(result.trial).toBe('complete');
  expect(field.querySelector('.gate-flow')?.getAttribute('data-move')).toBe('breakFlow');
 }
 await vi.advanceTimersByTimeAsync(450);
 expect(document.querySelector('.battle-settlement')).not.toBeNull();
});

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
 document.querySelector<HTMLButtonElement>('.battle-settlement button')!.click();await flush();
 if (document.querySelector('[aria-label="剧情旅行"]')) await vi.advanceTimersByTimeAsync(10000);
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

it.each(['win', 'loss', 'withdraw'] as const)('resumes the arena and shows the saved %s before returning directly to the board', async (outcome) => {
 vi.useFakeTimers();
 vi.mocked(save).mockResolvedValue();
 const { arenaBattleCheckpoint } = await import('../tools/early-combat-checkpoint');
 const opening = arenaBattleCheckpoint();
 const state = dispatch(opening, {type:'arenaTurn',stance:'break',id:'arena-resume-turn'});
 expect(state.realm).toBe(0);
 if (outcome === 'loss') {
   state.social.arena.duel!.hp = 1;
   state.social.arena.duel!.enemyHp = opening.social.arena.duel!.enemyHp;
 }
 expect(validState(state)).toBe(true);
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
 if (outcome === 'withdraw') {
   vi.mocked(save).mockRejectedValueOnce(new Error('写入失败'));
   await click(/^破势/);
   expect(document.querySelector('.arena-field .combat-field')?.getAttribute('data-phase')).toBe('ready');
 }
 await click(outcome === 'withdraw' ? /^主动认负/ : outcome === 'win' ? /^破势/ : /^识阵/);
 const saved = vi.mocked(save).mock.calls.at(-1)![0];
 expect(saved.social.arena.wins).toBe(state.social.arena.wins + Number(outcome === 'win'));
 expect(saved.injury).toBe(state.injury + Number(outcome === 'loss'));
 expect(saved.social.arena.duel).toBeNull();
 if (outcome !== 'withdraw') {
   expect(document.querySelector('.arena-field .combat-field')?.getAttribute('data-phase')).toBe('approach');
   expect(document.querySelector('.arena-outcome, .feedback-layer, [aria-label="剧情旅行"]')).toBeNull();
   expect([...document.querySelectorAll('.modal button')].map(button => button.textContent?.trim()))
     .not.toContain('查看本场战报');
   if (outcome === 'win') await vi.advanceTimersByTimeAsync(1000);
   else await click(/^跳过招式演出$/);
 }
 expect(document.querySelector('.battle-settlement')?.getAttribute('data-tone')).toBe({ win: 'success', loss: 'warning', withdraw: 'neutral' }[outcome]);
 const ledger = document.querySelector('.battle-contribution');
 if (outcome === 'withdraw') expect(ledger).toBeNull();
 else {
   expect(ledger?.textContent).toContain('续战 1 合');
   expect(ledger?.textContent).toContain(outcome === 'win' ? '破势' : '识阵');
   if (outcome === 'win') expect(ledger?.textContent).toContain('削势 '+state.social.arena.duel!.enemyHp);
   else expect(ledger?.textContent).toContain('承伤 1');
 }
 expect(document.querySelector('.feedback-layer, [aria-label="剧情旅行"]')).toBeNull();
 const saves = vi.mocked(save).mock.calls.length;
 await click(/^回到试剑榜$/);
 expect(document.querySelector('.story-travel')).toBeNull();
 expect(document.querySelector('.trial-board')).not.toBeNull();
 expect(vi.mocked(save).mock.calls.length).toBe(saves);
});

it('读取手动擂台档恢复出招，读取赛后档时不额外触发归途', async () => {
 const { arenaBattleCheckpoint } = await import('../tools/early-combat-checkpoint');
 const initial = arenaBattleCheckpoint();
 const resumed = dispatch(initial, {type:'arenaTurn',stance:'break',id:'arena-slot-round'});
 const retired = dispatch(resumed, {type:'arenaWithdraw',id:'arena-slot-retired'});
 vi.mocked(load).mockResolvedValue({state:initial,recovered:false});
 vi.mocked(save).mockClear().mockResolvedValue();
 vi.mocked(listSlots).mockResolvedValue([
   {id:'manual-1',slot:{format:1,id:'manual-1',savedAt:0,state:resumed}},
   {id:'manual-2',slot:{format:1,id:'manual-2',savedAt:0,state:retired}},
 ]);
 vi.mocked(readSlot).mockImplementation(async id => id === 'manual-1' ? resumed : retired);
 app=createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div')));
 await flush();
 const click = async (label: string, scope: ParentNode = document) => {
   const button = [...scope.querySelectorAll('button')].find(button => {
     const text = button.textContent?.trim();
     return label === '继续游戏' ? text?.startsWith(label) : text === label;
   });
   expect(button?.disabled, label).toBe(false);
   button!.click();
   await flush();
 };
 const restoreSlot = async (index: number) => {
   document.querySelector<HTMLButtonElement>('[aria-label="关闭面板"]')!.click();
   await flush();
   document.querySelector<HTMLButtonElement>('[aria-label="案头 Esc"]')!.click();
   await flush();
   await click('保存游戏 / 读取进度');
   await click('读取', document.querySelectorAll('.save-card')[index]!);
   await click('确认读取');
 };
 await click('继续游戏');
 await restoreSlot(0);
 expect(document.querySelector('.modal[data-panel="arena"] .duel-board')?.textContent).toContain('第 2 合');
 expect(document.querySelector('.arena-field .combat-field')?.getAttribute('data-phase')).toBe('ready');
 expect(vi.mocked(save)).toHaveBeenLastCalledWith(resumed, undefined);
 await restoreSlot(1);
 expect(document.querySelector('.arena-field, .feedback-layer, [aria-label="剧情旅行"]')).toBeNull();
 expect(vi.mocked(save)).toHaveBeenLastCalledWith(retired, undefined);
});

it.each(['win', 'withdraw'] as const)('炼气山道护送从战中档续战后的 %s 演出', async (outcome) => {
 vi.useFakeTimers();
 vi.mocked(save).mockClear().mockResolvedValue();
 const { expeditionSession } = await import('../tools/expedition-simulation');
 const { encounters } = await import('../src/expedition/content');
 const route = expeditionSession();
 route.resolve();
 while (route.state.sense < 8) {
   route.send({ type: 'advance', activity: 'meditate', months: 1 });
   route.resolve();
 }
 while (route.state.study < 4) {
   route.send({ type: 'advance', activity: 'study', months: 1 });
   route.resolve();
 }
 while (route.state.injury) {
   route.send({ type: 'advance', activity: 'rest', months: 1 });
   route.resolve();
 }
 route.send({ type: 'expedition', action: 'accept' });
 route.send({ type: 'expedition', action: 'enter' });
 expect(route.state.expedition.duel?.turn).toBe(0);
 let move = encounters[0]!.pattern[0]!;
 while (route.state.expedition.duel) {
   move = encounters[0]!.pattern[route.state.expedition.duel.turn % encounters[0]!.pattern.length]!;
   const next = dispatch(route.state, { type: 'expedition', action: move, id: 'predict-escort-handoff' });
   if (!next.expedition.duel) {
     expect(next.expedition.cleared).toBe(1);
     break;
   }
   route.send({ type: 'expedition', action: move });
 }
 expect(route.state.realm).toBe(0);
 expect(route.state.expedition.duel!.turn).toBeGreaterThan(0);
 vi.mocked(load).mockResolvedValue({ state: route.state, recovered: false });
 app = createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div')));
 await flush();
 [...document.querySelectorAll('button')].find(b => b.textContent?.includes('继续游戏'))!.click();
 await flush();
 expect(document.querySelector('.expedition-panel .auto-toggle')).not.toBeNull();
 if (outcome === 'withdraw') vi.mocked(save).mockRejectedValueOnce(new Error('写入失败'));
 [...document.querySelectorAll<HTMLButtonElement>('.expedition-panel .combat-commands button')]
   .find(b => b.textContent?.includes(moves[move]))!.click();
 await flush();

 if (outcome === 'withdraw') {
   expect(document.querySelector('.expedition-panel .combat-field')?.getAttribute('data-phase')).toBe('ready');
   [...document.querySelectorAll<HTMLButtonElement>('.expedition-panel button')]
     .find(b => b.textContent?.includes('撤回整备'))!.click();
   await flush();
   const saved = vi.mocked(save).mock.calls.at(-1)![0];
   expect(saved.expedition.duel).toBeNull();
   expect(saved.expedition.cleared).toBe(0);
   expect(document.querySelector('.expedition-panel .combat-field')?.getAttribute('data-phase')).toBe('ready');
   expect(document.querySelector('.expedition-panel .battle-settlement')?.getAttribute('data-tone')).toBe('neutral');
   expect(document.querySelector('.battle-settlement')?.textContent).not.toContain('待领谢礼');
   expect(document.querySelector('.battle-contribution')).toBeNull();
   expect(document.querySelector('.feedback-layer, .receipt-dock, [aria-label="剧情旅行"]')).toBeNull();
   expect(vi.mocked(save)).toHaveBeenCalledTimes(2);
   return;
 }
 expect(vi.mocked(save).mock.calls.at(-1)![0].expedition.cleared).toBe(1);
 expect(document.querySelector('.expedition-panel .combat-field')?.getAttribute('data-phase')).toBe('approach');
 expect(document.querySelector('.feedback-layer')).toBeNull();
 await vi.advanceTimersByTimeAsync(1000);
 expect(document.querySelector('.expedition-panel .battle-settlement')?.textContent).toContain('药车抵达青嶂关');
 expect(document.querySelector('.battle-settlement')?.textContent).toContain('待领谢礼');
 expect(document.querySelector('.battle-settlement')?.textContent).toContain('回春散 +1');
 expect(document.querySelector('.battle-settlement')?.textContent).toContain('听松灵剑');
 expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
});
