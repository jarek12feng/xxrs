import { learnedForm, signNames } from "./field-forms";
import { moves, type Move, type CombatAdjustment } from "./types";
import type { ArtContext } from "./arts";
import type { Ascendant } from "./ascendant";
import type { vesselEcho } from "./build-plan";

// The warning precedes the impact by a full turn. These are authored tells,
// not a peek at the next random draw. A finishing blow can still cut it short.
const rhythms: Record<string, readonly [string, Move, Move]> = {
  seals: ["六印合围", "discern", "strike"],
  test: ["青雷贯顶", "guard", "strike"],
  storm1: ["丹纹张开", "guard", "strike"],
  storm2: ["虚雷入心", "strike", "discern"],
  storm3: ["雷锁收紧", "discern", "guard"],
  testSky: ["界隙合拢", "discern", "strike"],
  split: ["界隙合拢", "discern", "strike"],
  protect: ["万念倒灌", "strike", "guard"],
  mark: ["双星易位", "guard", "discern"],
};
export function trialBeat(key: string, turn: number) {
  const rhythm = rhythms[key];
  if (!rhythm || turn % 3 === 2) return;
  const [name, prepare, answer] = rhythm;
  const impact = turn % 3 === 1;
  const sequence = name + " · 先" + moves[prepare] + "再" + moves[answer];
  return {
    key,
    prepare,
    answer,
    impact,
    name,
    sequence,
    clue: impact ? name + " · " + moves[answer] + "可破" : "下合" + sequence,
  };
}

export function trialExchange(
  beat: ReturnType<typeof trialBeat>,
  previous: string,
  move: Move,
  echo: ReturnType<typeof vesselEcho>,
  focus: number,
  relic?: Ascendant | null,
): CombatAdjustment | undefined {
  if (!beat) return;
  const final = ["split", "protect", "mark", "testSky"].includes(beat.key);
  if (!beat.impact) {
    if (final && beat.prepare === move)
      return {
        phase: "exchange",
        damage: 0,
        incoming: -19,
        note: beat.name + "·抢占阵位",
      };
    return;
  }
  const shift = (
    note: string,
    damage: number,
    incoming: number,
  ): CombatAdjustment => ({ phase: "exchange", damage, incoming, note });
  if (move !== beat.answer) {
    if (beat.key === "storm1") return shift("丹裂反震·失守", -32, 27);
    if (beat.key === "storm2") return shift("错认虚身·失守", -24, 35);
    if (beat.key === "storm3") return shift("雷锁缠身·失守", -14, 43);
    return final
      ? shift(beat.name + "·界力反噬", -40, 61)
      : shift(beat.name + "·失守", -14, 27);
  }
  if (previous === beat.prepare) {
    if (relic === "jade" && move === "guard")
      return shift("山河砚封雷", 28, -30);
    if (relic === "sky" && move === "strike")
      return shift("太虚梭贯隙", 52, -14);
    return final
      ? shift(beat.name + "·反制", 43, -27)
      : shift(beat.name + "·反制", 24, -14);
  }
  if (echo === "seal" || (relic === "jade" && move === "guard"))
    return shift(
      relic === "jade" && move === "guard" ? "山河砚镇关" : "镇潮印承劫",
      6,
      -22,
    );
  if (relic === "sky" && move === "strike") return shift("太虚梭破界", 35, -4);
  if (echo === "pearl" && move === "discern")
    return shift("定神珠辨虚雷", 12, -12);
  if (focus) return shift("循推演避锋", 0, -5);
  if (final) return shift(beat.name + "·界力未散", -23, 41);
  return shift("仓促接招", 0, 12);
}

// The same visible one-turn warning is available to manual and automatic play.
export function trialSetup(
  beat: ReturnType<typeof trialBeat>,
  c: ArtContext,
  move: Move,
) {
  if (beat && !beat.impact && beat.prepare === move)
    return {
      reason: "预备" + beat.name,
      value: c.main === "spring" ? 0.14 : 0.1,
    };
}

