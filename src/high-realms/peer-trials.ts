import type { State } from "../world";
import { get, active, pay, cast, marked, note } from "../economy/peers/house";
import { prepareTrial } from "../economy/peers/seasons";
import { crossThunder } from "./companion";

// Only these two have no pre-existing breakthrough controller or dated biography.
// The contested sword text and the choice at the lamp decide when they may risk thunder.
export function peerTrials(s: State, make: (seed: number) => State) {
  if (s.month % 3 !== 0) return;
  for (const id of ["he", "ruan"] as const) {
    const a = get(s, id);
    if (
      !a ||
      a.made ||
      !active(s, id) ||
      s.month < a.trial ||
      s.month < a.wound ||
      a.tried >= 8
    )
      continue;
    const teacher = id === "he",
      scroll = marked(s, "heHelp"),
      free = marked(s, "wick");
    if (
      !marked(s, "northDone") ||
      (teacher && !free) ||
      (!teacher && !free && !a.inherited)
    )
      continue;
    const cost = scroll && teacher ? 9600 : 13200;
    if (!pay(s, id, cost)) continue;
    const trial = { attempts: ++a.tried, cleared: 0 };
    const won = crossThunder(
      s,
      make,
      ((s.birthSeed ?? s.seed) +
        a.since +
        Math.imul(a.tried, teacher ? 17027 : 9803)) >>>
        0,
      s.month + (teacher ? 600 : 360),
      trial,
      (body, v) => {
        body.name = cast[id][0];
        body.journey.main = "blade";
        body.journey.known = ["blade"];
        body.foundation = teacher ? 28 : 21;
        body.herbs = 0;
        body.sense = 42;
        body.study = 7;
        body.mastery = 8;
        body.treasures.artifacts = ["tideBlade"];
        v.focus = Math.min(3, a.tried - 1);
        if ((teacher && scroll) || a.inherited) v.marks.push("etched");
        if (free) v.marks.push("taughtLamp");
        prepareTrial(s, id, body);
      },
    );
    if (won) a.made = s.month;
    else a.trial = a.wound = s.month + 120;
    const line = won
      ? teacher
        ? "贺崇结婴。北台上，灯芯仍在阮芷手里。"
        : "阮芷结婴。她在灯台上只刻下自己的名字。"
      : cast[id][0] + "止于第" + (trial.cleared + 1) + "雷，闭关养伤十年。";
    note(s, id, line);
    s.log.unshift({ text: line, month: s.month, kind: "story" });
  }
}
