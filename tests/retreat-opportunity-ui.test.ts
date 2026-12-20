// @vitest-environment happy-dom
import { createApp } from "vue";
import { expect, it } from "vitest";
import CultivationOutlook from "../src/CultivationOutlook.vue";
import { createGame, dispatch, migrateSave, type Intent, type State } from "../src/core";
import { originWindow } from "../src/origin-road/window";
import { hirePrice, roadQuote } from "../src/origin-road/rules";
import { retreatOpportunity } from "../src/progression/retreat-opportunity";
import { practiceCosts, retreatPlan } from "../src/retreat";
import { foundationStep } from "../tools/foundation-playthrough";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { travelQuote } from "../src/wayfaring/rules";
import { firstRosterEnds } from "../src/timeline/first-roster";
import { teachingHandover } from "../src/golden-story/teaching";
import { queRemaining } from "../src/nascent-journey/people-history";
import golden from "../docs/tideblade-continuation-20261113/normal-save-month2976.json";
import nascent from "../docs/nascent-after-20261116/normal-save-month3533.json";

function lateQi() {
  let s = createGame("明川", "wood", 42, "insightful", "male");
  for (let n = 0; n < 450; n++) {
    const c = foundationStep(s);
    if (s.qi >= 240 && c.type === "advance" && c.activity === "cultivate") return s;
    s = dispatch(s, { ...c, id: "plan-" + n });
  }
  throw Error("未到炼气后期");
}

function click(game: State, selector: string) {
  const actions: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp(CultivationOutlook, {
    game, automatic: true, onAct: (c: Intent) => actions.push(c),
  });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>(selector)?.click();
    return { text: host.querySelector(".opportunity")?.textContent ?? "", action: actions[0] };
  } finally { app.unmount(); }
}

it("按感知所需修为截停，清修和布阵均只交一次闭关命令，仍可照原计划修炼", () => {
  const s = lateQi();
  s.stones = 500;
  for (const aptitude of ["insightful", "perceptive"] as const) {
    s.aptitude = aptitude;
    s.sense = 12;
    for (const gate of s.qiJourney.preparations) gate.medicine = 3;
    const target = originWindow(s)!.target;
    expect(target).toBe(aptitude === "perceptive" ? 300 : 320);
    s.qi = target - 3;
    for (const selector of [".stop-array", ".stop-plain"]) {
      const { text, action } = click(s, selector);
      expect(text).toContain("修至 " + target);
      expect(action).toMatchObject({ type: "advance", activity: "cultivate" });
      const next = dispatch(s, { ...action!, id: selector });
      expect(next.qi).toBe(target);
      expect(next.stones < s.stones).toBe(selector === ".stop-array");
      expect(click(next, ".stop-plain").text).toContain("到洞府点开案上路引");
      expect(next.qiJourney.originRoad?.outcome).toBeUndefined();
    }
  }
  s.qi = originWindow(s)!.target;
  s.month = originWindow(s)!.deadline - 2;
  expect(click(s, ".stop-plain").action).toEqual({type:"advance", activity:"cultivate", months:2});
  expect(click(s, ".retreat-start").action).toEqual({
    type:"advance", activity:"cultivate", months:retreatPlan(s, "regular").batchMonths,
  });
  expect(click(s, ".retreat-start").text).toContain("原计划清修会错过");
  s.month += 2;
  expect(click(s, ".stop-plain").action).toBeUndefined();
  expect(click(s, ".stop-plain").text).toContain("修为已够");
  s.month++;
  expect(retreatOpportunity(s)).toBeNull();
  delete s.qiJourney.originRoad;
  s.month -= 10;
  expect(retreatOpportunity(s)).toBeNull();
});

it("劳作攒钱与布阵逐步结算，连同劳作期间的修为与月数算入约期", () => {
  let s = lateQi();
  s.stones = 0;
  const { target } = originWindow(s)!;
  s.qi = target - 30;
  s.sense = 6;
  s.study = 0;
  const estimate = practiceCosts(s, target, hirePrice);
  const paid = estimate.array!;
  expect(paid.work).toBeGreaterThan(0);
  expect(paid.total).toBeLessThan(estimate.plain!);
  const start = s.month;
  s.qiJourney.originRoad!.at -= originWindow(s)!.deadline - start - paid.total;
  const preview = click(s, ".stop-work");
  expect(preview.text).toContain("灵石雇人");
  expect(preview.text).toContain("当月赶上");
  expect(preview.text).toContain("赶不上");
  for (let n = 0; n < 10 && s.qi < target; n++) {
    const action = click(s, ".stop-work").action ?? click(s, ".stop-array").action;
    expect(action).toBeDefined();
    s = dispatch(s, { ...action!, id: "budget-" + n });
  }
  expect(s.qi).toBe(target);
  expect(s.month - start).toBe(paid.total);
  expect(s.month).toBe(originWindow(s)!.deadline);
  expect(s.stones).toBeGreaterThanOrEqual(hirePrice);
  expect(roadQuote(s, "road:root").error).toBeFalsy();
});

it("雪线按真实路程留时，已换班或没有旧识时不预告", () => {
  const s = journeyCheckpoint();
  s.month = firstRosterEnds - 5;
  s.foundationJourney.ferry = 4;
  s.qiJourney.narrative.initiation.practice = "passed";
  const trip = travelQuote(s, "snow");
  expect(trip.error).toBeFalsy();
  expect(retreatOpportunity(s)).toMatchObject({deadline:firstRosterEnds - 1, travel:trip.remaining});
  s.foundationJourney.sides.snow.step = 3;
  expect(retreatOpportunity(s)).toBeNull();
  s.foundationJourney.sides.snow.step = 0;
  s.month = firstRosterEnds;
  expect(retreatOpportunity(s)).toBeNull();
});

it("会谷在仍能开课且沈观微尚未交班时才提示", () => {
  const s = migrateSave(golden);
  s.month = teachingHandover - 6;
  s.conclave.location = "court";
  s.conclave.introduced = false;
  expect(retreatOpportunity(s)).toBeNull();
  s.conclave.introduced = true;
  s.goldenStory.teachings = [];
  s.goldenStory.teachingSources = [];
  expect(retreatOpportunity(s)).toMatchObject({deadline:teachingHandover - 1, travel:0});
  s.month = teachingHandover;
  expect(retreatOpportunity(s)).toBeNull();
});

it("从首渡后经天炉相识才可预告换药，药果有主或故人不在便不提示", () => {
  let s = migrateSave(nascent);
  expect(retreatOpportunity(s)).toBeNull();
  for (const kind of ["visitFerry", "rubNames", "flyFurnace", "readVein", "turnSea", "traceRune", "recall", "returnFerry", "returnHome"] as const)
    s = dispatch(s, { id: "route-" + kind, type: "nascentJourney", action: { kind } });
  expect(retreatOpportunity(s)).toMatchObject({deadline:s.month + queRemaining(s) - 1, travel:4});
  s.nascentJourney.valley.outcome = "seed";
  expect(retreatOpportunity(s)).toBeNull();
  s.nascentJourney.valley.outcome = "none";
  s.month += queRemaining(s);
  expect(retreatOpportunity(s)).toBeNull();
});
