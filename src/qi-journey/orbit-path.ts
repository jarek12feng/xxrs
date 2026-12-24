import type { State } from "../world";
import type { ResourceAmounts } from "../economy";
import type { PreparationRoute } from "./preparation";

// A way through the second leg, never a substitute for the trial itself.
interface OrbitPath {
  route: PreparationRoute;
  name: string;
  discovery: string;
  opening: string;
  cost: ResourceAmounts;
  outcome: string;
}

const paths = {
  spring: {
    route: "medicine", name: "长春诀 · 一根引百草", cost: { herbs: 1 },
    opening: "草根绊住灵貂，先护一回药篓",
    discovery: "药谷兽径旁，长春诀能借一株灵草牵动整片草根。",
    outcome: "你捻开一株灵草。灵息顺着根须走了一圈，又回到掌心。兽径两旁的草叶齐齐伏下，露出一条窄路。许照岚把第二株草别回了你的篓边。",
  },
  blade: {
    route: "sect", name: "听松剑经 · 回剑托车", cost: { stones: 2 },
    opening: "剑气托车，头车先过一道弯",
    discovery: "护送药车时，听松剑经的回劲已能托起一侧车轮。",
    outcome: "脚夫拿两块灵石换了根新轴。你压剑入辙，剑气沿周天折返，托住了将倾的车厢。季衡抬手一推，新轴恰好穿过轮心。",
  },
  breath: {
    route: "wander", name: "归元息 · 听隙穿阵", cost: { herbs: 1 },
    opening: "循风定枢，入阵先拆一枢",
    discovery: "古阵外，归元息已能听清两道阵风之间的停顿。",
    outcome: "你把一株灵草揉碎，撒在阵前。碎叶悬了一息，齐齐翻面。气走周天，你循着那一息空隙穿过去，身后石门才轰然合拢。",
  },
} as const satisfies Record<string, OrbitPath>;

export function orbitPath(s: State): OrbitPath | undefined {
  const q = s.qiJourney, main = s.journey.main;
  if (s.realm || !q.cultivation.middle || s.qi < 120 || q.gates || q.essence ||
      (main !== "spring" && main !== "blade" && main !== "breath") || !s.growth.training[main]) return;
  const path = paths[main];
  return q.preparations[0]![path.route] < 2 ? path : undefined;
}

export function orbitPrice({ cost }: OrbitPath) {
  return cost.herbs ? '灵草 ' + cost.herbs : '灵石 ' + cost.stones;
}

export function orbitAmbush(s: State, route: PreparationRoute) {
  if (s.qiJourney.gates || !s.qiJourney.orbitSetups?.includes(route)) return;
  return Object.values(paths).find(p => p.route === route);
}
export const openingGuard = 6;
export function orbitTerms(path: OrbitPath, hasLead: boolean) {
  return (hasLead ? "山祠所学已占先手，进度不叠加" : path.opening) + "。首合护甲 +" + openingGuard;
}
