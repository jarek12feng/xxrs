import { beforeAll, expect, it } from "vitest";
import { type State, migrateSave } from "../src/core";
import { peiPath } from "../src/arena/pei-path";
import { peiCrossing } from "../src/arena/pei-crossing";
import { peerRace } from "../src/arena/peer-race";
import { bridgeInvite, play, until, toFoundation } from "./pei-crossing-path";

let invite: State, missed: State;
beforeAll(() => {
  invite = bridgeInvite();
  missed = until(invite, invite.month + 30);
});

it("断桥过一整年才添木舟，得拓、失手和失约各自留痕，试舟可看出古渡的走法", () => {
  expect(peiCrossing(invite)).toBeUndefined();
  expect(peiCrossing(until(invite, missed.month - 1))).toBeUndefined();
  expect(peiCrossing(missed)).toMatchObject({ stage: "qi", years: 1, correct: 1 });
  expect(peiCrossing(missed)?.line).toContain("迟了一步");
  const lost = play(invite, { type: "arenaRace", race: "bridge", move: "hold" });
  expect(peiCrossing(until(lost, lost.month + 12))?.line).toContain("失手");
  const won = play(invite, { type: "arenaRace", race: "bridge", move: "wait" });
  const sample = until(won, won.month + 12);
  expect(peiCrossing(sample)).toMatchObject({ title: "断石小舟", correct: 0 });
  const month = peiPath(won)!.foundationAt;
  expect(peiCrossing(until(sample, month - 1))?.stage).toBe("qi");
  expect(peiCrossing(until(sample, month))?.stage).toBe("foundation");
});

it("古渡错过后裴逐风换船，玩家引舟则他另绘暗礁，结丹二十年后两岸授业有别", () => {
  const ready = toFoundation(missed);
  expect(peerRace(ready)?.id).toBe("ford");
  const skipped = until(ready, ready.month + 62);
  const won = play(ready, { type: "arenaRace", race: "ford", move: "cross" });
  expect(peiCrossing(skipped)?.line).toContain("错过古渡");
  expect(peiCrossing(won)?.line).toContain("暗礁");
  const at = peiPath(ready)!.goldenAt;
  const golden = until(skipped, at);
  expect(peiCrossing(golden)).toMatchObject({ stage: "golden", title: "归潮双痕" });
  const before = until(golden, at + 239);
  expect(peiCrossing(before)?.stage).toBe("golden");
  expect(peiCrossing(until(before, at + 240))?.title).toBe("新掌舵人");
  const pupils = until(won, at + 240);
  const saved = structuredClone(pupils);
  expect(peiCrossing(pupils)?.title).toBe("水图坊");
  expect(peiCrossing(migrateSave(saved))).toEqual(peiCrossing(pupils));
  expect(pupils).toEqual(saved);
});

it("回缆引舟的墨迹留在舟底，错失拓片仍可带着自己的水路回来", () => {
  const side = play(missed, { type: "bridgeHaul", haul: "right" });
  const loop = play(toFoundation(side), { type: "arenaRace", race: "ford", move: "loop" });
  const scene = peiCrossing(loop)!;
  expect(scene.line).toContain("回缆引舟");
  expect(scene.routes[scene.correct]).toBe("沿中桩");
  expect(scene.success).toContain("回水");
});
