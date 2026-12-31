import { finishPactTrial } from "../tools/foundation-pact-policy";
import { expect, it } from "vitest";

import {
  journeyCheckpoint,
  journeyPlayer,
} from "../tools/foundation-journey-checkpoint";
import { foundationMoveSetup } from "../src/foundation-journey/battle-cues";
import { foundationGoal } from "../src/foundation-journey/progression";

it("exposes future combo value without changing state and advances the goal after real outer victory", () => {
  const p = journeyPlayer(journeyCheckpoint("female"));
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  p.act({ kind: "inherit", technique: "spring" });
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  expect(foundationGoal(p.state)).toContain("点到筑基中期");
  p.cultivate(240);
  p.act({kind:"travel",destination:"snow"});
  while(p.state.stones<90)p.send({type:"advance",activity:"work",months:12});
  while(p.state.herbs<6)p.send({type:"supplies"});
  p.act({kind:"routePrepare",route:"snow",method:"service"});
  p.act({kind:"routeChoose",route:"snow",choice:"careful"});p.fight("deer");
  p.act({kind:"routeProcess",route:"snow",method:"self"});
  finishPactTrial(p,true);
  p.act({ kind: "travel", destination: "frontier" });
  p.act({ kind: "report" });
  p.act({ kind: "signal" });
  p.act({ kind: "battle", battle: "frontier" });
  const before = structuredClone(p.state);
  expect(foundationMoveSetup(p.state, "discern")).toContain("下合反击另增伤 8");
  expect(foundationMoveSetup(p.state, "guard")).toContain("下合反击伤害 +10");
  expect(p.state).toEqual(before);
  p.act({ kind: "withdraw" });
  p.fight("frontier");
  expect(foundationGoal(p.state)).toContain("补给已送达");
  expect(foundationGoal(p.state)).toContain("向程砚学稳脉");
  p.act({ kind: "mentor" });
  expect(foundationGoal(p.state)).toContain("越阶准备");
});
