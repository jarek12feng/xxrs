/** Isolated comparisons derived from a real save; never reads/writes browser storage. */
import saved from '../docs/tideblade-continuation-20261113/normal-save-month2976.json';
import { migrateSave, dispatch, type State } from '../src/core';
import { startThunder, thunderExchange } from '../src/nascent-soul/thunder';
import { chooseThunderMove } from './nascent-thunder-policy';
import type { Move } from '../src/combat';
export const loadouts = { sword: ['tideBlade'], ward: ['tideSeal','spiritPearl'] } as const;
export function balanceFixture(main:'blade'|'spring'|'breath', gear:keyof typeof loadouts, method:'continuity'|'stillness', herbs=16) {
 const s=migrateSave(saved); s.sense=30; s.herbs=herbs; s.outerSea.cultivation=1200;
 s.growth.training[main]=s.growth.training.blade; s.journey.main=main; if(!s.journey.known.includes(main))s.journey.known.push(main);
 s.treasures.artifacts=[...loadouts[gear]]; s.treasures.equipped=[]; s.journey.equipped=gear==='sword'?'vial':null;
 s.nascentSoul.thunder.method=method; s.nascentSoul.thunder.practiced=true;
 startThunder(s,'tribulation',6); return s;
}
export function runBalance(initial:State, policy:'forecast'|'guard'|'signal') {
 let s=structuredClone(initial), turns=0,hp=0,herbs=0;const moves:string[]=[];
 while(s.nascentSoul.thunder.battle && turns<36){
  const b=s.nascentSoul.thunder.battle;
  const signal:Move=b.wave===1?(b.turn%3===1?'strike':'discern'):(b.turn%3===1?'strike':'guard');
  const move=policy==='guard'?'guard':policy==='signal'?signal:chooseThunderMove(s);
  const p=thunderExchange(s,move)!;hp=Math.min(b.maxHp,b.hp-p.incoming+p.healing);herbs+=p.herbs;moves.push(move[0]!);
  s=dispatch(s,{type:'nascentSoul',id:`balance-${turns++}`,action:{kind:'thunderMove',move}});
 }
 return {win:s.realm===3,hp:Math.max(0,hp),turns,herbs,moves:moves.join('')};
}
export function balanceMatrix(ruleset:2|3=3){return (['blade','spring','breath'] as const).flatMap(main=>(['sword','ward'] as const).flatMap(gear=>(['continuity','stillness'] as const).flatMap(method=>(['forecast','guard','signal'] as const).map(policy=>({main,gear,method,policy,...runBalance(withRuleset(balanceFixture(main,gear,method),ruleset),policy)})))));}

function withRuleset(s:State,ruleset:2|3){s.nascentSoul.thunder.battle!.ruleset=ruleset;return s;}
