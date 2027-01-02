import type { State } from "../world";
import { orbitLesson } from "./breakthrough";
import { qiCap } from "../progression/caps";
import { meetingNow } from "../relationships/visits/meetings";

// Keep every short sitting (including the old calendar breaks) intact. The
// player may group them, but each is still a separate, saved volume command.
export function sitting(s: State, month = s.month, qi = s.qi) {
  const rate = s.journey.main === "spring" ? 3 : 2;
  const until =
    [3, 12, 24, 117, 120, 204, 237, 240].find((m) => month < m) ?? Infinity;
  const remaining = qiCap(s) - qi;
  const months = Math.min(16, Math.ceil(remaining / rate), until - month);
  return { months, gain: Math.min(remaining, months * rate) };
}

function nextGoal(s: State) {
  const q = s.qiJourney;
  if (!q.cultivation.middle) return { target: qiCap(s), name: "小周天", ready: orbitLesson(s) ? "可通小周天" : "出山历练，胜后通脉" };
  if (q.gates === 0) return { target: 120, name: "炼气中期", ready: "炼气中期" };
  if (q.gates === 1) return { target: 240, name: "炼气后期", ready: "炼气后期" };
  return { target: qiCap(s), name: "炼气圆满", ready: "炼气圆满" };
}

export function sittingGoal(s: State) {
  if (s.realm || s.qiJourney.essence || s.qiJourney.volume?.scene !== "home") return "";
  const { target, name, ready } = nextGoal(s);
  return s.qi < target ? "距" + name + "还差 " + (target - s.qi) : ready;
}

export function retreatPlan(s: State) {
  const q = s.qiJourney,
    v = q.volume;
  if (
    !v ||
    v.scene !== "home" ||
    s.realm ||
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.injury ||
    !v.flags.trained ||
    q.essence
  )
    return;
  const f = v.flags,
    e = v.economy;
  const {target, ready:goal} = nextGoal(s);
  if (s.qi >= target) return;
  let month = s.month,
    qi = s.qi,
    count = 0;
  const stops = [
    [f.invited && !f.met && 117, "青石之约"],
    [!f.tome && e.vault && e.vault - 1, "严策登台"],
    [!f.tome && e.vault && 204, "末船离岸"],
    [!f.race && 237, "北坡采芝"],
    [f.crop && v.date, "玉髓芝熟"],
    [(f.sworn || f.gift || f.repaid) && v.deadline, "陆迟的丹期"],
    [e.bookSale && e.bookSale - 1, "原札转卖"],
    [e.north === "shop" && e.ready, "药行开炉"],
    [e.north === "shop" && e.ready + 17, "封瓶落槌"],
    [e.exit, "陆迟启程"],
    [e.swallow && e.swallow - 1, "严策服丹"],
  ] as const;
  let limit = Infinity,
    reason = "";
  for (const [at, name] of stops) {
    if (at && at >= month && at < limit) {
      limit = at;
      reason = name;
    }
  }
  while (qi < target) {
    const next = sitting(s, month, qi);
    if (!next.months || month + next.months > limit) break;
    month += next.months;
    qi += next.gain;
    count++;
    if ([3, 12, 24].includes(month) && s.story.stage !== "resolved") break;
  }
  if (!count) return;
  return {
    count,
    month,
    qi,
    text: qi >= target ? (target === 119 ? "闭关至通脉前" : "闭关至" + goal) : "闭关至第" + month + "月",
    hint:
      "至多 " +
      (month - s.month) +
      " 月 · 修至 " +
      qi +
      (qi < target && reason ? " · 留意" + reason : "") +
      " · 遇事出关",
  };
}

export function retreatInterrupted(before: State, after: State) {
  const old = before.qiJourney.volume!,
    v = after.qiJourney.volume;
  return (
    !v ||
    before.life !== after.life ||
    v.step !== old.step + 1 ||
    v.scene !== "home" ||
    after.month <= before.month ||
    (!old.flags.water && !!v.flags.water) ||
    old.flags.studyAway !== v.flags.studyAway ||
    old.flags.report !== v.flags.report ||
    old.flags.fail !== v.flags.fail ||
    old.economy.exit !== v.economy.exit ||
    old.economy.north !== v.economy.north ||
    meetingNow(before)?.at !== meetingNow(after)?.at
  );
}
