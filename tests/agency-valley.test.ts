import { withoutChronicle } from './legacy-world';
import { SAVE_VERSION } from "../src/save-version";
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createGame } from '../src/core';
import { foundationStep } from '../tools/foundation-playthrough';
import { dispatch, validState, migrateSave, type State } from '../src/core';
import { qiReturnFeedback } from '../src/qi-journey/return-feedback';
import { qiPreview, qiEnemy } from '../src/qi-journey/rules';
import { actionReceipt } from '../src/action-feedback';
import { valleyActionError } from '../src/qi-journey/valley-trial';
import type { QiAction } from '../src/qi-journey/content';
let cached: State | undefined;
function ready() {
  if (!cached) {
    let s=createGame('辨泉','sword',42);
    for(let i=0;i<600;i++) {
      const intent=foundationStep(s,true,'medicine');
      s=dispatch(s,{...intent,id:`earn-${i}`});
      if(s.qiJourney.valleyTrial) { cached=s; break; }
    }
    if(!cached) throw Error('Could not reach second valley');
  }
  if(process.env.AGENCY_REVIEW) writeFileSync('docs/agency-review-20261118/valley-start.json',JSON.stringify(cached,null,2));
  return structuredClone(cached);
}
const act = (s: State, action: QiAction) => dispatch(s, {type:'qiJourney', action, id:`${s.seen.length}-${action}`});
it.each(['water','lure','fight'] as const)('second valley permits %s with actual costs and deterministic save resume', route => {
  function play() {
    let s = ready();
    expect(validState(s)).toBe(true);
    const before = structuredClone(s);
    if (route !== 'fight') {
      s = act(s, 'valley:observe');
      expect(s.qiJourney.duel!.enemy).toBe(before.qiJourney.duel!.enemy);
      expect(s.qiJourney.duel!.hp).toBe(before.qiJourney.duel!.hp - 6);
      expect(act(s,'valley:harvest')).toBe(s);
      s = migrateSave(JSON.parse(JSON.stringify(s)));
      if (route === 'water') { s = act(s,'valley:observe'); s = act(s,'guard'); }
      else s = act(s,'valley:lure');
      expect(valleyActionError(s,'valley:harvest')).toBe('');
      const beforeHarvest = s.herbs;
      const last = s;
      s = act(s,'valley:harvest');
      expect(actionReceipt(last,s,{type:'qiJourney',action:'valley:harvest'})?.valleyHarvest).toBe(route==='lure'?'lure':'steady');
      expect(s.herbs).toBe(beforeHarvest + 4);
      if(route === 'lure') expect(s.herbs).toBe(before.herbs + 2);
    } else {
      while(s.qiJourney.duel) {
        const moves = ['guard','discern','strike'] as const;
        const move = moves.find(m => qiPreview(s,m)!.damage >= s.qiJourney.duel!.enemy) ?? qiEnemy(s)!.pattern[s.qiJourney.duel.turn % qiEnemy(s)!.pattern.length]!;
        const last = s;
        s = act(s,move);
        if (!s.qiJourney.duel) expect(actionReceipt(last,s,{type:'qiJourney',action:move})?.valleyHarvest).toBe('repel');
      }
    }
    expect(s.qiJourney.preparations[1]!.medicine).toBe(3);
    expect(s.qiJourney.valleyTrial).toBeNull();
    expect(validState(s)).toBe(true);
    expect(act(s,'prep:medicine:trial')).toBe(s);
    expect(s.month).toBe(before.month);
    return s;
  }
  expect(play()).toEqual(play());
});
it('fieldwork respects funds, mortality, retreat, event lock and retry without repeating preparation', () => {
  let s=act(ready(),'valley:observe');
  s.herbs=1; expect(act(s,'valley:lure')).toBe(s);
  const fragile=structuredClone(s); fragile.qiJourney.duel!.hp=1;
  const lost=act(fragile,'valley:observe');
  expect(lost.injury).toBe(fragile.injury+1);expect(lost.qiJourney.valleyTrial).toBeNull();
  expect(lost.qiJourney.preparations[1]!.medicine).toBe(2);expect(validState(lost)).toBe(true);
  expect(lost.qiJourney.last).toContain('行前整备与沿途选择保留');
  const out=act(s,'withdraw');expect(out.qiJourney.valleyTrial).toBeNull();
  expect(out.qiJourney.last).toContain('已用补给不退');
  expect(out.qiJourney.last).not.toContain('留在水里');
  expect(qiReturnFeedback(out)?.title).toBe('收势退出药泉');
  expect(qiReturnFeedback(out)?.guidance).toContain('可重新辨水');
  expect(qiReturnFeedback(lost)?.title).toBe('从药泉败退');
  expect(act(out,'prep:medicine:trial').qiJourney.valleyTrial).toEqual({observed:0,lured:false});
  const old = { ...out, qiJourney: { ...out.qiJourney, last: '你收势退出药泉。已经投出的药引留在水里，此前辨泉的功课仍在。' } };
  expect(qiReturnFeedback(migrateSave(JSON.parse(JSON.stringify(old))))).toEqual(qiReturnFeedback(out));
  s.status='dead';expect(act(s,'valley:observe')).toBe(s);
});
it('v66 active trial keeps its old counter and battle, completed routes gain no invented experience', () => {
  const old=withoutChronicle(ready());delete old.qiJourney.valleyTrial;
  const legacy={...old,version:66};
  const next=migrateSave(legacy);
  expect(next.version).toBe(SAVE_VERSION);expect(next.qiJourney).toEqual(old.qiJourney);
  expect(next.herbs).toBe(old.herbs);expect(legacy.version).toBe(66);
  expect(act(next,'valley:observe')).toBe(next);
  const continued=act(next,'discern');expect(continued.qiJourney.trialProgress).toBe(1);
  for(const malformed of [{observed:3,lured:false},{observed:0,lured:true},{observed:1,lured:'yes'}]) {
    expect(validState({...old,qiJourney:{...old.qiJourney,valleyTrial:malformed}})).toBe(false);
  }
  expect(()=>migrateSave({...old,version:999})).toThrow();
});

