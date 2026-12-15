import type { State } from "../../world";
import { combatUnit, type Move } from "../../combat";
import { keeper, type Keeper } from "./bell";

const unit = combatUnit(2);
const undertow = 5;
const arts = {
  player: { name: "截潮真诀", power: 8, deep: "strike", outer: "discern" },
  both: { name: "截流步", power: 5, deep: "guard", outer: "guard" },
  he: { name: "听澜回响", power: 4, deep: "guard", outer: "guard" },
} as const;
export function bellRule(k: Keeper) {
  const a = arts[k];
  return (
    a.name +
    " · 照神阵枢第二合辨影，第三合" +
    (a.deep === "strike" ? "反击" : "守势") +
    "。离照外阵" +
    (a.outer === "discern" ? "首合辨影，次合反击" : "第二合守势，第三合反击") +
    "。各额外造成 " +
    a.power * unit +
    " 点伤害，每战一次。"
  );
}
export function bellWarning(s: State) {
  const b = s.conclave.bell;
  if (!b) return "";
  if (b.choice) return " · " + bellRule(keeper(s));
  return (
    " · 破阵后石龛封闭。" +
    (keeper(s) === "he"
      ? "贺崇留下截潮暗劲，第三合不守势将多承伤 " + undertow * unit + "。"
      : "尚未参悟符纹。")
  );
}
export function deepBell(s: State, move: Move) {
  const b = s.conclave.bell,
    d = s.conclave.duel;
  if (!b || d?.kind !== "vault" || d.index !== 1 || d.turn !== 2) return;
  const k = keeper(s),
    a = arts[k];
  if (!b.choice) {
    if (k === "he" && move !== "guard")
      return {
        damage: 0,
        incoming: undertow,
        note: "截潮劲逆冲，承伤 +" + undertow + "。",
      };
    return;
  }
  if (d.effect === "discern" && move === a.deep)
    return {
      damage: a.power,
      incoming: 0,
      note: a.name + "借阵枢回声，伤害 +" + a.power + "。",
    };
}
export function deepTell(s: State) {
  const b = s.conclave.bell,
    d = s.conclave.duel;
  if (!b || d?.kind !== "vault" || d.index !== 1 || d.turn !== 2) return "";
  if (!b.choice)
    return keeper(s) === "he"
      ? "石缝里还藏着贺崇的截潮劲，迎面一浪已压到胸口。"
      : "";
  if (d.effect !== "discern") return "";
  return arts[keeper(s)].deep === "strike"
    ? "铜符锋芒一闪，潮头露出断处。"
    : "珠中回响未尽，收势可借阵压回震。";
}
export function outerEcho(s: State, move: Move) {
  const d = s.lizhao.duel;
  if (!s.conclave.bell?.choice || d?.kind !== "outer" || move !== "strike")
    return null;
  const a = arts[keeper(s)];
  if (d.effect !== a.outer || d.turn !== (a.outer === "discern" ? 1 : 2))
    return null;
  const bonus = a.power * (d.combatScale ?? 1);
  return { bonus, note: a.name + "顺势入枢，伤害 +" + bonus + "。" };
}
