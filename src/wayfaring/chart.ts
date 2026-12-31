import { trailNotes } from "../insights/trail";
import type { State } from "../world";
import { canGraft, orchardHint } from "../high-realms/orchard";
import { routeInfo, traces } from "../high-realms/expeditions";
import { isRoute, place, sites, tripSite, type Site } from "./volume-atlas";

export type Option = {
  id: string;
  text: string;
  hint?: string;
  blocked?: string;
  months?: number;
  side?: boolean;
};
type Point = [number, number];
export const points: Record<Site, Point> = {
  river: [15, 85],
  home: [8, 62],
  cave: [24, 49],
  flight: [30, 43],
  peak: [16, 44],
  ferry: [41, 68],
  well: [38, 51],
  estate: [43, 82],
  snow: [34, 19],
  frontier: [52, 27],
  outer: [52, 57],
  inn: [34, 69],
  cliff: [77, 53],
  moon: [62, 63],
  ford: [76, 69],
  assembly: [90, 61],
  forgeLand: [55, 38],
  valley: [57, 84],
  stele: [67, 22],
  gate: [86, 10],
  spring: [18, 70],
  sluice: [24, 63],
  shell: [84, 74],
  twinRiver: [69, 50],
  heavenScale: [60, 27],
  inkstone: [31, 57],
  shuttle: [79, 21],
  undercurrent: [75, 83],
  palace: [87, 49],
  starRuins: [41, 33],
  lamp: [15, 57],
  shed: [56, 71],
  shadowPeak: [25, 18],
  pear: [27, 78],
  ruler: [69, 63],
  chime: [92, 19],
  letter: [65, 78],
  forgeEcho: [59, 50],
  stranger: [45, 56],
  starSea: [72, 32],
  hangingStone: [42, 15],
  skyWall: [57, 11],
  thunderWell: [85, 35],
  headwater: [67, 9],
  lastStep: [79, 7],
};
const vignettes: Partial<Record<Site, string>> = {
  river: "岸边的红绳被江水浸透了。",
  home: "松针响过，山下药炉的烟又升了起来。",
  estate: "灵参入夜会换一处水脉，西边的涧底积着干泥。",
  snow: "雪下传来极轻的剑鸣。山鹿循声而来。",
  frontier: "缺了一截的石柱背后，留着兽爪拖过的白痕。",
  forgeLand: "三条火链只剩两条还在响。",
  valley: "风过药田，一半草叶青，一半草叶白。",
  stele: "碑阴的脚印比你快了一步。",
  cliff: "断绳上的旧结仍辨得出来。",
  ferry: "一半旧木桩还露在水外。",
  well: "三柄剑影曾在井底相逢。",
  moon: "水从六闸下过，又合成一个月亮。",
  shell: "退潮后，礁石上只余两道深钳印。",
  gate: "人界最后一阵风从门里吹了出来。",
};
export function location(s: State): [string, Point] {
  const here = place(s);
  if (here) return [sites[here], points[here]];
  if (s.high) {
    const name = s.high.scene;
    if (
      ["keys", "note", "late", "mark", "navigate", "beyond", "finish"].includes(
        name,
      )
    )
      return ["界闸一带", points.gate];
    if (s.realm === 3) return ["三脉一带", [49, 46]];
    return ["外海一带", [82, 67]];
  }
  if (s.second) {
    if (s.second.scene === "roads") return ["三脉岔口", [37, 48]];
    const old = s.second.route;
    if (["ore", "chart"].includes(s.second.scene) && old)
      return [sites[old], points[old]];
    return ["听松至照玄沿线", [35, 53]];
  }
  return s.qiJourney.volume?.trail?.home !== undefined
    ? ["听松山一带", points.home]
    : ["江上药路", points.river];
}
function status(s: State, key: Site) {
  const v = s.high,
    h = (flag: string) => v?.marks.includes(flag);
  const id = key === "shadowPeak" ? "snow" : key;
  const hall =
    key === "twinRiver" ? "river" : key === "heavenScale" ? "scale" : "";
  if (hall) {
    if (h(hall + "Lost")) return "传承已失";
    if (h(hall + "Shared")) return "与人分取";
    if (h(hall + "Taken")) return "独得传承";
  }
  if (
    (key === "starRuins" && h("lostPlate")) ||
    (key === "stranger" && h("shadowLost")) ||
    (key === "forgeEcho" && (h("cracked") || h("cooled")))
  )
    return "机缘已失";
  if (key === "undercurrent" && h("heldJade")) return "待炼玉髓";
  const flags: Partial<Record<Site, string[]>> = {
    starRuins: ["starPlate"],
    letter: ["inkLetter"],
    palace: ["frostPage"],
    inkstone: ["relicJade"],
    shuttle: ["relicSky"],
    undercurrent: ["innerJade"],
    stranger: ["shadowTaken", "shadowShared"],
    forgeEcho: ["etched"],
    forgeLand: ["stars"],
    valley: ["spring"],
    stele: ["well"],
  };
  if (key === "pear" && canGraft(s)) return "可接枝";
  if (h("sky-" + id) || h("lesson-" + id) || flags[key]?.some(h)) return "已了";
  if (
    (hall &&
      v?.drafts?.some((d) =>
        (key === "twinRiver"
          ? ["voices", "bridge"]
          : ["balance", "maze", "solitaire"]
        ).includes(d.key),
      )) ||
    v?.routes?.[id]?.step ||
    v?.routes?.[id]?.path ||
    h("unsealed-" + id) ||
    v?.drafts?.some((d) => d.key === id)
  )
    return "探寻中";
  return "曾至";
}
function vTrace(s: State, k: string) {
  const r = s.high?.routes?.[k],
    a = traces[k];
  if (k === "pear" && s.high?.marks.includes("lesson-pear"))
    return orchardHint(s);
  if (!a) return "";
  if (k === "heavenScale" && s.high?.marks.includes("scaleLost"))
    return "断索垂在阶下。阙行舟已带走了剑图。";
  if (k === "twinRiver" && s.high?.marks.includes("riverLost"))
    return "河灯已经熄灭，水下再找不见那道剑气。";
  if (k === "heavenScale" && s.high?.marks.includes("scaleShared"))
    return "剑图一分为二。阙行舟收起了他那半卷。";
  if (r?.path === "late") return "石壁只剩一圈白灰。有人先取走了旁室的拓片。";
  if (r?.path === "ally")
    return k === "twinRiver"
      ? "答应了纪闻霜，灯油归她。"
      : "悬阶上的约定还在。取图时要分阙行舟半卷。";
  if (r?.path) return a.find + " 拓片留在掌中。";
  return a.source;
}
export function historyRows(s: State) {
  return Object.entries(s.qiJourney.volume?.trail ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([id, month]) => {
      const key = id as Site,
        k = key === "shadowPeak" ? "snow" : key;
      const elapsed = s.month - month;
      const note =
        elapsed >= 1200
          ? (
              {
                home: "山门外的松树已换了几茬，旧石阶上还留着浅浅的药篓印。",
                river: "渡口改了道，江水从当年拴船的树根下流了过去。",
                ferry: "旧渡桩早已朽去，泥下还埋着当年那一截铁索。",
                pear: "花开过百回，旧墙只剩一线。",
              } as Partial<Record<Site, string>>
            )[key]
          : undefined;
      const after =
        key === "twinRiver" && s.high?.marks.includes("riverShared")
          ? "她取灯油，你拓归灯诀。再遇纪闻霜，尚有分灯的情分。"
          : key === "heavenScale" && s.high?.marks.includes("scaleTaken")
            ? "全图在手，阙行舟把剑封在界桩上。"
            : key === "stele" && s.high?.marks.includes("sharedStars")
              ? "两份拓本再度相合，苏婉宁的笔迹就在图边。"
              : "";
      return {
        id: key,
        name: sites[key],
        point: points[key],
        label: status(s, key),
        detail:
          after ||
          (key === "pear" && note && s.high?.marks.includes("lesson-pear")
            ? note + " " + orchardHint(s)
            : note) ||
          vignettes[key] ||
          vTrace(s, k) ||
          "这一路曾经亲身走过。",
        month,
      };
    });
}
export function mapRoutes(s: State, options: readonly Option[]) {
  return options
    .filter((a) => !a.side && isRoute(s, a.id))
    .map((a) => {
      const k = a.id.replace(/^(visit|follow)-/, "");
      const id = (
        s.high
          ? tripSite(k)
          : k === "enter"
            ? s.qiJourney.gates === 1
              ? "cave"
              : "spring"
            : k === "home" && !s.second
              ? "village"
              : k
      ) as Site;
      const months = a.months ?? 0;
      const info = s.high && k !== a.id ? routeInfo(s, k, months) : undefined;
      const key = Object.hasOwn(points, id) ? id : undefined;
      const point = key
        ? points[key]
        : ((
            {
              paths: [60, 49],
              pei: [15, 50],
              duan: [32, 21],
              village: [26, 79],
              brook: [21, 64],
              study: [24, 50],
              cart: [39, 65],
            } as Record<string, Point>
          )[k] ?? ([52, 50] as Point));
      const active = key && s.qiJourney.volume?.trail?.[key] !== undefined;
      const label = active
        ? status(s, key)
        : info && !info.known && traces[k]
          ? "传闻"
          : a.id === "paths"
            ? "展图"
            : "可往";
      const detail = info?.source ?? (key && vignettes[key]) ?? a.hint;
      return {
        a,
        id: k,
        point,
        months,
        detail,
        notes: [
          ...(info?.notes ?? (s.second?.scene === "roads"
            ? ["三地择一。取髓炼化后，余下两地会有别人赶到。"]
            : [])),
          ...(key && (!info || info.known || !traces[k]) ? trailNotes(s,key) : []),
        ],
        label,
        clues: options.filter(
          (c) => c.id === "scout-" + k || c.id === "watch-" + k,
        ),
      };
    });
}
