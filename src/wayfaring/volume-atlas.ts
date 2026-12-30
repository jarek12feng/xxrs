import type { State } from "../world";

const early = {
  river: "江上渡口",
  home: "听松山",
  cave: "石涧药窟",
  flight: "初御剑",
};
const middle = {
  peak: "听松峰",
  ferry: "无名渡",
  estate: "晴川灵药谷",
  snow: "雪岭剑冢",
  frontier: "云外古阵",
  outer: "照玄遗府",
  inn: "听雨旅亭",
  cliff: "断潮崖",
  moon: "沉月台",
};
const late = {
  ford: "外海古渡",
  assembly: "诸宗会谷",
  forgeLand: "铸天炉",
  valley: "无春药谷",
  stele: "无字碑林",
  gate: "界门",
};
const trips = {
  twinRiver: "两界河",
  heavenScale: "天衡遗府",
  inkstone: "山河砚池",
  shuttle: "天外梭门",
  undercurrent: "潮隙深廊",
  palace: "归潮深殿",
  starRuins: "回星墟",
};
// The northern sword tomb and the later shadow peak have different histories.
const additions = {
  spring: "淬脉泉",
  sluice: "石涧外渠",
  well: "沉井",
  shell: "退潮外府",
  lamp: "歪桩演武场",
  shed: "蜕皮泉",
  shadowPeak: "倒影峰",
  pear: "药乡旧园",
  ruler: "古渡尺痕",
  chime: "天门余钟",
  letter: "古渡石匣",
  forgeEcho: "洞府丹炉",
  stranger: "洞府门影",
  starSea: "悬海倒星",
  hangingStone: "无字碑阴",
  skyWall: "天外断层",
  thunderWell: "无昼雷眼",
  headwater: "逆流天河",
  lastStep: "人界尽头",
};
export const sites = { ...early, ...middle, ...late, ...trips, ...additions };
export type Site = keyof typeof sites;
export function tripSite(place: string) {
  return place === "snow" ? "shadowPeak" : place;
}

export type Trail = Partial<Record<keyof typeof sites, number>>;
export function place(s: State): Site | undefined {
  const trip = s.high?.trip?.place;
  if (trip && trip !== "paths") {
    const id = tripSite(trip);
    return Object.hasOwn(sites, id) ? (id as Site) : undefined;
  }
  if (s.second?.scene === "pool" && !s.high) return "moon";
  if (s.high?.scene === "shell") return "shell";
  if (!s.high && s.second?.scene === "well") return "well";
  if (
    !s.second &&
    ["spring", "sluice"].includes(s.qiJourney.volume?.scene ?? "")
  )
    return s.qiJourney.volume!.scene as Site;

  const [area, key] = s.high
    ? ([late, s.high.scene] as const)
    : s.second
      ? ([middle, s.second.scene] as const)
      : ([early, s.qiJourney.volume?.scene] as const);
  return key && Object.hasOwn(area, key)
    ? (key as keyof typeof sites)
    : undefined;
}
// Record first arrivals only. These dates never authorize travel or unlock a reward.
export function recordTrail(before: State, s: State) {
  const b = s.qiJourney.volume;
  if (!b) return;
  for (const state of [before, s]) {
    const key = place(state);
    if (key) (b.trail ??= {})[key] ??= state.month;
  }
}
export function validTrail(t: Trail | undefined, month: number, version = 188) {
  return (
    !!t &&
    typeof t === "object" &&
    !Array.isArray(t) &&
    Object.keys(t).length > 0 &&
    Object.entries(t).every(
      ([k, m]) =>
        Object.hasOwn(sites, k) &&
        (version >= 188 || !Object.hasOwn(additions, k)) &&
        Number.isSafeInteger(m) &&
        m >= 0 &&
        m <= month,
    )
  );
}
export function isRoute(s: State, id: string) {
  if (s.high)
    return (
      id === "paths" ||
      id.startsWith("visit-") ||
      id.startsWith("follow-") ||
      (s.high.scene === "lands" &&
        ["forgeLand", "valley", "stele"].includes(id))
    );
  if (s.second)
    return (
      s.second.scene === "roads" && ["estate", "snow", "frontier"].includes(id)
    );
  return (
    (s.qiJourney.volume?.scene === "home" && ["enter", "brook"].includes(id)) ||
    (s.qiJourney.volume?.scene === "flight" &&
      ["pei", "cart", "study", "duan", "home"].includes(id))
  );
}
