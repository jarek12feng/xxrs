import type { DuelSkill, DuelStyle } from "./duel";

type GuestSkill = DuelSkill & {
  tactic: "probe" | "build" | "finish" | "rest" | "counter" | "disrupt" | "pierce";
};
interface GuestStyle extends DuelStyle {
  school: "blood" | "beast";
  motion: string;
  color: string;
  temper: "fierce" | "patient";
  close: false;
  skills: GuestSkill[];
  focusName: string;
}

const blood: GuestStyle = {
  school: "blood",
  motion: "lantern",
  color: "#ff8379",
  temper: "fierce",
  close: false,
  technique: "焚脉引血诀",
  mana: 6,
  armor: 0,
  focusName: "血焰",
  focus: 2,
  artifact: { name: "烬心灯", trigger: "intent", uses: 1, power: 4, hint: "首次两重血焰齐燃时助长火势" },
  skills: [
    {
      tactic: "probe",
      name: "燃血催焰",
      response: "guard",
      power: 4,
      cost: 1,
      bloodCost: 6,
      gain: 1,
      sign: "殷烬以血催焰，热浪扑面，先护住正面。",
      score: (v) => (v.remaining >= 0.3 && (!v.pools.focus || v.history?.endsWith("d")) ? 80 : -1),
    },
    {
      tactic: "build",
      name: "逆脉汲血",
      response: "discern",
      power: 1,
      cost: 1,
      siphon: 10,
      gain: 1,
      interruptible: true,
      sign: "血线触身便会汲回气势，辨清回流可将其截断。",
      score: (v) => (v.remaining < 0.3 ? 99 : 65),
    },
    {
      tactic: "pierce",
      name: "蚀罡血刺",
      response: "strike",
      power: 5,
      cost: 1,
      gain: 1,
      interruptible: true,
      sign: "连守两合，血刺沿护体灵光钻入。抢攻可破。",
      score: (v) => (v.history === "gg" ? 96 : -1),
    },
    {
      tactic: "finish",
      name: "双焰焚心",
      response: "guard",
      cost: 2,
      power: 7,
      spend: 2,
      invoke: true,
      sign: "两簇血焰正往一处聚，守住正面。",
      score: () => 105,
    },
    {
      tactic: "rest",
      name: "封脉调息",
      response: "strike",
      power: -5,
      cost: 0,
      restore: 4,
      sign: "他封住经脉止血，正可抢攻。",
      score: (v) => (v.pools.mana < 1 || (v.pools.focus === 2 && v.pools.mana < 2) ? 110 : 0),
    },
  ],
};
const beast: GuestStyle = {
  school: "beast",
  motion: "marten",
  color: "#96ffca",
  temper: "patient",
  close: false,
  technique: "双灵合契诀",
  mana: 7,
  armor: 1,
  focusName: "合围",
  focus: 2,
  artifact: { name: "引风铃", trigger: "intent", uses: 1, power: 3, hint: "首次合击时引风助扑" },
  skills: [
    {
      tactic: "probe",
      name: "灵貂探路",
      response: "guard",
      cost: 1,
      power: 0,
      gain: 1,
      sign: "灵貂伏低前爪，贴地扑来。先护住下盘。",
      score: (v) => (!v.pools.focus ? 74 : -1),
    },
    {
      tactic: "build",
      name: "双鸣结印",
      response: "discern",
      cost: 1,
      power: 1,
      gain: 1,
      interruptible: true,
      scatter: true,
      sign: "辨清铃声打散合围，否则下合将从两侧夹击。",
      score: () => 72,
    },
    {
      tactic: "disrupt",
      name: "截气哨",
      response: "discern",
      cost: 1,
      power: 1,
      disrupt: true,
      interruptible: true,
      scatter: true,
      gain: 1,
      sign: "灵貂循着起势扑来。辨清哨音，否则另损灵力 1。",
      score: (v) => (v.primed ? 93 : -1),
    },
    {
      tactic: "counter",
      name: "灵貂回护",
      response: "discern",
      cost: 1,
      block: 6,
      power: -1,
      interruptible: true,
      sign: "连番追击引得灵貂折返，辨清铃音可破回护。",
      score: (v) => (v.history === "ss" && !v.pools.focus ? 94 : -1),
    },
    {
      tactic: "finish",
      name: "风爪合袭",
      response: "guard",
      cost: 2,
      spend: 2,
      invoke: true,
      power: 8,
      sign: "上有风刃，下有灵爪，守住两路来势。",
      score: () => 105,
    },
    {
      tactic: "rest",
      name: "收契回灵",
      response: "strike",
      cost: 0,
      restore: 4,
      power: -4,
      sign: "桑岫收回灵貂，趁此抢攻。",
      score: (v) => (v.pools.mana < 2 || (v.pools.focus === 1 && v.pools.mana < 3) ? 110 : 0),
    },
  ],
};
export const guestStyles = { 殷烬: blood, 桑岫: beast };
