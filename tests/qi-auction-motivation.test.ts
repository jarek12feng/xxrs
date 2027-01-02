import { beforeAll, expect, it } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { secretBeat } from "../src/combat";
import { responses } from "../src/first-volume/encounters";
import { offers } from "../src/first-volume/rules";
import { setting } from "../src/first-volume/presentation";

function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, { type: "volume", step, action, id: "auction-" + step });
    if (n === s || !validState(n)) throw Error([action, s.month, s.qiJourney.volume!.scene].join("/"));
    s = migrateSave(JSON.parse(JSON.stringify(n)));
  }
  return s;
}
const offer = (s: State, id: string) => offers(s).find((a) => a.id === id);
let early: State;
beforeAll(() => {
  const normal = play("spring", 33041, "give", (s) => {
    if (!early && s.qi === 360 && s.foundation === 12 && s.qiJourney.volume!.scene === "home") early = s;
  });
  expect(normal.done).toBe(true);
  expect(normal.steps).not.toContain("open");
});

it("弃采前能看见上品丹的代价，长工按缺口计月，筹足不代叫价", () => {
  expect(offer(early, "dose")?.hint).toContain("249");
  const ready = act(early, "base", "work", "fire", "ease", "work", "poison", "ease", "dose");
  const terms = offer(ready, "fundBottle")!;
  expect(terms.hint).toContain("北坡");
  const funded = act(ready, "fundBottle");
  expect(funded.month - ready.month).toBe(terms.months);
  expect(funded.stones).toBe(128);
  expect(funded.pills).toBe(0);
  expect(funded.qiJourney.volume!.flags.auction).toBeUndefined();
  expect(offer(funded, "fundBottle")).toBeUndefined();
  expect(offer(funded, "open")?.hint).toContain("裴逐风");
  expect(setting(funded).speech).toContain("上品");
  const won = act(funded, "open", "bid", "bid");
  expect(won.herbs).toBe(funded.herbs);
  expect(offer(won, "dew")).toBeDefined();
  expect(setting(won).item).toBe("/art/items/foundation-pill.webp");
  expect(setting(early).item).not.toContain("dew-herb");
});

it("封瓶和余露一同交割，根基满二十四可护末息，失手不白送心诀", () => {
  const ready = act(early, "base", "work", "fire", "ease", "work", "poison", "ease",
    ...Array(5).fill(["work", "job8"]).flat(), "work", "job1", "work", "job1", "dose");
  const auction = act(ready, "open");
  expect(auction.foundation).toBe(18);
  expect(auction.stones).toBe(ready.stones);
  const won = act(auction, "bid", "bid");
  expect([won.stones, won.pills, won.foundation]).toEqual([0, 1, 24]);
  expect(offer(act(won, "dose"), "open")).toBeUndefined();
  expect(offer(won, "pill")?.blocked).toContain("旗");
  expect(dispatch(won, {type:"volume", action:"pill", id:"rush-auction", step:won.qiJourney.volume!.step})).toBe(won);
  let wonFlags = won;
  for (let i = 0; i < 2; i++) {
    wonFlags = act(wonFlags, "friends", "rank");
    while (wonFlags.qiJourney.volume!.scene === "duel") {
      const v = wonFlags.qiJourney.volume!;
      const beat = secretBeat(0, v.foe, v.turn);
      wonFlags = act(wonFlags, beat ? beat.impact ? beat.answer : beat.prepare : responses[v.roll % 3]!);
    }
  }
  let knock = act(wonFlags, "pill");
  for (let i = 0; i < 2; i++) knock = act(knock, "pulse" + (knock.qiJourney.volume!.roll % 2));
  expect(offer(knock, "pulse0")?.hint).toContain("根基");
  const end = act(knock, "pulse" + (1 - knock.qiJourney.volume!.roll % 2));
  expect(end.realm).toBe(1);
  expect(end.qiJourney.volume!.flags.truePulse).toBeUndefined();
  const lost = act(auction, "concede");
  expect([lost.stones, lost.pills, lost.foundation]).toEqual([128, 0, 18]);
});

it("赶不上落槌便不劝长工，错过后看见买主和补救", () => {
  const late = act(early, "base", ...Array(7).fill(["work", "job8"]).flat());
  expect(offer(act(late, "dose"), "fundBottle")).toBeUndefined();
  expect(offer(act(late, "work"), "job8")?.hint).toContain("错过落槌");
  const missed = act(late, "work", "job8");
  expect(missed.qiJourney.volume!.last).toContain("裴逐风");
  expect(offer(act(missed, "dose"), "plant")).toBeTruthy();
  const empty = structuredClone(late);
  Object.assign(empty.qiJourney.volume!.economy.cash, { pei: 0, chi: 0, yan: 0 });
  const withdrawn = act(empty, "work", "job8");
  expect(withdrawn.qiJourney.volume!.last).toContain("无人应价");
  expect(offer(act(withdrawn, "dose"), "open")).toBeUndefined();
  expect(withdrawn.pills).toBe(0);
});
