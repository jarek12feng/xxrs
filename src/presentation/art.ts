import { adultAgeMonths } from "../hero-age";
import { tools, unawakenedSeal } from "../threshold/items";
import type { EquipmentContext } from "../equipment/context";

// Presentation-only IDs. Never persist URLs or derive game rules from artwork.
export type CharacterId =
  | "hero-male-youth"
  | "hero-male"
  | "hero-male-qi"
  | "hero-male-golden"
  | "hero-male-nascent"
  | "hero-female"
  | "luchi"
  | "yuqing"
  | "qingzhang"
  | "raider"
  | "golem"
  | "gongyan"
  | "peizhufeng"
  | "qiuxingluo";
export type Pose = "idle" | "meditate" | "attack" | "guard" | "hurt" | "settle" | "awaken";
const poses: Record<CharacterId, readonly Pose[]> = {
  "hero-male-youth": ["idle", "meditate", "attack", "guard", "hurt", "settle", "awaken"],
  "hero-male": ["idle", "meditate", "attack", "guard", "hurt", "settle", "awaken"],
  "hero-male-qi": ["idle", "meditate", "attack", "guard", "hurt", "settle", "awaken"],
  "hero-male-nascent": ["idle", "meditate", "attack", "guard", "hurt", "settle", "awaken"],
  "hero-male-golden": ["idle", "meditate", "attack", "guard", "hurt", "settle", "awaken"],
  "hero-female": ["idle", "meditate", "attack"],
  gongyan: ["idle"],
  peizhufeng: ["idle"],
  qiuxingluo: ["idle"],
  luchi: ["idle"],
  yuqing: ["idle"],
  qingzhang: ["idle"],
  raider: ["idle", "attack", "hurt"],
  golem: ["idle", "attack", "hurt"],
};
type HeroState = { social: { gender?: string | null }; realm: number; age: number };

/** Prefer the live state. Replays may supply the age shown by their own clock. */
export function heroArt(game: HeroState): CharacterId;
export function heroArt(gender?: string | null, realm?: number, age?: number): CharacterId;
export function heroArt(actor?: string | null | HeroState, realm = 0, age = adultAgeMonths): CharacterId {
  if (actor && typeof actor === "object") {
    realm = actor.realm;
    age = actor.age;
    actor = actor.social.gender;
  }
  if (actor === "female") return "hero-female";
  if (realm >= 3) return "hero-male-nascent";
  if (realm >= 2) return "hero-male-golden";
  if (realm >= 1) return "hero-male";
  return age < adultAgeMonths ? "hero-male-youth" : "hero-male-qi";
}
// Read only settled combat effects; never infer a hit from an enemy telegraph.
export function heroBattlePose(effect?: string | null): Pose {
  if (effect === "strike") return "attack";
  if (effect === "guard" || effect === "discern") return "guard";
  if (effect === "hurt" || effect === "loss") return "hurt";
  return "idle";
}
export function maleHeroOutfit(id: CharacterId) {
  switch (id) {
    case "hero-male-youth": return "youth";
    case "hero-male-qi": return "qi";
    case "hero-male": return "foundation";
    case "hero-male-golden": return "golden";
    case "hero-male-nascent": return "nascent";
  }
}

