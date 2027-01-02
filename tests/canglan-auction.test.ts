import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { saleReport } from "../src/economy/sales";
import { sealedLot } from "../src/economy/thunder-script";
import { transfer } from "../src/economy/holdings";

const at: Record<string, State> = {};
beforeAll(() => {
  run("blade", 7553, "friend", (s) => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
    if (s.high!.duel?.name === "贺崇" && s.high!.duel.turn === 1)
      at.he ??= s;
  });
}, 30000);
function step(s: State, action: string) {
  const n = s.qiJourney.volume!.step;
  return dispatch(s, { id: "canglan-" + n, type: "volume", step: n, action });
}
function play(s: State, ...actions: string[]) {
  for (const action of actions) {
    const next = step(s, action);
    if (next === s || !validState(next)) throw Error(s.high!.scene + "/" + action);
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}
function funded() {
  const s = structuredClone(at.auction!);
  transfer(s, 30000);
  return s;
}
const offer = (s: State, id: string) => highView(s).list.find(a => a.id === id);

it("秦照晚追价时每次均可存读，沉星铁只在落槌时扣一次钱", () => {
  let s = play(at.imprint!, "saveForBone", "keep", "work12", "grow");
  expect(s.estate!.peers!.people.qin!.level).toBeGreaterThan(0);
  const before = s.stones;
  for (const price of [1200, 1800, 2400, 3000]) {
    s = play(s, "lot-ore");
    expect(s.estate!.history).toMatchObject({ price, bidder: "qin" });
    expect(s.stones).toBe(before);
  }
  s = play(s, "lot-ore");
  expect(s.estate!.history!.lot.ore).toBe("me");
  expect(s.stones).toBe(before - 3300);
  expect(step(s, "lot-ore")).toBe(s);
});

it("同一场劫雷只有真印随身才能在首合借雷还击", () => {
  const yes = structuredClone(at.storm1!);
  const no = structuredClone(yes);
  const real = sealedLot(yes);
  yes.estate!.history!.lot[real] = "me";
  no.estate!.history!.lot[real] = "sect";
  no.estate!.history!.lot[real === "ore" ? "scroll" : "ore"] = "me";
  const hit = play(yes, "storm1", "strike");
  const miss = play(no, "storm1", "strike");
  expect(hit.high!.duel!.enemy).toBeLessThan(miss.high!.duel!.enemy);
  expect(hit.qiJourney.volume!.last).toContain("雷篆还击");
  expect(miss.qiJourney.volume!.last).not.toContain("雷篆还击");
});

it("同场同招，只有贺崇自己拍到铜骨才会借它反震", () => {
  const s = funded();
  s.high!.funds = { he: 18000, su: 0, qin: 0, sect: 0 };
  const sold = play(s, "skipAuction");
  expect(sold.high!.rival).toBe("he");
  expect(sold.high!.marks).toContain("debt");
  const foe = structuredClone(at.he!);
  const v = foe.high!;
  v.marks = v.marks.filter(m => !["copper", "suTrade", "debt"].includes(m));
  v.marks.push("debt");
  v.rival = sold.high!.rival;
  const hit = play(foe, "strike");
  v.rival = "sect";
  const plain = play(foe, "strike");
  expect(hit.qiJourney.volume!.last).toContain("铜骨反震");
  expect(plain.qiJourney.volume!.last).not.toContain("铜骨反震");
  expect(hit.high!.duel!.enemy).toBeGreaterThan(plain.high!.duel!.enemy);
});

it("无人能应价时可依明价取走铜骨，不会捏造买家或欠款", () => {
  const s = funded();
  s.high!.funds = { he: 0, sect: 0, su: 0, qin: 0 };
  const left = play(s, "skipAuction");
  expect(left.qiJourney.volume!.last).toContain("流拍");
  expect(offer(s, "bid")?.text).toContain("底价");
  const sole = play(s, "bid");
  expect(sole.high!.scene).toBe("assembly");
  expect(sole.high!.marks).toContain("copper");
  expect(sole.stones).toBe(s.stones - 2400);
  expect(sole.high!.funds).toEqual(s.high!.funds);
});

it("闭关前可专程挣到铜骨的备价，行功后仍可不入席", () => {
  const start = at.imprint!;
  expect(highView(start).frame.story).toContain("铜骨");
  const job = offer(start, "saveForBone")!;
  expect(job.months).toBeGreaterThan(0);
  const ready = play(start, job.id);
  expect(ready.stones - start.stones).toBe(job.months * 500);
  expect(ready.month - start.month).toBe(job.months);
  expect(step(ready, job.id)).toBe(ready);
  const s = at.auction!;
  const left = play(s, "skipAuction");
  expect(left.high!.scene).toBe("assembly");
  expect(left.month).toBe(s.month);
  expect(left.stones).toBe(s.stones);
  expect(left.high!.marks).not.toContain("copper");
  expect(step(left, "bid")).toBe(left);
  const pass = play(s, "bid", "pass");
  expect(pass.high!.funds).toEqual(left.high!.funds);
  expect(pass.estate!.history!.lot).toEqual(left.estate!.history!.lot);
});

it("能辨明一处暗印，未中标时不扣款，带走真迹才能借雷", () => {
  let s = funded();
  s.sense = 36;
  const origin = s.seed;
  let found = 0;
  for (const k of ["ore", "map", "scroll"]) {
    const id = "lot-" + k;
    const a = offer(s, id)!;
    if (a.hint.includes("真印")) {
      found++;
      const before = s.stones;
      for (let i = 0; i < 10 && offer(s, id); i++) s = play(s, id);
      expect(s.stones).toBeLessThan(before);
      expect(s.estate!.history!.lot[k as "ore" | "map" | "scroll"]).toBe("me");
      expect(saleReport(s)).toContain("雷篆");
    } else s = play(s, "pass-" + k);
  }
  expect(found).toBe(1);
  expect(s.seed).toBe(origin);
  expect(offer(s, "lot-seed")!.price).toBe(900);
});

it("拍下铜骨可省试雷台的灵石和年月，结婴时每道雷首合借骨卸雷", () => {
  let s = play(funded(), "bid");
  while (s.high!.scene === "bid") s = play(s, "raise");
  expect(s.high!.marks).toContain("copper");
  expect(saleReport(s)).toContain("引雷铜骨");
  const t = structuredClone(at.thunder!);
  expect(offer(t, "hard")!.months).toBe(12);
  t.high!.marks.push("copper");
  const after = play(t, "hard");
  expect(after.stones).toBe(t.stones);
  expect(after.month - t.month).toBe(3);
  // 认下旧事的护心已可抵尽首雷。两边都斩影，单独比较铜骨卸雷。
  const first = play(at.heart!, "severHeart");
  first.high!.marks = first.high!.marks.filter(k => k !== "copper");
  const withBone = structuredClone(first);
  withBone.high!.marks.push("copper");
  const x = play(first, "storm1", "strike"), y = play(withBone, "storm1", "strike");
  expect(y.high!.duel!.hp).toBeGreaterThan(x.high!.duel!.hp);
  expect(y.qiJourney.volume!.last).toContain("铜骨");
});
