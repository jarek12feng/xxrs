import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { dispatch, migrateSave, validState } from '../src/core';
import { goldenStoryQuote } from '../src/golden-story/rules';
import { companionContact } from '../src/nascent-soul/contact';
const normal = () => migrateSave(JSON.parse(readFileSync('docs/occasion-integration-20261116/normal-save-month3563.json','utf8')));
it('出关后可以核验已有真实经历的来信，不补奖、不推进时间或改变女主突破日期',()=>{
 const s=normal();
 expect(companionContact(s).confirmedGolden).toBe(false);
 const command={id:'verify-after-emergence',type:'goldenStory',action:{kind:'companion'}} as const;
 const n=dispatch(s,command);
 expect(n).not.toBe(s);expect(validState(n)).toBe(true);
 expect(n.goldenStory.companionGoldenAt).toBe(1195);
 expect(n.goldenStory.companionConfirmedAt).toBe(3563);
 expect(companionContact(n).reliable).toBe(true);
 expect([n.month,n.age,n.stones,n.herbs,n.seed]).toEqual([s.month,s.age,s.stones,s.herbs,s.seed]);
 expect(dispatch(s,command)).toEqual(n);
 expect(dispatch(n,{...command,id:'verify-again'})).toBe(n);
 expect(goldenStoryQuote(n,{kind:'observe',point:'gauge'}).error).toBeTruthy();
});
it('尚未出关或死亡仍不能核验，不给没有经历的旧友捏造金丹',()=>{
 for(const change of [(s:ReturnType<typeof normal>)=>{s.nascentSoul.emerged=false;},(s:ReturnType<typeof normal>)=>{s.status='dead';}]){
  const s=normal();change(s);expect(goldenStoryQuote(s,{kind:'companion'}).error).toBeTruthy();
 }
 const s=normal();s.foundationJourney.heroine.expedition=false;
 const n=dispatch(s,{id:'no-invented-breakthrough',type:'goldenStory',action:{kind:'companion'}});
 expect(n.goldenStory.companionGoldenAt).toBeNull();
});