export function characterArt(id: CharacterId, pose: Pose = "idle") {
  const supported = poses[id].includes(pose) ? pose : (pose === "settle" || pose === "awaken") && poses[id].includes("meditate") ? "meditate" : "idle";
  const outfit = maleHeroOutfit(id);
  if (outfit) return `/art/hero-life/${outfit}-${supported}.webp`;
  return `/art/characters/${id}${supported === "idle" ? "" : `-${supported}`}.webp`;
}
/** All five male outfits face right. Mirror the sprite, never its labels. */
export function characterFlip(id: CharacterId, pose: Pose = "idle", facing?: number): number {
  if (facing === undefined || ["meditate", "settle", "awaken"].includes(pose)) return 1;
  if (id === "hero-female") return facing < 0 ? 1 : -1;
  return maleHeroOutfit(id) && facing < 0 ? -1 : 1;
}
export function actorAppearance(id: CharacterId, pose: Pose, facing?: number, walking = false) {
  return { src: characterArt(id, pose), flipX: walking ? (facing ?? 1) < 0 : characterFlip(id, pose, facing) < 0 };
}
export function heroWalkSheet(id: CharacterId): string | undefined {
  const outfit = maleHeroOutfit(id);
  return outfit ? `/art/hero-life/${outfit}-walk.webp` : undefined;
}
export function heroActionSheet(id: CharacterId) {
  if (id === "hero-male-youth") return "/art/hero-life/youth-actions.webp";
  if (id === "hero-male-qi") return "/art/scene2d/hero-actions-v1.png";
}
export const rivalArt: Readonly<Record<string, CharacterId>> = {
  巩砚: "gongyan",
  裴逐风: "peizhufeng",
  邱星罗: "qiuxingluo",
};
export const speakerArt: Readonly<Record<string, CharacterId>> = {
  陆迟: "luchi",
  郁青: "yuqing",
  青嶂: "qingzhang",
};
/** Reviewed scene cutouts only. Portraits and illustrated cards must stay in portrait frames. */
export const sceneSpeakerArt: Readonly<Record<string,string>> = {
  岑霁: "/art/scene-people/cen-ji-standing-v1.webp",
  卢雁回: "/art/scene-people/lu-yanhui-standing-v1.webp",
  温蘅: '/art/characters/wenheng.webp',
  陆迟: characterArt('luchi'), 郁青: characterArt('yuqing'), 青嶂: characterArt('qingzhang'),
  阙明棠: '/art/foundation-journey/qu-heir.webp', 郁晚舟: '/art/foundation-journey/healer-sister.webp',
  程砚: '/art/foundation-journey/frontier-mentor.webp', 陶泊: '/art/foundation-journey/frontier-boatman.webp',
  苏婉宁: '/art/companionship/shentinglan-travel.webp',
  尹照川: '/art/companionship/yinzhaochuan-travel.webp',
  许照岚: '/art/scene-people/xu-zhaolan-standing-v1.webp', 裴铸: '/art/scene-people/pei-zhu-standing-v1.webp',
  顾沧遥: '/art/conclave/gu-cangyao-v1.webp', 叶问苓: '/art/conclave/ye-wenling-v1.webp',
  沈观微: '/art/review-fixes/shen-guanwei-teaching-v1.webp',
  韩砺舟: '/art/review-fixes/han-lizhou.webp', 拍卖管事: '/art/characters/market-steward.webp',
};
const items: Readonly<Record<string, string>> = {
  stones: "spirit-stone",
  herbs: "herbs",
  "material-1": "lingyun-fern",
  "material-3": "ziyun-root",
  pills: "foundation-pill",
  healing: "healing-powder",
  clarity: "clarity-pill",
  spirit: "clarity-pill",
  sword: "sword",
  vial: "vial",
  spring: "manual-spring",
  blade: "manual-blade",
  breath: "manual-breath",
  herb: "manual-herb",
  guard: "manual-guard",
  lantern: "manual-lantern",
  map: "route-map",
  tag: "medicine-tag",
  letter: "family-letter",
  lamp: "spirit-lantern",
};
export function inventoryArtId(s: EquipmentContext, id: string): string {
  if (id === "tideSeal" && !s.outerSea?.attuned) return "sealed-tide-seal";
  if (id === "tideBlade" && s.itemGrowth?.golden?.blade === "embryo") return "tide-embryo";
  if ((id === "sword" || id === "vial") && s.itemGrowth?.reforged[id]) return `reforged-${id}`;
  return id;
}
export function itemArt(id: string, tier = 0): string | undefined {
  if (id === "proof-pouch") return "/art/initiation/ferry-herb-pouch.webp";
  if (id === "material-2") return "/art/qi-progression/dew-herb.webp";
  if (id === "sealed-tide-seal") return `/art/${unawakenedSeal}.webp`;
  if (id === "tide-embryo") return `/art/${tools.embryo}.webp`;
  if (id === "tideSeal" || id === "tideBlade" || id === "spiritPearl") return `/art/${tools[id]}.webp`;
  if (["relic-ring", "reforged-sword", "reforged-vial"].includes(id)) return `/art/item-growth/${id}.webp`;
  if (["bell", "mirror", "cord", "seal"].includes(id)) return `/art/treasures/${id}.webp`;
  if (id === "ward" || id === "iron")
    return `/art/workshop/${id === "ward" ? "meridian-pill" : "spirit-iron"}.webp`;
  const file = items[id];
  if (!file) return undefined;
  const refined = (id === "sword" || id === "vial") && tier === 2;
  return `/art/items/${file}${refined ? "-refined" : ""}.webp`;
}
export const rewardArt: Readonly<Record<string, string>> = {
  灵石: "stones",
  灵草: "herbs",
  筑基丹: "pills",
  回春散: "healing",
  清心丹: "clarity",
  养神丹: "spirit",
};

/** Flight sprites keep realm clothing and native right-facing orientation. */
export function heroFlightAppearance(id: CharacterId, realm?: number) {
  const kind = id === 'hero-male-nascent' || id === 'hero-female' && realm === 3 ? 'nascent'
    : id === 'hero-male-golden' || id === 'hero-female' && realm === 2 ? 'golden' : 'foundation';
  const dedicated = ['hero-male', 'hero-male-golden', 'hero-male-nascent'].includes(id);
  const strideSheet = id === 'hero-male-nascent' ? '/art/hero-life/nascent-stride.webp' : undefined;
  return { kind, src: dedicated ? `/art/hero-life/${kind}-flight.webp` : characterArt(id), dedicated, strideSheet,
    title: kind === 'nascent' ? '踏虚凌风' : kind === 'golden' ? '丹元凌空' : '御剑行旅',
    takeoff: kind === 'nascent' ? '一步踏虚' : kind === 'golden' ? '丹元托身' : '引剑凌空',
    landing: kind === 'nascent' ? '敛去灵光 · 徐步落地' : kind === 'golden' ? '缓落丹元 · 衣袂归宁' : '放缓剑势 · 收剑落地',
  };
}

/** Use the same outfit on the road, at touchdown and in chapter dialogue. */
export function heroPoseArt(game: HeroState, pose: Pose | "flight" | "spring" | "blade" | "breath") {
  const id = heroArt(game);
  if (pose === "flight") return heroFlightAppearance(id, game.realm).src;
  if (pose === "spring" || pose === "blade" || pose === "breath") {
    const outfit = maleHeroOutfit(id);
    return outfit ? `/art/hero-life/${outfit}-${pose}.webp` : characterArt(id);
  }
  return characterArt(id, pose);
}
