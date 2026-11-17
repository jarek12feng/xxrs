import { expect, it } from 'vitest';
import { practiceOutcome } from '../src/presentation/practice-outcome';
import type { ActionReceipt } from '../src/action-feedback';
const receipt=(before=20,after=25):ActionReceipt=>({title:'劳作完成',ritual:null,tone:'neutral',months:1,changes:[{label:'灵石',before,after,good:true}],notes:[],cost:'',next:''});
it('accumulates only a continuous run and preserves its initial and final balances',()=>{
  const first=practiceOutcome('work',receipt(),null,true)!;
  const second=practiceOutcome('work',receipt(25,30),first,true)!;
  expect(second.months).toBe(2);
  expect(second.changes).toEqual([{label:'灵石',before:20,after:30,good:true}]);
  expect(practiceOutcome('work',receipt(30,35),second,false)?.months).toBe(1);
  expect(practiceOutcome('gather',receipt(),second,true)?.months).toBe(1);
});
it('keeps ordinary retreat in scene but leaves special achievements to their existing presentation',()=>{
  expect(practiceOutcome('cultivate',{...receipt(),ritual:'retreat',spotlight:true},null,false)).not.toBeNull();
  expect(practiceOutcome('study',{...receipt(),spotlight:true},null,false)).toBeNull();
  expect(practiceOutcome('train',{...receipt(),ritual:'duel'},null,false)).toBeNull();
  expect(practiceOutcome('rest',null,null,false)).toBeNull();
});
