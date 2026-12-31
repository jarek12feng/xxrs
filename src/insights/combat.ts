import { response, resonance, requiresSequence } from "./encounter";
import { affinity } from "./affinity";
import type { State } from "../world";
import type { Move, CombatArt, CombatAdjustment } from "../combat";
import {
  combatArts,
  rareRelics,
  companions,
  lostFooting,
  trialBeat,
  secretBeat,
} from "../combat";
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
  return {
    pair,
    armed,
    main: mainActive ? main : null,
    method: mainActive
      ? null
      : s.conclave.method === "still"
        ? "still"
        : "clear",
  };
}
export const gifts: Record<Gift, string> = {
  反刺: "以敌方余势反刺，敌势越足越痛",
  卸力: "大幅卸力，少削敌势",
  回气: "受损时回气，满势则吐息伤敌",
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
const schools = {
  blade: { move: "strike", name: "听松追锋", effect: "追剑，未斩尽则多受反震" },
  breath: { move: "discern", name: "归元截流", effect: "卸力并截断敌势" },
  spring: { move: "guard", name: "长春返青", effect: "护脉，撑过此击再回气" },
} as const;
type Link = ReturnType<typeof strengths>;
function schoolOf({ main, method }: Link) {
  if (method === "still")
    return {
      move: "guard",
      lead: "discern",
      name: "守神照影",
      effect: "卸劲并反刺",
    } as const;
  if (method === "clear")
    return {
      move: "discern",
      lead: "guard",
      name: "守中回澜",
      effect: "卸力并回气",
    } as const;
  return main === "blade" || main === "breath" || main === "spring"
    ? schools[main]
    : undefined;
}
export function guide(key: string, link: Link) {
  const { school, leads } = routes(key, link);
  const start = [...leads].map((m) => moves[m]).join("或");
  return {
    start,
    finish:
      school && ("lead" in school ? leads.has(school.lead) : true)
        ? ("lead" in school ? moves[school.lead] : start) +
          " → " +
          moves[school.move]
        : "",
    effect: school ? school.name + " · " + school.effect : "",
  };
}

function routes(key: string, link: Link) {
  const a = lessons[key]!;
  const leads = new Set<Move>([a.move]);
  if (link.pair) leads.add(lessons[a.pair]!.move);
  return { leads, school: link.armed ? schoolOf(link) : undefined };
}
function primedSchool(school: ReturnType<typeof schoolOf>, previous: string) {
  return school && (!("lead" in school) || previous === school.lead)
    ? school
    : undefined;
}

export function battleHint(s: State, turn: number, previous: string) {
  const key = s.qiJourney.volume?.mantra;
  if (!key) return "";
  const d = s.high?.duel;
  if (
    d &&
    !d.rival &&
    lostFooting(
      trialBeat(d.source, turn) ?? secretBeat(s.realm, d.source, turn),
      previous,
    )
  )
    return "失位，只能照原时机使正招";
  const { leads, school } = routes(key, strengths(s, key));
  const primed = turn > 0 && leads.has(previous as Move);
  const finish = primed && primedSchool(school, previous);
  if (finish) return moves[finish.move] + "破招可接" + finish.name;
  if (primed || turn % 3 === 2) return "换招破敌可借力";
  return [...leads].map((m) => moves[m]).join("或") + "引式";
}

// The lead is the actual previous move, including an art's underlying stance.
// Neither hints nor setup scores may consult a hidden response.
export function formPlan(
  s: State,
  d: Battle,
  previous: string,
  beat?: { key: string; impact: boolean; prepare: Move; answer: Move },
  foe?: string,
  kind?: string,
) {
  const key = s.qiJourney.volume?.mantra;
  if (!key || !learned(s, key)) return;
  const link = strengths(s, key);
  const { leads, school } = routes(key, link);
  const primed = d.turn > 0 && leads.has(previous as Move);
  const match = foe ? response(s, foe, kind, key) : undefined;
  const broken = lostFooting(beat, previous);
  const finish = primed && !broken ? primedSchool(school, previous) : undefined;
  const a = lessons[key]!;
  return (move: Move, art?: CombatArt) => {
    const direct = !!poised(s, d, previous, move);
    const turn = (primed || d.turn % 3 === 2) && previous !== move;
    const answered =
      beat?.impact && previous === beat.prepare && move === beat.answer;
    const weapon =
      link.armed && leads.has(move) && (previous !== move || a.tool === "bell");
    const skill = art && combatArts[art];
    const manual =
      primed &&
      skill &&
      skill.move === move &&
      ("main" in skill
        ? link.main === skill.main
        : "support" in skill && s.journey.support === skill.support);
    const joined =
      finish && (finish.move === move || (manual && "main" in skill))
        ? finish
        : undefined;
    const counter =
      match?.counters && (d.turn === 0 || (previous !== move && d.turn <= 2));
    const rooted =
      !!match?.local &&
      (answered ||
        (d.turn < 3 &&
          (beat
            ? move === (beat.impact ? beat.answer : beat.prepare)
            : previous !== move)));
    const mode =
      broken && !direct
        ? ""
        : joined
          ? joined.name
          : direct
            ? "正招"
            : manual
              ? "贯通"
              : turn
                ? "转式"
                : weapon
                  ? "御器"
                  : rooted
                    ? "借地势"
                    : counter
                      ? "拆势"
                      : answered
                        ? "借势"
                        : "";
    return {
      releaseName: mode ? a.name : "",
      releaseTool: mode && link.armed ? a.tool : undefined,
      hint:
        (mode && match?.local && (d.turn < 3 || answered) ? "本地·" : "") +
        (mode || (leads.has(move) ? "引式" : "")),
      setup:
        match?.local && beat && !beat.impact && move === beat.prepare
          ? {
              reason: "借" + a.name + "破阵",
              value: s.realm >= 2 ? 0.55 : 0.12,
            }
          : leads.has(move)
            ? { reason: "引出" + a.name, value: link.armed ? 0.055 : 0.025 }
            : undefined,
      resolve(correct: boolean) {
        if (!mode || !correct) {
          const ready = stance(s, d, move, key, link, leads.has(move));
          if (ready && match?.local && beat && move === beat.prepare) {
            ready.incoming -= s.realm >= 2 ? 24 : 4;
            ready.note += "·循痕卸力";
          }
          if (ready && match?.counters && s.realm >= 2 && leads.has(move)) {
            ready.incoming -= s.realm * 4;
            ready.note += "·先识来势";
          }
          return ready;
        }
        const effect = release(s, d, previous, move, key, link, {
          mode,
          direct,
          joined: !!joined,
          manual: !!manual,
        });
        if (match && (answered || !requiresSequence(s.realm, foe!)))
          resonance(
            effect,
            match,
            s.realm,
            d,
            !!answered,
            link.pair,
            link.armed,
          );
        return effect;
      },
    };
  };
}

function release(
  s: State,
  d: Battle,
  previous: string,
  move: Move,
  key: string,
  { pair, armed, main, method }: Link,
  {
    mode,
    direct,
    joined,
    manual,
  }: { mode: string; direct: boolean; joined: boolean; manual: boolean },
): Extract<CombatAdjustment, { phase: "exchange" }> {
  const a = lessons[key]!;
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
      if (low > 0) recovery = 4 + 3 * power;
      else damage = 3 + 2 * power;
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
      preserve = direct || joined;
      damage = preserve ? -4 : 0;
      incoming = -2 * power - (preserve ? 0 : 3);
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
  // Off-timing counters retain the gift but trade potency for flexibility.
  // A school finish commits both hands. Sword pressure still has a cost.
  if (joined) {
    const force = pair ? 1.5 : 1;
    if (main === "blade") {
      damage += 14 * force;
      incoming += 3;
    } else if (main === "breath") {
      damage += 6 * force;
      incoming -= 8 * force;
    } else if (main === "spring") {
      incoming -= 4;
      recovery += 10 * force;
    } else if (method === "clear") {
      incoming -= 6 * force;
      recovery += 5 * force;
    } else if (method === "still") {
      incoming -= 8 * force;
      damage += 5 * force;
    }
  }
  // Against a higher realm, a borrowed motion alone cannot channel
  // the full strength of an old form. Its original timing still can.
  const gap = Math.max(0, s.realm - a.realm);
  const weight =
    (direct || manual ? 1 : 1 - 0.2 * gap) *
    ([0.8, 1.15, 2.3, 3.25][s.realm] ?? 1) *
    (direct ? 1 : joined || manual || extra ? 0.85 : 0.5);
  damage = Math.round(damage * weight);
  incoming = Math.round(incoming * weight);
  recovery = Math.round(recovery * weight);
  const note = [
    a.name,
    mode,
    a.gift === "回气" && !low ? "吐息" : "",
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
function stance(
  s: State,
  d: Battle,
  move: Move,
  k: string,
  link: Link,
  leading: boolean,
): Extract<CombatAdjustment, { phase: "exchange" }> | undefined {
  if (d.turn % 3 !== 0) return;
  const a = lessons[k]!;
  const { pair, armed, main } = link;
  // Reopening requires an actual link. After the first exchange the
  // player has to pay attention to the stance's own move.
  if (d.turn && (!(pair || armed) || a.move !== move)) return;
  const [label, attack, guard, heal] = postures[a.gift];
  const factor =
    ([0.65, 1.2, 2.4, 3.6][s.realm] ?? 1) *
    (leading ? 1 + (pair ? 0.35 : 0) + (armed ? 0.35 : 0) : 1);
  const school = leading && armed && main;
  return {
    phase: "exchange",
    damage: Math.round((attack + (school === "blade" ? 2 : 0)) * factor),
    incoming: Math.round((guard - (school === "breath" ? 2 : 0)) * factor),
    recovery: Math.round((heal + (school === "spring" ? 2 : 0)) * factor),
    note:
      a.name +
      "·" +
      label +
      (leading && pair ? "·合参" : "") +
      (leading && armed ? "·" + vesselName(a.tool) : ""),
  };
}
