import type { Move } from "../combat";
import type { Master } from "./masters";

export interface MasterBeat {
  move: Move;
  title: string;
  tell: string;
  risk: string;
  undertow?: true;
}
const stars: Record<Move, MasterBeat> = {
  guard: {
    move: "guard",
    title: "坠星",
    tell: "阵石升到头顶，你刚才踏过的青砖已压成了粉。",
    risk: "阵石压住肩头，旧路已封。",
  },
  discern: {
    move: "discern",
    title: "移宫",
    tell: "阵盘里多出七道脚印，只有一道还在往外渗水。",
    risk: "追的是干印，脚底那块活石已经翻了面。",
  },
  strike: {
    move: "strike",
    title: "空枢",
    tell: "阵石沿着旧脚印合拢，执盘的那只手却空了出来。",
    risk: "盘心缺口合拢，他把你推回阵里。",
  },
};
export function starBeat(turn: number, previous: string, late: boolean) {
  if (!late || !turn) return stars[(["discern", "guard", "strike", "discern"] as const)[turn % 4]!];
  return stars[previous === "strike" ? "guard" : previous === "guard" ? "discern" : "strike"];
}
const tide: Record<string, MasterBeat> = {
  seal: {
    move: "discern",
    title: "叠印",
    tell: "两臂之间的护印逐层转动，最里一圈却逆着转。",
    risk: "掌劲藏在逆转的那一圈里。",
  },
  open: {
    move: "strike",
    title: "回腕",
    tell: "顾沧遥提腕补印，肘下一线空隙还没合拢。",
    risk: "掌心一合，印隙消失了。",
  },
  palm: {
    move: "guard",
    title: "推堤",
    tell: "护印齐碎，掌根推起整面潮墙。",
    risk: "浪头在前，掌根的劲却在后面。",
  },
  undertow: {
    move: "discern",
    title: "暗潮",
    undertow: true,
    tell: "他看准你收臂的方向。腕上再无印光，身后的水却逆流而上。",
    risk: "守住了正面，背后的暗潮却撞上了腰眼。",
  },
};
export function tideBeat(previous: string, late: boolean) {
  if (previous === (late ? "guard" : "discern")) return tide.open!;
  return (late ? tide.palm : previous === "guard" ? tide.undertow : tide.seal)!;
}
export function gateBeat(turn: number, late: boolean): MasterBeat {
  if (turn % 3 === 2)
    return late && turn > 2
      ? {
          move: "strike",
          title: "裂印",
          tell: "三印同时抬高，门上灰痕寸寸断开，印心已露。",
          risk: "印心重新闭合，三股力在你胸前炸开。",
        }
      : {
          move: "discern",
          title: "重印",
          tell: "三道大印同时砸下，门上却只落了一道灰痕。",
          risk: "神念追错了印，真印从灰痕上压了下来。",
        };
  return turn % 3 === (turn < 3 ? 0 : 1)
    ? { move: "strike", title: "召印", tell: "大印回旋，系印的金线一寸寸脱开。", risk: "金线再次绷紧。" }
    : { move: "guard", title: "镇山", tell: "印还在半空，脚下门石已陷下三寸。", risk: "脚下的门石先碎了。" };
}
export function masterBeat(id: Master, turn: number, previous: string, late: boolean) {
  return id === "qiu"
    ? starBeat(turn, previous, late)
    : id === "gu"
      ? tideBeat(previous, late)
      : gateBeat(turn, late);
}
// A committed tell can be read again after reloading. Guarding the seal buys time but forfeits a counter.
export function breakSeal(beat: MasterBeat, move: Move) {
  if (move === beat.move)
    return {
      damage: 24,
      incoming: -14,
      note: move === "strike" ? "一击贯入印心，三印迸裂。" : "神念循灰痕而上，真印倒撞回去。",
    };
  if (move === "guard") return { damage: -22, incoming: -24, note: "收神护婴，任三道印从身侧碾过。" };
  return { damage: -24, incoming: 12, note: beat.risk };
}
