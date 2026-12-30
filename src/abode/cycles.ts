import { homestead } from "../household/record";
import type { State } from "../world";
import { facilities, uses, built, type Use } from "./state";
import { history, transfer, knows, record } from "../economy/holdings";
export const usableVein = (s: State) =>
  s.high?.council?.seats.valley?.owner === 3 &&
  s.high.council.seats.valley.reply !== "lease" &&
  freeSpring(s);
export function freeSpring(s: State) {
  return (
    !!s.high?.marks.includes("vein") &&
    s.high.council?.seats.valley?.reply !== "lease" &&
    !s.high.marks.includes("leasedSpring") &&
    (s.estate?.history?.next ?? 0) <= s.month
  );
}
export function canLend(s: State) {
  return freeSpring(s) && (s.abode?.mode ?? "rest") === "rest";
}
export function cycle(s: State, m: Use) {
  switch (m) {
    case "crop":
      return s.journey.main === "spring" ? 96 : 120;
    case "star":
    case "sword":
      return 36;
    case "sell":
      return 60;
    case "crystal":
      return 360;
    default:
      return 0;
  }
}
export const loanLeft = (s: State) =>
  Math.max(0, (s.estate?.history?.next ?? 0) - s.month);
export function switchingCost(s: State) {
  const a = s.abode;
  if (!a || a.mode === "rest") return "";
  const n = cycle(s, a.mode);
  const elapsed = s.month - a.since;
  return [
    a.charge
      ? "舍去已蓄的" + (a.mode === "star" ? "星位" : "剑意")
      : n && elapsed
        ? "舍去本轮" + elapsed + "/" + n + "月"
        : "",
    a.fruit ? "已收" + a.fruit + "株仍在" : "",
    a.mode === "crop" && s.estate?.history?.planted ? "莲药停长" : "",
    a.mode === "crop" && homestead(s)?.bed ? "珍药停长" : "",
    a.mode === "sell" ? "收回分念，无租金" : "",
  ]
    .filter(Boolean)
    .map((x) => " · " + x)
    .join("");
}
export function attune(s: State, m: Use) {
  const a = s.abode!;
  a.mode = m;
  a.since = s.month;
  a.charge = 0;
  a.lease = m === "sell" ? s.month + 60 : 0;
}
export function retreatBonus(s: State) {
  return s.abode?.mode === "train"
    ? built(s, "cavern")
      ? 0.32
      : usableVein(s)
        ? 0.24
        : 0.1
    : 0;
}
// Called once per time advance, including travel and staged cultivation.
// Closed seasons are not carried over into a different use of the same spring.
export function harvest(s: State) {
  const a = s.abode;
  if (!a) return "";
  const m = a.mode,
    n = cycle(s, m);
  if (!n) return "";
  if ((m === "sell" || m === "crystal") && !usableVein(s)) {
    attune(s, "rest");
    return "无春泉眼已易手，水脉断了。";
  }
  const count = Math.floor((s.month - a.since) / n);
  if (count < 1) return "";
  a.since += count * n;
  if (m === "sell") {
    const c = s.high!.council!;
    attune(s, "rest");
    if (c.cash[1]! < 30000) return "照霜门撤回了空契。";
    c.cash[1]! -= 30000;
    history(s).lots++;
    transfer(s, 0, 3);
    return "五年期满，照霜门付清三枚上品，分念归来。";
  }
  if (m === "crystal") {
    a.harvested = true;
    attune(s, "rest");
    record(s, "heart");
    transfer(s, 0, 0, 1);
    return "三十年了。泉底只凝出这一枚极品。";
  }
  if (m === "crop") {
    const old = a.fruit;
    a.fruit = Math.min(3, old + count);
    return a.fruit > old ? "药园成熟，留有" + a.fruit + "株灵药。" : "";
  }
  if (a.charge) return "";
  a.charge = 1;
  return m === "star"
    ? "星宿归位，下一战可辨第一道虚影。"
    : "池中剑鸣，下一战可借一剑。";
}
export function houseNotes(s: State) {
  const a = s.abode;
  if (!a) return "石室尚空。";
  const n = cycle(s, a.mode),
    left = n && Math.max(0, a.since + n - s.month);
  return [
    built(s, "cavern")
      ? "洞天"
      : usableVein(s)
        ? "无春道场"
        : a.built.length
          ? "灵泉洞府"
          : "石室",
    a.built.map((k) => facilities[k]).join("、"),
    uses[a.mode] +
      (a.mode === "crop" && a.fruit === 3
        ? " · 药匣已满，腾出空位再收"
        : a.charge
          ? "已成"
          : left
            ? " · 余" + left + "月"
            : ""),
    a.fruit && "灵药" + a.fruit + "株",
    s.estate?.history?.planted &&
      (s.estate.history.age < 12
        ? "还神莲初栽"
        : "还神莲" + Math.floor(s.estate.history.age / 12) + "年药力"),
    (s.estate?.history?.next ?? 0) > s.month &&
      "寒泉分出，余" + (s.estate!.history!.next - s.month) + "月",
    a.lease && "一道分念在外",
    knows(s, "guarded") && "地脉已平",
    { none: "", partner: "托付道侣", school: "归山门", student: "托付弟子" }[
      a.entrusted
    ],
  ]
    .filter(Boolean)
    .join("　");
}
