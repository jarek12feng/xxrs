import {expect,it} from 'vitest';
import {snowComparisonCheckpoint} from '../docs/snow-comparison-review-20261118/checkpoint';
import {foundationPower,foundationExchange} from '../src/foundation-journey/combat';
import {dispatch} from '../src/core';
it.each(['deer','rescue'] as const)('%s三组公开命令检查点同种子月份资源成长和战斗起始值',battle=>{
 const states=['none','public','protect'].map(group=>snowComparisonCheckpoint(battle,group as 'none'|'public'|'protect'));
 const view=(s:typeof states[number])=>({seed:s.seed,month:s.month,qi:s.qi,stones:s.stones,herbs:s.herbs,injury:s.injury,growth:s.growth,journey:s.journey,workshop:s.workshop,materials:s.materials,cultivation:s.foundationJourney.cultivation,power:foundationPower(s),duel:s.foundationJourney.duel});
 expect(view(states[1]!)).toEqual(view(states[0]!));expect(view(states[2]!)).toEqual(view(states[0]!));
 expect(states.map(s=>s.foundationJourney.aftermath.snow)).toEqual([false,true,true]);
 const moves=['discern','discern','strike','guard','discern','strike'] as const;
 for(let turn=0;turn<moves.length;turn++){
  const move=moves[turn]!,previews=states.map(s=>foundationExchange(s,move));
  const base=previews[0]!,traces=previews[1]!,rope=previews[2]!;
  const traceActive=move==='discern'&&(battle==='rescue'?turn<2:turn===0||turn===4);
  expect(traces.damage-base.damage).toBe(traceActive?30:0);
  expect(traces.incoming-base.incoming).toBe(traceActive&&battle==='deer'?-20:0);
  expect(rope.damage).toBe(base.damage);
  expect(rope.incoming-base.incoming).toBe(turn<(battle==='deer'?2:1)?-30:0);

  for(let group=0;group<states.length;group++)states[group]=dispatch(states[group]!,{type:'foundationJourney',action:{kind:'move',move},id:`snow-pair-${turn}`});
 }
 for(const s of states){expect(s.foundationJourney.duel).toBeNull();expect(s.foundationJourney.won).toContain(battle);}
});