// The drifting current is independent of the enemy stance. Read the existing
// roll, never draw on inspection. Both gambits commit the same setup stance.
export type Channel = "gatherFlow" | "ventFlow";
export function trialCurrent(beat: ReturnType<typeof trialBeat>, roll: number) {
  if (!beat || beat.impact) return;
  const scatter = roll < 50;
  return {
    move: beat.prepare,
    tell: scatter ? "灵息四散" : "灵息内涌",
    answer: scatter ? ("gatherFlow" as const) : ("ventFlow" as const),
  };
}

export function channelExchange(
  current: NonNullable<ReturnType<typeof trialCurrent>>,
  choice: Channel | undefined,
  school: string | null,
  exposed: boolean,
): CombatAdjustment | undefined {
  const shift = (
    note: string,
    damage: number,
    incoming: number,
    recovery = 0,
  ): CombatAdjustment => ({
    phase: "exchange",
    note,
    damage,
    incoming,
    recovery,
  });
  if (!choice) return exposed ? shift("逆流穿脉", -36, 36) : undefined;
  if (choice !== current.answer)
    return shift(
      current.answer === "gatherFlow" ? "气散难继" : "逆流冲心",
      -28,
      40,
    );
  if (school === "blade") return shift("听松斩流", 86, -25);
  if (school === "breath") return shift("归元引流", 50, -49, 7);
  if (school === "spring") return shift("长春润脉", 30, -26, 28);
  return shift("顺脉导流", 44, -35);
}

// A second beat can be spent on a risky resonance instead of an ordinary
// counter. It is a distinct wager, not a free cast of the corresponding art.
// The actual equipped tool, active school and observed trace must all match.
export function thunderForm(beat: ReturnType<typeof trialBeat>, c: ArtContext) {
  if (
    !beat?.impact ||
    !beat.key.startsWith("storm") ||
    c.previous !== beat.prepare ||
    !c.mainActive
  )
    return;
  const tool = c.tools.find((t) => t === "sword" || t === "vial");
  if (!tool) return;
  const form = learnedForm(c.main, tool, c.insight);
  if (!form) return;
  const depth = c.insight?.[form.sign] ?? 1;
  const sword = tool === "sword";
  const name = "借雷入" + (sword ? "剑" : "瓶") + " · " + form.name;
  const note = signNames[form.sign] + (sword ? "贯雷" : "纳雷");
  const adjustment: CombatAdjustment = {
    phase: "exchange",
    damage: (sword ? 44 : 12) + 6 * depth,
    incoming: sword ? 21 : 14,
    recovery: sword ? 0 : 20 + 4 * depth,
    note,
  };
  return {
    name,
    adjustment,
    move: beat.answer,
    hint: sword ? "引雷重斩，未斩断便受反震" : "先受反震，双方仍在才能化雷回气",
  };
}

// The impact roll is already in the save. The two signs are public, even
// with motion disabled. Never preview either result before the wager.
export function thunderFork(key: string, roll: number) {
  const left = roll < 50;
  const side = left ? "左" : "右";
  const other = left ? "右" : "左";
  const evidence =
    key === "storm1"
      ? {
          part: "纹",
          tell: other + "纹流向丹心，" + side + "纹渗出金光",
          rule: "循外泄的丹气",
        }
      : key === "storm2"
        ? {
            part: "影",
            tell: side + "影脚下泛起涟漪，" + other + "影踏水无痕",
            rule: "真身能惊动水面",
          }
        : {
            part: "锁",
            tell: other + "锁绷直，" + side + "锁垂下半寸",
            rule: "挑松扣，别硬扯",
          };
  return { ...evidence, left };
}

