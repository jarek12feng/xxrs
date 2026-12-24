import { names } from "./story";
import type { State } from "../../world";
import type { Move } from "../../combat";
import { bankFor, grateful, late } from "./record";

export function serpentTurn(s: State, move: Move) {
  const q = s.foundationJourney,
    m = q.moon,
    d = q.duel;
  let damage = 0,
    incoming = 0,
    note = "";
  if (m && d?.id === "moon") {
    if (d.turn === 0) {
      if (m.bank === bankFor(s)) {
        damage = 6;
        note += "沿着干石抢得先手，伤害 +6。";
      } else {
        incoming = 5;
        note += "踩破水影，承伤 +5。";
      }
      if (late(m, s.month)) {
        if (grateful(s)) {
          incoming -= 4;
          note += "贺崇在对岸翻镜替你挡了一浪，承伤 −4。";
        } else {
          incoming += 3;
          note += "贺崇摘走镜心，回浪倒灌，承伤 +3。";
        }
      }
    }
    if (d.effect === "discern" && move === "strike") {
      damage += 7;
      note += "认准水下真鳞，伤害 +7。";
    }
  }
  return { damage, incoming, note };
}

// One intervention per expedition, shared across attempts. Preview and commit use the same quote.
export function rescueFromPool(
  s: State,
  p: { damage: number; incoming: number },
  maxHp: number,
) {
  const d = s.foundationJourney.duel;
  if (
    !d ||
    d.id !== "moon" ||
    s.foundationJourney.moon?.pulled ||
    d.enemy <= p.damage ||
    p.incoming <= 0 ||
    d.hp - p.incoming > maxHp / 2
  )
    return 0;
  return Math.min(p.incoming, 12 * (d.combatScale ?? 1));
}
export function moonArt(
  s: State,
  move: Move,
  d: { turn: number; effect: string },
) {
  const prize = s.foundationJourney.moon?.prize;
  if (!prize || d.turn !== 1) return [];
  const bonus =
    prize === "edge" && d.effect === "guard" && move === "strike"
      ? { damage: 9, incoming: 0, note: "照月锋破浪，伤害 +9。" }
      : prize === "bloom" && d.effect === "discern" && move === "guard"
        ? { damage: 0, incoming: -9, note: "白莲息回护，承伤 −9。" }
        : prize === "echo" && d.effect === "guard" && move === "discern"
          ? { damage: 4, incoming: -4, note: "对影式分流，伤害 +4、承伤 −4。" }
          : undefined;
  return bonus ? [{ phase: "exchange" as const, sourceArt: names[prize], ...bonus }] : [];
}
