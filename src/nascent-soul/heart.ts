import type { State } from "../world";
import { lotusLeaf, oldBox } from "../lizhao/lotus";

export type HeartMove = "box" | "ferry" | "blade" | "needle" | "leaf";
interface Heart {
  move: HeartMove;
  lost?: boolean;
  scene: string;
  label: string;
  cue: string;
  flow: number;
  spirit: number;
  loss: number;
}

// Only the choices witnessed at the time can return here. A late arrival at
// the ferry and a solitary return to the box never imply Lu was at the box.
export function heartAt(s: State, phase = s.nascentSoul.attempt?.phase): Heart | undefined {
  if (s.version < 157 || s.social.gender !== "male") return;
  if (phase === 0) {
    const { choice, luchi } = s.story;
    if (choice === "missed" || choice === "self" && luchi === "distant") return {
      move: "ferry", scene: "渡口空了。水里还有一道船痕，沿着它去，仿佛还能赶上那天的船。",
      label: "解开空桩上的缆绳", cue: "绳头落水。你站在原处，江面裂开，露出金丹上第一道细纹。",
      flow: 1, spirit: 2, loss: 1,
    };
    if (choice === "gift" || choice === "self") return {
      move: "box", scene: oldBox(s) + "匣盖又开了。那枚丹竟还在。",
      label: choice === "gift" ? "收回空手，合上石匣" : "按住匣底，认下那一丹",
      cue: choice === "gift" ? "掌中空空，指尖却还记得陆迟接丹时的温度。匣盖一合，金丹应声而裂。"
        : "“是我取的。”你松开手。匣里那枚丹从中裂开，暖流冲进经脉。",
      flow: 2, spirit: 0, loss: 1,
    };
  }
  if (phase === 1 && s.secretPact.aggressor !== "none") {
    const first = s.secretPact.aggressor === "player";
    return {
      move: "blade", scene: first
        ? "照玄石台上，贺崇的剑横在你面前。剑身里映出你的手，指尖已经碰到了玉简。"
        : "贺崇扣住玉简，剑锋横在石台前。那一剑迟迟不落，眉心却渐渐渗出血来。",
      label: first ? "收回取简的手" : "迎着那一剑睁眼",
      cue: first ? "手一松，剑中人却还攥着玉简。你屈指弹碎倒影，婴形自掌中浮起。"
        : "剑穿眉心，只落下一线水痕。你顺着水痕把神念引回丹田。",
      flow: first ? 2 : 3, spirit: first ? -1 : 0, loss: 1,
    };
  }
  if (phase === 2) {
    const fire = s.proofChronicle?.entries.find(e => ["saveWen", "loseWen", "wenSeal"].includes(e.fact));
    if (fire) {
      const lost = fire.fact === "loseWen";
      return {
        move: "needle", lost, scene: lost
          ? "药庐窗纸又亮了。烧焦的针匣里，半截青线一点点往外爬。门里有人叫你伸手。"
          : "温蘅的针匣弹开，青火沿着腕脉往上爬。你抬起手，火已经缠在自己腕上。",
        label: lost ? "把青线收回匣中" : "以丹火再护一次腕脉",
        cue: lost ? "“这次我自己诊。”你按住寸关尺，听见两道脉声渐渐合一。"
          : "青火散尽。指下的脉搏一轻一重，渐渐合在一处。",
        flow: lost ? 0 : 3, spirit: lost ? 3 : 0, loss: 2,
      };
    }
    if (lotusLeaf(s)) return {
      move: "leaf", scene: (s.lizhao.lotus?.su ? "苏婉宁与你一同看过的" : "离照池边的") +
        "莲叶在脚下展开。两路叶脉交叠，一路伸向水底，一路直上云霄。",
      label: "循叶脉引回婴形", cue: "两脉归于一茎，婴形睁开了眼。", flow: 1, spirit: 1, loss: 2,
    };
  }
}
