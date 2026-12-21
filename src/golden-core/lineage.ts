import type { State } from "../world";
import type { LineagePractice } from "../progression/lineage-practice";
import { goldenBreakthroughError } from "../progression/breakthrough";
import { techniques } from "../techniques/catalog";

export const daoForms = {
  spring: {
    name: "生生金丹",
    need: "根骨 8",
    detail: "养药续脉，渡劫可借避雷蜕重塑道体，叩门时长于护婴。",
    sign: "一圈嫩绿的细纹从丹心舒展开来，随吐纳一枯一荣。",
  },
  blade: {
    name: "剑意金丹",
    need: "剑意 6",
    detail: "以战磨剑，渡劫可借避雷蜕斩劫，叩门时长于裂界。",
    sign: "丹心亮起一道细白的锋线。剑还在鞘里，石壁上已留下一痕。",
  },
  breath: {
    name: "混元金丹",
    need: "神识 15",
    detail: "调度灵阵，渡劫可借避雷蜕移雷回溯，叩门时长于定标。",
    sign: "丹上两重波纹一收一放。静室外的风声忽然分出了远近。",
  },
} as const;

export type LineageForm = keyof typeof daoForms;
export interface Temper {
  form: LineageForm;
  temperedAt: number;
}
export interface DaoLineage extends Temper {
  formedAt: number;
  retempered?: true;
  practice?: LineagePractice;
}
export const temperMonths = 72;
export const retemperMonths = 144;
export const formationMonths = 6;

export function isLineageForm(form: unknown): form is LineageForm {
  return typeof form === "string" && Object.hasOwn(daoForms, form);
}

function qualified(s: State, form: LineageForm) {
  return (
    s.foundationJourney?.inheritance === form ||
    (form === "spring"
      ? s.root >= 8
      : form === "blade"
        ? s.mastery >= 6
        : s.sense >= 15)
  );
}

function formError(s: State, form: LineageForm) {
  if (!isLineageForm(form) || s.journey.main !== form)
    return "须依当前主修凝练丹纹";
  if (s.growth.training[form] !== 2)
    return "须将" + techniques[form].name + "研修至二层";
  if (!qualified(s, form))
    return "尚需" + daoForms[form].need + "，或沉井同脉传承";
  return "";
}

export function temperError(s: State, form: LineageForm) {
  if (s.goldenCore.temper) return "丹胎已养成，留待本次叩关";
  if (s.ascension) return "先收势，再温养丹胎";
  const error = goldenBreakthroughError(s) || formError(s, form);
  if (error) return error;
  if (s.limit - s.age <= temperMonths + formationMonths)
    return "温养后余寿不足六个月出关，可直接凝丹";
  return "";
}

export function retemperError(s: State, form: LineageForm) {
  if (s.realm < 2 || s.goldenCore.formedAt === null) return "尚未结丹";
  if (s.daoLineage) return "丹纹已定，不能再炼";
  if (s.injury) return "先养好伤势";
  return formError(s, form);
}

/** Called on the command-owned draft after the full late cultivation cost is paid. */
export function retemper(s: State, form: LineageForm): void {
  const formedAt = s.goldenCore.formedAt;
  if (
    formedAt === null ||
    s.month - formedAt < retemperMonths ||
    retemperError(s, form)
  )
    return;
  s.daoLineage = { form, temperedAt: s.month, formedAt, retempered: true };
}

export function temperNotice(s: State) {
  const t = s.goldenCore.temper;
  if (!t) return "";
  const name = techniques[t.form].name;
  return s.journey.main === t.form
    ? name +
        "丹胎已成。此次叩关若成，可结" +
        daoForms[t.form].name +
        "。若败，丹胎也会散去。"
    : "丹胎与主修不合。换回" +
        name +
        "可结本命金丹，直接叩关将耗去丹胎，只结普通金丹。";
}

/** Resolve only on a committed attempt. A withdrawal or an interrupted month keeps the preparation. */
export function consumeTemper(s: State, success: boolean) {
  const t = s.goldenCore.temper;
  if (!t) return "";
  delete s.goldenCore.temper;
  if (!success) return "丹胎已散，再试时可重新温养。";
  if (s.journey.main !== t.form)
    return "主修已换，丹胎散入经脉，凝成普通金丹。";
  s.daoLineage = { ...t, formedAt: s.month };
  const quality = daoForms[t.form];
  return quality.sign + "你结出了" + quality.name + "。" + quality.detail;
}

/** The current book can change. Only permanent training and the earned source are checked. */
export function validDaoLineage(s: State, version: number) {
  const g = s.goldenCore;
  const prepared = Object.hasOwn(g ?? {}, "temper");
  const formed = Object.hasOwn(s, "daoLineage");
  if (!prepared && !formed) return true;
  if (version < 127 || !g || (prepared && formed)) return false;
  const p = prepared ? g.temper : s.daoLineage;
  if (
    !p ||
    typeof p !== "object" ||
    Array.isArray(p) ||
    !isLineageForm(p.form) ||
    !Number.isSafeInteger(p.temperedAt) ||
    p.temperedAt < temperMonths ||
    p.temperedAt > s.month ||
    s.growth?.training?.[p.form] !== 2 ||
    !Array.isArray(s.journey?.known) ||
    !s.journey.known.includes(p.form) ||
    !qualified(s, p.form) ||
    !s.foundationJourney?.epilogue ||
    (!s.daoLineage?.retempered &&
      (s.foundationJourney.cultivation !== 600 || g.site === "none"))
  )
    return false;
  if (prepared)
    return (
      s.realm === 1 &&
      g.pills > 0 &&
      g.formedAt === null &&
      Object.keys(p).length === 2
    );
  if (
    s.realm < 2 ||
    g.formedAt === null ||
    g.formedAt !== s.daoLineage?.formedAt ||
    !Object.keys(p).every((k) =>
      ["form", "temperedAt", "formedAt", "retempered", "practice"].includes(k),
    )
  )
    return false;
  return Object.hasOwn(p, "retempered")
    ? s.daoLineage.retempered === true &&
        p.temperedAt >= g.formedAt + retemperMonths
    : g.formedAt >= p.temperedAt + formationMonths;
}
