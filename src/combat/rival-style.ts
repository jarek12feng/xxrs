import type { DuelSkill, DuelStyle } from "./duel";
import { supportSkill } from "./manual-rivals";
import { lineageFinisher, type RivalForm } from "./lineage-arts";
import { duelMana } from "./duel";
import type { SupportForm } from "./manual-arts";
import type { Move } from "./types";
export type Temper = "bold" | "patient" | "careful" | "fierce";
type School = keyof typeof schools;
type Tactic =
  "probe" | "build" | "finish" | "pierce" | "counter" | "disrupt" | "shelter" | "desperate" | "rest" | "support";
export type Choice = DuelSkill & { tactic: Tactic };
const schools = {
  beast: { focus: "合围", pierce: "灵爪撕罡", counter: "召兽回护", disrupt: "啸声截咒", rest: "收兽调息" },
  blood: { focus: "血焰", pierce: "血刃穿甲", counter: "借血还身", disrupt: "血煞侵心", rest: "敛息止血" },
  blade: { focus: "剑势", pierce: "分光破罡", counter: "回锋", disrupt: "飞剑截脉", rest: "收剑归元" },
  body: { focus: "罡劲", pierce: "震脉", counter: "借力反震", disrupt: "截气", rest: "沉肩吐纳" },
  array: { focus: "阵眼", pierce: "封门", counter: "移宫困敌", disrupt: "禁灵", rest: "收旗回灵" },
  spell: { focus: "法印", pierce: "穿流", counter: "倒卷", disrupt: "断流", rest: "散印导气" },
  spirit: { focus: "念痕", pierce: "穿魂", counter: "移形", disrupt: "惊神", rest: "神念回收" },
  renew: { focus: "生息", pierce: "缠脉", counter: "化劲还元", disrupt: "封窍", rest: "长息" },
} as const;
interface RivalProfile {
  finisherForm?: RivalForm;
  support?: SupportForm;
  attack?: number;
  technique: string;
  treasure: string;
  motion: string;
  color: string;
  school: School;
  temper: Temper;
  mana: number;
  focus: number;
  opening: string;
  gather: string;
  finisher: string;
  preferred: Move;
  close?: boolean;
}
export function style(data: RivalProfile) {
  const {
    technique,
    treasure,
    motion,
    color,
    school,
    temper,
    mana,
    focus,
    opening,
    gather,
    finisher,
    preferred,
    close,
  } = data;
  const form = schools[school],
    careful = temper === "careful",
    patient = temper === "patient",
    bold = temper === "bold";
  const guarding = careful || school === "body";
  const restore = school === "renew";
  const invoke: Tactic = careful ? "shelter" : patient ? "counter" : bold ? "finish" : "desperate";
  const skills: Choice[] = [
    {
      tactic: "probe",
      name: opening,
      response: preferred,
      cost: 1,
      power: bold ? 1 : 0,
      gain: 1,
      score: (v) => (!v.turn ? 90 : -1),
    },
    {
      tactic: "rest",
      name: form.rest,
      sign: "对方正在回灵，本合攻势减弱。",
      response: "strike",
      restore: Math.ceil(mana / 2),
      cost: 0,
      power: -3,
      heal: restore ? 3 : 0,
      score: (v) => (v.pools.mana < 2 ? 98 : patient && v.pools.mana < 3 && v.pools.focus < focus ? 60 : 0),
    },
    {
      tactic: "disrupt",
      disrupt: true,
      name: form.disrupt,
      sign: "你起势未收。若失手，另损灵力 1。",
      response: "discern",
      cost: 2,
      power: school === "spirit" ? 5 : 2,
      gain: 1,
      score: (v) => (v.primed ? (school === "spirit" ? 108 : 84) : -1),
    },
    {
      tactic: "pierce",
      name: form.pierce,
      sign: "你连守两合，来势直指护体气机。",
      response: "strike",
      cost: 2,
      power: bold ? 4 : 3,
      gain: 1,
      score: (v) => (v.history === "gg" ? (bold ? 95 : 82) : -1),
    },
    {
      tactic: "counter",
      name: form.counter,
      sign: "对方顺着你上一招的攻势卸力还击。",
      response: "discern",
      cost: 2,
      power: school === "body" ? 3 : 1,
      block: guarding ? 4 : 2,
      gain: 1,
      heal: restore ? 2 : 0,
      score: (v) =>
        v.history === "ss" ? (patient ? 107 : 85) : patient && v.history?.endsWith("s") ? 58 : -1,
    },
    {
      tactic: "shelter",
      name: restore ? "续脉" : "凝罡护体",
      sign: "对方气势不足三成，祭起法宝护身。",
      response: "strike",
      cost: 1,
      power: -2,
      block: 4,
      heal: restore ? 5 : 0,
      score: (v) => (careful && v.pools.uses && v.remaining < 0.3 ? 112 : -1),
    },
    {
      tactic: "desperate",
      name: school === "blade" ? "舍身一剑" : school === "array" ? "裂阵" : "倾元一击",
      response: "guard",
      cost: 2,
      power: 6,
      score: (v) => (!careful && v.remaining < 0.3 && (temper === "fierce" || bold) ? (bold ? 99 : 115) : -1),
    },
    {
      tactic: "finish",
      name: finisher,
      sign: form.focus + "已满，这一击会耗尽积势。",
      response: "guard",
      spend: focus,
      cost: 2,
      power: school === "blade" ? 6 : 4,
      heal: restore ? 4 : 0,
      score: (v) => (patient && v.remaining > 0.5 && v.pools.mana > 2 ? 53 : bold ? 105 : 91),
    },
    {
      tactic: "build",
      name: gather,
      response: preferred,
      cost: 1,
      power: school === "array" ? 1 : 0,
      gain: 1,
      heal: restore ? 2 : 0,
      score: (v) => (v.pools.focus < focus ? 50 : 35),
    },
  ];
  const chosen = skills.find((s) => s.tactic === invoke)!;
  chosen.invoke = true;
  if (data.support) skills.push(supportSkill(data.support, data.attack ?? 20));
  if (data.finisherForm)
    skills.push(lineageFinisher(data.finisherForm, focus, data.attack ?? 20, duelMana.cost));
  const artifact: DuelStyle["artifact"] = {
    name: treasure,
    uses: patient ? 2 : 1,
    trigger: "intent",
    hint: chosen.name + (data.support === "herb" ? "或引香截脉" : "") + "时发动",
    block: guarding ? 3 : patient ? 2 : 0,
    power: guarding ? 0 : 2,
    restore: restore ? 2 : 0,
  };
  return {
    technique,
    artifact,
    motion,
    color,
    school,
    temper,
    close,
    mana,
    focus,
    focusName: form.focus,
    skills,
    armor: school === "body" ? 2 : 1,
  };
}
