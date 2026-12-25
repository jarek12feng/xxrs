import { sealPlan } from "./seal-art";
import type { State } from "../world";
import {trained,unbound,eligible} from "../ties/record";
import { artifactReady } from "../equipment/control";
import { spiritReadiness } from "../spirit";

type SealMove = "body" | "mind" | "break";

export function sealSituation(s: State) {
  const t = s.nascentSoul.trial;
  if (!t) return null;
  const pearl =
    s.treasures.artifacts.includes("spiritPearl") &&
    artifactReady(s, "spiritPearl");
  if (t.turn === 3 && t.seals === 4 && pearl)
    return {
      phase: "opening",
      pressure: "珠光映进相邻两印，先前裂开的纹路正连成一线。",
      exposed: 2,
      pearl: false,
    } as const;
  if (t.turn === 3 && t.seals < 3 && t.power >= 3)
    return {
      phase: "opening",
      pressure: "丹火从石缝里退下，方才错过的三道裂纹还透着光。",
      exposed: 3,
      pearl: false,
    } as const;
  if (t.turn % 3 === 0)
    return {
      phase: "fire",
      pressure: "石阶先热起来，火舌正贴着衣摆往上爬。",
      exposed: 0,
      pearl: false,
    } as const;
  if (t.turn % 3 === 1)
    return {
      phase: "echo",
      pressure: pearl
        ? "钟声已经停了，耳中还在回响。定神珠每颤一次，角上一枚暗印便跟着亮一次。"
        : "石室已经无声，耳中却又响了一下。眼前的印纹叠成了双影。",
      exposed: 0,
      pearl,
    } as const;
  return {
    phase: "opening",
    pressure: "火光缩回石阶，合紧的印纹间透出一道亮缝。",
    exposed: 3,
    pearl: false,
  } as const;
}

export function nascentTrialPreview(s: State, move: SealMove) {
  const field = sealSituation(s);
  if (!field) return null;
  const t=s.nascentSoul.trial!;
  const anchors=t.anchors;
  const held=anchors!==undefined && (anchors | (move==="body"?1:move==="mind"?2:0))!==3;
  const remaining = Math.max(0,(held?5:6)-t.seals);
  const { phase, pearl } = field;
  const first = s.nascentSoul.trial!.turn===0;
  const alone = first && trained(s) && move==="break";
  const joined = first && eligible(s) && s.foundationJourney.bond==="covenant" && move==="body";
  const apart = unbound(s) && s.nascentSoul.trial!.turn===1 && move==="mind";
  const main = s.journey.main;
  const learned = (!sealPlan(s) || s.nascentSoul.trial!.turn >= 3) && main && s.growth.training[main] >= 2 && !alone && !joined && !apart;
  const cut = learned && main === "blade" && phase === "opening" && move === "break";
  const root = learned && main === "spring" && phase === "fire" && move === "body";
  const echo = learned && main === "breath" && phase === "echo" && move === "mind";
  const gift=cut ? "剑意入隙 · 少耗一分丹元" : root ? "生息护脉 · 心神无损" : echo ? "分念照印 · 余力护体" : alone?"定潮心 · 多耗心神 2，免火伤，破一印":joined?"道侣守门 · 护体兼破一印":apart?"两心相许 · 破一暗印，另回元 2":"";
  const seals = alone || joined ? Math.min(remaining,1) :
    move === "break"
      ? Math.min(remaining, field.exposed)
      : Math.min(remaining,Number(move === "mind" && pearl)+Number(apart));
  return {
    pressure: field.pressure, gift,
    seals,
    bodyLoss: alone || echo?0:phase === "fire" ? (move === "body" ? 0 : 4) : 1,
    mindLoss: root ? 0 : alone?3:
      phase === "echo"
        ? move === "mind"
          ? 0
          : 4 - spiritReadiness(s).resistance
        : 1,
    powerCost: cut ? 2 : move === "break" ? 3 : 1,
    recover: apart?3:move === "body" ? 2 : move === "mind" ? 1 : 0,
    result: held && move==="break" && field.exposed>=6-t.seals ? "末印下还有两道暗扣。以护体、守神各稳一次，方可破尽。"
      : alone?"你以两分心神压下火浪，闭印现出一道缝，你顺势破开一印。":joined?"门外传来两声轻叩。你护住经脉，苏婉宁借回声震开一印。":apart?"两支笔落在同一行。你循旧图定神，暗印又开一枚，丹元回流。":
      move === "break"
        ? seals
          ? `丹元透进亮缝，${seals}枚禁印应声裂开。`
          : phase === "fire"
            ? "火舌还贴在石阶上。你已催出丹元，力只打在合紧的印面上，火星顺衣摆窜起。"
            : "你朝耳中回响处出手，斩到的却是印纹的重影。实印还合在石面上。"
        : move === "mind" && pearl
          ? "你循珠声定住重影，暗印从中裂开。"
          : move === "body" && phase === "fire"
            ? "护体丹光撑开，火舌从衣角滑了过去。"
            : move === "mind" && phase === "echo"
              ? "你等耳里的第二声散尽，两层印影终于重合。"
              : phase === "opening"
                ? "你收息时，亮纹正从石面退去。"
                : "你收束丹息，余势透过了护体。",
  };
}
