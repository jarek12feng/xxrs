import type { State } from "../world";
import type { AccordTool } from "../combat";
import { materialNames, realmFactor } from "../economy/realm";
import { formatStones } from "../economy/stones";

// The player recognises an echo of a real route. No new commissions
// arrive while the character is meditating or travelling out of body.
const roads = {
  levee: {
    tool: "tideSeal",
    name: "旧堤护脉",
    scene: "镇潮印下，两宗照着你的潮录补过的堤线浮了出来。堤后压着一丛灵根。",
    goal: "首合镇潮定流护根",
    tell: "guard",
    turns: 4,
    cost: 15,
    stock: 5,
    ore: 0,
    gain: 0,
    success: "堤线合拢，灵根完整出土。",
    miss: "潮头卷走了堤下的灵根。",
  },
  inlet: {
    tool: "tideSeal",
    name: "独勘暗汊",
    scene: "旧图上空白的那道水口，又在你的印底现了形。暗汊尽头露出晶床。",
    goal: "三合内截住晶床",
    tell: "strike",
    turns: 4,
    cost: 20,
    stock: 0,
    ore: 12,
    gain: 0,
    success: "晶床还未沉底，你已切下整块晶砂。",
    miss: "水口合拢，晶床沉了下去。",
  },
  channel: {
    tool: "spiritPearl",
    name: "量潮追影",
    scene: "定神珠映出你交给衡璇院的水位刻线。一缕清光正往上游窜去。",
    goal: "首合护识反照，次合再破招",
    tell: "discern",
    turns: 4,
    cost: 20,
    stock: 2,
    ore: 0,
    gain: 10,
    success: "两道水痕相接，清光连着药露落进掌心。",
    miss: "珠光下只剩一行空刻度。",
  },
  lee: {
    tool: "spiritPearl",
    name: "背潮寻穴",
    scene: "叶问苓标过的险流在珠中折向山背。石穴里几枝灵草贴水而生。",
    goal: "全程破招，护住石穴",
    tell: "guard",
    turns: 5,
    cost: 10,
    stock: 4,
    ore: 0,
    gain: 4,
    success: "水面未动，珠光收进石穴深处的灵露。",
    miss: "碎石落入水中，穴口已塌。",
  },
  kiln: {
    tool: "tideBlade",
    name: "合图分火",
    scene: "剑上浮起两段炉纹，正合你和药船修士在离照拼过的图。",
    goal: "首合蓄潮破罡，分开炉火",
    tell: "strike",
    turns: 4,
    cost: 25,
    stock: 6,
    ore: 0,
    gain: 0,
    success: "剑背分开两道火线，药根尚青。",
    miss: "两道火线绞在一处，药根焦黑。",
  },
  scar: {
    tool: "tideBlade",
    name: "断契余烬",
    scene:
      "当年落在药柜脚边的邵家订签映在剑脊上。签下只余焦炭，炉底还有一线晶光。",
    goal: "三合内斩开炉底",
    tell: "strike",
    turns: 4,
    cost: 30,
    stock: 0,
    ore: 10,
    gain: 0,
    success: "焦炭劈开，剑尖挑出一缕晶砂。",
    miss: "晶砂熔进了炉壁。",
  },
  receipt: {
    tool: "tideBlade",
    name: "余火温炉",
    scene:
      "剑脊映着原订户收讫的朱印。那张收据在火光里卷起，纸下还有一炉温着的药。",
    goal: "首合护火破招，次合蓄潮破罡开炉",
    tell: "guard",
    turns: 5,
    cost: 20,
    stock: 3,
    ore: 5,
    gain: 0,
    success: "剑气劈开炉盖，灵药与炉底的晶砂一同落进掌心。",
    miss: "炉火熄了，药石凝成一块。",
  },
  quarry: {
    tool: "tideBlade",
    name: "无签矿脉",
    scene: "离照的采药签止于岩缝前。你独自走过的石梁下，晶脉亮了一线。",
    goal: "以反击或蓄潮破罡收尾",
    tell: "discern",
    turns: 4,
    cost: 30,
    stock: 0,
    ore: 14,
    gain: 0,
    success: "剑锋停在签外，晶脉齐根断开。",
    miss: "那线晶光隐入了岩层。",
  },
} as const;
export type OldRoad = keyof typeof roads;
export type Crossing = { key: OldRoad; met: boolean };
export function isOldRoad(step: string): step is OldRoad {
  return Object.hasOwn(roads, step);
}
export function oldRoad(s: State, tool: AccordTool): OldRoad | undefined {
  if (tool === "tideSeal")
    return s.outerSea.pact === "share"
      ? "levee"
      : s.outerSea.pact === "private"
        ? "inlet"
        : undefined;
  if (tool === "spiritPearl")
    return s.conclave.route === "current"
      ? "channel"
      : s.conclave.route === "shelter"
        ? "lee"
        : undefined;
  if (s.lizhao.allocation === "seize")
    return s.lizhao.pursuit === "settled" ? "receipt" : "scar";
  return s.lizhao.route === "cooperate"
    ? "kiln"
    : s.lizhao.route === "independent"
      ? "quarry"
      : undefined;
}
export function roadInfo(k: OldRoad) {
  return roads[k];
}
export function roadReward(key: OldRoad, realm: number) {
  const { ore, stock, gain } = roads[key];
  const stones = ore * realmFactor(realm);
  const cultivation = gain * realm;
  return {
    stones,
    stock,
    cultivation,
    prize: [
      stones ? "灵石 " + formatStones(stones) : "",
      stock ? materialNames[realm] + " " + stock + " 株" : "",
      cultivation ? (realm === 3 ? "婴元" : "丹元") + " " + cultivation : "",
    ]
      .filter(Boolean)
      .join("、"),
  };
}
export function followRoad(
  c: Crossing,
  turn: number,
  id: string,
  hit: boolean,
  won: boolean,
): Crossing {
  let met = c.met;
  switch (c.key) {
    case "levee":
      if (turn === 1) met = hit && id === "sealAnchor";
      break;
    case "scar":
    case "inlet":
      met = won && turn <= 3;
      break;
    case "receipt":
      if (turn === 1) met = !won && hit;
      else if (turn === 2) met = met && hit && id === "tideCut";
      break;
    case "channel":
      if (turn === 1) met = !won && hit && id === "pearlReflect";
      else if (turn === 2) met = met && hit;
      break;
    case "lee":
      met = (turn === 1 || met) && hit;
      break;
    case "kiln":
      if (turn === 1) met = hit && id === "tideCut";
      break;
    case "quarry":
      met = won && (id === "strike" || id === "tideCut");
      break;
  }
  return { key: c.key, met };
}

export function roadStatus(c: Crossing, turn: number) {
  const info = roads[c.key];
  if (
    !turn ||
    c.key === "quarry" ||
    ((c.key === "inlet" || c.key === "scar") && turn < 3) ||
    (c.key === "lee" && c.met)
  )
    return info.goal;
  if (c.key === "receipt" && turn === 1 && c.met)
    return "炉火未熄，此合蓄潮破罡开炉";
  if (c.key === "channel" && turn === 1 && c.met)
    return "已护识反照，再破一招截住清光";
  return c.met ? "已护住机缘，破阵后可收取" : info.miss + "破阵仍有本层所得。";
}
