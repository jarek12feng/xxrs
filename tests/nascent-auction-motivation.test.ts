import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { counter } from "../docs/verification/counter";
import { highView } from "../src/high-realms/rules";
import { offerNote } from "../src/economy/peers/report";
import { holdings } from "../src/economy/holdings";
import { opportunity } from "../src/economy/market";

const at: Record<string, State> = {};
const option = (s: State, id: string) => highView(s).list.find(a => a.id === id);
function command(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", step, action, id: "gem-" + step });
}
function act(s: State, ...actions: string[]) {
  for (const action of actions) {
    const next = command(s, action);
    if (next === s || !validState(next))
      throw Error([s.high?.scene, action, option(s, action)?.blocked, next === s ? "blocked" : "invalid"].join("/"));
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}
beforeAll(() => {
  const normal = run("blade", 56231, "friend", (s) => {
    const v = s.high!;
    if (!v.duel) at[v.scene === "keys" && v.power >= 1200 ? "eye" : v.scene] ??= s;
  });
  expect(normal.end).toBe("ascend");
}, 90000);

it("长关前可筹上品，离席会错过雷契，走原路仍能争髓飞升", () => {
  expect(highView(at.middle!).frame.story).toContain("归墟晶心");
  const s = at.keys!;
  expect(option(s, "grow")?.hint).toContain("晶心");
  expect(option(s, "challenge-gem")?.hint).toContain("无雷契");
  expect(command(s, "take-gem")).toBe(s);
  expect(at.eye!.estate?.peers?.deals.gem?.way).toBe("passed");
  expect(option(at.eye!, "marrow")).toBeDefined();
  expect(command(at.eye!, "callThunder")).toBe(at.eye!);
  const yielded = act(s, "yield-gem");
  expect(command(yielded, "take-gem")).toBe(yielded);
});

it("两阶筹资，买契与燃晶分别兑现，错过雷网也能凭契取髓一次", () => {
  let s: State | undefined;
  const end = run("blade", 7553, "friend", (state) => {
    if (state.high!.scene === "keys" && state.high!.power === 600) s ??= state;
  }, {}, (_, p) => p.v.scene === "middle" && p.list.some(a => a.id === "commissionArt" && !a.blocked) ? "commissionArt" : undefined);
  expect(end.end).toBe("ascend");
  const ready = act(s!, "commissionArt", "exchangeUpper", "exchangeUpper");
  expect(holdings(ready).upper).toBe(6);
  expect(offerNote(ready)).toContain("雷契");
  const won = act(ready, "take-gem");
  const price = won.estate!.peers!.deals.gem!.price;
  expect(holdings(won).upper).toBe(6 - price);
  expect(holdings(won).supreme).toBe(holdings(ready).supreme + 1);
  expect(command(won, "take-gem")).toBe(won);
  expect(option(won, "callThunder")).toBeUndefined();
  let eye = act(won, "work36", "focus", "rushCrystal", "domain");
  while (eye.high!.duel) eye = act(eye, counter(highView(eye).list));
  eye = act(eye, "allow");
  expect(holdings(eye).supreme).toBe(holdings(ready).supreme);
  expect(option(eye, "callThunder")?.hint).toContain("雷髓");
  while (eye.month <= eye.high!.thunderBy!) eye = act(eye, "work36");
  expect(option(eye, "marrow")).toBeUndefined();
  expect(option(eye, "lateThunder")).toBeDefined();
  const claim = act(eye, "callThunder");
  expect(claim.high?.marks).toContain("thunder");
  expect(claim.high?.council?.seats.trialBank?.owner).toBe(3);
  expect(claim.high?.scene).toBe("fourth");
  expect(command(claim, "callThunder")).toBe(claim);
  expect(opportunity(highView(ready))?.id).toBe("take-gem");
}, 90000);
