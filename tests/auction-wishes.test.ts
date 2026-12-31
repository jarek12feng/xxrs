import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { play } from "../docs/verification/first-volume-1228/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { transfer } from "../src/economy/holdings";
import { highView } from "../src/high-realms/rules";
import { view } from "../src/second-volume/rules";
import { offers } from "../src/first-volume/rules";
import { consignments } from "../src/economy/consignments/orders";
import { selection } from "../src/economy/consignments/record";
import { companions } from "../src/combat/companion-relic";

const at: Record<string, State> = {};
beforeAll(() => {
  play("spring", 33041, "give", (s) => {
    if (
      s.qiJourney.volume!.scene === "home" &&
      s.qiJourney.volume!.flags.trained
    )
      at["gate" + s.qiJourney.gates] ??= s;
  });
  journey("spring", 3571, "give", (s) => {
    if (s.second!.scene === "commission" && !s.second!.flags.closed)
      at.forge ??= s;
  });
  run("blade", 56231, "friend", (s) => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
  });
}, 90000);
function act(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", step, id: "wish-" + step, action });
}
function saved(s: State, action: string) {
  const t = act(s, action);
  expect(t === s, action).toBe(false);
  expect(validState(t), action).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(t)));
}
const list = (s: State) =>
  s.high ? highView(s).list : s.second ? view(s).list : offers(s);
const extra = (s: State) => list(s).filter((a) => a.id.startsWith("consign-"));

it("拍帖可记下一件心愿，读档不改运、不耗时、不付石，改选和取消均须本人确认", () => {
  const start = at.imprint!;
  const s = saved(start, "wish-copper");
  expect([s.seed, s.month, s.stones]).toEqual([
    start.seed,
    start.month,
    start.stones,
  ]);
  expect(s.qiJourney.volume!.fair?.wish).toBe("copper");
  expect(act(s, "wish-copper")).toBe(s);
  expect(act(s, "wish-unknown")).toBe(s);
  expect(act(s, "wish-mirror")).toBe(s);
  const changed = saved(s, "wish-scroll");
  expect(changed.qiJourney.volume!.fair?.wish).toBe("scroll");
  expect(
    saved(changed, "wish-off").qiJourney.volume!.fair?.wish,
  ).toBeUndefined();
  expect(extra(start)).toHaveLength(0);
});

it("v194 原档不虚构寄拍，拒收伪造心愿、未来境界和重复成交", () => {
  const old = structuredClone(at.auction!);
  const upgraded = migrateSave({ ...old, version: 194 });
  expect(upgraded.qiJourney.volume!.fair).toBeUndefined();
  expect(upgraded.version).toBeGreaterThan(194);
  for (const fair of [
    { wish: "__proto__" },
    { won: ["soul-herbs"] },
    { won: ["golden-herbs", "golden-herbs"] },
    { won: [] },
    { wish: "ore", bonus: 1 },
  ]) {
    Object.assign(old.qiJourney.volume!, { fair });
    expect(validState(old)).toBe(false);
  }
  Object.assign(old.qiJourney.volume!, { fair: { wish: "copper" } });
  expect(() => migrateSave({ ...old, version: 194 })).toThrow();
});

it("每境寄拍仅取一件，重载或换招不能重买，灵草按原库存结算", () => {
  const market = saved(at.gate1!, "gear");
  const forge = saved(at.forge!, "give");
  for (const state of [market, forge, at.auction!, at.keys!]) {
    const s = structuredClone(state);
    transfer(s, 40000);
    const bids = extra(s);
    expect(bids).toHaveLength(2);
    const herb = bids.find((a) => a.id.endsWith("-herbs"))!;
    const poor = structuredClone(s);
    transfer(poor, -poor.stones);
    expect(act(poor, herb.id)).toBe(poor);
    const won = saved(s, herb.id);
    expect(won.stones).toBeLessThan(s.stones);
    expect(won.herbs).toBeGreaterThan(s.herbs);
    expect(won.seed).toBe(s.seed);
    expect(extra(won)).toHaveLength(0);
    for (const bid of bids) expect(act(won, bid.id)).toBe(won);
    expect(act(at.gate0!, herb.id)).toBe(at.gate0);
  }
});

it("有钱也不能提前取器，寄拍与自铸共用战绩、工期、存量与灵契", () => {
  const start = structuredClone(at.auction!);
  transfer(start, 40000);
  const lot = consignments(start).find((l) => l.kind === "法器")!;
  const id = "consign-" + lot.id;
  for (const rare of ["lamp", "mirror", "bell", "tideSeal", "copper"])
    expect(act(start, "consign-golden-" + rare)).toBe(start);
  expect(act(at.imprint!, id)).toBe(at.imprint);
  const waiting = saved(start, "work1");
  expect(act(waiting, id)).toBe(waiting);
  const novice = structuredClone(start);
  novice.high!.wins = 1;
  expect(act(novice, id)).toBe(novice);
  const marked = saved(start, "wish-" + lot.id);
  const acquired = saved(marked, id);
  expect(acquired.stones).toBe(start.stones - lot.price);
  expect(acquired.month - start.month).toBe(6);
  expect(acquired.qiJourney.volume!.fair).toEqual({ won: [lot.id] });
  expect(acquired.estate!.forge).toEqual({
    owned: [lot.id.slice(7)],
    active: null,
    charge: 0,
  });
  expect(acquired.treasures).toEqual(start.treasures);
  expect(act(acquired, id)).toBe(acquired);
  const leave = saved(acquired, "skipAuction");
  expect(leave.high!.marks).not.toContain("copper");
  expect(list(leave).some((a) => a.id === "forge-" + lot.id.slice(7))).toBe(
    false,
  );
  const lost = saved(saved(start, "wish-copper"), "skipAuction");
  expect(lost.qiJourney.volume!.fair).toBeUndefined();
});

it("各境按生辰定匣，调息、窥价与换装不重抽，特殊法宝不入池", () => {
  const expected = new Set(Object.keys(companions));
  for (const base of [at.auction!, at.keys!]) {
    const s = structuredClone(base);
    const found = new Set<string>();
    for (let seed = 1; seed <= 64; seed++) {
      s.birthSeed = seed;
      const [lot] = consignments(s);
      const id = lot!.id.split("-")[1] as keyof typeof companions;
      found.add(id);
      expect(lot!.price).toBeGreaterThanOrEqual(companions[id].price * 0.9);
      expect(lot!.price).toBeLessThanOrEqual(companions[id].price);
      const ids = selection(s);
      s.seed++;
      expect(selection(s)).toEqual(ids);
      expect(consignments(s)[0]!.price).toBe(lot!.price);
    }
    expect(found).toEqual(expected);
  }
});
