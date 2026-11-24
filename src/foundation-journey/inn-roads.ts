import type { ResourceRoute } from "./growth-state";
import type { TravelDestination } from "../wayfaring/routes";

const roads = {
  estate: {
    sign: "辙印顺溪往下，两道车轮之间落着晒干的药叶。",
    direction: "顺溪找石渠。见到一排晾药的竹筛，就是晴川的庄门了。",
    arrival: "旅亭外的车辙一直通到庄门。渠水推着一片药叶，从你脚边漂进晒药场。",
  },
  snow: {
    sign: "上岭的木桩缠着麻绳，朝北的一面结了白霜。",
    direction: "认准绳桩朝山的一面。最后一根埋进雪里，旧门就在上头。",
    arrival: "最后一截引绳没进积雪。你抬头望去，两扇旧门立在雪线交界处。",
  },
  frontier: {
    sign: "石路绕过溪湾，往上游去。水声到了石峡里，听着倒像在头顶。",
    direction: "逆水望那道窄峡。两壁一分开，云外古道的石台就露出来了。",
    arrival: "越过窄峡，两壁一分，石台果然露了出来。台阶上的雾正贴着石面往上走。",
  },
} satisfies Record<ResourceRoute, { sign: string; direction: string; arrival: string }>;

export function innRoad(to: TravelDestination) {
  if (to === "estate" || to === "snow" || to === "frontier") return roads[to];
}
