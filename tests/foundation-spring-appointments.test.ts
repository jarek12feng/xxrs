import { withoutChronicle } from './legacy-world';
import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { SAVE_VERSION } from "../src/save-version";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { travelQuote } from "../src/wayfaring/rules";
import { journeyOptions } from "../src/foundation-journey/view";
import { challenges } from "../src/foundation-journey/content";
import { firstRosterEnds } from "../src/timeline/first-roster";
import {
  firstTrialCultivation, nextSpringAppointment, springAppointmentQuote,
  springAppointments, springAppointmentTrace, type AppointmentSite,
} from "../src/foundation-journey/spring-appointments";

let departure: State;
beforeAll(() => {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  p.act({ kind: "inherit", technique: "spring" });
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  departure = p.state;
});

function waitAt(p: ReturnType<typeof journeyPlayer>, month: number) {
  while (p.state.month < month) {
    const before = p.state.month;
    p.send({ type: "advance", activity: "work", months: Math.min(12, month - before) });
    expect(p.state.month).toBeGreaterThan(before);
  }
}

it.each(["estate", "snow"] as const)("from the same departure can choose %s, travel and honor only one appointment that month", site => {
  const other: AppointmentSite = site === "estate" ? "snow" : "estate";
  const p = journeyPlayer(departure);
  expect(p.state.foundationJourney.springAppointments).toBeUndefined();
  const preview = springAppointments(p.state)!;
  expect(springAppointmentTrace(p.state, site)).toBe("");
  expect(preview.firstMonth % 12).toBe(1 + departure.adventure.road.roll % 2);
  p.act({ kind: "springAppointmentWatch" });
  expect(p.state.month).toBe(departure.month);
  expect(p.state.seed).toBe(departure.seed);
  expect(p.state.foundationJourney.springAppointments).toEqual(preview);

  const route = travelQuote(p.state, site);
  expect(route.error).toBe("");
  const appointmentMonth = nextSpringAppointment(preview, p.state.month + route.remaining);
  p.act({ kind: "travel", destination: site });
  expect(p.state.month).toBe(departure.month + route.remaining);
  waitAt(p, appointmentMonth);

  const before = p.state;
  expect(springAppointmentQuote(before, site, appointmentMonth)).toEqual({ error: "", cultivation: 16 });
  const action = { kind: "springAppointment", site, month: appointmentMonth } as const;
  expect(dispatch(before, { type: "foundationJourney", action: { ...action, site: other }, id: "wrong-site" })).toBe(before);
  p.act(action);
  expect(p.state.month).toBe(appointmentMonth + 1);
  expect(p.state.seed).toBe(before.seed);
  expect(p.state.stones).toBe(before.stones);
  expect(p.state.materials!.foundation - (before.materials?.foundation ?? 0)).toBe(site === "estate" ? 5 : 4);
  expect(p.state.workshop.ward - before.workshop.ward).toBe(site === "snow" ? 1 : 0);
  expect(p.state.foundationJourney.cultivation - before.foundationJourney.cultivation).toBe(16);
  expect(p.state.foundationJourney.springAppointments?.attended).toEqual({ [site]: appointmentMonth, [other]: null });
  expect(p.state.foundationJourney.won).toEqual(before.foundationJourney.won);
  const save = migrateSave(JSON.parse(JSON.stringify(p.state)));
  expect(save).toEqual(p.state);
  expect(dispatch(save, { type: "foundationJourney", action: { ...action, site: other }, id: "same-spring" })).toBe(save);
  expect(springAppointmentTrace(save, other)).toContain(other === "estate" ? "泉边换了签" : "定风");
  expect(springAppointmentTrace(save, site)).toContain("春约已做完");

  p.act({ kind: "travel", destination: other });
  waitAt(p, appointmentMonth + 12);
  expect(springAppointmentQuote(p.state, other, p.state.month)).toEqual({ error: "", cultivation: 0 });
  p.act({ kind: "springAppointment", site: other, month: p.state.month });
  expect(p.state.foundationJourney.cultivation).toBe(save.foundationJourney.cultivation);
  expect(p.state.foundationJourney.springAppointments?.attended[other]).toBe(appointmentMonth + 12);
});

it("a missed spring never blocks cultivation, ordinary trial rewards or a later visit", () => {
  const p = journeyPlayer(departure);
  p.cultivate(136);
  p.act({ kind: "springAppointmentWatch" });
  waitAt(p, springAppointments(p.state)!.firstMonth + 1);
  expect(springAppointmentTrace(p.state, "estate")).toContain("弟子");
  const missed = springAppointmentTrace(p.state, "snow");
  expect(missed).toContain("定风");
  expect(missed).toContain(springAppointments(p.state)!.firstMonth < firstRosterEnds ? "季衡带弟子" : "守门弟子");
  for (const site of ["estate", "snow"] as const) {
    p.act({ kind: "travel", destination: site });
    p.act({ kind: "sideInvestigate", side: site });
    p.cultivate(challenges[site].cultivation);
    const ready = p.state;
    const gain = firstTrialCultivation(ready, site);
    expect(gain).toBe(site === "estate" ? 16 : 0);
    const option = journeyOptions(ready, "journey").find(row => row.action.kind === "battle" && row.action.battle === site)!;
    expect(option.reward?.includes("修行 16")).toBe(site === "estate");
    p.fight(site);
    expect(p.state.foundationJourney.won).toContain(site);
    expect(p.state.foundationJourney.sides[site].step).toBe(2);
    expect(p.state.foundationJourney.last).toContain(`首胜灵石 +${challenges[site].prize}`);
    expect(p.state.foundationJourney.cultivation - ready.foundationJourney.cultivation).toBe(gain);
  }
  p.cultivate(200);
  expect(p.state.foundationJourney.springAppointments?.attended).toEqual({ estate: null, snow: null });
});

it("v85 history preserves already-earned wins and creates no missed visit or extra early reward", () => {
  const p = journeyPlayer(departure);
  p.act({ kind: "travel", destination: "estate" });
  p.act({ kind: "sideInvestigate", side: "estate" });
  p.fight("estate");
  const old = { ...withoutChronicle(p.state), version: 85 };
  const upgraded = migrateSave(old);
  expect(upgraded.version).toBe(SAVE_VERSION);
  expect(upgraded.foundationJourney).toEqual(old.foundationJourney);
  expect(springAppointmentTrace(upgraded, "estate")).toBe("");
  expect(firstTrialCultivation(upgraded, "snow")).toBe(0);
  expect(springAppointmentQuote(upgraded, "estate", upgraded.month).cultivation).toBe(0);
  const corrupt = structuredClone(upgraded);
  corrupt.foundationJourney.springAppointments = { firstMonth: upgraded.month - 1, attended: { estate: upgraded.month - 1, snow: upgraded.month - 1 } };
  expect(validState(corrupt)).toBe(false);
  expect(() => migrateSave({ ...corrupt, version: 85 })).toThrow();
});
