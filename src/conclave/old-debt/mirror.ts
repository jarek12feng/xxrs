import type { State } from "../../world";
import { combatUnit, type Move } from "../../combat";
import { mirrorOwner } from "../../foundation-journey/moon/record";
import { oldGrudge, result } from "./record";
import { cordTell, cordTurn } from "./return-cord";

// The innkeeper's letter dates He's breakthrough from the sea notice.
export function rivalCoreDelay(s: State) {
  return hasMirror(s) ? 180 : 240;
}

const unit = combatUnit(2);
const flash = 4;
const knows = (s: State) => s.foundationJourney.moon?.prize === "echo";
const reflected = (s: State) =>
  s.conclave.rival ? result(s) === "shared" : !oldGrudge(s);
export function mirrorWarning(s: State) {
  const owner = mirrorOwner(s);
  if (owner === "player")
    return "照月锋可破蚌甲，首合守势、次合反击，伤害 +" + flash * unit + "。";
  if (owner !== "he") return "";
  if (reflected(s))
    return "镜光扫过舟侧，借余光消浪，次合承伤最多减 " + flash * unit + "。";
  return (
    "贺崇以镜心追击，次合承伤 +" +
    flash * unit +
    "，守势可挡。" +
    (knows(s) ? "对影式可用辨影反照。" : "") +
    (result(s) ? "" : "分拓后可借镜光抵浪。")
  );
}
export function mirrorTell(s: State) {
  const d = s.conclave.duel;
  return d?.kind === "vault" && d.index === 0 && d.turn === 1
    ? mirrorWarning(s)
    : cordTell(s);
}
export function mirrorTurn(s: State, move: Move) {
  const d = s.conclave.duel;
  if (!d || d.kind !== "vault" || d.index !== 0 || d.turn !== 1) return cordTurn(s, move);
  const owner = mirrorOwner(s);
  function hit(damage: number, incoming: number, note: string) {
    return [{ phase: "exchange" as const, damage, incoming, note }];
  }
  if (owner === "player" && d.effect === "guard" && move === "strike")
    return [{ phase: "exchange" as const, sourceArt: "照月锋", damage: flash, incoming: 0, note: "照月锋穿透蚌甲，伤害 +" + flash + "。" }];
  if (owner !== "he") return [];
  if (reflected(s))
    return hit(
      0,
      -flash,
      "你错开半步，贺崇的镜光打散了侧浪，承伤 −" + flash + "。",
    );
  if (knows(s) && move === "discern")
    return hit(
      flash,
      0,
      "你依旧拓使出对影式，镜光折回蚌甲，伤害 +" + flash + "。",
    );
  return move === "guard"
    ? hit(0, 0, "你沉腕护住面门，贺崇的镜光从指缝里掠过。")
    : hit(
        0,
        flash,
        "贺崇抬起沉月台镜心，第二道光切入回浪，承伤 +" + flash + "。",
      );
}
export const hasMirror = (s: State) => mirrorOwner(s) === "he";
export const mirrorThunder = 2;
export function contestWarning(s: State) {
  return (
    "正式天劫每重首合若不用辨势，" +
    (hasMirror(s) ? "贺崇以镜心叠照阴纹，" : "") +
    "额外承伤 " +
    (3 + (hasMirror(s) ? mirrorThunder : 0)) * unit +
    "。"
  );
}
