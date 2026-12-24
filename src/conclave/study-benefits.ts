import { tacticalEffects } from "../combat/technique-effects";
import { combatUnit, type Move, type TurnExchange } from "../combat";
import { techniqueCombatProfile } from "../techniques";
import type { State } from "../world";
import { conclavePhase } from "./phases";

export const studyForms = {
  blade: ["以剑听息", "你屈指敲在剑脊上，剑穗随余音逆向一荡。", "逆潮剑"],
  spring: ["以根探脉", "藤梢绕过手腕，细根一寸寸缠住灵脉。", "盘根印"],
  breath: ["分念探虚", "两缕神念一远一近，遥遥相应。", "回澜息"],
} as const;
type Form = keyof typeof studyForms;
const baseMonths = 24;
const savedPerLeg = 6;
export function fusion(s: Pick<State, "tideStudy">) {
  const legs = s.tideStudy?.lessons.filter((k) => k === "core").length ?? 0;
  const saved = legs * savedPerLeg;
  return {
    saved,
    months: baseMonths - saved,
    next: baseMonths - saved - savedPerLeg,
  };
}
export const vaultGains = [45, 60] as const;

function lesson(form: Form, rank: number, unit: number) {
  const name = studyForms[form][2];
  const through = rank + 3;
  if (form === "blade") {
    const damage = (16 + rank * 8) * unit;
    return {
      form,
      name,
      through,
      previous: "guard",
      move: "strike",
      damage,
      hint: "守后反击，追剑至多 +" + damage,
    } as const;
  }
  if (form === "spring") {
    const block = (8 + 4 * rank) * unit;
    return {
      form,
      name,
      through,
      previous: "discern",
      move: "guard",
      block,
      hint: "辨后转守，卸力至多 " + block + "，普通守势余力回气、免草",
    } as const;
  }
  const reflect = 4 * rank * unit;
  const damage = 10 * rank * unit;
  return {
    form,
    name,
    through,
    previous: "strike",
    move: "discern",
    damage,
    reflect,
    hint: "攻后辨影，伤害 +" + damage + "，反送至多 " + reflect,
  } as const;
}
export function lessonHint(form: Form, rank: number) {
  const q = lesson(form, rank, combatUnit(2));
  return "会谷与归潮第 2 至 " + q.through + " 合，" + q.hint;
}
export function studyExchange(s: State, move: Move) {
  const d = s.conclave.duel,
    t = s.tideStudy;
  if (
    !d?.combatScale ||
    !d.turn ||
    !t ||
    t.form !== s.journey.main ||
    !techniqueCombatProfile(s).mainActive
  )
    return;
  const rank = t.lessons.filter((k) => k === "insight").length;
  if (!rank) return;
  const q = lesson(t.form, rank, d.combatScale);
  if (
    d.turn < q.through &&
    d.effect === q.previous &&
    move === q.move &&
    conclavePhase(s)?.responses.includes(move)
  )
    return q;
}

// Apply once to the final exchange, after art multipliers and the snow technique.
// Never count overkill or already blocked force as the lesson's contribution.
export function applyStudy<
  T extends TurnExchange & { correct: boolean; note: string },
>(
  s: State,
  move: Move,
  usingArt: boolean,
  q: T,
): T & { study?: { name: string; result: string; baseNote: string } } {
  const d = s.conclave.duel;
  if (!d?.combatScale || !q.correct || q.damage >= d.enemy) return q;
  const skill = studyExchange(s, move);
  if (!skill) return q;
  const saved = Math.min(
    q.incoming,
    skill.form === "spring"
      ? skill.block
      : skill.form === "breath"
        ? skill.reflect
        : 0,
  );
  const extra = Math.min(
    d.enemy - q.damage,
    skill.form === "spring" ? 0 : skill.damage + saved,
  );
  const win = q.damage + extra >= d.enemy;
  const incoming = win ? 0 : q.incoming - saved;
  const free = skill.form === "spring" && !usingArt;
  const room = Math.max(0, (d.maxHp ?? d.hp) - d.hp + incoming);
  const healing = win
    ? 0
    : Math.min(
        room,
        Math.max(
          q.healing,
          free && d.hp > incoming
            ? tacticalEffects.spring.healing * d.combatScale +
                skill.block -
                saved
            : 0,
        ),
      );
  const herbs = free ? 0 : q.herbs;
  if (!extra && !saved && herbs === q.herbs && healing === q.healing) return q;
  const study =
    "第" +
    (d.turn + 1) +
    "合 · " +
    skill.name +
    (extra ? " · 伤害 +" + extra : "") +
    (win && q.incoming
      ? " · 截断反击，免受 " + q.incoming
      : saved
        ? " · 卸力 " + saved
        : "") +
    (free && healing ? " · 免草回气 " + healing : "");
  return {
    ...q,
    damage: q.damage + extra,
    incoming,
    healing,
    herbs,
    study: { name: skill.name, result: study, baseNote: q.note },
    note: q.note + study + "。",
  };
}
