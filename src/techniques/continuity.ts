import {
  combatArts,
  mainCombatArt,
  type CombatArt,
  type Move,
} from "../combat";
import type { State } from "../world";
import { techniqueCombatProfile } from "./index";

export const studyForms = {
  blade: ["以剑听息", "你屈指敲在剑脊上，剑穗随余音逆向一荡。", "逆潮剑"],
  spring: ["以根探脉", "藤梢绕过手腕，细根一寸寸缠住灵脉。", "盘根印"],
  breath: ["分念探虚", "两缕神念一远一近，遥遥相应。", "回澜息"],
} as const;

export const fieldArts = {
  sect: { name: "回辙劲", move: "strike", damage: 6, block: 0 },
  medicine: { name: "引兽香", move: "guard", damage: 2, block: 5 },
  wander: { name: "听石诀", move: "discern", damage: 4, block: 3 },
} as const;

function cloudArt(s: State) {
  const t = s.tideStudy;
  if (!t) return;
  const rank = t.lessons.filter((k) => k === "insight").length;
  if (!rank) return;
  const art = mainCombatArt[t.form];
  const strength = 4 + rank * 4;
  const damage =
    t.form === "blade"
      ? strength
      : t.form === "spring"
        ? strength / 4
        : strength / 2;
  return {
    name: studyForms[t.form][2],
    art,
    damage,
    block: strength - damage,
    active: s.journey.main === t.form && techniqueCombatProfile(s).mainActive,
  };
}

// Old expeditions replay all prior exchanges under their starting rules.
export function flowingRift(s: State) {
  return s.rift?.phase === "active" ? (s.rift.rules ?? 0) >= 9 : s.version >= 151;
}

// Only explicit arts that change stance and answer the current tell.
export function inheritedTurn(
  s: State,
  previous: string,
  move: Move,
  art: CombatArt,
) {
  if (
    previous === move ||
    !["strike", "guard", "discern"].includes(previous) ||
    (s.rift?.phase === "active" && !flowingRift(s)) ||
    s.conclave?.duel
  )
    return;
  if (s.realm < 2) {
    if (!s.realm && !s.qiJourney?.gates) return;
    const route =
      move === "strike" ? "sect" : move === "guard" ? "medicine" : "wander";
    return s.qiJourney?.preparations[0]?.[route] === 3
      ? fieldArts[route]
      : undefined;
  }
  const q = cloudArt(s);
  return q?.active && q.art === art ? q : undefined;
}

export function inheritedNotes(s: State, unit: number) {
  const notes: string[] = [];
  const value = (a: { damage: number; block: number }) =>
    "伤害 +" +
    a.damage * unit +
    (a.block ? "、卸力至多 " + a.block * unit : "");
  const labels = { strike: "反击", guard: "守势", discern: "辨影" };
  for (const route of ["sect", "medicine", "wander"] as const) {
    if (s.qiJourney?.preparations[0]?.[route] !== 3) continue;
    const a = fieldArts[route];
    notes.push(
      a.name +
        (s.realm >= 2
          ? " · 止于筑基，金丹后不再增益。"
          : " · 过淬脉泉后至筑基圆满，转用" +
            labels[a.move] +
            "类招式，" +
            value(a) +
            "。"),
    );
  }
  const q = cloudArt(s);
  if (q)
    notes.push(
      q.name +
        " · 金丹至飞升，转用" +
        combatArts[q.art].name +
        "，" +
        value(q) +
        "。会谷与归潮另按云游所悟连招。" +
        (q.active ? "" : "须恢复悟招时的主修和运功方式。"),
    );
  return notes;
}
