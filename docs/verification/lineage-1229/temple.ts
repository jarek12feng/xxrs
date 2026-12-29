import {
  dispatch,
  migrateSave,
  validState,
  type State,
} from "../../../src/core";
import { highView } from "../../../src/high-realms/rules";
import { solutions } from "../paths-1229/solve";
import { halls } from "../../../src/high-realms/lineage";
import { writeFileSync, readFileSync } from "node:fs";
const shots: Record<string, { s: State; actions: string[] }> = {};
for (const k of ["twinRiver", "heavenScale"] as const) {
  let s: State = JSON.parse(
    readFileSync(
      "/tmp/lineage-blade-" + (k === "twinRiver" ? "seals" : "gate") + ".json",
      "utf8",
    ),
  );
  function doStep(...ids: string[]) {
    for (const action of ids) {
      const step = s.qiJourney.volume!.step;
      const next = dispatch(s, {
        id: "proof" + step,
        type: "volume",
        action,
        step,
      });
      if (s === next || !validState(next))
        throw Error(
          [
            k,
            action,
            s.high!.scene,
            s.high!.trip?.place,
            highView(s).list.map((a) => a.id + " " + a.blocked),
            next.high?.marks,
          ].join("/"),
        );
      s = migrateSave(JSON.parse(JSON.stringify(next)))!;
    }
  }
  doStep("work4", "work4", "paths", "visit-" + k);
  for (const key of halls[k]) {
    const start = s;
    doStep("study");
    const d = s.high!.drafts![0]!;
    const answer = solutions(d)[0]!;
    const ids = answer.map((i) => "set" + i);
    doStep(...ids, "verify");
    shots[key] = { s: start, actions: ["study", ...ids, "verify"] };
    console.log(key, answer.length, highView(s).frame.title);
  }
  const gate = s;
  for (const route of ["joinGuard", "soloGuard"]) {
    s = gate;
    doStep(route);
    shots[k + route] = { s, actions: [] };
    while (s.high!.duel) doStep("auto");
    console.log(k, route, s.qiJourney.volume!.last);
    if (s.high!.trip) throw Error("still in trip");
  }
}
writeFileSync("/tmp/temples.json", JSON.stringify(shots));
