import { beforeAll, expect, it } from 'vitest';
import { finishGoldenCompletion, goldenLateCheckpoint, goldenCompletionPlayer } from '../tools/golden-completion-checkpoint';
import { nascentInteractions } from '../src/nascent-soul/view';
import { nascentQuote, nascentPromises, nascentStepPreview } from '../src/nascent-soul/rules';
import { migrateSave, validState, type State } from '../src/core';
import { channelingMoves } from '../src/nascent-soul/channeling';
import { ceremonyConversation } from '../src/nascent-soul/occasion-conversations';
let ready: State, emerged: State, discussed: State;
beforeAll(()=>{const done=finishGoldenCompletion(goldenLateCheckpoint(),'self');ready=done.checkpoints['nascent-ready']!;emerged=done.checkpoints.nascent!;discussed=finishGoldenCompletion(goldenLateCheckpoint(),'self','marry').checkpoints['covenant-prepared']!;},120000);
it.each(["accepted","declined"] as const)("真君可不受聘，分念制傀救人，%s 不重领",office=>{
 const p=goldenCompletionPlayer({...emerged, stones:24000});
 p.nascent({kind:"emerge"});
 p.nascent({kind:"celebrate",choice:"formal",office});
 expect(p.state.nascentSoul.last).toContain("求师");
 p.nascent({kind:"survey"});
 expect(nascentQuote(p.state,{kind:"crossing",move:"cleave"}).error).toBeTruthy();
 p.nascent({kind:"crossing",move:"wide"});
 const s=p.state;
 const right=s.journey.main==="blade"?"thread":"cleave";
 expect(nascentInteractions(s).some(a=>a.action.kind==="crossing" && a.action.move===right)).toBe(true);
 p.nascent({kind:"crossing",move:right});
 expect(p.state.nascentSoul.ability).toBe("done");
 expect(p.state.nascentSoul.last).toContain("少年");
 expect(p.state.month).toBe(s.month+1);
 expect(p.state.nascentSoul.office).toBe(office);
 expect(nascentQuote(p.state,{kind:"crossing",move:right}).error).toBeTruthy();
 expect(migrateSave(JSON.parse(JSON.stringify(p.state)))).toEqual(p.state);
 const miss=goldenCompletionPlayer(s);
 miss.nascent({kind:"crossing",move:right==="cleave"?"thread":"cleave"});
 expect(miss.state.nascentSoul.crossing.position).toBe("eddy");
 expect(miss.state.nascentSoul.last).toContain("救");
});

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
it('未许寻人承诺不出现旧约必办入口',()=>{
 expect(ready.foundationJourney.sister).toBe('none');
 expect(nascentInteractions(ready).some(r=>r.action.kind==='commit'&&r.action.topic==='promise')).toBe(false);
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
it('无承诺的空栏可留空保存并叩关，真实未竟承诺仍拦截',()=>{
 const s=structuredClone(ready);
 for(const topic of Object.keys(nascentPromises(s)) as (keyof ReturnType<typeof nascentPromises>)[])if(!nascentPromises(s)[topic])s.nascentSoul.commitments[topic]='none';
 expect(validState(s)).toBe(true);
 const p=goldenCompletionPlayer(s);p.nascent({kind:'begin'});expect(validState(p.state)).toBe(true);
 const promised=structuredClone(s);promised.foundationJourney.sister='promised';promised.nascentSoul.commitments.promise='none';
 expect(nascentQuote(promised,{kind:'begin'}).error).toContain('托付');
 expect(nascentInteractions(promised).filter(r=>r.action.kind==='commit'&&r.action.topic==='promise')).toHaveLength(2);
 promised.foundationJourney.sister='reunited';expect(nascentQuote(promised,{kind:'begin'}).error).toBe('');
});
function* channelSetups() {
  for (const land of ['independent','shared'] as const)
    for (const method of ['stillness','continuity'] as const)
      for (const protection of ['array','friends'] as const)
        for (const strategy of ['balanced','flow','spirit'] as const)
          yield {land, method, protection, strategy};
}

const preparations = [...channelSetups()];
type Preparation = (typeof preparations)[number];
const results = new Map<Preparation, number[]>();

function winningMasks(setup: Preparation) {
  const cached = results.get(setup);
  if (cached) return cached;

  const start = goldenCompletionPlayer(ready);
  const {land, method, protection, strategy} = setup;
  Object.assign(start.state.nascentSoul, {land, protection, strategy, reviewed:false});
  start.state.nascentSoul.thunder.method = method;
  start.nascent({kind:'begin'});
  let paths = [{player:start, mask:0}];
  for (const [phase, moves] of channelingMoves.entries()) {
    paths = paths.flatMap(({player, mask}) => {
      const attempt = player.state.nascentSoul.attempt;
      const offers = attempt ? nascentInteractions(player.state) : [];
      return moves.map((move, index) => {
        const branch = mask | (index << phase);
        if (!attempt) return {player, mask:branch};

        const preview = nascentStepPreview(player.state, move)!;
        expect(offers.some(r => r.action.kind === 'step' && r.action.move === move)).toBe(true);
        const next = index === moves.length - 1 ? player : player.fork();
        next.nascent({kind:'step', move});
        if (next.state.nascentSoul.attempt) {
          expect(next.state.nascentSoul.attempt.stability).toBe(Math.max(0, attempt.stability - preview.loss));
        }
        return {player:next, mask:branch};
      });
    });
  }
  expect(paths).toHaveLength(8);
  const wins = paths.filter(p => p.player.state.nascentSoul.thunder.battle).map(p => p.mask);
  results.set(setup, wins);
  return wins;
}

it.each(preparations)('凝婴 $land/$method/$protection/$strategy 可渡劫，危险选项报价与结算相符', setup => {
  expect(winningMasks(setup).length).toBeGreaterThan(0);
}, 30000);

it('三段没有跨准备固定通路，危险选项仍给出真实报价', () => {
  let common = Array.from({length:8}, (_, mask) => mask);
  for (const setup of preparations) {
    const wins = winningMasks(setup);
    common = common.filter(mask => wins.includes(mask));
    if (!common.length) break;
  }
  expect(common).toEqual([]);
}, 30000);
