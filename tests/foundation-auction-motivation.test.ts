import { beforeAll, expect, it } from "vitest";
import { journey } from "../docs/verification/second-volume-1228/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { view } from "../src/second-volume/rules";
import { fieldTreasures } from "../src/second-volume/field-treasures";
import { mirrorBearer } from "../src/second-volume/mirror";

const at: Record<string, State> = {};
beforeAll(() => {
  journey("spring", 3571, "give", (s) => {
    const v = s.second!;
    if (!v.duel) at[v.scene] ??= s;
  });
});
function act(s: State, ...actions: string[]) {
  for (const action of actions) {
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, { type: "volume", action, step, id: "buyer-" + step });
    expect(n, action).not.toBe(s);
    expect(validState(n), action).toBe(true);
    s = migrateSave(JSON.parse(JSON.stringify(n)))!;
  }
  return s;
}
const offer = (s: State, id: string) => view(s).list.find(a => a.id === id);
function fund(s: State, amount: number) {
  while (s.stones < amount) s = act(s, "work3");
  return s;
}
function buy(s: State) {
  for (let i = 0; i < 6 && s.second!.scene === "market"; i++) s = act(s, "up20");
  expect(s.second!.scene).not.toBe("market");
  return s;
}

it("石匣分髓前得知替代矿源，末月到场仍可竞价，但保不住免炉", () => {
  expect(offer(at.division, "pan")!.hint).toContain("晴川");
  expect(view(at.forge).frame.story).toContain("照隙镜");
  const ready = act(fund(at.commission, 440), "give", "work3", "work3");
  expect(offer(ready, "bidcrystal")!.hint).toContain("另付360石");
  const crystal = buy(act(ready, "bidcrystal"));
  expect(crystal.second!.flags.ore).toBe(true);
  expect(crystal.second!.mirror).toBe("ye");
  expect(crystal.second!.flags.free).toBeUndefined();
  expect(offer(crystal, "bidcrystal")).toBeUndefined();
  expect(view(crystal).frame.story).not.toContain("晴川有块矿晶");
});

it("竞得照隙镜，可在断潮以镜代阵，两人都不用付石，收镜则恢复原价", () => {
  const ready = act(fund(at.commission, 400), "give");
  const bid = act(ready, "bidmirror");
  expect(fieldTreasures(bid)[0]?.slice(0,3)).toEqual(["up20","照隙镜","/art/treasures/mirror"]);
  const m = buy(bid);
  expect(m.second!.mirror).toBe("me");
  expect(m.qiJourney.volume!.last).toContain("断潮");
  const t = structuredClone(at.threshold);
  t.second!.mirror = m.second!.mirror;
  t.treasures.owned.mirror = 1;
  t.treasures.equipped = ["mirror"];
  expect(fieldTreasures(t)[0]?.[0]).toBe("probe");
  const seen = act(t, "probe");
  expect(fieldTreasures(seen)[0]?.[0]).toBe("amendSeal");
  expect(fieldTreasures(act(seen, "gearmirror"))).toEqual([]);
  expect(offer(seen, "amendSeal")!.text).toContain("照隙镜");
  expect(offer(act(seen, "gearmirror"), "amendSeal")!.hint).toMatch(/[1-9]\d+ 石/);
  const joined = act(seen, "amendSeal");
  expect(mirrorBearer(joined)).toBe("water");
  expect(joined.second!.cash).toEqual(seen.second!.cash);
  expect(joined.stones).toBe(seen.stones);
  expect(joined.foundationJourney.cliff?.spring).toBe(true);
});

it("晴川封匣，长春辨双蕊。末月赶得上，迟一步只能往药圃或雪岭", () => {
  expect(view(at.meet).frame.story).toContain("400");
  const offerAt = act(fund(at.meet, 600), "skip", "news");
  const last = act(offerAt, "work3", "work1", "work1");
  expect(offer(last, "bidmedicine")!.hint).toContain("两炉");
  expect(offer(last, "bidmedicine")!.hint).not.toContain("芝心将入炉");
  expect(offer(last, "work1")!.hint).toContain("芝心将入炉");
  const seller = last.second!.holder as "su" | "he";
  const opening = act(last, "bidmedicine");
  expect(fieldTreasures(opening)).toEqual([]);
  const result = buy(opening);
  expect(result.second!.cash[seller] - opening.second!.cash[seller]).toBe(last.stones - result.stones);
  expect(result.goldenCore.medicine).toBe(2);
  expect(result.goldenCore.gathered).toBe(2);
  expect(result.qiJourney.volume!.last).toContain("两炉");
  expect(offer(result, "bidmedicine")).toBeUndefined();
  const passed = act(opening, "pass");
  expect(passed.goldenCore.medicine).toBe(0);
  expect(passed.stones).toBe(last.stones);
  const missed = act(last, "work1");
  expect(offer(missed, "bidmedicine")).toBeUndefined();
  expect(offer(missed, "garden") && offer(missed, "snow")).toBeTruthy();
});

it("同一封匣，听松看不见第二蕊，晴川买来的镜可照出暗蕊", () => {
  let meet!: State;
  journey("blade", 7142, "fair", s => {
    if (s.second!.scene === "meet") meet ??= s;
  });
  const noMirror = act(fund(meet, 600), "skip", "news");
  const mirror = structuredClone(noMirror);
  mirror.second!.mirror = "me";
  mirror.treasures.owned.mirror = 1;
  expect(buy(act(noMirror, "bidmedicine")).goldenCore.medicine).toBe(1);
  const bid = act(mirror, "bidmedicine");
  expect(fieldTreasures(bid)[0]?.slice(0,3)).toEqual(["up20","镜中双蕊","/art/treasures/mirror"]);
  expect(view(bid).frame.story).toContain("照隙镜");
  expect(buy(bid).goldenCore.medicine).toBe(2);
  const missing = structuredClone(mirror);
  missing.treasures.owned.mirror = 0;
  expect(offer(missing, "bidmedicine")!.hint).not.toContain("两炉");
});

it.each([["su","苏婉宁"],["ye","叶照"]] as const)("论道只在持镜人 %s 上场时亮镜", (owner, name) => {
  const ring = structuredClone(at.ring!);
  const v = ring.second!;
  v.round = 1;
  v.mirror = owner;
  delete v.flags.furnace;
  delete v.flags.scar;
  delete v.flags.heldStake;
  if (owner === "ye") v.flags.saved = true;
  else delete v.flags.saved;
  expect(mirrorBearer(ring, "裴逐风")).toBeUndefined();
  expect(mirrorBearer(ring, name)).toBe(owner);
  const page = view(ring);
  expect(page.frame.actor).toBe(name);
  page.list.find(a => a.id === "bout")!.run();
  expect(mirrorBearer(ring)).toBe(owner);
  expect(view(ring).frame.reading).toContain("照隙镜");
  v.mirror = "none";
  expect(mirrorBearer(ring)).toBeUndefined();
  expect(view(ring).frame.reading).not.toContain("照隙镜");
});

it("场外买主囊中不足，不可强扣，也不得重开旧场", () => {
  const poor = act(at.commission, "give");
  poor.second!.cash.ye = 60;
  const passed = act(poor, "work3", "work3", "work1");
  expect(passed.second!.mirror).toBe("none");
  expect(passed.second!.cash.ye).toBe(60);
  expect(passed.qiJourney.volume!.last).toContain("流拍");
  expect(act(passed, "work1").qiJourney.volume!.last).not.toContain("流拍");
  expect(offer(passed, "bidmirror")).toBeUndefined();
});
