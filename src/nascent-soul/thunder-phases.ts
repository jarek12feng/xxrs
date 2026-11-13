import type { CombatAdjustment, Move } from '../combat';
import type { ThunderBattle } from './thunder-state';
export function phasedThunder(b: ThunderBattle) {
  return b.kind === 'tribulation' && (b.ruleset === 2 || b.ruleset === 3);
}
export function phaseSignal(b: ThunderBattle) {
  const stage = b.turn % 3;
  const waves = [
    [
      {name:'青霆压身',tell:'青雷贴着石台下沉，护阵泄流槽逐渐亮起。',hint:'护体可减轻持续雷压；辨势能为下一合卸力作准备，直接抢攻会迎上正面雷流。',responses:['guard','discern']},
      {name:'泄流回冲',tell:'地脉将上一道雷流推回，雷根短暂暴露。',hint:'此前守住身形，可趁雷根暴露反击；也能继续辨流，准备承接下一道雷。',responses:['strike','discern']},
      {name:'雷根重落',tell:'雷根落回台心，石槽中的余电仍未散去。',hint:'可守住护体，也可出手拆雷；若前一手已察明雷路，再守会更稳。',responses:['guard','strike']},
    ],
    [
      {name:'虚雷叩心',tell:'紫光先映入识海，石台却未被照亮；这一道是回声。',hint:'辨明回声可为下一合找出真雷；守神能避开冲击，但难以消解虚影。',responses:['discern','guard']},
      {name:'真雷藏影',tell:'先前虚影之间掠过一线白光，真正的雷脉藏在其后。',hint:b.effect==='discern'?'你已辨出真雷，此刻反击可以破开雷影；也可守神保存气势。':'尚未辨出真雷，先辨影或守神；盲目追击会被虚影反噬。',responses:b.effect==='discern'?['strike','guard']:['discern','guard']},
      {name:'双念合流',tell:'雷影分向两路神念，余声沿心脉回荡。',hint:'守神或辨势都能稳住本念；前一手辨清来路后再守，可进一步减轻冲击。',responses:['guard','discern']},
    ],
    [
      {name:'劫云合拢',tell:'青紫雷流交缠，最后一道雷壁正在闭合。',hint:'先守住气息或辨明雷隙，为破壁蓄势；正面连续抢攻会消耗更多气势。',responses:['guard','discern']},
      {name:'一线雷隙',tell:'交缠雷流之间露出一线空隙，转瞬便要闭合。',hint:'此前守势或辨势后反击，可借蓄势破壁；也能守住气息，等待下一次机会。',responses:['strike','guard']},
      {name:'归一正雷',tell:'最后的正雷循裂隙直落，前两重留下的损耗仍在。',hint:'守住仍存的气势，或借前招蓄势迎雷；连续抢攻缺少护体，会多受反震。随时可主动散功退劫。',responses:['guard','strike']},
    ],
  ];
  const result = waves[b.wave]![stage]!;
  return {...result,responses:result.responses as Move[]};
}
/** Existing equipment contributions still require deployment; phase rules do
 * not grant bonuses merely for owning a treasure or finishing its quest. */
export function phaseAdjustments(b: ThunderBattle, move: Move): CombatAdjustment[] {
  if (!phasedThunder(b)) return [];
  const stage = b.turn % 3, prepared = b.effect === 'guard' || b.effect === 'discern';
  let damage=0,incoming=0,note='';
  if (b.wave === 0) {
    if (move === 'guard') {incoming=-4;note='青霆重在承压：稳住护体，借石台泄流，承伤 −4。';}
    else if (move === 'strike' && b.effect === 'guard') {damage=6;note='承压后雷根暴露，顺势破雷伤害 +6。';}
  } else if (b.wave === 1) {
    if (stage === 0 && move === 'guard') {damage=-16;incoming=-3;note='你守住心神，却未辨去虚雷：削雷 −16、承伤 −3。';}
    else if (stage === 1 && move === 'strike') {
      if (b.effect === 'discern') {damage=12;note='前一合辨出的真雷已显，破影伤害 +12。';}
      else {damage=-18;incoming=8;note='未辨真雷便追击虚影：削雷 −18、承伤 +8。';}
    }
  } else {
    if (move === 'strike') {
      if (prepared) {damage=10;note='借前招蓄势开雷隙，破雷伤害 +10。';}
      else {damage=-12;incoming=8;note='连续抢攻失去蓄势与护体：削雷 −12、反震承伤 +8。';}
    } else if (move === 'guard' && b.effect === 'discern') {incoming=-3;note='守住已辨明的归一雷路，承伤再 −3。';}
  }
  return [{phase:'exchange',damage,incoming,note}];
}

/** v3 rewards alternating defense, reading and a prepared counter. Old live
 * battles retain v1/v2 quotes and results. No extra persistent turn counter. */
export function balanceThunderExchange(b: ThunderBattle, move: Move, blade: boolean, result: {correct:boolean;damage:number;incoming:number;note:string}) {
  if(b.ruleset !== 3) return result;
  const next={...result}, unit=b.combatScale ?? 1;
  if(move==='guard' && b.effect==='guard') {
    next.damage=Math.max(1,Math.floor(next.damage/unit*0.3))*unit;
    next.note+='连续固守只挡住来雷，难以拆开雷壁：本合削雷降至三成；可辨势或蓄势反击。';
  }
  if(move==='strike' && next.correct && (b.effect==='guard'||b.effect==='discern')) {
    next.incoming=Math.max(1,Math.ceil(next.incoming/unit*(blade?0.2:0.6)))*unit;
    if(blade)next.damage+=30 * (b.combatScale ?? 1);
    next.note+=blade?`潮纹剑循已备雷隙截断来雷：削雷再增${30 * (b.combatScale ?? 1)}，反震只余两成（向上取整）。`:'循已备雷隙反击，来雷被拆散：反震只余六成（向上取整）。';
  }
  return next;
}
