import type { State } from "../world";
import type { Page } from "./actions";

// The first expedition does double duty. Its victory opens the orbit and
// remains the preparation for the spring until the grass is refined.
export function orbitLesson(s: State) {
  const q = s.qiJourney,
    v = q.volume!;
  if (!v.flags.trial || q.preparations[0]?.[v.route] !== 3) return;
  return (
    {
      medicine: [
        "托篓时，貂爪一松，掌心才热。",
        "等爪劲散尽，再托起真气",
        "趁腕上吃劲，迎着爪力推回",
      ],
      sect: [
        "护腕上的铜铃响过两声，第二声才震到掌心。",
        "听到第二声，再转腕行气",
        "循第一声铃响，立刻转腕",
      ],
      wander: [
        "铜卫两拳齐出，只有发热的红枢里有灵力流过。",
        "随发热的那股气走",
        "循冲得更急的冷流走",
      ],
    } as const
  )[v.route];
}

export function practiceOrbit(p: Page) {
  const { s, q, f, go, add, mark } = p;
  const lesson = orbitLesson(s);
  if (!lesson) {
    // A save made in the old chamber can still leave and earn the lesson.
    add("back", "收功出山", "赢一趟历练，再来通脉", () => {
      p.clear("warm");
      go("home");
    });
    return;
  }
  if (f.warm) {
    add(
      "pass",
      "趁掌热接引",
      "六个月 · 贯通小周天",
      () => {
        q.cultivation.middle = true;
        s.qi = 120;
        go(
          "home",
          "灵息绕行一周。你隔空挪动了从前两手才搬得起的石灯。淬脉泉的水声穿过了山壁。",
          "minor-break",
        );
      },
      "",
      6,
    );
    return;
  }
  const choices = p.v.route === "medicine" ? [false, true] : [true, false];
  for (const right of choices)
    add(
      right ? "wait" : "rush",
      lesson[right ? 1 : 2],
      "误引伤一层，须静养一月",
      () => {
        if (right) {
          mark("warm");
          go("orbit", "腕间一松，暖流顺着掌纹散开。");
        } else {
          s.injury = Math.min(6, s.injury + 1);
          go(
            "home",
            "寒气撞回肘弯。静养后再试。" + lesson[0] + "历练不必重走。",
            "failure",
          );
        }
      },
    );
}

// Only settled deeds count. A bid, a recipe, a retreat or an unfinished
// puzzle never qualifies. Spending the reward does not erase what was learnt.
export function foundationLesson(s: State) {
  const { flags, shallows } = s.qiJourney.volume!;
  if (shallows?.spring?.result === "won" && shallows.sluice?.result === "won")
    return "两闸水纹相合，你能把两股逆流分道引开。";
  if (flags.win2) return "你照着裴逐风的回锋一收手，两股灵力各归一脉。";
  if (s.crafted)
    return "你想起白尾扫来时，一手护芝，一手迎击。照此行功，两股真气各归一脉。";
  if (flags.seatGuard)
    return "如同护送同门那回，你把真气分作两股，一股挡爪，一股稳住担架。";
  return "";
}

export function foundationNeed(s: State) {
  const f = s.qiJourney.volume!.flags;
  return f.blood && !f.atoned
    ? "去药庐守芝炼丹，或先去青嶂认案再争旗"
    : f.win1
      ? "再胜裴逐风，或守芝炼丹"
      : "去听松争旗，或守芝炼丹";
}
