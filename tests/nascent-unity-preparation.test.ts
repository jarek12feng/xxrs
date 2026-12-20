import { expect, it } from "vitest";
import { dispatch, migrateSave } from "../src/core";
import { cultivationStageIndex, realmStageLabel, cultivationProjection } from "../src/progression";
import { nascentBaseGain, nascentGateAction, nascentBlock } from "../src/nascent-journey/growth";
import { advancementPercent, minorAdvancement } from "../src/presentation/advancement";
import { unityOutlook } from "../src/nascent-journey/unity-outlook";
import sample from "../docs/nascent-half-gate-20261120/normal-unity-4405.json";
import late from "../docs/nascent-voyage-20261120/normal-late.json";

it("uses normal works evidence, keeps late-stage combat rank and starts the new monthly rate", () => {
  const s = migrateSave(sample);
  const old = migrateSave(late);
  expect(nascentBaseGain(s, 1800)).toBeCloseTo(0.612, 3);
  expect(unityOutlook(s)).toMatchObject({method:"守灯续脉",returnRoute:"青嶂背水湾"});
  expect(realmStageLabel(s)).toBe("元婴后期");
  expect(cultivationStageIndex(s)).toBe(cultivationStageIndex(old));
  expect(minorAdvancement(old,s)).toBeUndefined();
  expect(nascentGateAction(s)).toBeNull();
  expect(cultivationProjection(s)).toMatchObject({current:1800,target:2399,monthsToTarget:979});
  const next = dispatch(s,{type:"advance",activity:"cultivate",months:1,id:"unified-first-month"});
  expect(next.nascentJourney.growth).toMatchObject({cultivation:1800,remainder:612});
  expect(migrateSave(next)).toEqual(next);
});

it("stops at 2399 and does not confer completion or duplicate the work", () => {
  let s = migrateSave(sample);
  for (let i = 0; i < 2; i++) s = dispatch(s,{type:"advance",activity:"cultivate",months:600,id:"unity-study-"+i});
  expect(s.month).toBe(5384);
  expect(s.nascentJourney.growth.cultivation).toBe(2399);
  expect(nascentBlock(s)).toContain("回古渡，照着上回记下的两盏灯熄灭的先后改好样图");
  expect(realmStageLabel(s)).toBe("元婴后期");
  expect(dispatch(s,{type:"nascentJourney",action:{kind:"prepareUnity"},id:"repeat-unity"})).toBe(s);
  const s2 = structuredClone(s);
  s2.nascentJourney.works = migrateSave(late).nascentJourney.works;
  expect(()=>migrateSave(s2)).toThrow();
});

it("plays the final change in the witnessed field and records the last actual point of cultivation", async () => {
  const source = await import("../docs/nascent-completion-20261120/normal-lamp-before-unity.json");
  const start = migrateSave(source.default);
  const end = dispatch(start,{type:"nascentJourney",action:{kind:"gatherUnity"},id:"归一实证"});
  expect(minorAdvancement(start,end)).toMatchObject({to:"元婴圆满", completionScene:"/art/foundation-journey/herb-estate.webp",
    stats:expect.arrayContaining([{label:"婴元",before:2399,after:2400,capacity:false}])});
  expect(advancementPercent({label:"婴元",before:2399,after:2400,capacity:false})).toBe("");
  expect(nascentGateAction(end)).toBeNull();
});
