import { affinity } from "./affinity";
import type { State } from "../world";
import type { Move, CombatAdjustment } from "../combat";
import { rareRelics, companions } from "../combat";
import { combatTools } from "../equipment/effects";
import { equipmentCatalog } from "../equipment/catalog";
import { techniqueCombatProfile } from "../techniques";
import {
  learned,
  lessons,
  type Gift,
  type Timing,
  type Vessel,
} from "./lessons";

const moves = { strike: "反击", guard: "守势", discern: "辨影" };
const timing: Record<Timing, string> = {
  first: "首合",
  second: "第二合",
  third: "第三合",
  hurt: "气势有损时",
  half: "气势至多一半时",
  finish: "敌势至多一半时",
  guard: "守后",
  strike: "反击后",
  discern: "辨后",
};
export function trigger(key: string) {
  const a = lessons[key]!;
  return timing[a.timing] + moves[a.move];
}
function contract(tool: Vessel) {
  return tool === "ringing"
    ? "bell"
    : tool === "frostGlass"
      ? "mirror"
      : tool === "spiritLamp"
        ? "lamp"
        : undefined;
}
export function vesselName(tool: Vessel) {
  if (tool === "case" || tool === "drum" || tool === "banner")
    return companions[tool].name;
  if (tool === "ringing" || tool === "frostGlass" || tool === "spiritLamp")
    return rareRelics[contract(tool)!].name;
  return tool === "jade"
    ? "山河砚"
    : tool === "sky"
      ? "太虚梭"
      : equipmentCatalog[tool].name;
}
export function wield(s: State, t: Vessel) {
  if (t === "case" || t === "drum" || t === "banner")
    return s.estate?.forge?.active === t;
  if (t === "ringing" || t === "frostGlass" || t === "spiritLamp")
    return s.treasures.rare?.bonded === contract(t);
  return t === "jade" || t === "sky"
    ? s.treasures.ascendant?.active === t
    : combatTools(s).includes(t);
}
export function carried(s: State, t: Vessel) {
  if (t === "case" || t === "drum" || t === "banner")
    return !!s.estate?.forge?.owned.includes(t);
  if (t === "ringing" || t === "frostGlass" || t === "spiritLamp")
    return !!s.treasures.rare?.found.includes(contract(t)!);
  if (t === "jade" || t === "sky")
    return !!s.treasures.ascendant?.won.includes(t);
  if (t === "sword" || t === "vial") return s.journey.relics[t] > 0;
  if (t === "cord" || t === "bell" || t === "mirror")
    return s.treasures.owned[t] > 0;
  return t === "tideBlade"
    ? s.itemGrowth.golden.blade === "attuned"
    : t === "tideSeal"
      ? s.outerSea.attuned
      : s.conclave.attuned;
}
export function strengths(s: State, key: string) {
  const a = lessons[key]!;
  const pair = learned(s, a.pair),
    armed = wield(s, a.tool);
  const { main, mainActive } = techniqueCombatProfile(s);
  return { pair, armed, main: mainActive ? main : null };
}
export const gifts: Record<Gift, string> = {
  反刺: "以敌方余势反刺，敌势越足越痛",
  卸力: "大幅卸力，少削敌势",
  回气: "余劲过后回气",
  追斩: "乘虚追斩，敌势越弱越痛",
  护脉: "卸力并回气",
  借劲: "气势越低，反震越强",
  舍身: "大幅增伤，也多受反震",
  留命: "守住最后一息，攻势减弱",
  截势: "削势并压低还击",
  分影: "借影分担来势，再还一击",
};
type Battle = {
  hp: number;
  maxHp?: number;
  turn: number;
  enemy: number;
  maxEnemy?: number;
};
// One prepared form. Only actual exchanges can trigger it. The timing can
// be shown before a choice without disclosing the opponent's hidden move.
export function poised(s: State, d: Battle, previous: string, move: Move) {
  const k = s.qiJourney.volume?.mantra;
  if (!k || !Object.hasOwn(lessons, k)) return;
  const a = lessons[k]!;
  if (move !== a.move) return;
  const low = d.hp * 2 <= (d.maxHp ?? d.hp);
  const ready =
    a.timing === "first"
      ? d.turn === 0
      : a.timing === "second"
        ? d.turn === 1
        : a.timing === "third"
          ? d.turn === 2
          : a.timing === "half"
            ? low
            : a.timing === "hurt"
              ? d.hp < (d.maxHp ?? d.hp)
              : a.timing === "finish"
                ? d.enemy * 2 <= (d.maxEnemy ?? d.enemy)
                : previous === a.timing;
  return ready ? k : undefined;
}
export function insightTurn(
  s: State,
  d: Battle,
  previous: string,
  move: Move,
  correct: boolean,
): Extract<CombatAdjustment, { phase: "exchange" }> | undefined {
  if (!correct) return;
  const key = poised(s, d, previous, move);
  if (!key || !learned(s, key)) return;
  const a = lessons[key]!;
  const { pair, armed, main } = strengths(s, key);
  const low = 1 - d.hp / (d.maxHp || d.hp),
    remain = d.enemy / (d.maxEnemy || d.enemy);
  // Base units, before realm scaling. A related discovery enhances the
  // technique; matching gear channels it according to the active school.
  const power = 1 + Number(pair) + Number(armed);
  let damage = 0,
    incoming = 0,
    recovery = 0,
    preserve = false;
  switch (a.gift) {
    case "反刺":
      damage = 3 + Math.ceil(remain * 4 * power);
      break;
    case "卸力":
      damage = -2;
      incoming = -5 - 4 * power;
      break;
    case "回气":
      recovery = 4 + 3 * power;
      break;
    case "追斩":
      damage = 4 + Math.ceil((1 - remain) * 5 * power);
      break;
    case "护脉":
      incoming = -2 * power;
      recovery = 3 + power;
      break;
    case "借劲":
      damage = 3 + Math.ceil(low * 5 * power);
      incoming = -power;
      break;
    case "舍身":
      damage = 7 + 5 * power;
      incoming = 4;
      break;
    case "留命":
      damage = -4;
      incoming = -2 * power;
      preserve = true;
      break;
    case "截势":
      damage = 2 + 2 * power;
      incoming = -2 * power;
      break;
    case "分影":
      damage = power;
      incoming = -3 - 2 * power;
      break;
  }
  if (armed && main === "blade") damage += 4;
  if (armed && main === "breath") incoming -= 4;
  if (armed && main === "spring") recovery += 4;
  const extra = armed
    ? affinity(a.tool, d.turn, previous, move, low, remain)
    : undefined;
  if (extra) {
    damage += extra.damage;
    incoming += extra.incoming;
    recovery += extra.recovery;
  }
  const weight = [1, 1.45, 2.3, 3.25][s.realm] ?? 1;
  damage = Math.round(damage * weight);
  incoming = Math.round(incoming * weight);
  recovery = Math.round(recovery * weight);
  const note = [
    a.name,
    pair ? "合参" + lessons[a.pair]!.name : "",
    armed ? vesselName(a.tool) : "",
    extra?.name,
  ]
    .filter(Boolean)
    .join("·");
  return { phase: "exchange", damage, incoming, recovery, preserve, note };
}

