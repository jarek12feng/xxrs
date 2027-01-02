import { beforeAll, expect, it, vi } from "vitest";
import * as decisions from "../src/combat/auto-plan";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { grantTechnique } from "../src/techniques";

const first: Record<string, State> = {};
const schools = ["blade", "breath", "spring"] as const;
beforeAll(() => {
  run("blade", 1231, "friend", (s) => {
    const d = s.high!.duel;
    if (d && !d.turn) first[d.source] ??= s;
  });
}, 30000);

// Keep the encounter, equipment, learned manuals and seed fixed. The selected
// manual is the only difference between the three versions of this character.
function start(main: typeof schools[number], source = "blood", legacy = false) {
  const s = structuredClone(first[source]!);
  for (const id of schools) {
    grantTechnique(s, id);
    s.growth.training[id] = 2;
  }
  s.journey.main = main;
  expect(validState(s)).toBe(true);
  // Before v201 this encounter used roll % 3. Keep the old roll-controlled
  // counterexamples on a migrated save, alongside the current scored AI below.
  if (legacy) {
    delete s.high!.duel!.rival;
    s.high!.duel!.roll = 50;
    s.seed = 7142;
    return migrateSave({ ...s, version: 200 })!;
  }
  return s;
}
const rolled = (main: typeof schools[number]) => start(main, "blood", true);

function play(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  const n = dispatch(s, { type: "volume", step, action, id: "school-chain-" + step });
  expect(n, action).not.toBe(s);
  expect(validState(n)).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(n)))!;
}

function sameAsAuto(s: State, id: string) {
  const manual = play(s, id);
  const auto = play(s, "auto");
  expect(manual.high!.duel).toEqual(auto.high!.duel);
  expect(manual.qiJourney.volume!.last).toBe(auto.qiJourney.volume!.last);
  expect(manual.seed).toBe(auto.seed);
  expect(manual.herbs).toBe(auto.herbs);
  return manual;
}
const choice = (s: State, id: string) => highView(s).list.find(a => a.id === id)!;

it.each(schools)("俞枭对%s以刀势选招，随机数只影响窥招，读档不重选", (main) => {
  const s = start(main);
  const duel = s.high!.duel!;
  for (const roll of [96, 97, 98]) {
    duel.roll = roll;
    expect(highView(s).frame.publicTell).toBe("guard");
    expect(highView(s).frame.cast?.technique).toBe("逆水刀诀");
  }
  duel.roll = 0;
  expect(highView(s).frame.publicTell).toBeUndefined();
  expect(highView(s).frame.cast).toBeUndefined();
  const after = play(s, "auto");
  expect(after.high!.duel?.rival?.pools.focus).toBe(1);
  expect(play(migrateSave(s)!, "auto")).toEqual(after);
});

it("随功法只认公开的沉劲，暗招不泄露重击", () => {
  const s = play(rolled("spring"), "strike");
  const pick = vi.spyOn(decisions, "autoDecision");
  try {
    for (const roll of [48, 49, 0]) {
      s.high!.duel!.roll = roll;
      const page = highView(s);
      expect(page.frame.tell.includes("气机未明")).toBe(roll === 0);
      expect(pick.mock.lastCall?.[5]?.heavy).toBe(roll === 48);
    }
  } finally {
    pick.mockRestore();
  }
});

it("听松藏剑和普通守势同样蓄鼓，灵契不能遮掉断岳起手", () => {
  const s = play(start("blade"), "discern");
  s.estate!.forge = { owned: ["drum"], active: "drum", charge: 0 };
  const pick = vi.spyOn(decisions, "autoDecision");
  try {
    highView(s);
    const choices = pick.mock.lastCall![0];
    const value = (id:string) => choices.find(a=>a.id===id)?.setup?.value ?? 0;
    expect(value("guard")).toBeGreaterThan(0);
    expect(value("bankEdge") - value("guard")).toBeCloseTo(0.095);
  } finally {
    pick.mockRestore();
  }
});

