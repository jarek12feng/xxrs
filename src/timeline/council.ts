import type { State } from "../world";
import { lives, chairYear } from "./cultivators";

export const passedSeat = (s: State) => s.month >= chairYear * 12;
export const chair = (s: State) => (passedSeat(s) ? "衡璇掌图使" : "叶问苓");
export function warden(s: State, ice: boolean) {
  const passed = s.month >= (ice ? lives.frost : lives.gu).end;
  return ice
    ? passed
      ? { name: "照霜守阵使", art: "scene-people/xu-zhaolan-standing-v1" }
      : { name: "纪闻霜", art: "conclave/ji-wenshuang-v1" }
    : passed
      ? { name: "澄渊守阵使", art: "foundation-journey/ferry-guard" }
      : { name: "顾沧遥", art: "conclave/gu-cangyao-v1" };
}
export const gateEcho = (s: State) =>
  (s.nascentJourney.war?.finale ?? s.month) >= lives.shen.end;
export const gateKeeper = (s: State) => (gateEcho(s) ? "界闸印灵" : "沈渡虚");
export function warLine(s: State, text: string) {
  if (s.month < lives.shen.end) return text;
  return text
    .replaceAll("沈渡虚", gateKeeper(s))
    .replaceAll("顾沧遥", warden(s, false).name)
    .replaceAll("纪闻霜", warden(s, true).name);
}
