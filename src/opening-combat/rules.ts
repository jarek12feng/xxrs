import { takeTrace, traceError } from "../qi-journey/traces";
import { startBattle, executeBattleAction, type BattleState, type Move, type CombatArt } from '../combat';
import { gameArtContext, gameArts, gameArtError, tacticalPreview } from '../combat/game';
import type { State } from '../world';
import { rescueBoost, rescueLimit } from './preparation';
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
  return tacticalPreview(s,{counterplay: { foe: "mentor", realm: s.realm, fixedUnits:true, message:"阵流循着旧痕撞回。" },
    move,encounter:rescueEnemy,battle:d,effect:d.effect,power:rescuePower,
    // Rescue preparation opens several workable responses, never requires attacking the helper.
    adjustments:[{phase:'power',armor:s.adventure.method==='ward'?rescueBoost:0,damage:s.adventure.method==='guide'?rescueBoost:0}],
    art:art?{id:art,context:rescueContext(s)!}:undefined});
}
export const rescueTell=(s:State)=> !s.adventure.rescue ? '' : [
  '门轴吱响，断门裹着阵流当头压下。',
  '两道阵光交错，红绳却只朝左侧震动。',
  '阵光一暗，横在门槛上的残纹露了出来。',
][s.adventure.rescue.turn%3]!;
export function startRescue(s:State){s.adventure.rescue={...startBattle(rescuePower.hp,rescueEnemy.hp),effect:'none'};}
export function rescueExchange(s:State,move:Move,art?:CombatArt) {
  const d=s.adventure.rescue;
  return d ? executeBattleAction(d,s.herbs,{turnLimit:rescueLimit,resolution:'journey'},()=>rescuePreview(s,move,art)) : null;
}
export function rescueTurn(s:State,move:Move,art?:CombatArt){
  const d=s.adventure.rescue;
  if(!d)return null;
  const t=rescueExchange(s,move,art);
  if(!t)return null;
  s.herbs=t.remainingHerbs;
  s.adventure.rescue={...t.battle,effect:move};
  const incoming = rescueEnemy.pattern[d.turn % rescueEnemy.pattern.length]!;
  const response = incoming === move ? {
    guard: '你架住门轴，正往下坠的石门顿了一顿。',
    discern: '你沿红绳认出真流，另一道虚光擦着石壁过去。',
    strike: '阵光回落的一瞬，你截断了横在门槛上的残纹。',
  }[move] : {
    guard: '门轴又是一声响，跟着石门一起下坠的阵光撞上你的肩。',
    discern: '你迎住正面的亮光，红绳却猛地向左一扯，阵流沿左侧石缝擦过来。',
    strike: '石门暂且稳住，门槛上那道暗纹却在脚下重新亮起。',
  }[incoming];
  s.adventure.result=`${response}阵流 −${t.damage}，自身气势 −${t.incoming}${t.healing?`，回气 +${t.healing}`:''}。${t.exchange.note}`;
  if(t.outcome==='win'){
    s.adventure.rescue=null;s.adventure.step='home';
    if (move === "strike" && d.effect === "discern" && !traceError(s, "mortar")) {
      s.adventure.result += takeTrace(s, "mortar",
        "灯灰震落，石刻上的人和守祠者同时沉肩。你跟着一沉，断门稳稳停住。你学会了伏肩劲。");
    }
    s.adventure.result+='你稳住断门，与守祠妖修一同护着药工退到祠外。妖修从腕上解下一截湿绳。你伸手一摸，绳尾也朝里收，和渡口的药篓一个打法。';
  } else if(t.outcome==='loss'){
    s.adventure.rescue=null;
    s.adventure.result+='陆迟牵绳接应，你退回祠门。线索和准备保留，可重新稳阵或返回药庐；这次未救出药工。';
  }
  return t;
}
export function validRescue(d:RescueBattle|null|undefined){
  return d===undefined || d===null || (typeof d==='object' && Number.isSafeInteger(d.hp)&&d.hp>0&&d.hp<=rescuePower.hp && Number.isSafeInteger(d.enemy)&&d.enemy>0&&d.enemy<=rescueEnemy.hp && Number.isSafeInteger(d.turn)&&d.turn>=0&&d.turn<12 && ['none','guard','strike','discern'].includes(d.effect));
}
