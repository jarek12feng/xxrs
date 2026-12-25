import { mainCombatArt, combatArts } from "../combat";
import { techniqueCombatProfile } from "../techniques";
import { roadOmen, validEchoes } from "./road-omens";
import { settleResources } from "../economy";
import { cloudPath, cloudRecollection } from "./cloud-paths";
import type { State } from "../world";
import { fusion, lessonHint, studyForms, vaultGains } from "./study-benefits";
export { studyForms, studyExchange } from "./study-benefits";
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
  const room = practiceRoom(s);
  const rank = s.tideStudy?.lessons.filter((k) => k === "insight").length ?? 0;
  const requiredSense = 12 + 3 * rank;
  const studyError =
    rank && s.tideStudy?.form !== form
      ? "须换回初次悟招的功法"
      : s.sense < requiredSense
        ? `金丹悟招需神识 ${requiredSense}，尚差 ${requiredSense - s.sense}，可回洞府凝神。`
        : "";
  const gain = (take: Take) =>
    Math.min(
      room,
      Math.ceil(months * (take === "core" ? 0.65 : 0.15)) +
        (chapter.favored === take ? Math.ceil(months / 10) : 0),
    );
  return {
    chapter,
    memory: legacy
      ? undefined
      : cloudRecollection(s.birthSeed ?? 1, s.tideStudy?.lessons ?? []),
    next: (take: Take) =>
      legacy || index !== 0
        ? undefined
        : cloudPath(s.birthSeed ?? 1, [take])?.name,
    omen: legacy || s.version < 149 ? undefined : roadOmen(s, index),
    index,
    months,
    open,
    remaining,
    style,
    form: form as Form,
    gain,
    rank,
    known: rank > 0,
    room,
    vaultGain: vaultGains
      .slice(s.conclave.depth)
      .reduce((sum: number, n) => sum + n, 0),
    fusion: fusion(s),
    hint:
      (techniqueCombatProfile(s).mainActive ? "" : "主修暂歇，恢复后生效。") +
      lessonHint(form as Form, rank + 1),
    requiredSense,
    studyError,
    canLearn: !studyError,
    lasting:
      "换势以" +
      combatArts[mainCombatArt[form as Form]].name +
      "破招，可用至飞升",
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
    !(c.take === "insight" ? q.canLearn : c.take === "core")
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
          ? q.style[2] +
            " · 第" +
            (q.rank + 1) +
            "重。" +
            q.hint +
            "。另可" +
            q.lasting +
            "。"
          : "潮力沉入金丹。突破金丹后期所需闭关由 " +
            q.fusion.months +
            " 个月缩至 " +
            q.fusion.next +
            " 个月。") +
        (gain ? "丹元 +" + gain + "。" : "") +
        (q.months === q.remaining ? "会期已至，可循信赴会。" : ""),
    );
  }
  return n;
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
