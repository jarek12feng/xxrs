import type { State } from "../world";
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
  const target =
    q.gates === 1
      ? 240
      : !q.cultivation.middle || q.gates === 2
        ? qiCap(s)
        : 120;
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
  const goal =
    target === 360
      ? "圆满"
      : target === 119
        ? "可通小周天"
        : target === 240
          ? "可探内府"
          : "可入谷";
  return {
    count,
    month,
    qi,
    text: qi >= target ? "闭关至" + goal : "闭关至第" + month + "月",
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
