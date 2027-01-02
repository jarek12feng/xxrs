import { wardWaves } from "./trial";
import { moves, type Move, type CombatAdjustment } from "./types";

// A ward opens on the second exchange. The first move is a real trade:
// follow the immediate tell, or set up the answer to the ward.
// Never change a rival's authored move or the random draw.
type Pattern = readonly [string, Move, Move];
const early: Record<string, Pattern> = {
  rank: ["回锋截脉", "guard", "discern"],
  spider: ["白尾穿心", "discern", "strike"],
  snake: ["蟒尾卷泉", "discern", "guard"],
  idol: ["石臂锁门", "guard", "strike"],
  lord: ["双掌合山", "strike", "discern"],
  heron: ["横剑护炉", "guard", "discern"],
};
const foundation: Record<string, Pattern> = {
  well: ["渊啼叠镜", "guard", "discern"],
  trial: ["一笔分流", "discern", "strike"],
  fire: ["炉火倒灌", "strike", "guard"],
  estate: ["地根缠足", "guard", "strike"],
  snow: ["霜角突刺", "discern", "strike"],
  frontier: ["虎尾换风", "strike", "discern"],
  seal: ["反卷阵眼", "discern", "guard"],
  escape: ["逆潮断路", "strike", "guard"],
  gateflow: ["沉锚翻浪", "guard", "strike"],
  moon: ["双月夹影", "guard", "discern"],
  wood: ["孢根回缩", "strike", "discern"],
  pulse: ["逆脉回震", "guard", "discern"],
  flow: ["长风合流", "discern", "strike"],
};
const higher: Record<string, Pattern> = {
  crab: ["铜甲闭合", "discern", "strike"],
  shell: ["蛟尾拍印", "strike", "guard"],
  ambush: ["蜃火绞索", "discern", "guard"],
  bell: ["三钟叠响", "guard", "discern"],
  jade: ["砚山压顶", "strike", "guard"],
  sky: ["剑隙合拢", "guard", "strike"],
  etch: ["雷纹走火", "guard", "discern"],
  disk: ["鹤枪转盘", "strike", "discern"],
  twin: ["侧盘坠星", "discern", "guard"],
  frost: ["寒针透脉", "guard", "discern"],
  jadeGuard: ["蛟鳞逆起", "discern", "strike"],
  inverted: ["倒星追影", "strike", "discern"],
  bone: ["两身并剑", "discern", "guard"],
  spine: ["雷脊翻江", "guard", "strike"],
  threshold: ["拂袖断阶", "discern", "strike"],
  fourth: ["倒影追招", "guard", "discern"],
  domain: ["双岸倒转", "strike", "guard"],
  joinGuard: ["鳞甲护印", "guard", "strike"],
  soloGuard: ["双影吞印", "strike", "discern"],
};
export function secretBeat(realm: number, key: string, turn: number) {
  const pattern = (realm === 0 ? early : realm === 1 ? foundation : higher)[
    key
  ];
  if (!pattern || turn % 3 === 2) return;
  // Deep wards reverse their sequence on alternate returns. Decide from
  // the turn alone so that the lead and impact agree across reloads.
  const [sign, start, end] = pattern;
  const reversed =
    realm >= 2 &&
    (key === "domain" || Object.hasOwn(wardWaves, key)) &&
    turn % 6 >= 3;
  const [prepare, answer] = reversed ? [end, start] : [start, end];
  const name = reversed ? sign + "·逆转" : sign;
  const impact = turn % 3 === 1;
  const sequence = "先" + moves[prepare] + "再" + moves[answer];
  return {
    key,
    name,
    reversed,
    prepare,
    answer,
    impact,
    sequence,
    clue: impact
      ? name + " · " + moves[answer] + "可破"
      : name + " · " + sequence,
  };
}
// The corridor carries remaining health into the dais. The trial punishes
// lost tempo, while the pulse hits through a hasty defence.
const hazards: Partial<
  Record<string, readonly [number, number, number, number]>
