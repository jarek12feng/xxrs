import type { Move } from "../combat";
import type { State } from "../world";

// These are fixed opponents. Returning in a higher realm never raises their stats.
export const masters = {
  qiu: {
    realm: 1,
    name: "邱星罗",
    image: "/art/characters/qiuxingluo.webp",
    hp: 138,
    attack: 20,
    hard: 212,
    force: 25,
    art: "踏罡",
    reward: "筑基交锋中，辨影后反击能越过对手的护势。",
    lesson: "阵盘翻面后，阵石会去封你上一合落脚的地方。",
  },
  gu: {
    realm: 2,
    name: "顾沧遥",
    image: "/art/conclave/gu-cangyao-v1.webp",
    hp: 218,
    attack: 36,
    hard: 338,
    force: 44,
    art: "还潮",
    reward: "诸宗会与外海石卫战中，守后反击可借掌劲卸力。",
    lesson: "先看他腕上的印，再看他的掌根。连守时，暗劲会绕到背后。",
  },
  seal: {
    realm: 3,
    name: "山河印影",
    image: "/art/nascent-journey/half-gate.webp",
    hp: 334,
    attack: 55,
    hard: 532,
    force: 68,
    art: "分念截印",
    reward: "五地争夺与封门战里，每第三合看破来势，神念可另截一击。",
    lesson: "每第三合界印齐落。门上灰痕能分虚实，若无处借力，也可先护住元婴。",
  },
} as const;
export type Master = keyof typeof masters;
export const isMaster = (id: string): id is Master => Object.hasOwn(masters, id);
export function hasMasterRecord(s: State) {
  const records = s.qiJourney?.shadows;
  return !!records && Object.keys(records).some(isMaster);
}
export function learnedCounter(
  s: State,
  id: Master,
  previous: string,
  move: Move,
  turn: number,
  correct: boolean,
) {
  if (!s.qiJourney.shadows?.[id]?.best) return;
  if (id === "qiu" && previous === "discern" && move === "strike")
    return { damage: 8, incoming: -3, note: "踏罡。你跨过刚辨明的阵脚，直取中门。" };
  if (id === "gu" && previous === "guard" && move === "strike")
    return { damage: 10, incoming: -8, note: "还潮。掌劲沿臂回转，顺着这一击送了出去。" };
  if (id === "seal" && turn % 3 === 2 && correct)
    return { damage: 20, incoming: -12, note: "分念截印。第二道神念从侧面斩断了余劲。" };
}
