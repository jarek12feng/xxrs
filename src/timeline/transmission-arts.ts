import type { Move } from "../combat";
import type { State } from "../world";
import type { Reply } from "./resonance";

interface Exchange {
  turn: number;
  previous: string;
  previousArt: boolean;
  previousBasic: boolean;
  basic: boolean;
  move: Move;
  hit: boolean;
  parried: boolean;
  art: boolean;
  wounded: boolean;
}
type Gift = { damage?: number; ward?: number; heal?: number };
function form(
  name: string,
  trigger: string,
  applies: (x: Exchange) => boolean,
  gift: Gift,
) {
  const gains = [
    gift.damage && "削势 +" + gift.damage,
    gift.ward && "承伤 −" + gift.ward,
    gift.heal && "回气 " + gift.heal,
  ]
    .filter(Boolean)
    .join("，");
  return { name, hint: trigger + "，" + gains, applies, ...gift };
}
type Form = ReturnType<typeof form>;
const first = form("护脉", "首合", (x) => !x.turn, { ward: 12 });
const pair = form(
  "借锋",
  "前两合连破",
  (x) => x.turn === 1 && x.parried && x.hit,
  { damage: 20 },
);
const classic = { brace: first, cut: pair };

// Each pair belongs to a dated encounter, even when the same friend returns.
const forms: Record<number, Record<Reply, Form>> = {
  64: {
    brace: form(
      "引寒",
      "气势未满时守势破招",
      (x) => x.wounded && x.move === "guard" && x.hit,
      { heal: 14 },
    ),
    cut: form("针火", "功法破招", (x) => x.art && x.hit, {
      damage: 14,
      ward: 5,
    }),
  },
  120: classic,
  127: {
    brace: form(
      "缠锋",
      "失手后再破招",
      (x) => x.turn > 0 && !x.parried && x.hit,
      { ward: 12, damage: 12 },
    ),
    cut: form(
      "短锋",
      "守势后转反击",
      (x) => x.previous === "guard" && x.move === "strike",
      { damage: 24 },
    ),
  },
  231: {
    brace: form("镇堤", "首次失手", (x) => !x.hit, { ward: 22 }),
    cut: form(
      "叠潮",
      "连破且换招路",
      (x) => x.parried && x.hit && x.move !== x.previous,
      { damage: 18 },
    ),
  },
  259: {
    brace: form("覆霜", "守势破招", (x) => x.hit && x.move === "guard", {
      ward: 14,
      damage: 6,
    }),
    cut: form(
      "双影",
      "辨影后转反击",
      (x) => x.previous === "discern" && x.move === "strike",
      { damage: 22 },
    ),
  },
  350: {
    brace: form("静水", "辨影破招", (x) => x.hit && x.move === "discern", {
      ward: 16,
    }),
    cut: form("并流", "破招后接功法", (x) => x.parried && x.art, {
      damage: 16,
      ward: 6,
    }),
  },
  420: {
    brace: form(
      "沉脉",
      "首合以守势接招",
      (x) => !x.turn && x.move === "guard",
      { ward: 18, damage: 5 },
    ),
    cut: form(
      "引脉",
      "守势后辨影破招",
      (x) => x.previous === "guard" && x.move === "discern" && x.hit,
      { damage: 24 },
    ),
  },
  510: {
    brace: form(
      "纳声",
      "辨影后转守势",
      (x) => x.previous === "discern" && x.move === "guard",
      { ward: 16, damage: 8 },
    ),
    cut: form("叩剑", "反击破招", (x) => x.hit && x.move === "strike", {
      damage: 16,
    }),
  },
  600: {
    brace: form(
      "倒阵",
      "失手后转守势",
      (x) => x.turn > 0 && !x.parried && x.move === "guard",
      { ward: 24 },
    ),
    cut: form(
      "分天河",
      "反击后换招破势",
      (x) => x.previous === "strike" && x.move !== "strike" && x.hit,
      { damage: 21 },
    ),
  },
  690: {
    brace: form("定影", "功法失手", (x) => x.art && !x.hit, { ward: 24 }),
    cut: form(
      "双峰",
      "基础招连上功法破招",
      (x) => x.previousBasic && x.art && x.hit,
      { damage: 23 },
    ),
  },
  760: {
    brace: form(
      "桩心",
      "气势未满时以基础招破招",
      (x) => x.wounded && x.basic && x.hit,
      { heal: 12 },
    ),
    cut: form(
      "移印",
      "功法后以基础招破招",
      (x) => x.previousArt && x.basic && x.hit,
      { damage: 20, ward: 5 },
    ),
  },
};
export function offeredArt(at: number, choice: Reply) {
  return forms[at / 12]![choice];
}
export function retainedArt(s: State) {
  const r = s.resonance;
  if (!r) return;
  if (s.version < 142 || (s.rift?.phase === "active" && !s.rift.personal))
    return classic[r.choice];
  return offeredArt(r.at, r.choice);
}