> = {
  // preparation cover, counter damage, missed damage, backlash
  rank: [12, 23, 14, 26],
  spider: [17, 22, 12, 22],
  idol: [8, 14, 9, 18],
  lord: [19, 18, 7, 15],
  trial: [12, 22, 12, 21],
  pulse: [9, 16, 16, 36],
  domain: [16, 46, 22, 43],
  fourth: [21, 60, 27, 51],
};

// A rehearsed lead weighs the visible counter and backlash against the
// current trade. The shared policy still prefers a safe finishing blow.
export function practicedSetup(beat: ReturnType<typeof secretBeat>, hp: number, enemy: number) {
  if (!beat || beat.impact) return;
  const hazard = hazards[beat.key];
  if (!hazard) return;
  const [, counter, loss, backlash] = hazard;
  return {
    reason: "演练过" + beat.name,
    value: (counter + loss) / enemy + backlash / (2 * hp),
  };
}

function expeditionStrain(realm: number, reversed: boolean) {
  return (realm === 2 ? 28 : 51) + (reversed ? (realm === 2 ? 17 : 35) : 0);
}

// Value only the published backlash avoided next turn. As in styleScore,
// losing a fraction of our own vigor costs half that fraction in the score.
export function expeditionSetup(
  beat: ReturnType<typeof secretBeat>,
  realm: number,
  maxVigor: number,
) {
  if (!beat || beat.impact || realm < 2 || hazards[beat.key]) return;
  return {
    reason: "蓄势应对" + beat.name,
    value: expeditionStrain(realm, beat.reversed) / (2 * maxVigor),
  };
}

export function breakWard(
  beat: ReturnType<typeof secretBeat>,
  realm: number,
  previous: string,
  move: Move,
  expedition = false,
): Extract<CombatAdjustment, { phase: "exchange" }> | undefined {
  if (!beat) return;
  const hazard = hazards[beat.key];
  if (!beat.impact) {
    const cover =
      hazard?.[0] ?? (expedition && realm >= 2 ? (realm === 2 ? 5 : 9) : 0);
    if (cover && beat.prepare === move)
      return {
        phase: "exchange",
        damage: 0,
        incoming: -cover,
        note: beat.name + "·蓄势卸力",
      };
    return;
  }
  if (hazard) {
    const [, counter, loss, backlash] = hazard;
    const hit = beat.answer === move;
    const clean = hit && previous === beat.prepare;
    return {
      phase: "exchange",
      damage: clean ? counter : -loss,
      recovery: clean && beat.key === "lord" ? 10 : 0,
      incoming: clean ? -counter : backlash + (hit ? 0 : 6),
      note:
        beat.name +
        (clean
          ? beat.key === "lord"
            ? "·借力回气"
            : beat.key === "rank" ? "·截断回锋" : beat.key === "spider" ? "·击退白尾" : "·破阵反震"
          : hit
            ? "·余劲透体"
            : "·失守"),
    };
  }
  // A proper lead absorbs the extra expedition backlash even when the
  // player misreads the follow-up. The ordinary miss still applies below.
  if (expedition && realm >= 2 && previous !== beat.prepare) {
    const late = move === beat.answer;
    const strain = expeditionStrain(realm, beat.reversed);
    return {
      phase: "exchange",
      damage: late ? -10 : -22,
      incoming: late ? strain : strain + 16,
      note: beat.name + (late ? "·未蓄势，余劲入脉" : "·失守反震"),
    };
  }
  const scale = realm === 0 ? 1 : realm === 1 ? 2 : 4;
  const ready = beat.prepare === previous;
  const hit = beat.answer === move;
  return {
    phase: "exchange",
    damage: scale * (hit ? (ready ? 5 : -2) : -5),
    incoming: scale * (hit ? (ready ? -4 : 2) : 6),
    note: beat.name + (hit ? (ready ? "·破阵反震" : "·仓促挡下") : "·失守"),
  };
}
