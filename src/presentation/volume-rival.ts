import type { Move } from "../combat/types";
import { dressedSheet, hasTechniqueSheets, techniqueSheets } from "../scene2d/combat/rival-poses";

// These cutouts are combat doubles only. Never infer an identity from the
// standing portrait, which can be shared by several unrelated characters.
const doubles: Record<string, string> = {
  试刀师兄: "祝庭的渡口执卫",
  护炉师兄: "守灯的后辈",
};
export function volumeRivalSheet(name: string, portrait: string, tell?: Move) {
  if(name==="陆迟" && portrait==="/art/characters/luchi.webp")return "/art/realm-duels/lu-qi.webp";
  const role = doubles[name] ?? name;
  // The foundation swordsman no longer wears his novice's blue robes.
  if (portrait.startsWith("/art/arena-peers/pei-")) return;
  const base = dressedSheet(role, portrait);
  if (!base) return;
  return tell && hasTechniqueSheets(role) ? techniqueSheets(base)[tell] : base;
}

// Show the same public stance on the field and in the illustrated guide.
const studies: Record<string, string> = {
  陆迟: "听潮回锋",
  罗砺: "赤葫双飞刀",
  顾沧遥: "引潮掌势",
  叶问苓: "凝露盘势",
  纪闻霜: "霜刃剑路",
  阮芷: "照影剑路",
  沈渡虚: "结印手势",
};
export function rivalStudy(name: string, portrait: string, tell?: Move) {
  if (!tell || !Object.hasOwn(studies, name)) return;
  const image = volumeRivalSheet(name, portrait, tell);
  if (image) return { label: studies[name]!, image };
}
