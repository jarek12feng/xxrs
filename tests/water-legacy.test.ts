import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { solutions } from "../docs/verification/paths-1229/solve";
import { foundationLesson } from "../src/first-volume/breakthrough";
import { offers } from "../src/first-volume/rules";
import { actions } from "../src/first-volume/actions";
import { exchangeOptions } from "../src/first-volume/exchange";
import { highView } from "../src/high-realms/rules";
import { retreatTerms } from "../src/high-realms/retreat";
import { valveMask } from "../src/puzzles/currents";
import { waterForm, waterGain, waterTeaching } from "../src/puzzles/water-legacy";
import type { Shallows } from "../src/puzzles/shallows";

const at: Record<string, State> = {};
beforeAll(() => {
  play("blade", 1937, "fair", s => {
    const v = s.qiJourney.volume!;
    at[v.scene === "duel" ? v.foe : v.scene] ??= s;
  });
  journey("blade", 1937, "fair", s => {
    if (s.second!.scene === "pool") at.pool ??= s;
  });
  run("blade", 1937, "friend", s => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
  });
}, 60000);

function step(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", action, step, id: "water-test-" + step });
}
function act(s: State, ...ids: string[]) {
  for (const id of ids) {
    const n = step(s, id);
    if (n === s || !validState(n)) throw Error("invalid " + id);
    s = migrateSave(JSON.parse(JSON.stringify(n)))!;
  }
  return s;
}
function solve(id: keyof Shallows) {
  const s = act(at[id]!, "sluiceTrial");
  const { seed } = s.qiJourney.volume!.shallows![id]!;
  const moves = id === "shell" || id === "stele"
    ? solutions({ key: id === "shell" ? "headwater" : "maze", moves: [], seed, hint: false, failures: 0 })[0]!
    : [0,1,2,3,4,5].filter(i => valveMask(seed, id === "pool" ? 6 : 4) & (1 << i));
  return act(s, ...moves.map(i => "set" + i), "verify");
}
function carry(src: State, ...wins: State[]) {
  const s = structuredClone(src);
  s.qiJourney.volume!.shallows = Object.assign({}, ...wins.map(w => w.qiJourney.volume!.shallows));
  return s;
}

it("试排、撤回和失手不发修为，落印只结一次，旧档读回不补发", () => {
  const s = at.spring!;
  const open = act(s, "sluiceTrial");
  expect(act(open, "set0", "undo", "closeSluice").qi).toBe(s.qi);
  const miss = act(open, "set0","set0","set0","verify");
  expect(miss.qi).toBe(s.qi);
  expect(miss.qiJourney.volume!.shallows!.spring!.result).toBe("lost");
  const won = solve("spring");
  expect(won.qi).toBe(s.qi + 24);
  expect(step(won, "verify")).toBe(won);
  expect(step(won, "sluiceTrial")).toBe(won);
  expect(solve("spring")).toEqual(won);
  const near = structuredClone(s);
  near.qi = 237;
  expect(waterGain(near,"spring")).toBe(2);
  const moon = solve("pool");
  expect(moon.foundationJourney.cultivation - at.pool!.foundationJourney.cultivation).toBe(36);
  expect(moon.month).toBe(at.pool!.month + 1);
});

it("一纹抵料，两纹再省，灵石不足按工期入账，不替玩家改装", () => {
  const spring = solve("spring"), sluice = solve("sluice");
  const s = carry(at.gear!,spring);
  expect(offers(at.gear!).some(x => x.id === "castBell")).toBe(false);
  for (const [base,cash,months] of [[s,16,3],[carry(s,spring,sluice),8,3],[{...s,stones:3},2,10]] as const) {
    const opt = offers(base).find(x => x.id === "castBell")!;
    expect(opt.blocked).toBe("");
    expect(opt.months).toBe(months);
    const bell = act(base,"castBell");
    expect(bell.month-base.month).toBe(months);
    expect(base.stones-bell.stones).toBe(cash);
    expect(bell.treasures.owned.bell).toBe(1);
    expect(bell.treasures.equipped).toEqual(base.treasures.equipped);
    expect(step(bell,"castBell")).toBe(bell);
    expect(act(bell,"gearbell").treasures.equipped).toContain("bell");
  }
});

it("同敌同招：合两闸才得首合主修招，换门则换受益招式", () => {
  const s = at.duan!, both = carry(s, solve("spring"), solve("sluice"));
  expect(foundationLesson(carry(s, solve("spring")))).toBe("");
  expect(foundationLesson(carry(s, solve("sluice")))).toBe("");
  expect(foundationLesson(migrateSave(both))).toContain("两闸");
  const strike = (x:State) => exchangeOptions(actions(x)).choices.find(a=>a.id==="strike")!;
  expect(strike(both).forecast.damage).toBeGreaterThan(strike(s).forecast.damage);
  expect(strike(both).echo).toContain("分潮剑");
  expect(waterTeaching(both,"spring")).toContain("首合");
  expect(waterForm(both,1,"strike")).toBeUndefined();
  both.journey.main = "spring";
  expect(waterForm(both,0,"strike")).toBeUndefined();
  expect(waterForm(both,0,"guard")!.incoming).toBeLessThan(0);
  both.journey.main = "breath";
  expect(waterForm(both,0,"discern")!.damage).toBeGreaterThan(0);
});

it("行丹、踏星只惠本境，灵阵与普通长关都按预报耗月", () => {
  const shell = solve("shell"), stele = solve("stele");
  const late = carry(at.middle!,shell,stele,solve("pool"));
  const base = retreatTerms(at.middle!,599);
  expect(retreatTerms(carry(at.middle!,shell),599)).toEqual(base);
  const quote = retreatTerms(late,599);
  expect(quote.ordinary).toBe(base.ordinary - Math.floor(base.ordinary/10));
  expect(quote.quick).toBe(base.quick - Math.floor(base.quick/10));
  expect(highView(late).list.find(x=>x.id==="grow")!.hint).toContain(quote.study);
  const next = act(late,"grow");
  expect(next.month - late.month).toBe(quote.ordinary);
  expect(next.qiJourney.volume!.last).toContain("踏星归窍");
  expect(waterTeaching(late,"stele")).toContain("第三合");
});
