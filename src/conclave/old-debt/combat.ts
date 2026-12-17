import { hasMirror, mirrorThunder, mirrorWarning } from "./mirror";
import type { State } from "../../world";
import { combatUnit, type Move } from "../../combat";
import { keptOrder } from "../../lizhao/aman/pilot";
import { bindsLightning, doubled, oldGrudge, result } from "./record";
import { returnCord } from "./return-cord";

export const solo = 6,
  shared = 3;
const pressure = (s: State, when?: number) => (doubled(s, when) ? 9 : 6);
const unit = combatUnit(2);
export function tideCost(s: State, when?: number) {
  const outcome = result(s);
  return outcome === "shared"
    ? -shared
    : outcome === "won"
      ? -solo
      : pressure(s, when);
}
export function fightWarning(s: State, when?: number) {
  if (s.conclave.depth) return "";
  const mirror = mirrorWarning(s);
  if (!s.conclave.rival && (s.conclave.location === "vault" || !oldGrudge(s)))
    return mirror ? " · " + mirror : "";
  const cord = returnCord(s);
  const n = tideCost(s, when) * unit;
  return (
    " · " +
    (!result(s) ? "直接开战，贺崇将带走铜符，独得深殿真诀。" : "") +
    "守珠傀儡首合承伤" +
    (n > 0 ? " +" : "最多减 ") +
    Math.abs(n) +
    (mirror ? "。" + mirror : "") +
    (cord ? " · 第三合贺崇会从侧岸抛缆" : "") +
    (cord?.art ? "，留神第四合的变招" : "")
  );
}
export function tideEffect(s: State) {
  const d = s.conclave.duel;
  if (!s.conclave.rival || d?.kind !== "vault" || d.index !== 0 || d.turn !== 0)
    return [];
  const incoming = tideCost(s);
  return [
    {
      phase: "exchange" as const,
      damage: 0,
      incoming,
      note:
        incoming > 0
          ? "贺崇借符引走平潮，余浪倒卷。"
          : "分潮符将浪头引向侧壁。",
    },
  ];
}
const ward = 5;
export const wardBonus = ward * unit;
export const wardRule = (self: boolean, both = false, mirror = false) =>
  "正式天劫第一重首合" +
  (self ? "辨势导雷" : both ? "护体或辨势" : "护体承雷") +
  "，额外削雷 " +
  (wardBonus + (mirror && !self ? mirrorThunder * unit : 0)) +
  "。";
export function wardEffect(s: State, move: Move) {
  const b = s.nascentSoul.thunder.battle,
    answer = s.conclave.rival?.answer;
  if (
    answer === "refuse" &&
    b?.kind === "tribulation" &&
    b.wave === 0 &&
    b.turn === 0
  ) {
    if (s.ties?.clash === "defend")
      return [
        {
          phase: "exchange" as const,
          damage: move === "guard" ? 4 : 0,
          incoming: move === "guard" ? 0 : 4,
          note:
            move === "guard"
              ? "护阵接住越界的雷光，削雷 +4。"
              : "越界雷纹直入胸口，承伤 +4。",
        },
      ];
    if (s.ties?.clash === "betray")
      return [
        {
          phase: "exchange" as const,
          damage: 5,
          incoming: 5,
          note: "阳符强引两台劫雷，削雷 +5，承伤 +5。",
        },
      ];
  }
  if (bindsLightning(answer) && b?.kind === "tribulation" && b.turn === 0) {
    const read = move === "discern";
    const force = hasMirror(s) ? 3 + mirrorThunder : 3;
    return [
      {
        phase: "exchange" as const,
        damage: 0,
        incoming: read ? 0 : force,
        note: read
          ? answer === "intercept"
            ? "你辨出回流，避过越界雷纹的反冲。"
            : "贺崇翻转阴纹，你辨出回流，两道符光擦身而过。"
          : (answer === "intercept"
              ? "贺崇已撤印，越界的阳符卷回余雷"
              : hasMirror(s)
                ? "贺崇举起镜心，两道阴纹同时压下"
                : "贺崇从对岸压下阴纹") +
            "，劫火倒卷，承伤 +" +
            force +
            "。",
      },
    ];
  }
  const shield = answer === "witness" || answer === "boundary";
  const secondRing = shield && move === "discern" && keptOrder(s);
  if (
    !answer ||
    answer === "petition" ||
    answer === "refuse" ||
    (!secondRing && move !== (shield ? "guard" : "discern")) ||
    b?.kind !== "tribulation" ||
    b.wave !== 0 ||
    b.turn !== 0
  )
    return [];
  return [
    {
      phase: "exchange" as const,
      damage: ward + (shield && hasMirror(s) ? mirrorThunder : 0),
      incoming: 0,
      note:
        answer === "boundary"
          ? (secondRing ? "你辨出第二环的落处" : "两宗界印相抵") +
            "，削雷 +" +
            (ward + (hasMirror(s) ? mirrorThunder : 0)) +
            "。"
          : answer === "witness" && hasMirror(s)
            ? "贺崇翻过镜心，替你接走第二道雷光，削雷 +" +
              (ward + mirrorThunder) +
              "。"
            : secondRing
              ? "贺崇右手扣住第二环，引走余雷，削雷 +" + ward + "。"
              : answer === "witness"
                ? "贺崇拽紧外桩，青霆被撕下一角，削雷 +" + ward + "。"
                : "你反转铜符的走向，余雷沿旧槽泄去，削雷 +" + ward + "。",
    },
  ];
}
