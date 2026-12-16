import { actionReceipt } from "../src/action-feedback";
import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import type { PassageLine } from "../src/nascent-soul/array-passage";
import type { CrossingMove } from "../src/nascent-soul/crossing";
import { nascentQuote, runNascent } from "../src/nascent-soul/rules";
import { nascentInteractions } from "../src/nascent-soul/view";
import { expeditionSession } from "../tools/expedition-simulation";
import { nascentCrossingCheckpoint } from "../tools/nascent-crossing-checkpoint";

let plain: State;
beforeAll(() => {
  plain = dispatch(nascentCrossingCheckpoint(), {
    type: "nascentSoul", action: {kind: "survey"}, id: "survey-channel",
  });
}, 60000);

// Combine two command-earned checkpoints to vary only the earlier expedition.
function crossing(approach: "sever" | "return") {
  const route = expeditionSession(42, approach === "sever" ? "sword" : "wood");
  route.send({type:"expedition", action:"accept"});
  route.send({type:"expedition", action:"enter"});
  route.fight();
  route.send({type:"equipRelic", relic:approach === "sever" ? "sword" : "vial"});
  route.send({type:"expedition", action:approach === "sever" ? "severCurrent" : "returnCurrent"});
  route.prepare();
  route.send({type:"expedition", action:"enter"});
  route.fight();
  expect(route.state.expedition.arrayApproach).toBe(approach);
  return migrateSave({...plain, expedition:route.state.expedition});
}
const command = (move: CrossingMove, line?: PassageLine) => ({
  type: "nascentSoul", action: {kind: "crossing", move, line}, id: "test-" + (line ?? move),
} as const);
const sail = (line: PassageLine) => command("advance", line);
const offered = (s: State) => nascentInteractions(s).flatMap(row =>
  row.action.kind === "crossing" && row.action.line ? [[row.object, row.action.line, row.months]] : []);

it.each([
  ["sever","main","current","surge","crest","root","第二重浪"],
  ["return","shore","landing","root","foam","surge","芦根"],
] as const)("%s 取签经历须在此岸凝神辨水，可直抵彼岸，也可从回水湾继续", (approach,focus,object,right,miss,other,sign) => {
  const start = crossing(approach);
  expect(offered(start)).toEqual([]);
  expect(dispatch(start,sail(right))).toBe(start);
  const ready = dispatch(start,command(focus));
  expect(ready.month).toBe(start.month);
  expect(actionReceipt(start, ready, command(focus))?.sceneLocal).toBe(true);
  expect(offered(ready)).toHaveLength(2);
  expect(offered(ready)).toEqual(expect.arrayContaining([[object,right,1],[object,miss,1]]));
  expect(dispatch(ready,sail(other))).toBe(ready);
  expect(dispatch(ready,command("release",right))).toBe(ready);
  for (const stale of [dispatch(plain,command(focus)),dispatch(ready,command("wide")),dispatch(ready,command("release"))]) {
    expect(offered(stale)).toEqual([]);
    expect(dispatch(stale,sail(right))).toBe(stale);
  }
  const snapshot = structuredClone(ready);
  expect(nascentQuote(ready,sail(right).action)).toMatchObject({error:"",months:1});
  const done = dispatch(ready,sail(right));
  expect(ready).toEqual(snapshot);
  expect(dispatch(migrateSave(snapshot),sail(right))).toEqual(done);
  expect(done.month).toBe(start.month + 1);
  expect(actionReceipt(ready, done, sail(right))?.sceneLocal).toBeFalsy();
  expect(done.nascentSoul).toMatchObject({ability:"done",crossing:{position:"shore",focus:"none",seal:false}});
  expect(done.nascentSoul.last).toContain(sign);
  expect(done.nascentSoul.last).toContain("设标");
  expect(validState(done)).toBe(true);
  expect(dispatch(done,sail(miss))).toBe(done);

  const eddy = migrateSave(structuredClone(dispatch(ready,sail(miss))));
  expect(eddy.nascentSoul.crossing).toMatchObject({position:"eddy",focus});
  expect(eddy.nascentSoul.last).toContain("回水湾");
  expect(eddy.nascentSoul.last).not.toContain("设标");
  expect(offered(eddy)).toEqual([]);
  expect(dispatch(eddy,sail(right))).toBe(eddy);
  const resume = focus === "main" ? dispatch(eddy,command("shore")) : eddy;
  const landed = dispatch(resume,command("advance"));
  expect(landed.month).toBe(start.month + 2);
  expect(landed.nascentSoul.ability).toBe("done");
  expect(validState(landed)).toBe(true);
});

it("潮期中断仍按实耗月，船队不擅自设标", () => {
  const ready = dispatch(crossing("return"),command("shore"));
  const interrupted = runNascent(ready,sail("root").action,"stop-short",s => ({
    ...s, age:s.age+1, month:s.month+1, status:"dead",
  }));
  expect(interrupted.month).toBe(ready.month + 1);
  expect(interrupted.nascentSoul.crossing).toEqual(ready.nascentSoul.crossing);
  expect(interrupted.nascentSoul.ability).toBe("sheltered");
});
