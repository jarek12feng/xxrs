import { isChainArt, type CombatArt, type Move } from "../../combat";

// Only a cutout known to be a fighter can step off its mark. Slots, formation
// stones and beasts have their own scene-specific motions and ground planes.
const fighters = new Set([
  "characters/raider", "characters/market-steward", "characters/qiuxingluo",
  "characters/gongyan", "characters/peizhufeng", "review-fixes/duty-envoy",
  "foundation-journey/ferry-guard", "foundation-journey/rank-luoli",
  "foundation-journey/rank-zhouyanhui", "foundation-journey/rank-mengzhaoye",
  "foundation-journey/rank-jiangwenhe", "secret-pact/he-chong-combat",
  "sect-contest/xu-yanzhou-v1", "sect-contest/wen-xu-v1", "sect-contest/shen-li-v1",
  "conclave/gu-cangyao-v1", "conclave/ji-wenshuang-v1", "conclave/cheng-yanzhou-v1",
  "conclave/ye-wenling-v1", "hero-male/foundation-guard", "shadow-trail/ruan-zhi",
].map(id => "/art/" + id + ".webp"));

export function stepsIntoDuel(image?: string) {
  return !!image && (fighters.has(image) || image.startsWith("/art/peer-realms/"));
}

export function combatFootwork(move: Move | undefined, art?: CombatArt, tideBlade = false) {
  if (art === "shedForce") return "yield";
  if (art && art !== "swordRush" && !isChainArt(art)) return;
  if (move === "strike" && !tideBlade) return "thrust";
  if (move === "guard") return "brace";
  if (move === "discern") return "slip";
}

// Contest rounds, the roadside cart and the social arena have different spacing.
// Read layout once at wind-up, ignoring transforms carried by the previous beat.
type Mark = Pick<HTMLElement, "offsetLeft" | "offsetWidth" | "offsetHeight">;
export function closingDistance(hero: Mark, foe: Mark, reach = .51) {
  const gap = foe.offsetLeft - hero.offsetLeft + (foe.offsetWidth - hero.offsetWidth) / 2;
  const clearance = Math.max(88, Math.min(hero.offsetHeight, foe.offsetHeight) * reach);
  return Math.max(0, gap - clearance);
}
