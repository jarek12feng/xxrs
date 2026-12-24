import { deliveredCargo } from "../expedition/cart-history";
import type { State } from "../world";
import type { GateSurvey } from "./gate-state";

export const escort = {
  holdCord: { move: "guard", name: "压绳定势", hint: "守起，先卸劲" },
  splitLoad: { move: "discern", name: "分篓照影", hint: "辨起，分引两劲" },
  turnBlade: { move: "strike", name: "截车回锋", hint: "攻起，抢先手，多承伤" },
} as const;
export const returns = {
  strike: { name: "回车斩", hint: "反击增伤", damage: 19, incoming: 0 },
  discern: { name: "铜盘辨流", hint: "辨影增伤卸力", damage: 13, incoming: -6 },
  guard: {
    name: "轻舟卸浪",
    hint: "守势留劲，减轻下次失手",
    damage: 0,
    incoming: -5,
  },
} as const;

// The short ferry escort has its own mark, but nobody there saw the knife at the pass.
const marks = {
  guarded: {
    sign: "拇指压绳",
    action: "你照当年替郁青护篓的手势，拇指往下一压。学徒立刻把绳绕过腕骨。",
    opening: "holdCord",
  },
  scattered: {
    sign: "半篓分装",
    action:
      "你两掌分开。学徒把缠在一处的两股索分到左右手。「郁家的分篓法！我接哪头？」",
    opening: "splitLoad",
  },
  pursued: {
    sign: "双剑挑刀",
    action: "你并指连挑两下。学徒一脚挑开绳圈，跟着你第二剑的去势扭过身。",
    opening: "turnBlade",
  },
  stopped: {
    sign: "车前寸步",
    action: "你向前踏了半步。学徒一脚踩住板缝，脚尖恰好压上尺图里那只鞋印。",
    opening: "turnBlade",
  },
} as const;

export function cartMark(s: State) {
  if (s.realm !== 3 || !s.adventure?.road?.met || !s.expedition) return;
  const cargo = deliveredCargo(s);
  if (cargo && Object.hasOwn(marks, cargo)) return marks[cargo];
}

export function sharedRescue(phase: GateSurvey["ridgeSkiff"]) {
  return phase === "dial" || phase === "hull";
}

export function cartOpening(s: State) {
  const j = s.nascentJourney;
  if (
    s.version < 137 ||
    !j ||
    !(sharedRescue(j.gate?.ridgeSkiff) || j.people?.memories?.includes("ruler"))
  )
    return;
  return cartMark(s)?.opening;
}

export function cartResponse(j: State["nascentJourney"]) {
  switch (j.gate.ridgeSkiff) {
    case "dial":
      return "discern";
    case "hull":
      return "guard";
    default:
      return "strike";
  }
}
