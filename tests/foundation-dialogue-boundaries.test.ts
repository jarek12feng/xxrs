// @vitest-environment happy-dom
import { expect, it } from "vitest";

import { createCultivator } from "../tools/cultivator-fixture";
import { adultAgeMonths } from "../src/hero-age";
import { dispatchSocial } from "../src/social";
import { companionshipView } from "../src/companionship/view";
import { hasCompanionRevisited, runCompanionship } from "../src/companionship/rules";
import { plans } from "../src/companionship/content";
import { cliffPlace, cliffMoves } from "../src/foundation-journey/tide-cliff/rules";
import { breaches, parting, type TideChoice } from "../src/foundation-journey/tide-cliff/record";
import { account, cliffLetters } from "../src/foundation-journey/tide-cliff/story";
import { cliffReply } from "../src/foundation-journey/tide-cliff/player";
import { invitation, observation, raceLine, rivalNews } from "../src/foundation-journey/moon/story";
import { mirrorOwner } from "../src/foundation-journey/moon/record";

import { sideClosure } from "../src/foundation-journey/side-closure";

import { firstRosterEnds } from "../src/timeline/first-roster";

function survey() {
  const s = createCultivator("江篱", "wood", 1, "insightful", "male");
  Object.assign(s, { realm: 1, age: adultAgeMonths, month: 48 });
  Object.assign(s.social, { met: true, metMonth: 30 });
  const q = s.foundationJourney;
  Object.assign(q, { reunion: true, rescue: 4, target: "companion", whereabouts: "rescued", location: "home" });
  Object.assign(q.heroine, { meeting: "strength", map: "public", expedition: true });
  q.won.push("rescue");
  s.secretPact.trial = "complete";
  return s;
}

it("赴约途中刚越过可靠消息的年限，不凭旧约在终点生成对话", () => {
  const s = survey();
  s.month = s.social.metMonth! + 176 * 12 - 1;
  const arrived = dispatchSocial(s, { type: "outing", outing: "walk", id: "walk" }, (t) => {
    t.month++;
    t.age++;
    return t;
  });
  expect(arrived.month).toBe(s.month + 1);
  expect(arrived.social.scene).toBeNull();
  expect(arrived.log[0]?.text).toContain("驿簿");
  expect(arrived.social.memories).toEqual(s.social.memories);
});

it.each([-1, 0, 1])("十八岁前后 %i 月，船票按寄出月判断，未成年不触发崖下私约", (offset) => {
  const s = survey();
  s.age = adultAgeMonths + offset;
  s.foundationJourney.cliff = { word: "wait" };
  expect(cliffPlace(s)).toBe(offset < 0 ? undefined : "return");
  if (offset < 0) expect(observation(s, "dive")).not.toContain("按住你的手");
  const before = structuredClone(s);
  before.month -= 3;
  s.foundationJourney.departedAt = before.month;
  s.foundationJourney.whereabouts = "away";
  expect(cliffLetters(s, before).map(l => l.id)).toEqual(offset < 0 ? [] : ["tide-cliff:ticket"]);
});

