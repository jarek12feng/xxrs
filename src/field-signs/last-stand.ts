import type { Move } from "../combat";
import type { EarlyShadow } from "./shadow-record";

// One counter when the old opponent first drops to half vigor.
// Each variation is readable from the scene, including after a failed attempt.
const counters = {
  raider: {
    title: "回马刀",
    risk: "他把刀藏在车辕下。看车辙，别只追着肩头的刀光。",
    guard: "刀尖还藏在车下，整根车辕却已迎面横扫过来。",
    discern: "辕下闪过两道刀光，右边那道在泥里犁出了一道沟。",
    strike: "他回手拔刀，刀背卡进了辕下的铁环，胸口大开。",
  },
  badger: {
    title: "翻岩",
    risk: "碎石落得比岩獾早。听听石头落地后还有几声爪响。",
    guard: "碎石刚一落地，背甲就贴着山壁直撞过来。",
    discern: "两丛草一齐分开，只有左边传来爪尖刮石的声响。",
    strike: "四爪朝天，背甲嵌在了两块山岩之间。",
  },
  python: {
    title: "蜕鳞",
    risk: "潭上那层鳞皮里是空的。再看看潭底的影子。",
    guard: "鳞皮还在水上漂，潭底一条黑影已经挟着水墙压了下来。",
    discern: "两颗蛇头越过鳞皮，潭底却只有一道弯曲的影子。",
    strike: "旧鳞缠住蛇颈，它仰头挣扎，颈下的软肉露出水面。",
  },
};
const follow: Record<Move, Move> = { guard: "strike", strike: "discern", discern: "guard" };
export function lastStand(foe: EarlyShadow, previous: Move) {
  const move = foe === "raider" ? follow[previous] : foe === "badger" ? follow[follow[previous]] : previous;
  const cue = counters[foe];
  return { move, title: cue.title, tell: cue.title + " · " + cue[move], risk: cue.risk, undertow: false };
}
