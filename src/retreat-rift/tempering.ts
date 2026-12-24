import type { Move, CombatAdjustment } from "../combat";
import type { State } from "../world";
import type { Realm, Run } from "./encounter";

export const seals = {
  1: {
    name: "地脉回环",
    site: "逆转井底地脉",
    effect: "同境斗法首合以守势破招，卸去八点基础冲击",
  },
  2: {
    name: "丹潮叠浪",
    site: "逆推内海潮眼",
    effect: "同境斗法守后反击破招，再削十二点基础气势",
  },
  3: {
    name: "分神照劫",
    site: "神游劫雷之心",
    effect: "同境斗法辨影破招，分神再削十点基础气势、卸去六点基础冲击",
  },
} as const;

export function validSeals(s: State, version: number) {
  if (!Object.hasOwn(s, "riftSeals")) return true;
  const a = s.riftSeals;
  return (
    version >= 141 &&
    Array.isArray(a) &&
    a.length > 0 &&
    a.length <= 3 &&
    a.every(
      (r, i) =>
        Number.isInteger(r) &&
        r >= 1 &&
        r <= s.realm &&
        (i === 0 || a[i - 1]! < r),
    )
  );
}

export function sealTurn(
  s: State,
  move: Move,
  turn: number,
  previous?: string,
): CombatAdjustment | undefined {
  const realm = s.realm as Realm;
  if (!s.riftSeals?.includes(realm)) return;
  const hit =
    realm === 1
      ? turn === 0 && move === "guard"
      : realm === 2
        ? previous === "guard" && move === "strike"
        : move === "discern";
  if (hit)
    return {
      phase: "exchange",
      damage: [0, 0, 12, 10][realm]!,
      incoming: -[0, 8, 0, 6][realm]!,
      note: "逆炼·" + seals[realm].name,
    };
}

export function canTemper(s: State, r: Run) {
  return (
    s.version >= 141 &&
    r.layer === 1 &&
    r.outcome === "win" &&
    !s.riftSeals?.includes(s.realm as Realm)
  );
}

export type Crucible = { opened: Move[]; realm: Realm };
const moves: Move[] = ["guard", "discern", "strike"];
// Two direct forms and one hidden form. Both windows can be read before the first move.
// A missed window never changes the sequence on reload.
export function temperBeat(r: Run, turn = r.battle.turn) {
  if (!r.crucible) return;
  const bits = r.enemy.shift >>> 7;
  const i = bits % 3;
  const side = bits & 4 ? 1 : 2;
  // One window can be the sole occurrence of a direct form. Reversing
  // that beat would leave its aperture closed even on a perfect finish.
  const layout = (bits >>> 5) % 3;
  const only = layout === 0 ? (bits >> 3) & 1 : 2 + ((bits >> 4) & 1);
  const second = layout === 1 ? turn % 2 === 1 : turn === only;
  const direct = moves[(i + (second ? side : 0)) % 3]!;
  const hidden = moves[(i + 3 - side) % 3]!;
  const open = turn === ((bits >> 3) & 1) || turn === 2 + ((bits >> 4) & 1);
  return { direct, hidden, open, price: turn < 2 ? 20 : 40 };
}

export function temperExchange(r: Run, move: Move, art: boolean) {
  const beat = temperBeat(r);
  if (!beat || !r.crucible) return;
  const reverse = beat.open && beat.hidden === move;
  const hit = reverse || beat.direct === move;
  const opened = [...r.crucible.opened];
  if (hit && !opened.includes(move)) opened.push(move);
  return {
    hit,
    opened,
    reverse,
    cost: reverse ? (art ? 0 : beat.price) : hit ? 0 : 50,
  };
}
