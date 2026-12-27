import { rivalUnderPressure, rivalResponses } from "../combat";
import type { CombatAdjustment, CombatArt, Move } from "../combat";
import { contestPeer } from "./peers";
import type { SectContest } from "./state";
import {planDuel} from "../combat/duel";
import {contestStyles} from "./styles";

interface Counter {
  sign: string;
  miss: string;
  broken: string;
}

// Once pressed back to the edge, Xu closes the lane you just used. Shen
// changes the direction of his return instead. No new stance needs saving.
const xu: Record<Move, Counter> = {
  guard: {
    sign: "许砚舟后脚抵住台沿，沉肩再踏一步。两道掌风挤成了一股。",
    miss: "两股劲叠在一处，直把你推过了石缝。",
    broken: "你接住头一道劲，顺势一拧，后掌落在了前臂上。",
  },
  discern: {
    sign: "许砚舟转腰扫掌，袖影还在眼前，松针已从身侧飞起。",
    miss: "你只拦住了空袖，另一掌已扫到腰间。",
    broken: "你从袖影下穿过，许砚舟的回身掌扫了个空。",
  },
  strike: {
    sign: "许砚舟一脚蹬住台沿，手掌蓄在肩后，肋下空了半尺。",
    miss: "蓄满的掌劲贴着肘底撞来，肋下的空当合上了。",
    broken: "你抢进肋下，掌风还没起，许砚舟已收肘退步。",
  },
};
const shen: Record<Move, Counter> = {
  guard: {
    sign: "沈砺已退到台边，忽将散开的剑光收在一点，剑尖直抵眉心。",
    miss: "剑锋擦过眉梢，后劲震得你立足不稳。",
    broken: "你架开剑尖，沈砺手腕一沉，第二剑没能递出。",
  },
  discern: {
    sign: "沈砺侧身出剑，剑光从左边分开，右边的松枝却齐齐一颤。",
    miss: "左边的剑光一碰就散，右袖已被挑开。",
    broken: "你贴着颤动的松枝避开实剑，余下剑影一齐散了。",
  },
  strike: {
    sign: "沈砺连退到台边，急着将剑横回胸前，剑锷还差一寸。",
    miss: "剑锷已经横在胸前，剑气顺着你的手腕追来。",
    broken: "你压住回剑，沈砺翻腕再刺，剑尖却只点到石台。",
  },
};

function stance(t: SectContest) {
  const peer = contestPeer(t);
  const d = t.duel;
  if (!peer || !d) return;
  const beat = d.turn % peer.pattern.length;
  const previous = d.effect;
  const limit = d.maxEnemy ?? peer.hp * (d.enemyScale ?? 1);
  if (
    rivalUnderPressure(d.enemy, limit) &&
    (previous === "guard" || previous === "strike" || previous === "discern")
  ) {
    if (peer.name === "许砚舟") {
      const response = rivalResponses.press[previous];
      return { response, desperate: true, ...xu[response] };
    }
    if (peer.name === "沈砺") {
      const response = rivalResponses.draw[previous];
      return { response, desperate: true, ...shen[response] };
    }
  }
  return {
    response: peer.pattern[beat]!,
    desperate: false,
    sign: peer.tells[beat]!,
    miss: peer.misses[beat]!,
    broken: "",
  };
}

export function contestPressure(t: SectContest) {
  const base = stance(t),
    d = t.duel;
  if (!base || !d) return;
  if (!d.dueling) return { ...base, plan: undefined };
  const plan = planDuel(contestStyles[t.results.length]!, {
    pools: d.dueling,
    turn: d.turn,
    previous: d.effect === "guard" || d.effect === "discern" || d.effect === "strike" ? d.effect : undefined,
    remaining: d.enemy / (d.maxEnemy ?? contestPeer(t)!.hp),
    preferred: base.response,
    cornered: base.desperate,
  });
  const { skill } = plan;
  return {
    ...base,
    plan,
    response: skill.response,
    sign: skill.sign ?? base.sign,
    miss: skill.miss ?? base.miss,
  };
}

export function contestReaction(
  pressure: NonNullable<ReturnType<typeof contestPressure>>,
  move: Move,
  art?: CombatArt,
) {
  const { response, desperate } = pressure;
  const intercept = art === "releaseEdge" && response === "guard";
  const answered = move === response || intercept;
  const feedback = !answered
    ? pressure.miss
    : intercept
      ? "你借守势横截，后劲未至，来势已断。"
      : pressure.broken;
  const adjustments: CombatAdjustment[] = [];
  if (desperate && answered) {
    // The arts themselves still apply their own multipliers and blood cost.
    adjustments.push({
      phase: "exchange",
      note: "",
      damage: response === "strike" ? 5 : 2,
      incoming: response === "guard" ? -6 : -3,
    });
  }
  return {
    intercept,
    answered,
    responses: intercept ? [response, move] : [response],
    feedback,
    adjustments,
  };
}
// The last report carries the witnessed exchange across reloads. Current
// vigor alone cannot tell whether the previous hit crossed the threshold.
export const contestDamageLead = "你化去对方 ";
export function contestLastContact(t: SectContest) {
  if (!t.duel?.turn) return "";
  const end = t.last.indexOf(contestDamageLead);
  return end > 0 ? t.last.slice(0, end) : "";
}
