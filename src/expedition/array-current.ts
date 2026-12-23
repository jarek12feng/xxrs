import { hasEquippedRelic } from "../equipment";
import type { State } from "../world";

export const arrayApproaches = {
  sever: {
    action: "severCurrent",
    fragment: "二阶石断，余纹在无名渡沉井。",
    relic: "sword",
    herbs: 0,
    label: "追风连剑 · 截断主涌",
    detail: "截断主涌取签，留下拓纸。往后遇到交纹，可借此连破余封。",
    result: "头一剑挑开溢出的灵流，第二剑截断尚未合拢的主涌。白沫跌落，露出可踏的石阶。你趁这片空当取出药签；石上的主纹断在第二阶。",
    tell: "傀儡双臂聚起石屑。一股灵流沿断纹拖慢了它的前臂，重砸将至，断纹在它臂下露了出来。",
    opening: "断纹截住了石屑。第二剑挑开傀儡双臂，重砸落空。",
  },
  return: {
    action: "returnCurrent",
    fragment: "水自根下回，余槽在无名渡沉井。",
    relic: "vial",
    herbs: 1,
    label: "归元灵瓶 · 接住回流",
    detail: "耗灵草 1 护瓶，引回流取签，留下拓纸。往后遇到交纹，可借压还息。",
    result: "第一股灵流撞进瓶口。你转过瓶身，借药气把折回的水势导进草根下的浅槽。贴地的草叶重新立起，药签被回水托到石边。",
    tell: "傀儡双臂聚起石屑。草根下的浅槽仍在行水，回流正绕向傀儡左膝。",
    opening: "瓶口接住浅槽的回流，反卷的水劲撞进傀儡左膝。",
  },
} as const;
export type ArrayApproach = keyof typeof arrayApproaches;
export type ArrayRelicAction = (typeof arrayApproaches)[ArrayApproach]["action"];

export function arrayApproachFor(action: string): ArrayApproach | undefined {
  if (action === "severCurrent") return "sever";
  if (action === "returnCurrent") return "return";
}

export function arrayRelicError(s: State, approach: ArrayApproach) {
  const { relic, herbs } = arrayApproaches[approach];
  if (!hasEquippedRelic(s, 1, relic))
    return relic === "sword" ? "先在储物袋装配听松灵剑" : "先在储物袋装配归元灵瓶";
  return s.herbs < herbs ? "需灵草 1 护住回流入瓶时的经脉" : "";
}

/** The hidden step lets a foundation cultivator cross the split shadows, once on entry. */
export function swordOverArray(s: State) {
  return s.realm === 1 && s.expedition.cleared === 2 && s.wayfaring.swordFlight !== "none" &&
    s.adventure.road.discoveries.includes("marks");
}

export function canCrossShadows(s: State) {
  return s.realm === 1 && s.expedition.cleared === 2 && s.expedition.duel?.turn === 0 &&
    (swordOverArray(s) || !!s.qiJourney.shadows?.raider?.best || s.qiJourney.traces?.includes("moss"));
}

/** The second exchange is the first heavy blow. The persisted turn also restores its cue. */
export function arrayOpening(s: State) {
  const q = s.expedition;
  return q.cleared === 2 && q.duel?.turn === 1 ? q.arrayApproach : undefined;
}

export const arrayGiftHint = {
  sword: "交锋增伤。装配后可在古阵截断主涌。",
  vial: "交锋减伤。装配后可在古阵耗一株灵草，引回水取签。",
};
