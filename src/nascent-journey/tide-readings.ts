import type { NascentJourney } from "./state";

/** Both staffs are compared against their own low-water nail. Re-reading the log never rolls a new tide. */
export function trialReadings(j: NascentJourney) {
  const v = j.voyage;
  return {
    nearText: !v.nearRead ? "" : v.bank === "ridge" ? "古渡起航尺 · 水面涨至第三格。" : "古渡起航尺 · 水面涨至第二格。",
    farText: !v.farRead ? "" : v.bank === "ridge"
      ? "青嶂接舟尺 · 水桩只湿一格，细浪沿背水弯倒卷。"
      : "药乡接舟尺 · 水落至零格，芦梢先向堤内伏倒。",
  };
}
