import { raceOwner } from "../arena/pei-path";
import type { State } from "../world";

export const tideForms = {
 span:"镇脊 · 遗迹前两合卸去八点基础冲击",
 wake:"逐浪 · 遗迹反击破招再削十点基础气势",
 ink:"墨潮 · 遗迹辨影破招再削十二点基础气势",
};
export type TidePress = "span" | "wake" | "ink";

// The first expedition consumes the one unprepared berth. Its tide form follows the player into both ruins.
export function fleetAtQuay(s: State) {
  const o = s.outerSea;
  return s.realm === 2 && o.location === "ferry" && o.pact !== "none" &&
    !o.duel && !o.prepared && o.cleared === 0;
}

export function fleetPassages(s: State) {
  if (!fleetAtQuay(s)) return [];
  const owner = raceOwner(s, "ford");
  const loop = owner === "player" && s.social.arena.races?.ford?.move === "loop";
  const routes = [{
    press: "span" as TidePress,
    label: "压平整道潮脊",
    trade: "药汁浸缆 · "+tideForms.span,
    stones: -2, herbs: 2,
    result: "白浪从堤脚一直伏到外礁。渡工举着篙愣了半晌，才喊「三条齐走！趁前辈还没收手！」浸药的缆绳一松，三舟并肩过了潮脊。",
  }];
  if (owner) routes.push({
    press: owner === "peer" ? "wake" : "ink",
    label: owner === "peer" ? "循裴逐风的船路分潮" : loop ? "借断桥回缆分潮" : "沿旧图墨线分潮",
    trade: "灵石分潮 · "+tideForms[owner==="peer"?"wake":"ink"],
    stones: 1, herbs: -1,
    result: (owner === "peer"
      ? "你顺着裴逐风当年引舟的水路送出丹元。渡工收篙喊道「裴道友留的那条水路，原先只容一条船！」"
      : loop ? "当年你得拿一根缆绳去探的回水，如今随丹元绕过整条潮脊。渡工望着手里没解开的绳结，连忙挥手放船。"
      : "当年落在纸上的一线墨痕，如今随你掌中丹元推向两岸。渡工赶忙把旧图从膝头捞起来「还有两条船，都跟上！」") +
      "两侧的浪头凝成水墙，三舟鱼贯而出。",
  });
  return routes;
}

export function fleetClue(s: State) {
  const owner = raceOwner(s, "ford");
  if (owner === "peer") return "渡工摊开一张旧摹图。「裴逐风拿行舟图换了条船。这一笔，倒叫我们沿用到今日。」";
  if (owner === "player" && s.social.arena.races?.ford?.move === "loop")
    return "渡工解下一圈湿缆。「前辈当年用断桥底下的回水，送过一条药船。这回有三条。」";
  if (owner === "player") return "渡工把旧摹图转了个面。药船当年走过的那道浅滩上，还有你画的墨线。";
  return s.goldenStory.duty === "survey"
    ? "渡工照你校过的潮尺放船。头船才过，第二条船又让浪推了回来。"
    : "顾沧遥把三根缆绳并在一处。堤后缓流托得住一条船，外头两条还在浪里打转。";
}
