import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dispatch, migrateSave, validState, type State } from '../src/core';
import { artifactQuote } from '../src/artifact-growth/rules';
import { riteStep } from '../src/artifact-growth/rites';
import { validArtifactGrowth } from '../src/artifact-growth/state';
import { battleConclusion } from '../src/battle-conclusion';
import { SAVE_VERSION } from '../src/save-version';
function fixture() {
  const s = migrateSave(JSON.parse(readFileSync('docs/lizhao-continuation-20261113/normal-save-month2921.json','utf8')));
  s.stones=10000; s.herbs=20; s.materials={foundation:0,golden:20,nascent:0};
  return s;
}
let id=0;
function act(s:State, action:Parameters<typeof artifactQuote>[1]) {
  expect(artifactQuote(s,action).error).toBe('');
  const next=dispatch(s,{id:`rite-${++id}`,type:'artifactGrowth',action});
  expect(validState(next)).toBe(true);
  return next;
}
it.each(['tideSeal','spiritPearl'] as const)('%s布阵后须亲手完成，逐手读档和重放一致，不再扣年月材料',artifact=>{
  let s=fixture();
  const before=structuredClone(s);
  s=act(s,{kind:'cultivate',artifact});
  const key=artifact==='tideSeal'?'seal':'pearl';
  expect(s.itemGrowth.golden[key]).toBe(false);
  expect(s.month-before.month).toBe(6);
  expect(before.stones-s.stones).toBe(2400);
  expect(before.herbs-s.herbs).toBe(0);
  expect(before.materials!.golden-s.materials!.golden).toBe(4);
  const start=structuredClone(s);
  expect(dispatch(s,{id:'cannot-leave',type:'advance',activity:'work',months:1})).toBe(s);
  for(let n=0;n<3;n++) {
    s=act(s,{kind:'move',move:artifact==='tideSeal'?'discern':'guard'});
    s=migrateSave(JSON.parse(JSON.stringify(s)));
    const cmd={id:`deterministic-${n}`,type:'artifactGrowth',action:{kind:'move',move:artifact==='tideSeal'?'strike':'discern'}} as const;
    const next=dispatch(s,cmd);
    expect(next).toEqual(dispatch(s,cmd));
    expect(dispatch(next,cmd)).toBe(next);
    expect(validState(next)).toBe(true);
    expect(battleConclusion(s,next,cmd)).toBeNull();
    s=next;
  }
  expect(s.month).toBe(start.month);expect(s.stones).toBe(start.stones);expect(s.herbs).toBe(start.herbs);
  expect(s.itemGrowth.golden.duel).toBeNull(); expect(s.itemGrowth.golden[key]).toBe(true);expect(s.itemGrowth.golden.last).toContain("承伤−300");
  expect(artifactQuote(s,{kind:'cultivate',artifact}).error).not.toBe('');
});
it('强压也是可行解；失手、撤回、旧宝保留和重试',()=>{
  let s=act(fixture(),{kind:'cultivate',artifact:'tideSeal'});
  for(let n=0;n<3;n++)s=act(s,{kind:'move',move:'guard'});
  expect(s.itemGrowth.golden.seal).toBe(true);
  s=act(s,{kind:'cultivate',artifact:'spiritPearl'});
  for(let n=0;n<3;n++)s=act(s,{kind:'move',move:'strike'});
  expect(s.injury).toBe(1);expect(s.itemGrowth.golden.pearl).toBe(false);expect(s.conclave.attuned).toBe(true);
  s=act(s,{kind:'cultivate',artifact:'spiritPearl'});
  const resources=[s.stones,s.herbs,s.month];
  s=act(s,{kind:'withdraw'});
  expect(s.itemGrowth.golden.last).toContain('定神珠');
  expect(s.itemGrowth.golden.last).not.toContain('剑胚');
  expect(s.injury).toBe(1);expect(s.itemGrowth.golden.duel).toBeNull();expect([s.stones,s.herbs,s.month]).toEqual(resources);
});
it('回声可先截外声，但最后不能斩自己的神念；零心力不能强行过关',()=>{
  let s=act(fixture(),{kind:'cultivate',artifact:'spiritPearl'});
  s=act(s,{kind:'move',move:'guard'});s=act(s,{kind:'move',move:'strike'});
  s=act(s,{kind:'move',move:'guard'});s=act(s,{kind:'move',move:'discern'});
  const d=s.itemGrowth.golden.duel!;
  expect(riteStep({...d,effect:'guard'},'strike').progress).toBe(0);
  expect(riteStep({...d,hp:3,effect:'none'},'discern').outcome).toBe('loss');
  s=act(s,{kind:'move',move:'guard'});s=act(s,{kind:'move',move:'discern'});
  expect(s.itemGrowth.golden.pearl).toBe(true);
});
it('v62成果原样承接，不伪造行功；损坏进度和伪装旧版本被拒绝',()=>{
  const old=JSON.parse(readFileSync('docs/lizhao-continuation-20261113/normal-save-month2921.json','utf8'));
  old.itemGrowth.golden.seal=true;old.itemGrowth.golden.pearl=true;
  const copy=structuredClone(old),s=migrateSave(old);
  expect(old).toEqual(copy);expect(s.version).toBe(SAVE_VERSION);expect(s.itemGrowth.golden).toEqual(old.itemGrowth.golden);
  const active=act(fixture(),{kind:'cultivate',artifact:'tideSeal'});
  const bad=structuredClone(active);bad.itemGrowth.golden.duel!.hp=9;
  expect(validState(bad)).toBe(false);
  expect(()=>migrateSave({...active,version:62})).toThrow();
  expect(validArtifactGrowth({...active.itemGrowth.golden,seal:true})).toBe(false);
});