// A stance acts before the opponent's concealed intent is resolved. A full
// counter takes precedence, so a move never collects both rewards.
const postures: Record<Gift, [string, number, number, number]> = {
  反刺: ["截锋", 5, -1, 0],
  卸力: ["卸劲", -2, -7, 0],
  回气: ["吐纳", 1, -1, 5],
  追斩: ["蓄锋", 6, 0, 0],
  护脉: ["固脉", 0, -4, 3],
  借劲: ["引劲", 3, -3, 0],
  舍身: ["焚身", 9, 3, 0],
  留命: ["护心", -1, -5, 2],
  截势: ["封招", 4, -2, 0],
  分影: ["移形", 2, -5, 0],
};
export function posture(key: string) {
  return postures[lessons[key]!.gift][0];
}
export function exchangeForm(
  s: State,
  d: Battle,
  previous: string,
  move: Move,
  correct: boolean,
): ReturnType<typeof insightTurn> {
  const k = s.qiJourney.volume?.mantra;
  if (!k) return;
  const full = insightTurn(s, d, previous, move, correct);
  if (full) return full;
  if (d.turn % 3 !== 0 || !learned(s, k)) return;
  const a = lessons[k]!;
  const { pair, armed, main } = strengths(s, k);
  // Reopening requires an actual link. After the first exchange the
  // player has to pay attention to the stance's own move.
  if (d.turn && (!(pair || armed) || a.move !== move)) return;
  const [label, attack, guard, heal] = postures[a.gift];
  const factor =
    ([0.65, 1.2, 2.4, 3.6][s.realm] ?? 1) *
    (1 + (pair ? 0.35 : 0) + (armed ? 0.35 : 0));
  const school = armed && main;
  return {
    phase: "exchange",
    damage: Math.round((attack + (school === "blade" ? 2 : 0)) * factor),
    incoming: Math.round((guard - (school === "breath" ? 2 : 0)) * factor),
    recovery: Math.round((heal + (school === "spring" ? 2 : 0)) * factor),
    note:
      a.name +
      "·" +
      label +
      (pair ? "·合参" : "") +
      (armed ? "·" + vesselName(a.tool) : ""),
  };
}
