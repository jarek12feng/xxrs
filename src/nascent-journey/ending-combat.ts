import { combatArts, knownCombatArts, startBattle, type CombatArt, type BattleState, type Move } from "../combat";
import { gameArtContext, readiness, tacticalPreview } from "../combat/game";
import type { State } from "../world";

const pattern: Move[] = ["guard","strike","discern"];
const pressure = {hp:10000,attack:64,pattern};
export interface KnockStep { move:Move; art:CombatArt|null }
const basics:KnockStep[] = pattern.map(move => ({move,art:null}));

// The 4753-month ordinary life supplied these reference values. All builds face
// the same three telegraphs, at equal realm pressure, in unscaled combat units.
export const knockReference = {damage:243,survival:107/59,foundation:14,sense:15};
// Preserve the ordinary journey at 80. Higher stats approach 100 gradually;
// a pre-v127 snapshot still replays the original hard ceiling.
function gateRating(value: number, legacy: boolean) {
  if (legacy || value <= 80) return Math.min(100, value);
  const above = value - 80;
  return 80 + 20 * above / (40 + above);
}
export function knockTraits(foundation:number, sense:number, legacy=false) {
  return {
    b:gateRating(foundation*80/knockReference.foundation, legacy),
    s:gateRating(sense*80/knockReference.sense, legacy)
  };
}
export function knockPowerFromCombat(damage:number,hp:number,net:number,legacy=false) {
  return gateRating(80*(.6*damage/knockReference.damage + .4*(hp/net)/knockReference.survival),legacy);
}
export function trialCombatPower(s:State, replay?:KnockStep[], legacy=false) {
  const power = readiness(s,1);
  const context = gameArtContext(s,{opponent:"array",terrain:"plain",previous:"",tell:"guard"});
  const actions:KnockStep[] = [...basics,...knownCombatArts(context).map(art => ({move:combatArts[art].move,art}))];
  const sequence:KnockStep[] = [];
  let best = {w:-1,damage:0,net:0,sequence:[] as KnockStep[]};
  function descend(battle:BattleState, previous:string, herbs:number) {
    if (battle.turn === 3 || battle.hp <= 0) {
      if (replay && sequence.length!==replay.length) return;
      const damage = pressure.hp - battle.enemy, net = Math.max(1,power.hp - battle.hp);
      const w = knockPowerFromCombat(damage,power.hp,net,legacy);
      if (w > best.w) best = {w,damage,net,sequence:[...sequence]};
      return;
    }
    // An archived three-turn rating must remain replayable with its original technique table.
    const artContext = {...context,discipline:undefined,previous,herbs,tell:pattern[battle.turn]!};
    const fighter = herbs === s.herbs ? s : {...s,herbs};
    const candidates = replay ? actions.filter(step => step.move===replay[battle.turn]?.move && step.art===replay[battle.turn]?.art) : actions;
    for (const step of candidates) {
      const {move,art} = step;
      const exchange = tacticalPreview(fighter,{power,battle,encounter:pressure,move,effect:"none",ascendantPrevious:previous,
        ...(art ? {art:{id:art,context:artContext}} : {})});
      if (!exchange) continue;
      sequence.push(step);
      descend({turn:battle.turn+1,hp:Math.max(0,battle.hp-exchange.incoming+exchange.healing),enemy:battle.enemy-exchange.damage},move,herbs-exchange.herbs);
      sequence.pop();
    }
  }
  descend(startBattle(power.hp,pressure.hp),"",s.herbs);
  return {...best,hp:power.hp};
}
