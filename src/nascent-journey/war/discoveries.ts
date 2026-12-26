import type { NascentJourney } from "../state";
import { learned } from "../old-sites";
import type { State } from "../../world";
import { places, type Front } from "./record";

// Only lasting discoveries count. Choosing a new route can erase a preliminary reading.
export function siteProof(j: NascentJourney, k: Front) {
  switch (k) {
    case "valley":
      return j.valley.outcome !== "none";
    case "furnace":
      return j.furnace.recalled || !!j.starRecovery?.core;
    case "steles":
      return j.steles.recalled;
    case "trialBank":
      return j.voyage.returned;
    case "gate":
      return j.gate.solved;
  }
}
export const traces = {
  furnace: {
    hint: "冰窑底下还有一条细缝，宽窄恰好容得下一面回星墟的侧盘。",
    action: "以侧盘引晶出炉",
    result: "侧盘转过半周，冰窑里的炉火齐齐一暗。一点青光顺着归索落进你手心。",
  },
  valley: {
    hint: "霜门的冰针全钉在暖泉上。冷泉那边，有一道蛇尾拖过的浅沟。",
    action: "借蜕皮泉假形引开冰针",
    result:
      "你在暖泉留了一道蜕影。霜门弟子追着水光去了下游，你从冷泉接住了地脉。",
  },
  steles: {
    hint: "岗哨追着碑面的亮星移动。暗星在湿石上分出两道影，像极了雪线的孤峰。",
    action: "循倒影峰的背风线入碑",
    result:
      "你贴着暗星的第二道影落下。守碑人的铃铛还在另一侧响，星图已在你掌中展开。",
  },
  trialBank: {
    hint: "收雷的网绳系在新水尺上。古渡那把无名侧尺上，也有一道盖住旧字的新痕。",
    action: "拿古渡侧尺校网底",
    result:
      "你依着空舟实航的吃水，在旧痕下撒了一网。雷光从上面十九张空网间直坠下来。",
  },
  gate: {
    hint: "承印石后悬着一盏灯。闸齿横扫过灯钩，总差半掌才碰到灯芯。",
    action: "使青岳宗旧剑院的回剑托灯",
    result: "你移开半步，剑背托住悬灯。闸齿扫过空处，把底下那枚石心推了出来。",
  },
} as const;
export function canRecover(j: NascentJourney, k: Front) {
  return (
    siteProof(j, k) &&
    (k === "furnace"
      ? !!j.starRecovery?.side
      : learned(
          j,
          (
            {
              valley: "shed",
              steles: "snow",
              trialBank: "ruler",
              gate: "lamp",
            } as const
          )[k],
        ))
  );
}

// Tell the player at the moment both discoveries become usable, including at an older site.
export function newTrail(before: State, after: State) {
  const j = after.nascentJourney,
    w = j.war;
  if (!w?.side || w.siege) return "";
  const k = places.find(
    (p) =>
      !w.claims[p] && canRecover(j, p) && !canRecover(before.nascentJourney, p),
  );
  return k ? " " + traces[k].hint : "";
}
export function knowsChannel(s: State) {
  return s.outerSea.guildChart && s.outerSea.cleared === 2;
}
