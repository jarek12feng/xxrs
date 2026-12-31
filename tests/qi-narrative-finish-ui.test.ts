import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, type State } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { qiNarrativeEnemy, qiNarrativeNext, type QiNarrativeAction } from "../src/qi-journey/narrative";
import { qiError } from "../src/qi-journey/rules";
import { createCultivator } from "../tools/cultivator-fixture";
import { storyArrived, storyRoute } from "../src/wayfaring/story-routes";
import { narrativeMapNodes } from "../src/wayfaring/narrative-map";
import { completedStoryRoute } from "../src/wayfaring/completed-routes";
import { foundationStep } from "../tools/foundation-playthrough";


let caveArrival: State, cavePrepared: State, caveOpening: State, ambushArrival: State, ambushOpening: State;
let serial = 0;
function send(state: State, action: QiNarrativeAction) {
  const next = dispatch(state, { type: "qiJourney", action, id: `narrative-finish-${++serial}` });
  expect(next, action).not.toBe(state);
  return next;
}

function beforeWinningMove(opening: State) {
  let state = opening;
  for (let i = 0; i < 16; i++) {
    const duel = state.qiJourney.narrative.duel!;
    const {pattern}=qiNarrativeEnemy(state);
    const move = pattern[duel.turn % pattern.length]!;
    const next = send(state, `narrative:${move}`);
    if (!next.qiJourney.narrative.duel) {
      expect(next.qiJourney.narrative.location).toBe(state.qiJourney.narrative.location);
      return { state, move, next };
    }
    expect(next.qiJourney.narrative.duel.turn).toBe(duel.turn + 1);
    state = next;
  }
  throw new Error("Expected a winning narrative round");
}

beforeAll(() => {
  let state = createCultivator("石涧复核", "wood", 42, "insightful");
  for (let i = 0; i < 450 && (qiNarrativeNext(state) !== "cave:depart" || qiError(state, "cave:depart")); i++)
    state = dispatch(state, { ...foundationStep(state), id: `narrative-prepare-${i}` });
  caveArrival = send(state, "cave:depart");
  cavePrepared = (["cave:together", "cave:prepare:array", "cave:mark"] as const).reduce(send, caveArrival);
  caveOpening = send(cavePrepared, "cave:challenge");
  ambushArrival = (["cave:process:separate", "cave:apply", "cave:notes:claim", "cave:return", "ambush:depart"] as const)
    .reduce(send, beforeWinningMove(caveOpening).next);
  ambushOpening = send(ambushArrival, "ambush:fight");
  expect(caveOpening.qiJourney.narrative.duel?.turn).toBe(0);
  expect(ambushOpening.qiJourney.narrative.duel?.turn).toBe(0);
});

it("青嶂截路与药窟分开报价，交札、结伴、擒送或放行沿支路免费回山", () => {
  const home = send(ambushArrival, "ambush:return");
  const trip = storyRoute(home, { type: "qiJourney", action: "ambush:depart" })!;
  expect(trip).toMatchObject({ from: "home", to: "branch", months: 1, error: "" });
  expect(trip.note).toContain("段厉");
  expect(trip.note).not.toContain("窟");
  const branch = send(home, "ambush:depart");
  expect(storyArrived(branch, home, trip)).toBe(true);
  expect(narrativeMapNodes(branch).find(p => p.key === "qi-pass-branch")?.visited).toBe(true);
  const defeated = beforeWinningMove(ambushOpening).next;
  for (const action of ["ambush:yield", "ambush:escort", "ambush:capture", "ambush:release"] as const) {
    const s = action === "ambush:yield" || action === "ambush:escort" ? branch : defeated;
    const plan = storyRoute(s, { type: "qiJourney", action })!;
    expect(plan).toMatchObject({ from: "branch", to: "home", months: 0, error: "" });
    const back = send(s, action);
    expect(storyArrived(back, s, plan)).toBe(true);
    expect([back.month, back.stones, back.herbs]).toEqual([s.month, s.stones, s.herbs]);
    expect(validState(back)).toBe(true);
  }
});

it("药窟和支路伤退可查看已保存的归途，获胜留在现场", () => {
  for (const start of [caveOpening, ambushOpening]) {
    const win = beforeWinningMove(start);
    expect(completedStoryRoute(win.next, win.state)).toBeNull();
    const s = structuredClone(start);
    s.qiJourney.narrative.duel!.hp = 1;
    const move = qiNarrativeEnemy(s).pattern[0] === "strike" ? "discern" : "strike";
    const back = send(s, `narrative:${move}`);
    expect(back.qiJourney.narrative.location).toBe("home");
    expect(completedStoryRoute(back, s)).toMatchObject({
      from: s.qiJourney.narrative.location, to: "home", months: 0, herbs: 0, stones: 0,
    });
  }
});

it("洞内立绳的回执留在当前操作旁，可继续点人物", async () => {
  const before = send(caveArrival, "cave:together");
  const intent = { type: "qiJourney", action: "cave:mark" } as const;
  const after = send(before, intent.action);
  expect(actionReceipt(before, after, intent)?.sceneLocal).toBe(true);
});
