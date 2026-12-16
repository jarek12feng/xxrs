// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it } from "vitest";
import middle from "../docs/nascent-journey-20261120/normal-month3853.json";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  nascentJourneyQuote,
  type NascentJourneyMove,
} from "../src/nascent-journey/rules";
import { ridgeAppeal } from "../src/nascent-journey/ridge-survey";
import RidgeFord from "../src/nascent-journey/RidgeFord.vue";

let serial = 0;
function play(s: State, ...moves: NascentJourneyMove[]) {
  for (const kind of moves) {
    const command = {
      type: "nascentJourney",
      action: { kind },
      id: "ford-lift-" + ++serial,
    } as const;
    const n = dispatch(s, command);
    expect(n, kind).not.toBe(s);
    expect(validState(n), kind).toBe(true);
    expect(dispatch(n, command)).toBe(n);
    expect(dispatch(migrateSave(structuredClone(s)), command)).toEqual(n);
    s = migrateSave(n);
  }
  return s;
}
const ford = () =>
  play(
    migrateSave(middle),
    "visitPass",
    "shelterCart",
    "partWind",
    "learnBackwater",
  );
const blocked = (s: State, kind: NascentJourneyMove) => {
  expect(nascentJourneyQuote(s, kind).error).toBeTruthy();
  expect(
    dispatch(s, { type: "nascentJourney", action: { kind }, id: "bad-lift" }),
  ).toBe(s);
};
it("青嶂断轴，托轮仍得找回水。未探底、未折轴和已量完的河段均不能借法", () => {
  const first = ford();
  blocked(play(first, "probeRidgeSpan"), "liftRidgeSouth");
  const broken = play(first, "driveRidgeSpan");
  blocked(broken, "liftRidgeMiddle");
  expect(ridgeAppeal(broken)).toContain("探探桥影");
  const base = play(broken, "probeRidgeSpan");
  expect(ridgeAppeal(base)).toContain("托着轮");
  const miss = play(base, "liftRidgeMiddle");
  expect(miss.nascentJourney.note).toContain("退回原岸");
  expect(miss.nascentJourney.voyage).toEqual(base.nascentJourney.voyage);
  expect(nascentJourneyQuote(miss, "mendRidgeAxle").months).toBe(1);
  const slow = play(miss, "mendRidgeAxle", "driveRidgeSouth");
  const quick = play(miss, "liftRidgeSouth");
  expect(quick.month).toBe(slow.month - 1);
  expect(quick.nascentJourney.voyage).toEqual(slow.nascentJourney.voyage);
  expect(quick.nascentJourney.note).toContain("一剑开山");
  expect(ridgeAppeal(quick)).toBe("");
  expect(quick.nascentJourney.voyage).toMatchObject({
    backwater: true,
    ridgeSurvey: { axleAt: null, crossed: true },
  });
  expect(quick.nascentJourney.voyage.ridgeAnchor).toBeUndefined();
  for (const key of [
    "seed",
    "month",
    "herbs",
    "stones",
    "injury",
    "study",
  ] as const)
    expect(quick[key]).toEqual(base[key]);
  blocked(quick, "liftRidgeSouth");
  blocked(quick, "mendRidgeAxle");
});
it("中桩朝向与旧图相反时，不能套用南桩。旧档不凭空补出开山记忆", () => {
  const s = ford();
  s.nascentJourney.voyage.ridgeSurvey!.turn = "middle";
  s.adventure.road.solution = "legacy";
  s.adventure.road.prepared = "none";
  Object.assign(s.adventure.road, {
    route: "art",
    attempts: 1,
    roll: 10,
    chance: 60,
  });
  const broken = play(s, "probeRidgeSpan", "driveRidgeSouth", "liftRidgeSouth");
  expect(broken.nascentJourney.voyage.backwater).toBe(false);
  const rescued = play(broken, "liftRidgeMiddle");
  expect(rescued.nascentJourney.note).not.toContain("一剑开山");
  expect(rescued.nascentJourney.voyage.backwater).toBe(true);
});
it("实地两桩可点，渡成才起元婴，重载不重放", async () => {
  const base = play(ford(), "driveRidgeSpan", "probeRidgeSpan");
  const s = shallowRef(base);
  const host = document.createElement("div");
  const mount = () =>
    createApp({
      render: () =>
        h(RidgeFord, {
          game: s.value,
          busy: false,
          onAct: ({ action }) => {
            s.value = play(s.value, action.kind);
          },
        }),
    });
  let app = mount();
  app.mount(host);
  try {
    expect(host.querySelector(".ford-current")).toBeNull();
    host
      .querySelector<HTMLButtonElement>('[data-hotspot="ford-south"]')!
      .click();
    await nextTick();
    host
      .querySelector<HTMLButtonElement>(
        '[data-journey-action="liftRidgeSouth"]',
      )!
      .click();
    await nextTick();
    expect(host.querySelector(".ford-current")).toBeTruthy();
    expect(host.querySelector('[data-hotspot="ford-middle"]')).toBeNull();
    app.unmount();
    app = mount();
    app.mount(host);
    expect(host.querySelector(".ford-current")).toBeNull();
  } finally {
    app.unmount();
  }
});
