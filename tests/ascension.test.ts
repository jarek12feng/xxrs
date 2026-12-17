import { withoutChronicle, withoutShadows } from './legacy-world';
import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { actionReceipt } from "../src/action-feedback";
import { SAVE_VERSION } from "../src/save-version";
import { describe,it,expect } from 'vitest';
import { createGame as createNewGame, dispatch, validState, migrateSave, type State, type Intent } from "../src/core";
import { foundationStep } from '../tools/foundation-playthrough';
import { ascensionOptions } from '../src/ascension/rules';
import { breakthroughDetails, goldenChance } from '../src/progression';
import { outerSeaCheckpoint } from '../tools/outer-sea-checkpoint';
import goldenReady from '../docs/promotion-save-play-20261116/golden-ready.json';
function foundationReady() {
 let s=createGame('行功验收','wood',847293);
 for(let i=0;i<600;i++) {
  const next=foundationStep(s,true,'medicine');
  if(next.type==='break') return s;
  s=dispatch(s,{...next,id:`prepare-${i}`});
 }
 throw Error('preparation stalled');
}
let serial=0;
function send(s:State,i:Intent) { const c={...i,id:`ascend-${++serial}`};const next=dispatch(s,c);expect(next).not.toBe(s);expect(validState(next)).toBe(true);expect(dispatch(s,c)).toEqual(next);return next; }
describe('三段行功',()=>{
 it('正常准备经三段行功稳定筑基，重载、锁定与重复结算',()=>{
  let s=foundationReady(); const seed=s.seed,pills=s.pills;
  s=send(s,{type:'ascension',action:'start'});
  expect(dispatch(s,{type:'advance',activity:'work',months:1,id:'locked'})).toBe(s);
  expect(dispatch(s,{type:'break',pill:true,id:'skip'})).toBe(s);
  for(let n=0;n<3;n++) {
   const o=ascensionOptions(s).find(o=>!o.error && o.strain===0);expect(o).toBeTruthy();
   s=send(s,{type:'ascension',action:o!.id});
   s=migrateSave(JSON.parse(JSON.stringify(s)));
  }
  expect(s.seed).toBe(seed);expect(s.pills).toBe(pills);
  expect(breakthroughDetails(s,true).chance).toBe(89);
  s=send(s,{type:'ascension',action:'commit'});
  expect(s.realm).toBe(1);expect(s.pills).toBe(pills-1);expect(s.ascension).toBeNull();
  expect(dispatch(s,{type:'ascension',action:'commit',id:'repeat'})).toBe(s);
 });
 it('强推风险公开，收势保留丹药与此前成果',()=>{
  let s=send(foundationReady(),{type:'ascension',action:'start'});
  const pills=s.pills,month=s.month,gates=s.qiJourney.gates;
  for(let n=0;n<3;n++)s=send(s,{type:'ascension',action:'press'});
  expect(breakthroughDetails(s,true).chance).toBe(10);
  const strained=s;
  s=send(s,{type:'ascension',action:'withdraw'});
  const receipt=actionReceipt(strained,s,{type:'ascension',action:'withdraw'});
  expect(receipt?.title).toContain('丹药仍在');expect(receipt?.months).toBe(1);
  expect(s.month).toBe(month+1);expect(s.pills).toBe(pills);expect(s.qiJourney.gates).toBe(gates);expect(s.ascension).toBeNull();
 });
 it('行功遇寿尽不先发突破，缺草不扣资源',()=>{
  let s=foundationReady();s.herbs=0;
  s=send(s,{type:'ascension',action:'start'});
  expect(dispatch(s,{type:'ascension',action:'medicine',id:'no-herbs'})).toBe(s);
  for(let n=0;n<3;n++)s=send(s,{type:'ascension',action:'press'});
  s.age=s.limit-1;
  const pills=s.pills;
  const n=dispatch(s,{type:'ascension',action:'commit',id:'last-month'});
  expect(n.status).toBe('dead');expect(n.realm).toBe(0);expect(n.pills).toBe(pills);expect(n.ascension).toBeNull();expect(validState(n)).toBe(true);
    expect(n.foundationSetback).toBeUndefined();
 });
 it('旧35档保留装备并初始化行功，损坏与未来档拒绝',()=>{
  const s=outerSeaCheckpoint(),old={...withoutChronicle(s),version:35};
  const n=migrateSave(old);expect(n.version).toBe(SAVE_VERSION);expect(n.treasures).toEqual(s.treasures);expect(n.ascension).toBeNull();
  expect(()=>migrateSave({...s,version:SAVE_VERSION + 1})).toThrow();
  expect(validState({...s,ascension:{realm:1,step:3,strain:-1,history:[]}})).toBe(false);
 });
 it('凝丹稳定行功在准备把握上增加10点而不覆盖准备',()=>{
  const s=outerSeaCheckpoint();
  expect(goldenChance({...s,ascension:{realm:1,step:3,strain:0,history:['引气','稳脉','凝聚']}})).toBe(Math.min(100,goldenChance(s)+10));
 });
});

