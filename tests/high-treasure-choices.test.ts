import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { highView } from "../src/high-realms/rules";
import { offering } from "../src/insights/treasures";
import { deadlines } from "../src/high-realms/contested";
import { renderToString } from "vue/server-renderer";
import { h } from "vue";
import FieldDecisions from "../src/second-volume/FieldDecisions.vue";

const at: Record<string, State> = {};
const choice = (s: State, id: string) => highView(s).list.find(a => a.id === id);
function step(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { id: "treasure-" + step, type: "volume", action, step });
}
function act(s: State, ...ids: string[]) {
  for (const id of ids) {
    const n = step(s, id);
    expect(n, s.high!.scene + "/" + id).not.toBe(s);
    expect(validState(n)).toBe(true);
    s = migrateSave(JSON.parse(JSON.stringify(n)));
  }
  return s;
}
function fight(s: State, id: string) {
  let next = act(s, id);
  while (next.high!.duel) next = act(next, "auto");
  return next;
}
beforeAll(() => {
  const result = run("blade", 56231, "friend", (s) => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
  }, { prize: ["tideScript"], forgeLand: ["temperForCrystal"] });
  expect(result.end).toBe("ascend");
}, 30000);

it("机缘的现场入口只随可选命令出现，取走后不留第二份", async () => {
  function field(game: State) {
    return renderToString(h(FieldDecisions, { game, actions: highView(game).list, locked: false }));
  }
  const prize = await field(at.prize!);
  expect(prize).toContain('data-field="tideScript"');
  expect(prize).toContain("tide-shoot.webp");
  expect(prize).toContain('data-field="prizeArt"');
  expect(await field(act(at.prize!, "tideScript"))).not.toContain("tide-shoot.webp");
  expect(await field(at.pearl!)).toContain("spirit-pearl.webp");
  expect(await field(at.forgeLand!)).toContain("realm-crystal.webp");
  const afterFire = await field(act(at.forgeLand!, "temperForCrystal"));
  expect(afterFire).not.toContain("realm-crystal.webp");
  expect(afterFire).not.toContain('data-field="forgeLand"');
  expect(afterFire).toContain('data-field="valley"');
});

it("夺魁可守潮五年参经，首选一物与让席仍能直接赴归潮", () => {
  const venue = at.champion!;
  expect(choice(venue, "champion")!.hint).toContain("还神莲种");
  for (const n of [act(venue, "retire"), act(venue, "champion", "withdraw")]) {
    expect(n.high!.scene).toBe("ambush");
    expect(choice(n, "tideScript")).toBeUndefined();
  }
  const s = at.prize!;
  const book = act(s, "prizeArt");
  const seed = act(s, "prizeRoot");
  expect(book.high!.marks).toContain("bloodLesson");
  expect(book.high!.marks).not.toContain("plantGift");
  expect(seed.high!.marks).toContain("plantGift");
  expect(seed.high!.marks).not.toContain("bloodLesson");
  expect([book.month, seed.month]).toEqual([s.month, s.month]);
  const both = act(s, "tideScript");
  expect(both.qiJourney.volume!.cue).toBe("discern");
  expect(choice(s, "tideScript")).toMatchObject({ months: 60, price: 2400 });
  expect(both.month - s.month).toBe(60);
  expect(both.stones - s.stones).toBe(-2400);
  expect(both.high!.marks).toEqual(expect.arrayContaining(["plantGift", "bloodLesson"]));
  expect(step(both, "tideScript")).toBe(both);
  const poor = structuredClone(s);
  poor.stones = 0;
  poor.estate!.middle = 0;
  expect(choice(poor, "tideScript")!.blocked).toContain("还差");
  expect(step(poor, "tideScript")).toBe(poor);
});

it("莲文合珠两种温法均减半，单取一物照旧，雷台失丹仍能凭药床再开一炉", () => {
  for (const id of ["prizeArt", "prizeRoot"]) {
    const s = fight(act(at.prize!, id), "ambush");
    expect(choice(s, "inherit")!.price).toBe(offering(s, "spiritPearl").price);
  }
  const s = at.pearl!;
  const offer = offering(s, "spiritPearl");
  for (const method of ["inherit", "still"]) {
    expect(choice(s, method)).toMatchObject({ price: offer.price / 2, months: offer.months });
    const n = act(s, method);
    expect(n.stones - s.stones).toBe(-offer.price / 2);
    expect(n.qiJourney.volume!.last).toContain("省下");
    expect(step(n, method)).toBe(n);
  }
  const refill = act(at.heart!, "break", "storm1", "withdraw");
  expect(highView(refill).frame.story).toContain("诸宗会");
  expect(choice(refill, "rootBrew")).toMatchObject({ price: 3600, months: 6 });
  const funded = choice(refill, "rootBrew")!.blocked ? act(refill, "work4") : refill;
  expect(act(funded, "rootBrew").nascentSoul.pills).toBe(1);
});

it("天炉可即取星火、争两宝，或封炉前养剑四年换晶，交易后不能再夺", () => {
  const s = at.forgeLand!;
  const fire = act(s, "co");
  expect(fire.month).toBe(s.month);
  expect(fire.high!.marks).toContain("flame");
  expect(fire.high!.marks).not.toContain("iron");
  const won = fight(s, "star");
  expect(won.high!.marks).toEqual(expect.arrayContaining(["flame", "iron"]));
  const crystal = act(s, "temperForCrystal");
  expect(crystal.qiJourney.volume!.cue).toBe("vault-bronze");
  expect(crystal).toEqual(act(s, "temperForCrystal"));
  expect(crystal.month - s.month).toBe(48);
  expect(crystal.high!.marks).toEqual(expect.arrayContaining(["stars", "iron", "rivalFlame"]));
  expect(crystal.high!.marks).not.toContain("flame");
  expect(crystal.high!.council?.seats.furnace?.owner).toBe(3);
  expect(step(crystal, "star")).toBe(crystal);
  expect(step(crystal, "temperForCrystal")).toBe(crystal);
  expect(highView(at.onePlace!).frame.story).toContain("界源晶");
  expect(highView(at.split!).frame.story).toContain("界源晶");
  expect(act(at.split!, "split", "strike").qiJourney.volume!.last).toContain("原晶承震");
});

it("封炉日恰能出火，少一月仍可分火但不再许诺养成", () => {
  let s = at.forgeLand!;
  const due = deadlines(highView(s))[0];
  while (due - s.month > 48)
    s = act(s, due - s.month >= 52 ? "work4" : "work1");
  expect(choice(s, "temperForCrystal")!.blocked).toBe("");
  expect(act(s, "temperForCrystal").month).toBe(due);
  s = act(s, "work1");
  expect(choice(s, "temperForCrystal")!.blocked).toContain("47月");
  expect(step(s, "temperForCrystal")).toBe(s);
  expect(choice(s, "co")!.blocked).toBe("");
});
