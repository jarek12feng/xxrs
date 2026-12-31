import { beforeAll, expect, it } from 'vitest';
import { finishGoldenCompletion, goldenLateCheckpoint, goldenCompletionPlayer } from '../tools/golden-completion-checkpoint';
import { nascentQuote } from '../src/nascent-soul/rules';
import { migrateSave, validState, type State } from '../src/core';

import { ceremonyConversation } from '../src/nascent-soul/occasion-conversations';
let emerged: State, discussed: State;
beforeAll(()=>{const done=finishGoldenCompletion(goldenLateCheckpoint(),'self');emerged=done.checkpoints.nascent!;discussed=finishGoldenCompletion(goldenLateCheckpoint(),'self','marry').checkpoints['covenant-prepared']!;},120000);

it('暂缓大典后仍可在古渡办理，正式礼仅结算一次',()=>{
 const p=goldenCompletionPlayer({...emerged, stones: 24000});p.nascent({kind:'emerge'});p.nascent({kind:'celebrate',choice:'deferred',office:'declined'});
 expect(nascentQuote(p.state,{kind:'celebrate',choice:'formal',office:'declined'}).error).toBe('');
 p.nascent({kind:'celebrate',choice:'formal',office:'declined'});
 expect(nascentQuote(p.state,{kind:'celebrate',choice:'simple',office:'accepted'}).error).not.toBe('');
});
it.each([
 ['accepted', 'declined', '交还镇界符'],
 ['accepted', 'accepted', '仍由你镇界'],
 ['declined', 'accepted', '接过镇界符'],
 ['declined', 'declined', '仍不受聘'],
] as const)('补办简礼时交代护路职务变动 %s → %s',(before,after,line)=>{
 const p=goldenCompletionPlayer({...emerged, stones: 24000});
 p.nascent({kind:'emerge'});
 p.nascent({kind:'celebrate',choice:'deferred',office:before});
 p.nascent({kind:'celebrate',choice:'simple',office:after});
 expect(p.state.nascentSoul.last).toContain(line);
 expect(p.state.nascentSoul.office).toBe(after);
 expect(validState(p.state)).toBe(true);
});
it.each([['simple','以茶代酒'],['formal','贺酒']] as const)('使者依照 %s 礼仪回礼',(choice,line)=>{
 const p=goldenCompletionPlayer({...emerged, stones: 24000});
 p.nascent({kind:'emerge'});
 p.nascent({kind:'celebrate',choice,office:'declined'});
 expect(ceremonyConversation(p.state,'澄渊宗轮值使者').find(c=>c.id==='greeting')?.speech).toContain(line);
});

it('暂缓结契恢复商议并保留已选信物，礼后不能再次暂缓或结算',()=>{
 const p=goldenCompletionPlayer(discussed),c=structuredClone(discussed.nascentSoul.covenant);
 p.nascent({kind:'ceremony',choice:'defer'});
 expect(migrateSave(JSON.parse(JSON.stringify(p.state)))?.nascentSoul.covenant).toEqual(c);
 p.nascent({kind:'ceremony',choice:'discuss'});
 expect(p.state.nascentSoul.covenant).toEqual(c);
 p.nascent({kind:'ceremony',choice:'witness'});p.nascent({kind:'ceremony',choice:'meal'});
 expect(p.state.foundationJourney.bond).toBe('covenant');
 expect(nascentQuote(p.state,{kind:'ceremony',choice:'defer'}).error).not.toBe('');
 expect(nascentQuote(p.state,{kind:'ceremony',choice:'meal'}).error).not.toBe('');
});
it('元婴出关后可继续真实旧约，跨场与失联仍拒绝',()=>{
 const s=structuredClone(emerged);
 s.social=structuredClone(discussed.social);s.foundationJourney.bond=discussed.foundationJourney.bond;
 s.nascentSoul.covenant=structuredClone(discussed.nascentSoul.covenant);s.nascentSoul.ceremony='deferred';
 s.nascentSoul.contactedAt=s.month;
 const p=goldenCompletionPlayer(s);p.nascent({kind:'emerge'});p.nascent({kind:'ceremony',choice:'discuss'});
 expect(p.state.nascentSoul.ceremony).toBe('discussed');
 const lost=structuredClone(s);lost.foundationJourney.whereabouts='missing';
 expect(nascentQuote(lost,{kind:'ceremony',choice:'discuss'}).error).not.toBe('');
 const away=structuredClone(s);away.outerSea.location='home';
 expect(nascentQuote(away,{kind:'ceremony',choice:'discuss'}).error).not.toBe('');
});
