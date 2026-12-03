import { activeCombatScale } from "../combat";
import { techniques } from "../techniques";
import { hasFact } from "../proof-chronicle/rules";
import type { State } from "../world";

export const wellForms = {
  spring: { name:"长春续脉", move:"守势", impression:"第一道井痕中间断过一寸。你收住奔涌的灵息，待它自行接上，腕底又有了温意。" },
  blade: { name:"剑经分流", move:"反击", impression:"两道刻线在一处错开。你循着交点递出剑指，迎面的寒流便从指尖分了过去。" },
  breath: { name:"归元定枢", move:"辨影", impression:"井壁的细纹绕过一处不动的石心。你压低呼吸，先分清回流，再让灵元从那一点穿过去。" },
} as const;

export function inheritanceUse(s: State): string {
  const key = s.foundationJourney.inheritance;
  if (key === "none") return "";
  const scale = activeCombatScale(s);
  return `主修《${techniques[key].name}》时，筑基交锋用${wellForms[key].move}，额外伤害 +${4 * scale}、承伤 −${2 * scale}。`;
}

export function ferryAfterPassage(s: State) {
  const q = s.foundationJourney;
  switch (q.ferryOutcome) {
    case "escort": return {
      title:"船篙下的渡客名单", scene:"药筐先递过去，人再上船。药队把愿走的人送过了河，岸边的木凳上还有人坐着等下一班。", note:"未公开的证词仍由当事人保管。药队留有记录，可回来补证。",
    };
    case "break": return {
      title:"船板上晾过的副联", scene:"铜线还垂在石阶下。渡工把捞起的原簿摊平，风一吹，泡软的纸角粘在他手背上。", note:q.evidence.includes("control") ? "副联已与入库凭据核对，受损的原簿仍缺字。" : "郁青收起了晾干的维护副联，还能拿它同救济凭据核对。",
    };
    case "open": return {
      title:"渡牌旁的公示副本", scene:"执卫曾经挂牌拦人的地方，如今贴着两堂收讫的副本。有人在公示前停步，把自己的还债凭单重新折好。" + (hasFact(s, "ferryBreak") ? "渡牌下，断线还垂在阶边。" : ""), note:"扣信与私账已有三份记录互证。公示依郁晚舟的约定遮去了病人姓名和住处。",
    };
  }
}
