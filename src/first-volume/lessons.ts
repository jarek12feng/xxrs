import { shrinePractice } from "../opening-combat/early-craft";
import type { State } from "../world";

// Only a completed preparation counts, never another foe of the same kind.
const trials = { medicine: "marten", sect: "guard", wander: "copper" } as const;

export function repeatTrial(s: State, route: keyof typeof trials) {
  const q = s.qiJourney;
  if (
    q.gates !== 1 ||
    s.qi < 240 ||
    q.volume!.flags.trial ||
    q.preparations[0]?.[route] !== 3
  )
    return;
  return {
    foe: trials[route],
    opening: {
      medicine: "灵貂又沿旧爪印扑来。你气贯双臂，等它离地。",
      sect: "师兄仍以棍代刀。新弟子把铜铃系上你的护腕。“师兄，铃一响，我就跟你转身！”",
      wander: "铜卫转身时，肋下又露出那一线铜缝。你运气到指尖。",
    }[route],
    receipt: {
      medicine: "淬脉后劲透篓底，震开貂爪",
      sect: "淬脉后劲透铜铃，震偏棍头",
      wander: "淬脉后劲透铜缝，震松阵枢",
    }[route],
  };
}

export function firstLesson(s: State) {
  const v = s.qiJourney.volume!;
  if (v.flags.trial) return;
  const way = shrinePractice(s);
  if (!way) return;
  const receipt = {
    medicine: "伏肩劲托篓，灵貂扑空",
    sect: "归绳听劲，先破一刀",
    wander: "逆水步抢先拆了阵枢",
  }[way.route];
  return { ...way, foe: trials[way.route], receipt };
}

export function openingLesson(s: State) {
  const v = s.qiJourney.volume!;
  if (v.turn) return;
  const lesson = firstLesson(s);
  if (lesson && v.route === lesson.route && v.foe === lesson.foe) return lesson;
}
