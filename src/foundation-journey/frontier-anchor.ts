import type { FoundationJourney } from "./state";
import type { State } from "../world";

export const backflowAction = {kind: "routePrepare", route: "frontier", method: "backflow"} as const;
export const backflowMonths = 2;

export function canReadBackflow(s: State) {
  const q = s.foundationJourney;
  return s.realm === 1 && q.location === "frontier" && q.rescue < 2 && s.secretPact.site === "away" &&
    !q.growth.routes.frontier.prepared && !!s.qiJourney.traces?.includes("moss");
}

export function backflowResult(accompanied: boolean) {
  const observer = accompanied
    ? "苏婉宁低头一瞧：“连鞋尖都没湿？”"
    : "水珠从靴尖滚落，竟没留下一丝湿痕。";
  return "你踏着逆水步，沿回水走了个来回。" + observer +
    "踏罡彪每次回身，脚下都露出一线浅水。你认准了落脚处，收起没用上的药囊。";
}

export const frontierChoices = {
  careful: "你将两枚铜楔钉回石槽，拉绳试过来回两个方向。回流支点已稳，今后每次进古道外缘都省下入阵的灵石。",
  swift: "你顺着阵纹掰开一道窄缝，灵流贴着一侧往里走。你在回头的一面划下止步记号。这次开路没有额外耗材，再进外缘仍按原价备补给。",
};

export function frontierAnchor(q: FoundationJourney) {
  const route = q.growth.routes.frontier;
  const repaired = route.choice === "careful";
  const mark = repaired ? "两枚铜楔夹着一根绷紧的绳，两头都吃得住劲。" : "崖边的石缝朝山里张开，外壁上横着一道止步刻痕。";
  if (route.revisited) return {
    label: "石上勘路工单", text: mark + (repaired
      ? "压在石下的工单上，渡工已把去路和回路连成一笔。"
      : "渡工在回程处留了白，只在进山的一头画了箭。"),
  };
  if (route.processed) return { label: "阵髓断面拓印", text: mark + "阵髓已经炼化，石面还拓着它的断纹，可以同渡工核对这段路。" };
  if (route.choice) return {
    label: repaired ? "修好的回流支点" : "单向裂隙",
    text: mark + (q.won.includes("frontier") ? "踏罡彪已退进云里。露出的归元阵髓可以处理。"
      : repaired ? "你伸手压了压铜楔。即使退回岸上，再进外缘也用得上这对支点。"
        : "你往缝里送出一道灵息，它只朝里走。下回再进外缘，仍要自备入阵补给。"),
  };
  if (route.prepared) return { label: "松动的回流支点", text: "石槽里还剩两枚楔孔，修好就能接住回流。旁边新裂开一道缝，够一人侧身进去，回头却借不上力。" };
  return { label: "岸边回流石", text: q.cultivation < 200
    ? "贴在石上的一片枯叶竟逆风往上翻。你把手探近，腕间微微发麻。待筑基中期，再来试这股回流。"
    : "你蹲下摸到石槽底的两枚楔孔。深处的踏罡彪随灵流转身，露出它身后半截青白色的阵髓。" };
}
