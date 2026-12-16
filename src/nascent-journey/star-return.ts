import type { State } from "../world";
import type { Move } from "../combat";
import type { StarFight } from "./star-recovery";
import { closedBridge, supportLimit } from "./fourth/consequence";

export function startingTide(month: number): StarFight["tide"] {
  return month % 2 === 0 ? "near" : "far";
}
export const oppositeEye = (eye: StarFight["tide"]) =>
  eye === "near" ? "far" : "near";
const name = (eye: StarFight["tide"]) => (eye === "near" ? "近盘" : "远盘");

// The first three knots belong to the north bridge. What the caller can
// still use here is the knot or the rubbing, not another round of protection.
export function returnLine(s: State, f: StarFight) {
  if (f.mode !== "recovery" || f.step !== 3) return;
  const { fourth, ruan, boat } = s.nascentJourney;
  if (supportLimit(fourth))
    return {
      cost: 8,
      title: "借同拓潮纹",
      clue: "贺崇和你同拓的两道潮纹正好咬住旧扣。",
    };
  if (ruan?.end === "ally")
    return {
      cost: 10,
      title: "借阮芷的灯结",
      clue: "阮芷系过的第三道灯结忽地一紧。灯芯朝盘底弯了下去。",
    };
  if (closedBridge(fourth))
    return {
      cost: 20,
      title: "绕开封桥舟阵",
      clue: "贺崇封住的北桥底下，外礁还垂着一截旧索。",
    };
  if (boat.inscription)
    return {
      cost: 16,
      title: "循归舟末押",
      clue: "归舟拓本上，「归者一人」的末笔正合盘背那道绳槽。",
    };
  if (boat.blade)
    return {
      cost: 16,
      title: "循残刃回鸣",
      clue: "你在归舟拔刃时听过这声炉鸣。回音从盘背的绳槽里传来。",
    };
  if (boat.tree)
    return {
      cost: 16,
      title: "循梨根旧轮",
      clue: "盘背的绳槽突然窄了，恰如旧梨根上那几道年轮。",
    };
}

// A run never advances the calendar. The actual tide is already saved.
// Earlier saves start at the same monthly tide and never reversed it.
export function returningTide(s: State, f: StarFight) {
  return (
    f.mode === "recovery" &&
    (f.step === 4 || f.step === 5) &&
    f.tide !== startingTide(s.month)
  );
}

interface ReturnBeat {
  eye: StarFight["tide"];
  move: Move;
  tell: string;
  success: string;
  miss: string;
}
export function returnBeat(
  s: State,
  f: StarFight,
  catchLine = false,
): ReturnBeat | undefined {
  if (catchLine && f.mode === "recovery" && f.step === 3) {
    const eye = oppositeEye(f.tide);
    return {
      eye,
      move: "guard",
      tell:
        name(f.tide) +
        "浪里只有浮影。" +
        name(eye) +
        "水面映天，盘背却有一道实绳猛抽向你腕间。",
      success: "你沉肩兜住绳尾，两盘下的暗潮倒转了。",
      miss: "绳尾打空，水上那道亮影一碰就碎。旧索还在盘背。",
    };
  }
  if (!returningTide(s, f)) return;
  if (f.step === 4) {
    const eye = oppositeEye(f.tide);
    return {
      eye,
      move: "discern",
      tell:
        name(f.tide) +
        "的铜环响得震耳。" +
        name(eye) +
        "悄无声息，两道绳影中只有一条绷起水珠。",
      success: "顺着那串水珠，你摸到了藏在静水下的活扣。",
      miss: "响声在空环里打转。你一动，静盘上的两道绳影又叠在了一起。",
    };
  }
  return {
    eye: f.tide,
    move: "strike",
    tell:
      name(oppositeEye(f.tide)) +
      "的水珠落尽。" +
      name(f.tide) +
      "底下，旧扣弹开，卡住盘轴的半截铜销露了头。",
    success: "你弹飞旧销，盘轴逆着浪转了一圈，当代观测落在绳头。",
    miss: "旧销还横在盘轴里。回浪推不动铜盘，反从你脚边涌了上来。",
  };
}
