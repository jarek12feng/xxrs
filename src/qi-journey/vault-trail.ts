import type { State } from "../world";
import type { QiRoute } from "./state";
import { vaultSign } from "./vault-bell";
import { qiRoutes, type BattleBeat } from "./content";

// A sign identifies an observed movement, never an answer or an entire turn number.
const signs = {
  arm: "石屑悬在双臂间，重砸前有一瞬停顿",
  falseEye: "假阵眼亮时，石台底下仍有光",
  core: "光芒一熄，阵核就露了出来",
  quake: "脚下先震，余劲才追上来",
  elbow: "两眼同亮，石肘会沿深沟撞来",
  rib: "偏身遮眼，肋下便会开缝",
  pin: "铜销卡甲，石臂从身后回扫",
  root: "右肘下沉，根丝一根根绷紧",
  echo: "肩头无声，掌底另有一响",
  clinic: "石掌悬住时，劲道还在往上攀",
  cart: "双足未稳，胸甲先开",
  clay: "头一声掠过空孔，第二声才压下石阶",
};
export type VaultSign = keyof typeof signs;
export type VaultBeat = BattleBeat & { sign: VaultSign };
export const familiarGuard = {
  phase: "power",
  armor: 3,
  note: "顺着旧痕沉肩，护甲 +3。",
} as const;
export interface VaultTrail {
  month: number;
  route: QiRoute;
  vigor: number;
  seen: VaultSign[];
}
export function hasVaultTrail(s: State) {
  return Object.hasOwn(s.qiJourney ?? {}, "vaultTrail");
}
export function validVaultTrail(s: State) {
  if (!hasVaultTrail(s)) return true;
  const q = s.qiJourney,
    t = q.vaultTrail;
  return (
    !!t &&
    typeof t === "object" &&
    !Array.isArray(t) &&
    Object.keys(t).length === 4 &&
    s.realm === 0 &&
    q.gates === 1 &&
    !q.essence &&
    !!q.preparations?.[1] &&
    [
      q.preparations[1].wander,
      q.preparations[1].sect,
      q.preparations[1].medicine,
    ].includes(3) &&
    Number.isSafeInteger(t.month) &&
    t.month >= 1 &&
    t.month <= s.month &&
    typeof t.route === "string" &&
    Object.hasOwn(qiRoutes, t.route) &&
    Number.isSafeInteger(t.vigor) &&
    t.vigor > 0 &&
    t.vigor <= 200 &&
    Array.isArray(t.seen) &&
    t.seen.length > 0 &&
    t.seen.length <= 2 &&
    new Set(t.seen).size === t.seen.length &&
    t.seen.every(
      (k) =>
        typeof k === "string" &&
        Object.hasOwn(signs, k) &&
        (!(k === "clinic" || k === "cart" || k === "clay") ||
          q.breathStone?.action === "stone:" + k),
    )
  );
}

// Resolve from the live pre-command state. A turn-zero retreat reveals no trail.
export function rememberVault(before: State, after: State, loss: boolean) {
  const q = before.qiJourney;
  if (!q.duel || !q.route || !q.vigor || (!loss && q.duel.turn === 0)) return;
  const sign = vaultSign(before);
  if (!sign) return;
  const seen = [
    sign,
    ...(q.vaultTrail?.seen ?? []).filter((other) => other !== sign),
  ].slice(0, 2);
  after.qiJourney.vaultTrail = {
    month: before.month,
    route: q.route,
    vigor: q.vigor,
    seen,
  };
}

export function learnedSign(s: State) {
  const seen = s.qiJourney.vaultTrail?.seen;
  if (!seen) return;
  const key = vaultSign(s);
  if (key && seen.includes(key)) return signs[key];
}

export function lastSign(s: State) {
  const trail = s.qiJourney.vaultTrail;
  return trail && signs[trail.seen[0]!];
}

export function ledgeVigor(s: State, maximum: number) {
  return Math.min(s.qiJourney.vaultTrail?.vigor ?? 0, maximum);
}
