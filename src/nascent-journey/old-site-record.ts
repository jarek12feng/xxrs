import type { NascentJourney } from "./state";
export function oldSiteRecord(j:NascentJourney) {
  const o=j.oldSites;
  if(!o)return "";
  const lines:string[]=[];
  if(j.location==="gate" || j.location==="trialBank") {
    if(o.bank==="both")lines.push("伤员的担架循明灯靠岸，灯架与担架都留在岸簿上。");
    if(o.bank==="dark")lines.push(o.darkLanding?"伤员由两岸篙声引回。灭灯的铜架仍横在滩上。":"灯架倒在滩上；担架还在暗水里候两岸报篙。");
    if(o.bank==="lamp")lines.push("悬灯照常引舟。担架晚了一班，伤员经逆潮浸过才靠岸。");
    if(o.needle)lines.push(o.sampleUsed?"原探舟的两名舟工和近岸测针一同归来；针匣底部的旧封泥已经用于校回小试器座。":"原探舟的两名舟工和近岸测针一同归来，针匣里封着当班原样。");
    if(o.separated)lines.push("一红一清两管封泥按开闸前后排列，暖泉假痕已从调查中划去。");
    if(o.grain==="person")lines.push("探员随末舟回班，记录匣漂失。");
    if(o.grain==="chest")lines.push("记录原匣完好，下游把稍后靠岸的测工送回。");
    if(o.grain==="late")lines.push("末舟现场复测占去一息。测工由下游拖网送还，记录匣已被浪卷走。");
  }
  if(j.location==="pass"&&o.platform)lines.push("原避风台横着一道雪裂。当年的余压经过无人台地，岸边药圃得保。");
  if(j.location==="valley"&&o.shedLeft)lines.push("泉口旧警牌已经撤下，三张蛇衣仍留给药工实习。");
  return lines.join("");
}
