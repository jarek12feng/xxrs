import type { State } from '../world';
import { heartAt } from './heart';
export const channelingMonths = 6;

export function channelingChange({flow, spirit, loss}: {flow:number; spirit:number; loss:number}) {
 const change = (cost:number) => cost > 0 ? ' −' + cost : cost < 0 ? ' +' + Math.abs(cost) : '不变';
 return `丹元${change(flow)} · 心神${change(spirit)} · 稳定${change(loss)}`;
}
export const channelingMoves = [['release','channel'],['anchor','observe'],['unite','circulate']] as const;
/** Read-only forecasts; all inputs are locked while an attempt is running. */
export function channelingSituation(s: State, phase = s.nascentSoul.attempt?.phase ?? 0) {
 const n=s.nascentSoul;
 const heart = heartAt(s, phase);
 if (heart && n.attempt?.phase === phase) return "心魔 · " + heart.scene;
 return [
  n.land==='shared' ? '合作灵地的泄流道宽，潮头一进细脉便在腕内打旋。丹元已经推到胸腹。' : '旧静室的阵纹一线接一线，灵流贴着经脉走。每逢换息，眉心便紧一拍。',
  n.thunder.method==='stillness' ? '太素守神诀运转起来，眉心的一点光纹丝未动，外圈潮影却来回拉长。' : '抱元归一诀牵动内外灵流，眉心的光跟着一道回纹转了半周。',
  n.protection==='array' ? '外护阵拦下回震，阵眼的光与婴形同明同暗。外圈仍有一股潮息在往回摆。' : '轮值道友稳住外围，婴形仍随着潮息一起一伏。每逢下一息入脉，它才贴近本体半寸。',
 ][phase]!;
}
export function channelingPreview(s: State, move: string) {
 const d=s.nascentSoul.attempt;
 if(!d)return null;
 const n=s.nascentSoul;
 const heart = heartAt(s);
 const recall = heart?.move === move ? heart : undefined;
 const allowed=!!recall || (channelingMoves[d.phase]! as readonly string[]).includes(move);
 let flow=0,spirit=0,loss=allowed?0:7;
 if (recall) ({flow,spirit,loss}=recall);
 else if(allowed) {
  if(move==='release'){flow=4;spirit=-1;}
  if(move==='channel'){flow=n.land==='shared'?5:2;spirit=1;}
  if(move==='anchor'){flow=-1;spirit=n.thunder.method==='stillness'?3:5;}
  if(move==='observe'){flow=n.thunder.method==='stillness'?2:1;spirit=n.thunder.method==='stillness'?5:2;}
  if(move==='unite'){flow=n.protection==='array'?2:4;spirit=n.protection==='array'?2:3;}
  if(move==='circulate'){flow=n.protection==='array'?3:2;spirit=n.protection==='array'?3:2;loss=n.protection==='array'?2:1;}
 }
 const lackFlow=d.flow<flow, lackSpirit=d.spirit<spirit;
 const shortage=lackFlow || lackSpirit;
 if(shortage)loss+=6;
 const warning=shortage?`${lackFlow && lackSpirit?'丹元与心神':lackFlow?'丹元':'心神'}不足，强行接续额外损失稳定6。`:'';
 const cue=!allowed ? ['丹息还压在胸腹，你已经收拢神念；未散的潮头折回脉口。','婴影尚未聚成，你便改动丹流。眉心刚亮起的光当即散开。','婴影已贴到本体，你却又去拨动前一段的丹息。形与神错开了一拍。'][d.phase]!
  : lackFlow && lackSpirit ? '脉里的丹息走到一半就断了，眉心也再提不起一缕神念。婴影向两边散开。'
  : lackFlow ? '经脉只送出半股丹息，余下的阵纹没有亮起来。婴影从缺光的地方散开。'
  : lackSpirit ? '丹息走到了，眉心却提不起接住它的神念。婴影抖了一下，向外散去。'
  : move==='circulate' ? (n.protection==='array' ? '你再引灵流绕行，阵眼外回摆的那股潮息撞上来，婴影偏开了一拍。' : '你让婴影随潮起伏，合拢前最后一道浪还是擦过脉门。') : '';
 const response = !allowed || shortage ? cue : recall?.cue ?? ((heart ? "你收摄神念，眼前的幻象随呼吸散开。" : "") + cue);
 return {flow,spirit,loss,allowed,shortage,phase:['化丹归元','守识凝形','内外相合'][d.phase],hint:channelingSituation(s),warning,cue:response};
}
