import { readFoundationLines } from "../tools/foundation-route-update";
import { actionReceipt } from "../src/action-feedback";
import { forecastTrial } from "../tools/nascent-thunder-policy";
import { legacyLateArrival } from "./legacy-confluence";
import { it, expect } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  breakthroughDetails,
  type State,
  type Intent,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { currentPractice } from "../src/progression/field-practice";
import spring from "../docs/verification/turning-point-p2/spring.json";
import blade from "../docs/verification/turning-point-p2/blade.json";
import breath from "../docs/verification/turning-point-p2/breath.json";
import changes from "../docs/verification/field-practice/changes.json";

const routes = [
  ["江长青", "wood", "sturdy", 2961362219, "spring", spring, 6367, 5645],
  ["陆听松", "sword", "perceptive", 1688394030, "blade", blade, 6751, 5081],
  ["谢归澜", "wood", "insightful", 3900277394, "breath", breath, 9126, 2706],
] as const;

const advance = (
  s: State,
  activity: "work" | "train" | "gather" | "cultivate",
  months: number,
) =>
  dispatch(s, { type: "advance", activity, months, id: "advance" + s.month });
const seek = (s: State) =>
  dispatch(s, { type: "fieldPractice", choice: "seek", id: "probe" });
const retreat = (s: State) =>
  dispatch(s, { type: "fieldPractice", choice: "retreat", id: "close" });