it("听松藏剑要让出半势，读档后断岳可截重击，普通守势和虚招不算", () => {
  const read = play(rolled("blade"), "discern");
  const saved = structuredClone(read);
  expect(choice(read, "bankEdge").hint).toContain("攻势减半");
  expect(read).toEqual(saved);
  const banked = sameAsAuto(read, "bankEdge");
  const plain = play(read, "guard");
  expect(banked.high!.duel!.roll).toBe(plain.high!.duel!.roll);
  expect(banked.high!.duel!.enemy).toBeGreaterThan(plain.high!.duel!.enemy);
  expect(choice(plain, "releaseEdge").text).not.toContain("断岳");
  expect(choice(banked, "releaseEdge").hint).toContain("露隙");
  const cut = sameAsAuto(banked, "releaseEdge");
  expect(cut.qiJourney.volume!.last).toContain("藏剑截重击");
  expect(cut.high!.duel!.enemy).toBeLessThan(plain.high!.duel!.enemy);
  expect(cut.high!.duel!.hp).toBeLessThan(banked.high!.duel!.hp);
  const half = plain.high!.duel!;
  half.enemy = half.maxEnemy! / 2;
  expect(choice(plain, "releaseEdge").text).toContain("断岳");
  expect(play(plain, "releaseEdge").qiJourney.volume!.last).not.toContain("藏剑截重击");
  banked.high!.duel!.roll = 50;
  expect(play(banked, "releaseEdge").qiJourney.volume!.last).not.toContain("藏剑截重击");
});

it("归元分念只照下一合，暗招在寻常守势后仍不可见", () => {
  const read = play(rolled("breath"), "discern");
  const banked = sameAsAuto(read, "bankEdge");
  const ordinary = play(read, "guard");
  for (const s of [ordinary, banked]) s.high!.duel!.roll = 0;
  expect(highView(ordinary).frame.tell).toContain("气机未明");
  expect(highView(banked).frame.tell).toContain("归元分念照见");
  expect(choice(banked, "guard").hint).toContain("承伤");
  const after = play(banked, "guard");
  after.high!.duel!.roll = 0;
  expect(highView(after).frame.tell).toContain("气机未明");
});

it("长春寄根、复萌各须撑过一合，无草也能回气，失手不重复回血", () => {
  const attack = play(rolled("spring"), "strike");
  attack.herbs = 0;
  const rooted = sameAsAuto(attack, "shedForce");
  expect(rooted.high!.duel!.hp).toBeGreaterThan(attack.high!.duel!.hp);
  expect(rooted.herbs).toBe(0);
  expect(choice(rooted, "releaseEdge").text).toBe("长春复萌");
  const miss = play(rooted, "releaseEdge");
  expect(miss.qiJourney.volume!.last).not.toContain("回气");
  rooted.high!.duel!.roll = 49;
  const renewed = play(rooted, "releaseEdge");
  expect(renewed.herbs).toBe(0);
  expect(renewed.high!.duel!.hp).toBeGreaterThan(rooted.high!.duel!.hp);
  expect(renewed.high!.duel!.hp).toBeLessThanOrEqual(rooted.high!.duel!.maxHp!);
  rooted.high!.duel!.hp = 100;
  rooted.high!.duel!.roll = 50;
  const lost = play(rooted, "releaseEdge");
  expect(lost.high!.losses).toBe(rooted.high!.losses + 1);
  expect(lost.qiJourney.volume!.last).not.toContain("回气");
});

it("元婴藏剑仍须处理余劲，换主修、停用或未修成不能借用别门接式", () => {
  const read = play(start("blade", "domain"), "discern");
  read.high!.duel!.roll = 48;
  const banked = play(read, "bankEdge");
  banked.high!.duel!.roll = 48;
  const cut = play(banked, "releaseEdge");
  expect(cut.qiJourney.volume!.last).toMatch(/听松断岳.*余劲反冲.*藏剑截重击/);
  read.growth.training.blade = 1;
  expect(choice(read, "bankEdge").text).toBe("藏锋守势");
  expect(highView(read).frame.reading).toContain("参悟传承第二式");
  read.estate!.art = 2;
  expect(choice(read, "bankEdge").text).toBe("听松藏剑");
  read.outerSea.method = "clear";
  expect(choice(read, "bankEdge").text).toBe("藏锋守势");
  const other = play(start("spring", "domain"), "discern");
  expect(choice(other, "bankEdge").text).toBe("藏锋守势");
});

it("灵力只够藏剑时先明示代价，末合不再预备下一剑", () => {
  const read = play(start("blade", "crab"), "discern");
  const d = read.high!.duel!;
  const banked = play(read, "bankEdge");
  // The copper crab's 封脉锁灵 also strips a point when the guard misses.
  expect(highView(read).frame.tell).toContain("封脉锁灵");
  expect(banked.high!.duel!.rival!.pools.playerMana).toBe(d.rival!.pools.playerMana - 2);
  // Inspect the boundary quotes without committing fabricated pool histories.
  d.rival!.pools.playerMana = 1;
  expect(choice(read, "bankEdge").hint).toMatch(/耗灵力 1.*余灵不足/);
  banked.high!.duel!.rival!.pools.playerMana = 0;
  expect(highView(banked).list.some(a => a.id === "releaseEdge")).toBe(false);
  d.turn = 11;
  expect(choice(read, "bankEdge").text).toBe("藏锋守势");
});