it('筑基稳脉按已取得的丹纹及入脉紊乱判断；错接可用药挽回，分股须有主修研习', () => {
 const a = (s:State,action:Extract<Intent,{type:'ascension'}>['action']) => send(s,{type:'ascension',action});
 const start = foundationReady();
 start.herbs = 2;
 const entering = (ward:boolean) => a({...start,ward},'start');
 const rush = a(entering(false),'method');
 expect(ascensionOptions(rush).map(x=>x.id)).toEqual(['method','split','medicine','press']);
 expect(a(rush,'split').ascension?.strain).toBe(0);
 const missed = migrateSave(a(rush,'method'));
 expect(missed.ascension?.strain).toBe(1);
 const eased = a(missed,'medicine');
 expect(eased.ascension?.strain).toBe(0);
 expect(eased.herbs).toBe(rush.herbs-2);
 const held = a(entering(true),'method');
 expect(a(held,'method').ascension?.strain).toBe(0);
 expect(a(held,'split').ascension?.strain).toBe(1);
 const forced = a(entering(true),'press');
 expect(a(forced,'split').ascension?.strain).toBe(2);
 const untrained = structuredClone(rush);
 untrained.growth.training[untrained.journey.main!] = 0;
 expect(dispatch(untrained,{type:'ascension',action:'split',id:'untrained'})).toBe(untrained);
 expect(dispatch(missed,{type:'ascension',action:'split',id:'wrong-stage'})).toBe(missed);
});

const commit = {type:'ascension',action:'commit'} as const;

it('筑基行功已稳但判定掷出100时，给出真实成关线与后续调养', () => {
  let s = foundationReady();
  s.seed = 15872;
  s = send(s,{type:'ascension',action:'start'});
  for (let step = 0; step < 3; step++) {
    const action = ascensionOptions(s).find(o => !o.error && o.strain === 0)!.id;
    s = send(s,{type:'ascension',action});
  }
  const after = send(s,commit);
  expect(after.realm).toBe(0);
  expect(after.pills).toBe(s.pills-1);
  expect(after.seed).toBe(4291264992);
  expect(after.foundationSetback).toEqual({ streak: 1 });
  const receipt = actionReceipt(s,after,commit)!;
  expect(receipt.notes[0]).toContain('判定 100/100，成关范围 1–89');
  expect(receipt.notes[0]).toContain('灵流已稳');
  expect(receipt.foundationReflection).toBeUndefined();
  expect(receipt.notes.join()).not.toContain('下次以神识');
  expect(receipt.next).toContain('先静养');
  expect(receipt.next).toContain(`补回 ${360-after.qi} 修为`);
});

it('筑基遇约期先回应，保留丹药、行功与原种子', () => {
  const s = foundationReady();
  s.story.stage = 'waiting';
  s.story.deadline = s.month + 1;
  s.ascension = {realm:0,step:3,strain:0,history:['引气','稳脉','凝聚']};
  const after = dispatch(s,{...commit,id:'appointment-at-breakthrough'});
  expect(after.pending?.kind).toBe('departure');
  expect(after.ascension).toEqual(s.ascension);
  expect(after.pills).toBe(s.pills);
  expect(after.seed).toBe(s.seed);
  expect(after.foundationSetback).toBeUndefined();
  const receipt = actionReceipt(s,after,commit)!;
  expect(receipt.title).toBe('行功暂歇 · 丹药仍在');
  expect(receipt.tone).toBe('neutral');
  expect(receipt.notes.join()).not.toContain('判定');
  expect(receipt.next).toContain('回应');
});

