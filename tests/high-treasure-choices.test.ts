import HallPractice from "../src/second-volume/HallPractice.vue";
import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { counter } from "../docs/verification/counter";
import { highView } from "../src/high-realms/rules";
import { offering } from "../src/insights/treasures";
import { deadlines } from "../src/high-realms/contested";
import { renderToString } from "vue/server-renderer";
import { h } from "vue";
import FieldDecisions from "../src/second-volume/FieldDecisions.vue";
import { inventoryArtId, itemArt } from "../src/presentation/art";
import { fieldTreasures } from "../src/second-volume/field-treasures";
import { tools } from "../src/threshold/items";
import { momentFilm } from "../src/threshold/moment";

import { epilogue, epilogueArt } from "../src/high-realms/epilogue";
import { artifactIds } from "../src/equipment/control";
import CarriedTools from "../src/second-volume/CarriedTools.vue";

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
  while (next.high!.duel) next = act(next, counter(highView(next).list));
  return next;
}
beforeAll(() => {
  // 这条实战路线能付两种温印费用，并在诸宗会夺魁。
  const result = run("blade", 7553, "friend", (s) => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
    if (s.high!.scene === "oldHall" && choice(s, "passArt")) at.gift = s;
  }, { prize: ["tideScript"], forgeLand: ["temperForCrystal"] });
  expect(result.end).toBe("ascend");
  expect(at.prize?.conclave.wins).toBe(3);
  expect(choice(at.prize!, "tideScript")?.blocked).toBe("");
}, 30000);

it("镇潮印先取印与先取经两路，都在温养后亮起玉钮", () => {
  expect(fieldTreasures(at.seal!)[0]?.[2]).toBe("/art/outer-sea/seal");
  const first = act(at.seal!, "seal", "mine");
  let later = act(at.seal!, "manual", "mine");
  for (let i = 0; i < 5 && later.high!.scene === "forge"; ++i) {
    if (later.injury) later = act(later, "rest");
    later = fight(later, "shell");
  }
  expect(later.high!.scene).toBe("imprint");
  for (const s of [first, later]) {
    const image = (game: State) => itemArt(inventoryArtId(game, "tideSeal"));
    expect(image(s)).toBe("/art/outer-sea/seal.webp");
    expect(fieldTreasures(s)[0]?.[0]).toBe("temper");
    expect(choice(s, "temper")?.blocked).toBe("");
    const ready = act(s, "temper");
    expect(momentFilm(s, ready, "temper")).toMatchObject({ kind:"moment", moment:{shot:"tool",tool:"tideSeal"} });
    expect(ready.qiJourney.volume!.last).toContain("青玉");
    expect(image(ready)).toBe("/art/treasures/seal.webp");
    expect(image(ready)).toBe("/art/" + tools.tideSeal + ".webp");
    expect(fieldTreasures(ready).find(([id]) => id === "temper")).toBeUndefined();
  }
});

it("机缘的现场入口只随可选命令出现，取走后不留第二份", async () => {
  function field(game: State) {
    return renderToString(h(FieldDecisions, { game, actions: highView(game).list, locked: false }));
  }
  const prize = await field(at.prize!);
  expect(await field(at.question!)).toContain('data-field="proof"');
  expect(choice(at.question!, "blade")?.hint).toContain("账");
  expect(await field(at.oldBlade!)).toContain('data-field="handSword"');
  expect(await field(at.windLetter!)).toContain('data-field="openLetter"');
  expect(await field(at.beyond!)).toContain('data-field="ascend"');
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
  const s = act(at.pearl!, "work4");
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
  let funded = refill;
  for (let i = 0; i < 4 && funded.stones < 3600; i++) funded = act(funded, "work4");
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

it.each(artifactIds)("传宝 %s 选宝、解印、行囊和渡口回看取同一件实物", async tool => {
  const hall = structuredClone(at.gift!);
  hall.outerSea.seal = hall.outerSea.attuned = true;
  hall.conclave.attuned = true;
  hall.itemGrowth.golden.blade = "attuned";
  const url = "/art/" + tools[tool] + ".webp";
  expect(fieldTreasures(hall).find(([id]) => id === "offer-" + tool)?.[2]).toBe("/art/" + tools[tool]);
  highView(hall).list.find(a => a.id === "offer-" + tool)!.run();
  const confirm = highView(hall);
  const html = await renderToString(h(FieldDecisions, {game: hall, actions: confirm.list, locked:false}));
  expect(html).toContain('data-field="bestow"');
  expect(html).toContain(url);
  expect(await renderToString(h(CarriedTools,{game:hall}))).toContain(url);
  confirm.list.find(a => a.id === "bestow")!.run();
  const given = await renderToString(h(HallPractice,{ game: hall, actions: highView(hall).list, locked: false }));
  expect(given).toContain('class="relic"');
  expect(given).toContain(url);
  expect(await renderToString(h(CarriedTools,{game:hall}))).not.toContain(url);
  hall.high!.scene = "finish";
  hall.result = "山门之内\n演法台上，旧宝在后辈掌中亮了起来。";
  expect(epilogueArt(epilogue(hall).find(page => page.title === "渡口的后来人")!.item)).toBe(url);
});
