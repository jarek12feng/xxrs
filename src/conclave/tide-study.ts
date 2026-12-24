import type { State } from "../world";
import type { CombatAdjustment, Move } from "../combat";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { advanceMonths } from "../timeline";
import { absorb, practiceRoom } from "../progression/field-practice";
import { conclaveEdition } from "./calendar";

type Form = "blade" | "spring" | "breath";
type Take = "insight" | "core";
export type TideStudy = { form: Form; lessons: Take[] };
export type StudyCommand = {
  type: "tideStudy";
  id: string;
  index: number;
  form: Form;
  mark: number;
  take: Take;
};
export const studyForms = {
  blade: [
    "以剑听潮",
    "剑背贴上水面，逆行的潮音震得剑穗一颤。",
    "逆潮剑",
    "守后反击，伤害 +10",
  ],
  spring: [
    "以根探脉",
    "藤梢在盐水里舒开，细根一寸寸缠住潮脉。",
    "盘根印",
    "辨后转守，承伤 −10",
  ],
  breath: [
    "分念入海",
    "两缕神念穿过水幕，隔着数里礁群相互应和。",
    "回澜息",
    "攻后辨影，伤害 +5、承伤 −5",
  ],
} as const;
const chapters = [
  {
    name: "访沉剑礁",
    art: "wayfaring/sea-panorama",
    clue: "叶问苓将三片竹叶抛入潮中。「我师父留下的剑痕，只在退潮时向海里送水。」",
    marks: ["回岸的竹叶", "逆浪离岸的竹叶", "打转的竹叶"],
    answer: 1,
    wrong: "叶片贴在湿沙上，剑痕里没有水声。",
    end: "礁底拔起一线白浪，竟在岸上刻出半道剑痕。",
  },
  {
    name: "寻海底生门",
    art: "outer-sea/ruins",
    clue: "旧剑痕在海床上断了。三扇门中，两处水草朝外倒伏。只有活着的阵眼还在吸水。",
    marks: ["枯草伏向外海", "碎藻漂回岸边", "细叶探入门内"],
    answer: 2,
    wrong: "水将神念送回原处。再看叶尖朝向。",
    end: "长草尽头，一颗石心隔了七息才跳一下。",
  },
  {
    name: "赴云台试法",
    art: "golden-core/cloud-survey-ledge-v1",
    clue: "顾沧遥在云上覆掌。「海底石心跳得慢。哪一重浪是它送来的？」",
    marks: ["七息一浪", "三息两浪", "连绵白沫"],
    answer: 0,
    wrong: "浪影一触便碎，掌下的潮声还在。",
    end: "掌印落空。顾沧遥收起衣袖。「这一合，留到会谷再分高下。」",
  },
] as const;
export function tideStudy(s: State) {
  const form = s.journey.main;
  const index = s.tideStudy?.lessons.length ?? 0;
  const chapter = chapters[index];
  if (
    s.version < 147 ||
    s.realm !== 2 ||
    s.conclave.stage !== 1 ||
    !chapter ||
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
  const style = studyForms[form as Form];
  const known = s.tideStudy?.lessons.includes("insight") ?? false;
  const rank = s.tideStudy?.lessons.filter((k) => k === "insight").length ?? 0;
  const gain = (take: Take) =>
    Math.min(
      practiceRoom(s),
      Math.ceil(months * (take === "core" ? 0.65 : 0.15)),
    );
  return {
    chapter,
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
  const out = advanceMonths(structuredClone(s), q.months, {
    tick,
    interrupt: activityInterruption,
  });
  const n = out.state;
  n.seen = [...s.seen, c.id].slice(-512);
  if (out.remaining || activityInterruption(n))
    log(n, q.chapter.name + " · 行程中断，尚未收功。");
  else {
    const gain = Math.min(practiceRoom(n), q.gain(c.take));
    absorb(n, gain);
    n.tideStudy = {
      form: q.known ? s.tideStudy!.form : q.form,
      lessons: [...(s.tideStudy?.lessons ?? []), c.take],
    };
    log(
      n,
      q.chapter.end +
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
    s.realm >= 2 &&
    s.conclave?.stage >= 1 &&
    s.outerSea?.notice != null &&
    typeof t.form === "string" &&
    Object.hasOwn(studyForms, t.form) &&
    Array.isArray(t.lessons) &&
    t.lessons.length >= 1 &&
    t.lessons.length <= 3 &&
    Array.from(t.lessons).every((k) => k === "insight" || k === "core")
  );
}