function checkChoice(s: State, n: State) {
  const offer = currentPractice(s)!;
  expect(validState(n)).toBe(true);
  expect(migrateSave(n)).toEqual(n);
  expect(retreat(n)).toBe(n);
  expect(seek(n)).toBe(n);
  expect(s.limit).toBe(n.limit);
  expect(n.seed).toBe(s.seed);
  expect(n.month - s.month).toBe(n.age - s.age);
  const short = { ...s, limit: s.age + offer.cost };
  expect(seek(short)).toBe(short);
  expect(
    dispatch(s, {
      type: "fieldPractice",
      choice: "retreat",
      hire: true,
      id: "illegal",
    }),
  ).toBe(s);
  if (offer.p.form !== "breath")
    expect(
      dispatch(s, {
        type: "fieldPractice",
        choice: "seek",
        hire: true,
        id: "illegal",
      }),
    ).toBe(s);
  if (offer.p.form === "spring" && s.realm === 0) {
    expect(n.qi - s.qi).toBe(30);
    expect(n.month - s.month).toBe(96);
    expect(retreat(s).qi - s.qi).toBe(60);
    expect(breakthroughDetails(n, true).chance).toBe(100);
    expect(breakthroughDetails({ ...n, injury: 1 }, true).chance).toBeLessThan(
      100,
    );
    expect(breakthroughDetails(n, false).chance).toBeLessThan(100);
    expect(
      breakthroughDetails(
        { ...n, ascension: { realm: 0, step: 3, strain: 1, history: [] } },
        true,
      ).chance,
    ).toBeLessThan(100);
    const old = { ...beforeCrossing(s), version: 125 };
    expect(() => migrateSave(old)).toThrow();
    delete old.fieldPractice;
    const restored = migrateSave(old);
    expect(advance(restored, "work", 1).fieldPractice).toBeUndefined();
    for (const record of [
      null,
      { ...offer.p, progress: 5 },
      { ...offer.p, choice: "seek", started: s.month },
      { ...offer.p, prepared: s.month + 1 },
      { ...offer.p, spent: true },
      { ...offer.p, hired: true },
      { ...offer.p, opened: s.month + 2 },
    ]) {
      expect(validState({ ...s, fieldPractice: { qi: record } })).toBe(false);
    }
  }
  if (offer.p.form === "spring" && s.realm === 1) {
    expect(n.goldenCore.medicine).toBe(1);
    expect(n.goldenCore.gathered).toBe(s.goldenCore.gathered + 1);
    expect(
      n.foundationJourney.cultivation - s.foundationJourney.cultivation,
    ).toBe(50);
    expect(n.month - s.month).toBe(240);
  }
  if (offer.p.form === "blade" && s.realm === 0) {
    expect(offer.deadline - s.month).toBe(3);
    expect(n.qi - s.qi).toBe(90);
    expect(n.month).toBe(s.month);
    const last = advance(s, "work", 3);
    expect(retreat(last)).not.toBe(last);
    const gone = advance(last, "work", 1);
    expect(retreat(gone)).toBe(gone);
    expect(seek(gone)).toBe(gone);
    const capped = retreat({ ...s, qi: 359, cultivationRemainder: 80 });
    expect([capped.qi, capped.cultivationRemainder]).toEqual([360, 0]);
  }
  if (offer.p.form === "breath" && s.realm === 3) {
    expect(s.stones - n.stones).toBe(1152000);
    expect(n.month - s.month).toBe(900);
    const unpaid = seek(s);
    expect(unpaid.month - s.month).toBe(1800);
    expect(unpaid.stones).toBe(s.stones);
    const short = { ...s, stones: offer.price - 1 };
    expect(
      dispatch(short, {
        type: "fieldPractice",
        choice: "seek",
        hire: true,
        id: "short",
      }),
    ).toBe(short);
    expect(currentPractice(n)?.p.hired).toBe(true);
  }
}
it.each(routes)(
  "%s 旧档衔接，逐月取舍，四次机缘各用一次，归信时核对寿元",
  (name, path, aptitude, seed, form, original, month, left) => {
    const steps = readFoundationLines(original as Intent[]);
    const patch = changes[form] as [number, number, Intent[]][];
    for (const [index, count, items] of patch.slice().reverse())
      steps.splice(index, count, ...items);
    let s = createGame(name, path, seed, aptitude, "male");
    const used: number[] = [];
    for (const [i, c] of forecastTrial(steps, () => s)) {
      const before = s;
      const cmd = { ...c, id: "field-" + i };
      s = dispatch(before, cmd);
      if (s === before || !validState(s) || s.status === "dead")
        throw Error(name + " " + i + " " + JSON.stringify(cmd));
      if (s.journey.main && s.journey.main !== form)
        throw Error("主修变动 " + i);
      if (
        c.type === "advance" &&
        c.activity === "gather" &&
        currentPractice(before)?.months === 3 &&
        before.realm === 0
      ) {
        expect(seek(s)).toBe(s);
        const early = advance(s, "work", 11);
        expect(retreat(early)).toBe(early);
        expect(currentPractice(s)?.ready).toBe(s.month + 12);
      }
      if (c.type === "nascentJourney" && c.action.kind === "advanceLate")
        s = legacyLateArrival(s);
      // Finance the permanent watch before leaving home under the new tariff.
      if (s.journey.main==="breath" && c.type==="nascentJourney" && c.action.kind==="advanceLate")
        s=dispatch(s,{type:"advance",activity:"work",months:180,id:"financing"});
      if (c.type === "fieldPractice") {
        const offer = currentPractice(before)!;
        expect(offer.sign.length).toBeGreaterThan(10);
        const receipt = actionReceipt(before, s, c);
        expect(receipt?.spotlight).toBe(true);
        expect(receipt?.fieldOutcome).toContain(offer.path.name);
        if (!receipt?.advancement && c.choice === "seek") {
          expect(receipt?.completion?.outcome).toBe(offer.discovery);
          expect(receipt?.next).toBe(offer.path.prize);
        }
        if (c.choice === "seek" && currentPractice(s)?.p.choice === "seek")
          expect(s.log.some(line => line.text.includes(offer.discovery))).toBe(true);
        used.push(s.realm);
        expect(s).toEqual(dispatch(before, cmd));
        checkChoice(before, s);
      }
    }
    expect(used).toEqual([0, 1, 2, 3]);
    expect(s.status).toBe("complete");
    expect(s.month).toBe(month);
    expect(s.limit - s.age).toBe(left);
    expect(s.nascentJourney.ending.legacy.witnessed).toBe(true);
    expect(s.nascentJourney.ending.outcome).toBe("ascend");
  },
  20000,
);
