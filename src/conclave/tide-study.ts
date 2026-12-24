import { roadOmen, validEchoes } from "./road-omens";
import { settleResources } from "../economy";
import { cloudPath } from "./cloud-paths";
import type { State } from "../world";
import type { CombatAdjustment, Move } from "../combat";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { advanceMonths } from "../timeline";
import { absorb, practiceRoom } from "../progression/field-practice";
import { conclaveEdition } from "./calendar";

type Form = "blade" | "spring" | "breath";
type Take = "insight" | "core";
export type TideStudy = {
  form: Form;
  lessons: Take[];
  wandering?: true;
  echoes?: number[];
};
export type StudyCommand = {
  type: "tideStudy";
  id: string;
  index: number;
  form: Form;
  mark: number;
  omen?: number;
  take: Take;
};
export const studyForms = {
  blade: [
    "以剑听息",
    "你屈指敲在剑脊上，剑穗随余音逆向一荡。",
    "逆潮剑",
    "守后反击，伤害 +10",
  ],
  spring: [
    "以根探脉",
    "藤梢绕过手腕，细根一寸寸缠住灵脉。",
    "盘根印",
    "辨后转守，承伤 −10",
  ],
  breath: [
    "分念探虚",
    "两缕神念一远一近，遥遥相应。",
    "回澜息",
    "攻后辨影，伤害 +5、承伤 −5",
  ],
} as const;
export function tideStudy(s: State) {
  const form = s.journey.main;
  const index = s.tideStudy?.lessons.length ?? 0;

  if (
    s.version < 147 ||
    s.realm !== 2 ||
    s.conclave.stage !== 1 ||
    index >= 3 ||
    !form ||
    !Object.hasOwn(studyForms, form) ||
    s.conclave.location !== "away" ||
    !["home", "ferry"].includes(s.outerSea.location) ||
    s.rift?.phase === "active" ||
    s.ascension ||
    activityInterruption(s) ||
    sceneOwner(s)
  )
    return;
  const open = conclaveEdition(s, 1)?.openAt;
  if (!open || open - s.month < 12) return;
  const remaining = open - s.month;
  const months = Math.min(
    180,
    Math.max(12, Math.floor(remaining / (3 - index))),
  );
  if (s.limit - s.age <= months) return;
  const legacy = s.version < 148 || !!(s.tideStudy && !s.tideStudy.wandering);
  const chapter = cloudPath(
    s.birthSeed ?? 1,
    s.tideStudy?.lessons ?? [],
    legacy,
  )!;
  const style = studyForms[form as Form];
  const known = s.tideStudy?.lessons.includes("insight") ?? false;
  const rank = s.tideStudy?.lessons.filter((k) => k === "insight").length ?? 0;
  const gain = (take: Take) =>
    Math.min(
      practiceRoom(s),
      Math.ceil(months * (take === "core" ? 0.65 : 0.15)) +
        (chapter.favored === take ? Math.ceil(months / 10) : 0),
    );
  return {
    chapter,
    omen: legacy || s.version < 149 ? undefined : roadOmen(s, index),
    index,
    months,
    open,
    remaining,
    style,
    form: form as Form,
    gain,
    rank,
    known,
    canLearn: !known || s.tideStudy?.form === form,
  };
}
export function runStudy(
  s: State,
  c: StudyCommand,
  tick: (s: State) => State,
  log: (s: State, msg: string) => void,
) {
  const q = tideStudy(s);
  if (
    !q ||
    c.index !== q.index ||
    c.form !== q.form ||
    c.mark !== q.chapter.answer ||
    s.seen.includes(c.id) ||
    !(c.take === "insight"
      ? q.canLearn
      : c.take === "core" && q.gain("core") > 0)
  )
    return s;
  const omen = c.omen === undefined ? undefined : q.omen;
  if (
    c.omen !== undefined &&
    (!omen || omen.id !== c.omen || omen.error || q.gain(c.take) <= omen.cost)
  )
    return s;
  const out = advanceMonths(structuredClone(s), q.months, {
    tick,
    interrupt: activityInterruption,
  });
  const n = out.state;
  n.seen = [...s.seen, c.id].slice(-512);
  if (out.remaining || activityInterruption(n))
    log(n, q.chapter.name + " · 行程中断，尚未收功。");
  else {
    const gain = Math.min(practiceRoom(n), q.gain(c.take)) - (omen?.cost ?? 0);
    if (
      omen &&
      (gain <= 0 || (omen.reward && settleResources(n, {}, omen.reward).error))
    )
      return s;
    absorb(n, gain);
    const echoes = [...(s.tideStudy?.echoes ?? [])];
    if (omen && !omen.reward) echoes.push(omen.id);
    n.tideStudy = {
      ...(echoes.length ? { echoes } : {}),
      form: q.known ? s.tideStudy!.form : q.form,
      ...(q.chapter.favored ? { wandering: true as const } : {}),
      lessons: [...(s.tideStudy?.lessons ?? []), c.take],
    };
    log(
      n,
      q.chapter.end +
        (omen ? omen.name + " · " + omen.result + omen.benefit + "。" : "") +
        q.style[1] +
        (c.take === "insight"
          ? q.style[2] + " · 第" + (q.rank + 1) + "重。"
          : "潮力沉入金丹。") +
        (gain ? "丹元 +" + gain + "。" : "") +
        (q.months === q.remaining ? "会期已至，可循信赴会。" : ""),
    );
  }
  return n;
}
export function studyExchange(
  s: State,
  move: Move,
): CombatAdjustment | undefined {
  const d = s.conclave.duel,
    t = s.tideStudy;
  if (
    !d ||
    !t ||
    t.form !== s.journey.main ||
    !d.turn ||
    d.turn > t.lessons.filter((k) => k === "insight").length
  )
    return;
  const match =
    t.form === "blade"
      ? d.effect === "guard" && move === "strike"
      : t.form === "spring"
        ? d.effect === "discern" && move === "guard"
        : d.effect === "strike" && move === "discern";
  if (!match) return;
  const style = studyForms[t.form];
  return {
    phase: "exchange",
    damage: t.form === "blade" ? 10 : t.form === "breath" ? 5 : 0,
    incoming: t.form === "spring" ? -10 : t.form === "breath" ? -5 : 0,
    note: style[2] + " · " + style[3] + "。",
  };
}
export function validStudy(s: State, version: number) {
  if (!Object.hasOwn(s, "tideStudy")) return true;
  const t = s.tideStudy;
  return (
    version >= 147 &&
    !!t &&
    (!Object.hasOwn(t, "wandering") ||
      (version >= 148 && t.wandering === true)) &&
    s.realm >= 2 &&
    s.conclave?.stage >= 1 &&
    s.outerSea?.notice != null &&
    typeof t.form === "string" &&
    Object.hasOwn(studyForms, t.form) &&
    Array.isArray(t.lessons) &&
    t.lessons.length >= 1 &&
    t.lessons.length <= 3 &&
    (!Object.hasOwn(t, "echoes") ||
      (version >= 149 &&
        t.wandering === true &&
        validEchoes(t.echoes, t.lessons.length))) &&
    Array.from(t.lessons).every((k) => k === "insight" || k === "core")
  );
}
