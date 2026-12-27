import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { qiEnemyTell, qiPreview } from "../src/qi-journey/rules";
import { encounter } from "../src/turning-point/encounter";
import { foundationStep } from "../tools/foundation-playthrough";

function advance(s: State, stop: (n: State) => boolean) {
  for (let i = 0; i < 360 && !stop(s); i++) {
    const before = s;
    const step = foundationStep(s, true, s.path === "wood" ? "medicine" : "wander");
    s = dispatch(s, { ...step, id: "route-" + s.seen.length + "-" + s.month + "-" + i });
    if (before === s || !validState(s)) throw new Error(JSON.stringify(step));
  }
  expect(stop(s)).toBe(true);
  return s;
}
function act(s: State, action: Extract<Intent, { type: "qiJourney" }>["action"]) {
  return dispatch(s, { type: "qiJourney", action, id: action + "-" + s.seen.length + "-" + s.month });
}
const windowOpen = (s: State) => !!encounter(s);
const first = (wood: boolean) =>
  createGame("行舟", wood ? "wood" : "sword", 42, wood ? "insightful" : "sturdy", "male");
it("普通战不停，泉底第一合一次择取，撤退不带回，旧档不补发", () => {
  const normal = advance(first(true), (s) => s.qiJourney.duel?.turn === 1);
  expect(encounter(normal)).toBeUndefined();
  expect(act(normal, "liftRoot")).toBe(normal);
  const start = advance(normal, windowOpen);
  const old = structuredClone({...start, version:122});
  delete old.qiJourney.duel!.rhythm;
  delete old.qiJourney.duel!.rival;
  expect(migrateSave(old)).toEqual({...old,version:start.version});
  const root = act(start, "liftRoot");
  expect(root.limit).toBe(start.limit);
  expect(root.month).toBe(start.month);
  expect(root.seed).toBe(start.seed);
  expect(act(root, "traceEcho")).toBe(root);
  expect(act(root, "withdraw").qiJourney.springFind).toBeUndefined();
  expect(act(root, "withdraw").limit).toBe(start.limit);
  expect(migrateSave(root)).toEqual(root);
  expect(() => migrateSave({ ...root, version: 122 })).toThrow();
  const won = advance(root, (s) => s.qiJourney.essence);
  expect(won.limit).toBe(start.limit + 180);
  expect(won.qiJourney.springFind).toBe("liftRoot");
  expect(act(won, "liftRoot")).toBe(won);
  const alternate = advance(act(start, "traceEcho"), (s) => s.qiJourney.essence);
  expect(alternate.limit).toBe(start.limit);
  expect(alternate.qiJourney.springFind).toBe("traceEcho");
});
it("山岳取钥开启暗门，截销与取图互斥，预演和实战只免两合反击", () => {
  const start = advance(first(false), windowOpen);
  expect(act(start, "traceEcho")).toBe(start);
  const key = act(start, "stoneKey");
  expect(validState(key)).toBe(true);
  expect(key.qiJourney.duel!.hp).toBe(start.qiJourney.duel!.hp);
  const bad = structuredClone(key);
  bad.qiJourney.duel!.choice = "traceEcho";
  expect(validState(bad)).toBe(false);
  const vault = advance(key, windowOpen);
  expect(vault.qiJourney.springFind).toBe("stoneKey");
  expect(act(vault, "readSeal").qiJourney.duel!.choice).toBe("readSeal");
  let cut = act(vault, "cutPin");
  expect(act(cut, "readSeal")).toBe(cut);
  for (const left of ["两合", "一合"]) {
    expect(qiEnemyTell(cut)).toContain(left);
    expect(qiPreview(cut, "guard")?.incoming).toBe(0);
    const hp = cut.qiJourney.duel!.hp;
    cut = act(migrateSave(cut), "guard");
    expect(cut.qiJourney.duel!.hp).toBe(hp);
  }
  expect(qiEnemyTell(cut)).not.toContain("免受");
  expect(qiPreview(cut, "guard")?.incoming).toBeGreaterThan(0);
  const road = advance(cut, (s) => !!s.qiJourney.originRoad);
  expect(road.qiJourney.vaultFind).toBe("cutPin");
  expect(act(road, "seal:years")).toBe(road);
});
it("同一条分流法路线可折寿赶路，或卖掉路引付阵钱；临终、缺钱、重复启阵均不结算", () => {
  const echo = act(advance(first(true), windowOpen), "traceEcho");
  const seal = act(advance(echo, windowOpen), "readSeal");
  const road = advance(seal, (s) => !!s.qiJourney.originRoad);
  expect(road.qiJourney.vaultFind).toBe("readSeal");
  const poor = { ...road, stones: 26 };
  expect(act(poor, "seal:stones")).toBe(poor);
  const dying = { ...road, age: road.limit - 145 };
  expect(act(dying, "seal:years")).toBe(dying);
  const years = act(poor, "seal:years");
  expect([years.month, years.qi, years.limit, years.stones]).toEqual([
    road.month + 1,
    road.qi + 30,
    road.limit - 144,
    26,
  ]);
  expect(act(years, "seal:years")).toBe(years);
  expect(act(years, "road:root")).toBe(years);
  const close = act({ ...poor, qi: 310 }, "seal:years");
  expect(close.qi).toBe(320);
  expect(act(close, "road:root").qiJourney.originRoad?.outcome).toBe("root");
  const sold = act(poor, "road:cash");
  const stones = act(sold, "seal:stones");
  expect([stones.month, stones.qi, stones.limit, stones.stones]).toEqual([
    sold.month + 1,
    sold.qi + 24,
    sold.limit,
    2,
  ]);
  expect(act(stones, "road:root")).toBe(stones);
  expect(years.qiJourney.people.core).toBe(true);
  expect(stones.qiJourney.people.core).toBe(false);
  const duplicate = structuredClone(stones);
  duplicate.qiJourney.people.core = true;
  expect(validState(duplicate)).toBe(false);
  const missing = structuredClone(sold);
  missing.qiJourney.people.core = false;
  expect(act(missing, "seal:stones")).toBe(missing);
  expect(migrateSave(stones)).toEqual(stones);
  expect(migrateSave(years)).toEqual(years);
  expect(validState({ ...stones, qiJourney: { ...stones.qiJourney, vaultFind: "cutPin" } })).toBe(false);
});

it("两度勘阵能补上错过的内府暗门，拓图仍须放弃截流手", () => {
  const spring = advance(first(false), windowOpen);
  const vault = advance(act(spring, "liftRoot"), windowOpen);
  expect(vault.qiJourney.preparations.map(p => p.wander)).toEqual([3, 3]);
  const offer = encounter(vault)!.offers.find(o => o.id === "readSeal")!;
  expect(offer).toMatchObject({source:"两度勘阵", error:""});
  expect(offer.cost).toBe(Math.ceil(vault.qiJourney.duel!.maxHp! / 4));
  const opened = act(vault,"readSeal");
  expect(opened.qiJourney.duel!.choice).toBe("readSeal");
  expect(act(migrateSave(opened),"cutPin")).toEqual(opened);
  const other = structuredClone(vault);
  other.qiJourney.preparations[1]!.wander = 2;
  expect(act(other,"readSeal")).toBe(other);
  const forged = structuredClone(opened);
  forged.qiJourney.preparations[1]!.wander = 2;
  expect(validState(forged)).toBe(false);
});
