import { beforeAll, expect, it } from 'vitest';
import { createGame, dispatch, migrateSave, validState, type State, type Intent } from '../src/core';
import { currentRival, duelIntent, turnPreview } from '../src/social';
import { flagOwner, flagRace, flagStep } from '../src/arena/escort-flag';
import { foundationStep } from '../tools/foundation-playthrough';
import { passagePlan } from '../src/qi-journey/passage';

let start: State;
const act = (s: State, a: Intent) => dispatch(s, { ...a, id: 'flag-' + s.month + '-' + s.seen.length });
const sign = (s: State) => act(s, { type:'arenaScout', flag:true });
const wait = (s: State, months:number) => months ? act(s, {type:'advance',activity:'work',months}) : s;
const enter = (s: State) => act(s, { type:'arenaStart' });
function play(s: State) {
  while (s.social.arena.duel) {
    const n = act(s, {type:'arenaTurn', stance:duelIntent(s)!});
    if (s === n) throw Error('duel stuck');
    s = n;
  }
  return s;
}
beforeAll(() => {
  let s = createGame("周映溪","wood",42,"insightful","female");
  for (let i=0; i<200 && s.qi<120; i++) s=act(s,foundationStep(s));
  expect(s.qi).toBe(120);
  start=s;
});

it('年满十八方可应战和争旗，晚开的旗约不追溯少年期', () => {
  const seen = act(start, {type:'arenaScout'});
  const young = {...seen, age:18 * 12 - 1};
  expect(sign(young)).toBe(young);
  expect(enter(young)).toBe(young);
  const adult = {...seen, age:18 * 12};
  const signed = sign(adult);
  expect(signed.social.arena.flag?.opened).toBe(adult.month);
  expect(flagRace(signed)?.remaining).toBe(12);
  expect(validState(signed)).toBe(true);
  expect(enter(adult).social.arena.duel?.turn).toBe(0);
});

it('争旗可选，约期不能靠再看续延，普通约战不推算新经历', () => {
  const seen = act(start,{type:'arenaScout'});
  expect(enter(seen).social.arena.duel?.turn).toBe(0);
  expect(flagRace(seen)).toBeUndefined();
  const joined = sign(seen);
  expect(joined.month).toBe(start.month);
  expect(joined.seed).toBe(start.seed);
  expect(joined.social.arena.scouted).toEqual([0]);
  expect(sign(joined)).toBe(joined);
  expect(sign({...start,qi:119})).toMatchObject({social:{arena:{scouted:[]}}});
  expect(sign({...start,realm:1}).social.arena.flag).toBeUndefined();
  expect(passagePlan(joined,'escortStep',40).error).toBeTruthy();
});

it.each([
  [0,'break','brace'], [5,'endure','brace'], [11,'endure','brace'], [12,'discern','wheel'],
] as const)('等待 %i 月后，观摩与抵达所见一致，胜后学相应步法并能过水', (delay,stance,step) => {
  const waiting = wait(sign(start),delay);
  expect(waiting.month).toBe(start.month+delay);
  const before = structuredClone(waiting);
  expect(flagOwner(waiting)).toBe(step==='wheel'?'gong':undefined);
  expect(currentRival(waiting).pattern[0]).toBe(stance);
  expect(waiting).toEqual(before);
  const arrived = enter(waiting);
  expect(arrived.month).toBe(waiting.month+1);
  expect(arrived.stones).toBe(waiting.stones-4);
  expect(duelIntent(arrived)).toBe(stance);
  expect(turnPreview(arrived,stance)?.correct).toBe(true);
  expect(flagRace(arrived)?.missed).toBe(step==='wheel');
  const victory = play(arrived);
  expect(victory.social.arena.wins).toBe(1);
  expect(flagStep(victory)).toBe(step);
  expect(flagOwner(victory)).toBe(step==='wheel'?'gong':'player');
  expect(victory).toEqual(play(migrateSave(structuredClone(arrived))));
  expect(validState(victory)).toBe(true);
  expect(sign(victory)).toBe(victory);
  let s = migrateSave(structuredClone(victory));
  for(let i=0;i<200 && s.qiJourney.node!==2;i++) s=act(s,foundationStep(s));
  expect(s.qiJourney.node).toBe(2);
  const plan = passagePlan(s,'escortStep',60);
  expect(plan.recovery).toBe(step==='brace'?20:6);
  expect(plan.lead).toBe(step==='brace'?0:8);
  const next = act(s,{type:'qiJourney',action:'escortStep'});
  expect(next.qiJourney.node).toBe(3);
  expect(next.month).toBe(s.month);
  expect(next.herbs).toBe(s.herbs);
  expect(validState(next)).toBe(true);
  expect(act(next,{type:'qiJourney',action:'escortStep'})).toBe(next);
});

