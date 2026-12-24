import { twinExchange, type Twin } from "./twin-thunder";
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
  if (
    Object.hasOwn(s, "thunderSeal") &&
    (version < 144 ||
      !Array.isArray(s.riftSeals) ||
      !s.riftSeals.includes(3) ||
      !["blade", "spring", "breath"].some((form) => form === s.thunderSeal))
  )
    return false;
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

export function sealEffect(realm: Realm, form?: string | null) {
  if (realm === 3) {
    if (form === "blade") return "听松 · 守或辨后反击破招，追斩十八点基础气势";
    if (form === "spring") return "长春 · 攻或辨后转守破招，卸去十八点基础冲击";
    if (form === "breath")
      return "归元 · 辨影后换式破招，再削十点基础气势、卸去十点冲击";
  }
  return seals[realm].effect;
}

export function sealTurn(
  s: State,
  move: Move,
  turn: number,
  previous?: string,
): CombatAdjustment | undefined {
  const realm = s.realm as Realm;
  if (!s.riftSeals?.includes(realm)) return;
  if (realm === 3 && s.thunderSeal) {
    if (!turn || !previous || previous === move) return;
    if (s.thunderSeal === "blade" && move === "strike")
      return {
        phase: "exchange",
        damage: 18,
        incoming: 0,
        note: "分神照劫·追斩",
      };
    if (s.thunderSeal === "spring" && move === "guard")
      return {
        phase: "exchange",
        incoming: -18,
        damage: 0,
        note: "分神照劫·盘根",
      };
    if (s.thunderSeal === "breath" && previous === "discern")
      return {
        phase: "exchange",
        damage: 10,
        incoming: -10,
        note: "分神照劫·收念",
      };
    return;
  }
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

export const temperStyles = {
  blade: "听松 · 逆引逢攻或接在攻后，一剑双开",
  spring: "长春 · 守势通窍后，逆引免损气势",
  breath: "归元 · 辨影通窍后，余下每合可逆引",
};
export type Crucible = {
  twin?: Twin;
  opened: Move[];
  realm: Realm;
  form?: keyof typeof temperStyles;
};
const moves: Move[] = ["guard", "discern", "strike"];
// Two direct forms and one hidden form. Both windows can be read before the first move.
// A missed window never changes the sequence on reload.
export function temperBeat(r: Run, turn = r.battle.turn) {
  if (!r.crucible || r.crucible.twin) return;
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
  const open =
    (r.crucible.form === "breath" &&
      r.crucible.opened.includes("discern") &&
      turn >= r.battle.turn) ||
    turn === ((bits >> 3) & 1) ||
    turn === 2 + ((bits >> 4) & 1);
  return { direct, hidden, open, price: turn < 2 ? 20 : 40 };
}

export function temperExchange(r: Run, move: Move, art: boolean) {
  if (r.crucible?.twin) return twinExchange(r, move, art);
  const beat = temperBeat(r);
  if (!beat || !r.crucible) return;
  const reverse = beat.open && beat.hidden === move;
  const hit = reverse || beat.direct === move;
  const opened = [...r.crucible.opened];
  if (hit && !opened.includes(move)) opened.push(move);
  let echo = "";
  const form = r.crucible.form;
  if (
    form === "blade" &&
    reverse &&
    (move === "strike" ||
      beat.direct === "strike" ||
      (r.parried && r.previous === "strike")) &&
    !opened.includes(beat.direct)
  ) {
    opened.push(beat.direct);
    echo = "剑分两路";
  }
  const rooted = form === "spring" && reverse && opened.includes("guard");
  if (rooted && !art) echo = "长春护根";
  if (
    form === "breath" &&
    hit &&
    move === "discern" &&
    !r.crucible.opened.includes(move)
  )
    echo = "一息贯窍";
  return {
    hit,
    echo,
    depth: undefined,
    opened,
    reverse,
    cost: reverse ? (art || rooted ? 0 : beat.price) : hit ? 0 : 50,
  };
}