it.each([
  { mode: '强推', seed: 800000, rolls: [33, 58, 68, 77], steady: false, second: '用两株灵草调和一层', third: '成关线可到 95', finalRoll: 12 },
  { mode: '稳脉', seed: 206069, rolls: [97, 98, 98], steady: true, second: '也会有叩不开的关', third: '把握已到 95%', finalRoll: 16 },
])('$mode 筑基连续失手只回应两次，同档养伤、补丹、读档后仍可登阶', ({ seed, rolls, steady, second, third, finalRoll }) => {
  let s = createNewGame('丹炉旧抄', 'wood', seed);
  function prepareNext(state: State) {
    for (let i = 0; i < 600; i++) {
      const next = foundationStep(state, true, 'medicine');
      if (next.type === 'break') return state;
      state = send(state, next);
    }
    throw new Error('未能备齐筑基条件');
  }
  function performAscension(state: State, steady = false) {
    const begin = { type: 'ascension', action: 'start' } as const;
    state = send(state, begin);
    for (let step = 0; step < 3; step++) {
      const action = steady ? ascensionOptions(state).find(o => !o.error && o.strain === 0)!.id : 'press';
      state = send(state, { type: 'ascension', action });
    }
    return state;
  }

  for (const [index, roll] of rolls.entries()) {
    const before = performAscension(prepareNext(s), steady);
    const attempt = { ...commit, id: `setback-${index}` };
    const after = dispatch(before, attempt);
    expect(validState(after)).toBe(true);
    expect(dispatch(before, attempt)).toEqual(after);
    expect(dispatch(after, attempt)).toBe(after);
    expect(after).toMatchObject({
      realm: 0, qi: before.ward ? 324 : 252, injury: 2, limit: before.limit - (before.ward ? 0 : 12),
      month: before.month + 1, pills: before.pills - 1, herbs: before.herbs,
    });
    const receipt = actionReceipt(before, after, commit)!;
    expect(receipt.notes[0]).toContain(`判定 ${roll}/100`);
    if (steady) expect(receipt.notes[0]).toContain('灵流已稳');
    expect(after.foundationSetback?.streak).toBe(Math.min(index + 1, 3));
    if (index === 1) expect(receipt.foundationReflection).toContain(second);
    else if (index === 2) expect(receipt.foundationReflection).toContain(third);
    else expect(receipt.foundationReflection).toBeUndefined();
    if (index === 3) expect(after.foundationSetback).toEqual(before.foundationSetback);
    s = migrateSave(JSON.parse(JSON.stringify(after)));
    expect(s.foundationSetback).toEqual(after.foundationSetback);
  }

  const ready = prepareNext(s);
  const active = performAscension(ready, true);
  const withdrawn = send(active, { type: 'ascension', action: 'withdraw' });
  expect(withdrawn.foundationSetback).toEqual(active.foundationSetback);
  const success = send(performAscension(withdrawn, true), commit);
  expect(success.realm).toBe(1);
  expect(success.foundationSetback).toBeUndefined();
  expect(success.log.some(entry => entry.text.includes(`判定 ${finalRoll}/100`))).toBe(true);
});

it('v84 已有失手的档案原样接续，拒绝伪造的失手记录和不合法的当前记录', () => {
  const ready = foundationReady();
  ready.seed = 15872;
  const settled = send(ready, { type: 'break', pill: true });
  const { foundationSetback, ...snapshot } = settled;
  const old = { ...withoutShadows(snapshot), version: 84 };
  const migrated = migrateSave(old);
  expect(migrated).toEqual({ ...old, version: SAVE_VERSION });
  expect(old.version).toBe(84);
  expect(() => migrateSave({ ...old, foundationSetback })).toThrow();
  expect(() => migrateSave({ ...migrated, foundationSetback: { streak: 2 } })).toThrow();
  expect(() => migrateSave({ ...migrated, foundationSetback: { streak: 3, note: '' } })).toThrow();
});

it('凝丹把握满百时判定100仍成，失手只在判定超过当次成关线时结算', () => {
  const s = migrateSave(goldenReady)!;
  s.seed = 15872;
  s.ascension = {realm:1,step:3,strain:0,history:['引气','稳脉','凝聚']};
  const success = send(s,commit);
  expect(success.realm).toBe(2);
  expect(success.goldenCore.lastRoll).toBe(100);
  expect(success.goldenCore.lastChance).toBe(100);
  expect(actionReceipt(s,success,commit)?.notes[0]).toContain('判定 100/100，成关范围 1–100');

  s.ascension.strain = 2;
  const failed = send(s,commit);
  expect(failed.realm).toBe(1);
  expect(failed.goldenCore.lastRoll).toBe(100);
  expect(failed.goldenCore.lastChance).toBe(goldenChance(s));
  expect(failed.goldenCore.guard).toBe(false);
  const receipt = actionReceipt(s,failed,commit)!;
  expect(receipt.notes[0]).toContain(`判定 100/100，成关范围 1–${failed.goldenCore.lastChance}`);
  expect(receipt.notes[0]).toContain('紊乱 2 层');
  expect(receipt.next).toContain('先静养至伤势归零');
  expect(receipt.next).toContain('凝露药圃');
});
