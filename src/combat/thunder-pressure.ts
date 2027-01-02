import type { CombatAdjustment, Move } from "./types";
import type { trialBeat } from "./trial";

// The three bolts hide their core until impact. Ordinary counters can
// blunt the blow, but cannot discharge the lightning through its true side.
const bolts = {
  storm1: {
    prepare: "先用守势护丹心",
    target: "截丹气外泄的一纹",
    miss: "丹气倒灌",
    hold: "丹壳藏雷",
  },
  storm2: {
    prepare: "先用反击逼影",
    target: "截踏水起纹的真身",
    miss: "虚影夺神",
    hold: "雷藏影中",
  },
  storm3: {
    prepare: "先凝神辨影",
    target: "挑松动的锁扣",
    miss: "雷锁缚婴",
    hold: "雷锁护心",
  },
};

type BoltKey = keyof typeof bolts;

function isBolt(key: string): key is BoltKey {
  return Object.hasOwn(bolts, key);
}

export function thunderLesson(key: BoltKey) {
  const bolt = bolts[key];
  return bolt.prepare + "，再" + bolt.target;
}

export function thunderPressure(
  key: string,
  beat: ReturnType<typeof trialBeat>,
  duel: { turn: number; effect: string; enemy: number; maxEnemy?: number },
) {
  if (!isBolt(key)) return;
  const bolt = bolts[key];
  const ready = beat?.impact && duel.effect === beat.prepare;
  const fading = duel.enemy * 3 < (duel.maxEnemy ?? duel.enemy);
  const charged = duel.turn > 0 && !fading;
  const lesson = thunderLesson(key);
  return {
    lesson,
    miss: bolt.miss,
    tell: !beat
      ? fading
        ? "雷势已衰，趁势追击"
        : "余雷护心，下合" + bolt.prepare
      : !beat.impact
        ? lesson
        : ready
          ? bolt.target + " · 截错会反噬"
          : "失了先手，只能卸雷 · 下回" + bolt.prepare,
    // The opening strike can crack the shell, but not kill the whole
    // wave. Until it drops below one third, the returning ward absorbs
    // follow-ups. A true intercept or a well-aimed relic bypasses it.
    resolve(
      move: Move,
      aimed: boolean | undefined,
    ): CombatAdjustment | undefined {
      if (!beat?.impact)
        return fading
          ? undefined
          : {
              phase: "exchange",
              damage: 0,
              incoming: 0,
              damageLimit: charged ? 0.07 : 0.42,
              note: bolt.hold,
            };
      if (ready && aimed) return;
      const missed = aimed === false;
      const parried = !missed && move === beat.answer;
      return {
        phase: "exchange",
        damage: 0,
        penetration: parried ? 0.12 : 0.06,
        damageLimit: 0.05,
        incoming: parried ? 52 : 62,
        note: missed
          ? bolt.miss
          : parried
            ? "只卸正招·余雷入体"
            : bolt.miss + "·失守",
      };
    },
  };
}
