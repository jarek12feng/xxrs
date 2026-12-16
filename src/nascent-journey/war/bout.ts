import { flagBearer } from "./flag";
import type { State } from "../../world";
import { readiness, tacticalPreview } from "../../combat/game";
import { resolveTurn, type Move } from "../../combat";
import { result } from "../../conclave/old-debt/record";
import { hasMirror } from "../../conclave/old-debt/mirror";
import { pressure, answerPressure } from "./pressure";
import { fronts, occupied, spoils, type Field } from "./record";

export const masterArt = "characters/market-steward";
export const moves = {
  guard: "warGuard",
  strike: "warStrike",
  discern: "warRead",
} as const;
export const rounds = (field: Field) => (field === "siege" ? 8 : 6);
const tide = ["guard", "discern", "strike"] as const;
const frost = ["discern", "strike", "guard"] as const;
const master = [
  "strike",
  "guard",
  "discern",
  "guard",
  "strike",
  "discern",
] as const;
export function opponent(s: State, field: Field) {
  const w = s.nascentJourney.war!;
  const base = { realm: 3 as const, stage: 0 };
  if (field === "he") {
    const mark = result(s),
      boost =
        (hasMirror(s) ? 24 : 0) +
        (mark === "lost" || mark === "passed" ? 18 : 0);
    return {
      ...base,
      name: "贺崇",
      art: "secret-pact/he-chong-combat",
      hp: (w.north === "first" ? 376 : w.north === "late" ? 274 : 336) + boost,
      attack: w.north === "first" ? 71 : w.north === "late" ? 59 : 66,
      pattern: hasMirror(s) ? frost : tide,
    };
  }
  const feud =
    w.feud === "ambush" ||
    w.feud === "slain" ||
    ["contest", "intercept"].includes(s.conclave.rival?.answer ?? "") ||
    s.ties?.loss?.cause === "betray";
  const strength = w.side === "force" ? -20 : w.side === "league" ? -10 : 0;
  if (field === "siege") {
    const reserves = 5 - spoils(w).length;
    return {
      ...base,
      name: "沈渡虚",
      art: masterArt,
      hp: 408 + reserves * 24 + strength + (feud ? 20 : 0),
      attack: 67 + reserves * 2,
      pattern: master,
    };
  }
  const ice = fronts[field].sect === "照霜门";
  const fort = occupied(w, field, s.month);
  const guard =
    (field === "furnace" && w.scout !== undefined ? -24 : 0) +
    (!ice && feud ? 22 : 0) +
    (fort ? 52 : 0) +
    (w.losses[field] ? 14 : 0);
  return {
    ...base,
    name: ice ? "纪闻霜" : "顾沧遥",
    art: ice ? "conclave/ji-wenshuang-v1" : "conclave/gu-cangyao-v1",
    hp: 302 + guard + strength,
    attack: fort ? 68 : 62,
    pattern: ice ? frost : tide,
  };
}
export function foe(s: State, field: Field, power = readiness(s, 1)) {
  const base = opponent(s, field);
  const f = s.nascentJourney.war?.fight;
  if (f?.field !== field) return { ...base, pressure: undefined };
  const b = f.battle;
  const current = pressure(
    s,
    field,
    b,
    power.hp,
    base.hp,
    base.pattern[b.turn % base.pattern.length]!,
  );
  return { ...base, pattern: [current.response], pressure: current };
}
export function warPosition(s: State) {
  const f = s.nascentJourney.war?.fight;
  if (!f) return;
  const power = readiness(s, 1);
  return { power, enemy: foe(s, f.field, power) };
}
export function warTell(s: State, position = warPosition(s)) {
  const f = s.nascentJourney.war!.fight!,
    enemy = position!.enemy,
    t = f.battle.turn;
  const flag =
    t === 0 && f.field === "siege"
      ? flagBearer(s.nascentJourney.war, s.month)
      : undefined;

  return (
    (t === 0 && f.fair === false
      ? "苏婉宁「贺崇，脚下！」"
      : flag
        ? flag.name + "「" + flag.call + "」"
        : "") +
    (f.field === "he" && hasMirror(s) && t === 0
      ? "沉月台那面镜子已嵌进他的掌心。"
      : "") +
    enemy.pressure!.sign
  );
}
export function warRound(s: State, move: Move, position = warPosition(s)) {
  const w = s.nascentJourney.war,
    f = w?.fight;
  if (!w || !f || !position) return null;
  const b = f.battle,
    field = f.field;
  const adjustments: {
    phase: "exchange";
    damage: number;
    incoming: number;
    note: string;
  }[] = [];
  const shift = (damage: number, incoming: number, note: string) =>
    adjustments.push({ phase: "exchange", damage, incoming, note });
  if (field === "he") {
    if (f.fair === false && b.turn === 0) shift(62, -16, "你抢先发动潮阵。");
    if (result(s) === "won" && b.turn === 0 && f.fair !== true)
      shift(20, -6, "归潮铜符截住余波。");
    if (hasMirror(s) && move === "discern")
      shift(8, -4, "你看见了镜背的暗线。");
  } else {
    if (field === "siege" && w.scout !== undefined && b.turn === 0)
      shift(0, -12, "青旗拨开了第一股暗潮。");
    if (w.side === "force") shift(8, 3, "强攻透阵，也要承受反冲。");
    if (w.side === "house" && move === "guard")
      shift(0, -9, "本门弟子托住后阵。");
    if (w.side === "league" && b.turn === 0)
      shift(18, -12, "七家小宗先断外围。");
    if (field === "siege" && w.claims.gate && move === "guard")
      shift(0, -16, "神石撑起阵脚。");
    if (field === "siege" && w.claims.valley) shift(0, -4, "药谷灵脉护体。");
    if (field === "siege" && w.claims.trialBank && move === "discern")
      shift(18, -5, "雷髓照出真身。");
    if (field === "siege" && w.claims.furnace && move === "strike")
      shift(20, 0, "源晶撕开界膜。");
  }
  const { pressure: current, ...encounter } = position.enemy;
  const reaction = answerPressure(current!, move, b.turn);
  if (reaction) shift(reaction.damage, reaction.incoming, reaction.note);
  const preview = tacticalPreview(s, {
    battle: b,
    power: position.power,
    encounter,
    move,
    effect: "none",
    useHerbs: false,
    adjustments,
  })!;
  const round = resolveTurn(b, preview, {
    turnLimit: rounds(field),
    resolution: "journey",
  });
  const finish = round.outcome === "win" && move !== current!.response;
  return { ...round, reaction: finish ? "" : (reaction?.note ?? "") };
}