it('认负保留原约，超期后可重新登台', () => {
  const arrived = enter(wait(sign(start),11));
  const left = act(arrived,{type:'arenaWithdraw'});
  expect(left.injury).toBe(start.injury);
  expect(left.social.arena.losses).toBe(1);
  expect(flagRace(left)?.missed).toBe(true);
  expect(flagStep(left)).toBeUndefined();
  expect(flagStep(play(enter(left)))).toBe('wheel');
});

it('v108 观摩和交锋存档原样续玩，旧档夹带新字段、未来胜期或虚报胜场均拒读', () => {
  const old = {...enter(act(start,{type:'arenaScout'})),version:108};
  expect(() => migrateSave(structuredClone(old))).toThrow();
  delete old.social.arena.duel!.rival;
  const loaded = migrateSave(structuredClone(old));
  expect(loaded.social.arena).toEqual(old.social.arena);
  expect(flagStep(play(loaded))).toBeUndefined();
  expect(() => migrateSave({...sign(start),version:108})).toThrow();
  const signed = sign(start);
  for(const flag of [{opened:start.month,won:start.month},{opened:start.month+1,won:null},null]){
    const bad={...signed,social:{...signed.social,arena:{...signed.social.arena,flag}}};
    expect(validState(bad)).toBe(false);
    expect(() => migrateSave(bad)).toThrow();
  }
});

it('从药谷到内府沿用同一步法，筑基后读档不丢旧事', () => {
  let s = play(enter(sign(start)));
  const visited: number[] = [];
  for (let i=0; i<350 && s.realm===0; i++) {
    const crossing = s.qiJourney.node===2;
    if (crossing) visited.push(s.qiJourney.gates);
    const next = act(s, crossing ? {type:'qiJourney',action:'escortStep'} : foundationStep(s));
    if (s===next) throw Error(JSON.stringify(foundationStep(s)));
    s = next;
  }
  expect(visited).toContain(0);
  expect(visited).toContain(1);
  expect(s.realm).toBe(1);
  expect(validState(s)).toBe(true);
  expect(flagStep(migrateSave(structuredClone(s)))).toBe('brace');
});

it('争旗再战时巩砚主动抢辙，原约和半年的练招期限不重置', () => {
  const first = enter(sign(start));
  expect(duelIntent(first)).toBe('break');
  const left = act(first, {type:'arenaWithdraw'});
  expect(currentRival(left).opening).toContain('上回');
  expect(currentRival(left).style).toBe('抢辙回身');
  const again = enter(left);
  expect(duelIntent(again)).toBe('endure');
  expect(again.social.arena.flag).toEqual(first.social.arena.flag);
  expect(currentRival(wait(left,4)).style).toBe('横辙抢步');
  expect(flagStep(play(again))).toBe('brace');
});

it.each([
  [0, 'discern', 'break', '挑旗引步'], [12, 'break', 'discern', '截辙回锋'],
] as const)('等 %i 月争旗，裴逐风看头旗起手，第二合看上招变势', (months, first, reply, style) => {
  const won = play(enter(wait(sign(start), months)));
  const seen = act(won, {type:'arenaScout'});
  expect(currentRival(seen).style).toBe(style);
  expect(currentRival(seen).pattern.slice(0,2)).toEqual([first,reply]);
  expect(seen.month).toBe(won.month);
  expect(seen.seed).toBe(won.seed);
  const duel = enter(seen);
  expect(duelIntent(duel)).toBe(first);
  const read = act(duel, { type:'arenaTurn', stance:first });
  const missed = act(duel, { type:'arenaTurn', stance:'endure' });
  expect(read.seed).toBe(missed.seed);
  expect(duelIntent(read)).toBe(reply);
  expect(duelIntent(missed)).toBe('endure');
  expect(turnPreview(read,reply)?.correct).toBe(true);
  expect(turnPreview(missed,reply)?.correct).toBe(false);
  expect(turnPreview(missed,'endure')?.correct).toBe(true);
  for (const state of [read, missed]) {
    const restored = migrateSave(structuredClone(state));
    expect(duelIntent(restored)).toBe(duelIntent(state));
    expect(play(restored)).toEqual(play(state));
  }
  const victory = play(read);
  expect(victory.social.arena.wins).toBe(2);
  expect(currentRival(victory).style).toBe('流光阵步');
  expect(victory.social.arena.flag).toEqual(won.social.arena.flag);
  expect(validState(victory)).toBe(true);
});

it('没有争旗时巩砚和裴逐风照旧出招', () => {
  const first = enter(act(start, {type:'arenaScout'}));
  const left = act(first, {type:'arenaWithdraw'});
  expect(currentRival(left).pattern).toEqual(['break','break','endure']);
  const victory = play(enter(left));
  expect(currentRival(victory).pattern).toEqual(['endure','endure','break']);
});
