import { startBattle, executeBattleAction, type BattleState, type Move, type CombatArt } from '../combat';
import { gameArtContext, gameArts, gameArtError, tacticalPreview } from '../combat/game';
import type { State } from '../world';
export interface RescueBattle extends BattleState { effect: string }
export const rescuePower = {hp:40,damage:12,armor:5};
export const rescueEnemy = {hp:48,attack:10,pattern:['guard','discern','strike'] as Move[]};
export function rescueContext(s:State) {
  const d=s.adventure.rescue;
  return d ? gameArtContext(s,{previous:d.effect,opponent:'array',tell:rescueEnemy.pattern[d.turn%3]!}) : null;
}
export const rescueArts=(s:State)=>gameArts(rescueContext(s));
export function rescuePreview(s:State,move:Move,art?:CombatArt){
  const d=s.adventure.rescue;
  if(!d || gameArtError(rescueContext(s),move,art))return null;
  return tacticalPreview(s,{move,encounter:rescueEnemy,battle:d,effect:d.effect,power:rescuePower,
    // Rescue preparation opens several workable responses, never requires attacking the helper.
    adjustments:[{phase:'power',armor:s.adventure.method==='ward'?3:0,damage:s.adventure.method==='guide'?3:0}],
    art:art?{id:art,context:rescueContext(s)!}:undefined});
}
export const rescueTell=(s:State)=> !s.adventure.rescue ? '' : [
  '断门下沉，阵流正面压来；守祠妖修正替药工撑住另一侧。',
  '两道阵光交错，红绳却只朝左侧震动。',
  '阵光短暂回落，可以切断阻住退路的残纹。',
][s.adventure.rescue.turn%3]!;
export function startRescue(s:State){s.adventure.rescue={...startBattle(rescuePower.hp,rescueEnemy.hp),effect:'none'};}
export function rescueTurn(s:State,move:Move,art?:CombatArt){
  const d=s.adventure.rescue;
  if(!d)return null;
  const t=executeBattleAction(d,s.herbs,{turnLimit:12,resolution:'journey'},()=>rescuePreview(s,move,art));
  if(!t)return null;
  s.herbs=t.remainingHerbs;
  s.adventure.rescue={...t.battle,effect:move};
  s.adventure.result=`阵流 −${t.damage}，自身气势 −${t.incoming}${t.healing?`，回气 +${t.healing}`:''}。${t.exchange.note}`;
  if(t.outcome==='win'){
    s.adventure.rescue=null;s.adventure.step='home';
    s.adventure.result+='你稳住断门，与守祠妖修一同护着药工退到祠外。它放下另一截篓绳：原来是它送药篓下山求救。';
  } else if(t.outcome==='loss'){
    s.adventure.rescue=null;
    s.adventure.result+='陆迟牵绳接应，你退回祠门。线索和准备保留，可重新稳阵或返回药庐；这次未救出药工。';
  }
  return t;
}
export function validRescue(d:RescueBattle|null|undefined){
  return d===undefined || d===null || (typeof d==='object' && Number.isSafeInteger(d.hp)&&d.hp>0&&d.hp<=rescuePower.hp && Number.isSafeInteger(d.enemy)&&d.enemy>0&&d.enemy<=rescueEnemy.hp && Number.isSafeInteger(d.turn)&&d.turn>=0&&d.turn<12 && ['none','guard','strike','discern'].includes(d.effect));
}
