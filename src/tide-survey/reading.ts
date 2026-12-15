import { tideSchedule } from "./calendar";

export type TideBank = "left" | "right";
export const readingPower = 4;

// The sheltered bank changes with the tide, never with animation or a reload.
export function tideBanks(month: number) {
  const { edition, opens } = tideSchedule(month);
  const sheltered: TideBank = (edition + Math.floor((month - opens) / 2)) % 2 ? "left" : "right";
  return (["left", "right"] as const).map(bank => ({
    bank,
    name: bank === "left" ? "左岸苔阶" : "右岸石梁",
    calm: bank === sheltered,
    trace: bank === sheltered ? "叶尖朝外，贴壁徐行" : "叶柄一颤，倒卷入缝",
  }));
}

export function readBank(month: number, bank?: TideBank) {
  if (bank === undefined) return { change: 0, text: "", error: "" };
  const side = tideBanks(month).find(b => b.bank === bank);
  if (!side) return { change: 0, text: "", error: "此处没有这道水痕" };
  return {
    change: side.calm ? readingPower : -readingPower,
    text: side.name + (side.calm ? "的落叶顺流出廊。你借着这股退潮稳住丹息。" : "下暗流倒卷，丹息被冲散了一截。"),
    error: "",
  };
}
