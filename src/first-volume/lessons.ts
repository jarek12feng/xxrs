import { shrinePractice } from "../opening-combat/early-craft";
import type { State } from "../world";

// These are the three preparation bouts. Later enemies of the same kind
// (and the second preparation) never inherit an opening.
const trials = { medicine: "marten", sect: "guard", wander: "copper" } as const;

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