// A third exchange settles the two preceding stances. The returning force
// is public and independent of the opponent's concealed ordinary attack.
export const wardWaves: Record<string, [string, Move]> = {
  jade: ["砚山坠石", "strike"],
  sky: ["虚空折剑", "discern"],
  etch: ["雷纹回窜", "guard"],
  disk: ["两轨相切", "guard"],
  twin: ["侧盘脱轴", "strike"],
  frost: ["寒气封脉", "strike"],
  jadeGuard: ["灵虺沉水", "guard"],
  inverted: ["星影落空", "guard"],
  bone: ["界骨倒刺", "strike"],
  spine: ["雷脊复起", "discern"],
  threshold: ["旧阶坍塌", "guard"],
  joinGuard: ["双印震颤", "discern"],
  soloGuard: ["余影复生", "guard"],
};
const backwash: Record<string, [string, Move]> = {
  ...wardWaves,
  seals: ["六印回震", "guard"],
  domain: ["双岸雷光相撞", "discern"],
  split: ["界隙反卷", "guard"],
  testSky: ["界隙反卷", "guard"],
  protect: ["离念缠身", "discern"],
  mark: ["星位下坠", "strike"],
};
export function lostFooting(
  beat:
    | Pick<
        NonNullable<ReturnType<typeof trialBeat>>,
        "key" | "impact" | "prepare"
      >
    | undefined,
  previous: string,
) {
  return (
    !!beat?.impact &&
    Object.hasOwn(backwash, beat.key) &&
    previous !== beat.prepare
  );
}
export function returningWave(key: string, turn: number) {
  if (turn % 3 !== 2 || !Object.hasOwn(backwash, key)) return;
  const [name, first] = backwash[key]!;
  const next = {
    guard: "discern",
    discern: "strike",
    strike: "guard",
  } as const;
  const cycle = Math.floor(turn / 3) % 3;
  const move =
    cycle === 0 ? first : cycle === 1 ? next[first] : next[next[first]];
  return { key, name, move, clue: name + " · " + moves[move] + "可散余劲" };
}
export function settleWave(
  wave: NonNullable<ReturnType<typeof returningWave>>,
  previous: string,
  move: Move,
  focus: number,
): Extract<CombatAdjustment, { phase: "exchange" }> {
  const seal = wave.key === "seals";
  if (move === wave.move)
    return {
      phase: "exchange",
      damage: seal ? 22 : 8,
      incoming: -18,
      note: wave.name + "·化去余劲",
    };
  const repeated = move === previous;
  return {
    phase: "exchange",
    damage: seal ? (repeated ? -7 : 0) : repeated ? -20 : -9,
    incoming: seal
      ? Math.max(0, (repeated ? 15 : 8) - Math.min(focus, 4) * 4)
      : Math.max(8, (repeated ? 76 : 58) - Math.min(focus, 4) * 9),
    note: wave.name + (repeated ? "·旧招遭反噬" : "·余劲反冲"),
  };
}

// Each wave may be spent on a stronger art instead of cancelling the
// rebound. The price is public. Ordinary damage and counters still apply.
export function rideWave(
  wave: NonNullable<ReturnType<typeof returningWave>>,
  school: ArtContext["main"] | null,
  relic: Ascendant | null | undefined,
  previous: string,
) {
  const result = (
    name: string,
    move: Move,
    hint: string,
    damage: number,
    incoming: number,
    recovery = 0,
  ) => ({
    name,
    move,
    hint,
    exchange: {
      phase: "exchange" as const,
      damage,
      incoming,
      recovery,
      note: name,
    },
  });
  if (relic === "jade" && previous !== "guard")
    return result(
      "山河砚·镇岸",
      "guard",
      "弃攻镇住两岸，卸劲并回气",
      -10,
      -56,
      22,
    );
  if (relic === "sky" && previous !== "strike")
    return result(
      "太虚梭·穿潮",
      "strike",
      "借余劲穿隙，削敌并避开反冲",
      63,
      -17,
    );
  if (school === "blade")
    return result(
      "听松·逆斩",
      "strike",
      "借余劲追剑，未斩尽会多受反震",
      85,
      22,
    );
  if (school === "spring")
    return result(
      "长春·还生",
      "guard",
      "放缓攻势，撑过此击才回气",
      -26,
      -16,
      41,
    );
  if (school === "breath")
    return result("归元·引浪", "discern", "引浪截势，本招仍须接下", 27, -30);
  return result("移念还潮", wave.move, "借劲反攻，承受余波", 50, 15);
}