it("旧约、改签、抢救先后逐项组合，零至四次失信各按当事人的经历对话", () => {
  const s = survey(), counts = new Set<number>();
  const orders: TideChoice[][] = [
    ["rope","he"], ["rope","scroll"], ["he","rope"], ["he","scroll"], ["scroll","rope"], ["scroll","he"],
  ];
  for (const rival of ["fair", "player", "rival"] as const)
    for (const entry of ["tamper", "pass", "amendSeal"] as const)
      for (const word of ["wait", "race", undefined] as const)
        for (const turns of orders) {
          const c = { rival, entry, word, turns };
          s.foundationJourney.cliff = c;
          const late = word === "wait" && turns[0] !== "rope";
          const lost = !turns.includes("rope");
          const count = Number(rival === "player") + Number(entry === "tamper") + Number(late) + Number(lost);
          counts.add(count);
          expect(breaches(c)).toHaveLength(count);
          expect(cliffMoves(s)).toEqual(count ? ["reprint", "silence"] : ["returnMap"]);
          if (count) {
            const line = cliffReply(s, "reprint")!;
            expect(line.includes("夺简")).toBe(rival === "player");
            expect(line.includes("落款")).toBe(entry === "tamper");
            expect(line.includes("迟了一步")).toBe(late);
            expect(line.includes("没接住")).toBe(lost);
            expect(account(s).includes("不必提了")).toBe(count >= 2);
          }
          s.foundationJourney.cliff = { ...c, end: count ? "reprint" : "returnMap" };
          expect(parting(s)).toBe(count >= 2);
        }
  expect([...counts].sort()).toEqual([0, 1, 2, 3, 4]);
});

it.each([4, 5, 6, 7])("月潭回信后第 %i 月，按胜月而非领取月决定归属", (delay) => {
  const s = survey();
  s.foundationJourney.cliff = { token: "thread" };
  s.social.answers.pledge = "friends";
  expect(invitation(s)).not.toContain("腕");
  const sent = s.month - delay;
  s.foundationJourney.moon = { sent };
  if (delay === 5) expect(raceLine(s)).toContain("赶不及");
  const before = structuredClone(s);
  s.foundationJourney.moon.wonAt = s.month;
  s.foundationJourney.moon.prize = delay < 6 ? "edge" : "echo";
  s.month += 12;
  expect(mirrorOwner(s)).toBe(delay < 6 ? "player" : "he");
  expect(rivalNews(s, before).some(n => n.id === "moon-pool:late")).toBe(false);
  expect(observation(s, s.foundationJourney.moon.prize)).toContain("递回路图");
});

it.each(["public", "detour"] as const)("旧版同行 %s 回访按所选的路交代近况，旧记录不能重复领取", (plan) => {
  const s = survey();
  Object.assign(s, { version: 21 });
  Object.assign(s.companionship, { stage: "done", plan, method: "strength" });
  const visited = runCompanionship(s, "revisit", "visit");
  expect(hasCompanionRevisited(visited)).toBe(true);
  expect(visited.companionship.last).not.toContain("灵石");
  expect(companionshipView(visited).speechTurns.join("")).toContain(plan === "public" ? "轮值" : "绕上");
  expect(companionshipView(visited).options).toEqual([]);
  visited.companionship.last = plans[plan].result + "你路过时，新接手的人正照着路簿做事。他认出你，招呼你坐下喝碗茶。";
  expect(runCompanionship(visited, "revisit", "again")).toBe(visited);
});

it.each([-1, 0, 1])("换班前后 %i 月，雪线三种去向和药庄三种分家各认当值的人", (offset) => {
  const s = survey(), q = s.foundationJourney;
  Object.assign(s, { proofChronicle: { entries: [{ fact: "foundation", month: 120 }] } });
  for (const done of [false, true]) {
    s.month = firstRosterEnds + offset;
    q.location = "snow";
    q.aftermath.snow = done;
    for (const outcome of ["public", "repair", "protect"] as const) {
      q.sides.snow = { step: 3, outcome };
      expect(sideClosure(s)?.speaker).toBe(outcome === "protect"
        ? offset < 0 ? "温蘅" : "掌药人"
        : offset < 0 ? "季衡" : "守门弟子");
    }
    s.month = 120 + 60 * 12 + offset;
    q.location = "estate";
    q.aftermath.estate = done;
    for (const outcome of ["shared", "heir", "split"] as const) {
      q.sides.estate = { step: 3, outcome };
      expect(sideClosure(s)?.speaker).toBe(offset < 0 ? "阙明棠" : "阙家掌柜");
      if (offset >= 0) expect(sideClosure(s)?.reply).not.toContain("阙姑娘");
    }
  }
});