it('v62 normal saves keep real progress and possessions without fabricating new trial or rescue facts', async () => {
  const old=(await import('../docs/playtest-20261113/normal-save-month583.json')).default;
  const before=structuredClone(old), migrated=migrateSave(old);
  expect(old).toEqual(before);
  expect(migrated.qiJourney.preparations).toEqual(old.qiJourney.preparations);
  expect(migrated.foundationJourney.rescue).toBe(old.foundationJourney.rescue);
  expect(migrated.qiJourney.valleyTrial).toBeUndefined();
  expect(migrated.month).toBe(old.month);expect(migrated.herbs).toBe(old.herbs);expect(migrated.stones).toBe(old.stones);
  expect(validState(migrated)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(migrated)))).toEqual(migrated);
});

it('同一入谷档：抢攻落空有代价，读准换气才能压住蛇首取药', async () => {
  const source = (await import('../docs/agency-review-20261118/valley-start.json')).default;
  const start = migrateSave(source);
  let reckless = start;
  for (let i = 0; i < 16 && reckless.qiJourney.duel; i++) reckless = act(reckless, 'strike');
  expect(reckless.injury).toBe(start.injury + 1);
  expect(reckless.qiJourney.preparations[1]!.medicine).toBe(2);
  let read = act(act(start, 'discern'), 'guard');
  const quote = qiPreview(read, 'strike')!;
  expect(valleyActionError(read, 'valley:harvest')).toBeTruthy();
  const beforeHit = read.qiJourney.duel!;
  read = migrateSave(act(read, 'strike'));
  expect(read.qiJourney.duel!.enemy).toBe(beforeHit.enemy - quote.damage);
  expect(read.qiJourney.duel!.enemy).toBeGreaterThan(0);
  const done = act(read, 'valley:harvest');
  expect(actionReceipt(read, done, {type:'qiJourney',action:'valley:harvest'})?.valleyHarvest).toBe('press');
  expect(done.herbs).toBe(start.herbs + 4);
  expect(validState(done)).toBe(true);
});

it('药引在回水中冲散；顺流或辨出外湾都能引走青蟒', () => {
  const s = ready(), wasted = act(s, 'valley:lure');
  expect(wasted.herbs).toBe(s.herbs - 2);
  expect(wasted.qiJourney.valleyTrial).toEqual({observed:0,lured:false});
  expect(wasted.qiJourney.duel!.hp).toBe(s.qiJourney.duel!.hp - 10);
  expect(valleyActionError(wasted, 'valley:harvest')).toBeTruthy();
  const carried = act(migrateSave(wasted), 'valley:lure');
  expect(carried.qiJourney.valleyTrial?.lured).toBe(true);
  expect(validState(carried)).toBe(true);
  expect(act(carried,'valley:lure')).toBe(carried);
});

it('沿缝取草时耗尽气势，存档和结算都记录未取得药草', () => {
  const attempt = act(act(act(ready(), 'discern'), 'guard'), 'strike');
  attempt.qiJourney.duel!.hp = 1;
  expect(valleyActionError(attempt, 'valley:harvest')).toBe('');

  const lost = act(attempt, 'valley:harvest');
  expect(lost.herbs).toBe(attempt.herbs);
  expect(lost.injury).toBe(attempt.injury + 1);
  expect(lost.qiJourney.preparations[1]!.medicine).toBe(2);
  expect(lost.qiJourney.last).toContain('未能取到泉草');
  const receipt = actionReceipt(attempt, lost, { type: 'qiJourney', action: 'valley:harvest' });
  expect(receipt?.tone).toBe('warning');
  expect(receipt?.notes).toContain(lost.qiJourney.last);
});
