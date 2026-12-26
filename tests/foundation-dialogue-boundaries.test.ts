// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { createApp, h, nextTick } from "vue";
import { createCultivator } from "../tools/cultivator-fixture";
import { adultAgeMonths } from "../src/hero-age";
import { dispatchSocial, relationshipGoal } from "../src/social";
import { companionshipView } from "../src/companionship/view";
import { hasCompanionRevisited, runCompanionship } from "../src/companionship/rules";
import { plans } from "../src/companionship/content";
import { cliffPlace, cliffMoves } from "../src/foundation-journey/tide-cliff/rules";
import { breaches, parting, type TideChoice } from "../src/foundation-journey/tide-cliff/record";
import { account, cliffLetters } from "../src/foundation-journey/tide-cliff/story";
import { cliffReply } from "../src/foundation-journey/tide-cliff/player";
import { invitation, observation, raceLine, rivalNews } from "../src/foundation-journey/moon/story";
import { mirrorOwner } from "../src/foundation-journey/moon/record";
import MoonScene from "../src/foundation-journey/moon/MoonScene.vue";
import { pactCompany } from "../src/secret-pact/pact-company";
import { rescueCampWitness } from "../src/foundation-journey/rescue-camp";
import { companionPresent } from "../src/friend-journey/presence";
import { sideClosure } from "../src/foundation-journey/side-closure";
import { journeyPresentation } from "../src/foundation-journey/view";
import { foundationCompanionPresent } from "../src/foundation-journey/scene-performance";
import { firstRosterEnds } from "../src/timeline/first-roster";
import { rulerHandover } from "../src/timeline/cultivators";
import { ferryKin } from "../src/foundation-journey/ferry-inquiry";
import { advancePlot } from "../src/foundation-journey/plot";
import { tieMoves } from "../src/ties/rules";
import Letters from "../src/ties/LettersScene.vue";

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

it.each([200, 500])("苏婉宁已知寿元 %i 年，分别核对界前、当月、界后和各段约书", (years) => {
  for (const offset of [-1, 0, 1]) {
    for (const bond of ["yes", "wait", "apart", "release", "covenant", "friends"] as const) {
      const s = survey();
      s.realm = years === 200 ? 2 : 3;
      if (years === 500) {
        s.goldenStory.companionGoldenAt = 100;
        s.goldenStory.companionConfirmedAt = 105;
      }
      s.month = s.social.metMonth! + (years - 24) * 12 + offset;
      s.age = 168 + s.month;
      s.social.bonded = bond !== "friends" && bond !== "release";
      s.social.answers.pledge = bond === "friends" ? "friends" : "yes";
      if (bond === "covenant") s.foundationJourney.bond = "covenant";
      if (bond === "release" || bond === "wait" || bond === "apart")
        s.ties = { choice: bond, decided: 42 };
      expect(companionPresent(s)).toBe(offset < 0);
      expect(foundationCompanionPresent(s, "relationship")).toBe(offset < 0);
      expect(journeyPresentation(s, true).speaker).toBe(offset < 0 ? "苏婉宁" : "");
      expect(tieMoves(s).includes("release")).toBe(offset < 0 && (bond === "yes" || bond === "wait"));
      const host = document.createElement("div");
      const app = createApp({ render: () => h(Letters, { game: s, busy: false }) });
      app.mount(host);
      try {
        expect(!!host.querySelector('img[alt="苏婉宁"]')).toBe(offset < 0);
        if (offset >= 0) {
          expect(host.textContent).toContain("近信");
          expect(host.textContent).not.toMatch(/夫君|签下约书|归还约书|各修其道，/);
          expect(relationshipGoal(s)).toContain("近信");
          expect(dispatchSocial(s, { type: "background", id: "past" }, x => x)).toBe(s);
        }
      } finally {
        app.unmount();
      }
    }
  }
});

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

it("已察过灯穗和铜镜仍可逐件重看，保留测得的实路，不重收费用", async () => {
  const s = survey();
  s.foundationJourney.location = "frontier";
  s.foundationJourney.moon = { sent: s.month, mirror: true, lamp: true, measured: "mirror" };
  const host = document.createElement("div");
  let acted = false;
  const app = createApp({ render: () => h(MoonScene, { game: s, busy: false, onAct: () => { acted = true; } }) });
  app.mount(host);
  try {
    for (const a of ["mirror", "lamp"] as const) {
      host.querySelector<HTMLButtonElement>(".spot." + a)!.click();
      await nextTick();
      expect(host.textContent).toContain(observation(s, a));
      expect(host.textContent).toContain(observation(s, "measure"));
      expect(acted).toBe(false);
    }
  } finally {
    app.unmount();
  }
});

it.each(["edge", "echo", "bloom"] as const)("月潭预览 %s 时 Esc 先取消，再回古道", async prize => {
  const s = survey();
  s.foundationJourney.location = "frontier";
  s.foundationJourney.moon = { sent: s.month - (prize === "echo" ? 6 : 5), bank: "flame", wonAt: s.month, lotus: true };
  const host = document.body.appendChild(document.createElement("div"));
  let acted = false, closed = false;
  const app = createApp({
    render: () => h(MoonScene, {
      game: s, busy: false,
      onAct: () => { acted = true; },
      onClose: () => { closed = true; },
    }),
  });
  const escape = async () => {
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    await nextTick();
  };
  const selector = `[data-prize="${prize}"]`;
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>(selector)!.click();
    await nextTick();
    await nextTick();
    expect(document.activeElement?.textContent).toBe("再看看");
    await escape();
    expect(document.activeElement).toBe(host.querySelector(selector));
    expect(closed).toBe(false);
    await escape();
    expect(closed).toBe(true);
    expect(acted).toBe(false);
  } finally {
    app.unmount();
    host.remove();
  }
});

it.each(["player", "rival"] as const)("照玄府 %s 先动手，贺崇和叶照分别说出所见", aggressor => {
  const s = survey();
  Object.assign(s.secretPact, { site: "zhaoxuan", stage: "betrayed", aggressor });
  const actors = pactCompany(s.secretPact);
  expect(actors.map(a => a.speaker)).toEqual(["贺崇", "叶照"]);
  expect(actors[0].speech).toContain(aggressor === "player" ? "来抢" : "等不了");
  expect(actors[1].speech).toContain(aggressor === "player" ? "你倒先动" : "贺崇，收剑");
  s.secretPact.site = "away";
  s.foundationJourney.location = "frontier";
  expect(rescueCampWitness(s)?.name).toBe("苏婉宁");
  s.foundationJourney.target = "party";
  expect(rescueCampWitness(s)?.name).toBe("闻岑");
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

it.each([-1, 0, 1])("渡尺移交前后 %i 月，先放船再核查的案卷不重演离渡", offset => {
  for (const prior of ["break", "escort"] as const) {
    const s = survey(), q = s.foundationJourney;
    s.month = rulerHandover + offset;
    q.location = "ferry";
    q.ferry = 4;
    q.ferryOutcome = prior;
    advancePlot(s, { kind: "sister" });
    expect(q.last).not.toContain("探沉井");
    expect(ferryKin(s, true).speaker).toBe(offset < 0 ? "郁青" : "守案药师");
    advancePlot(s, { kind: "evidence", evidence: "paper" });
    advancePlot(s, { kind: "reuniteSister" });
    expect(ferryKin(s, true).speaker).toBe(offset < 0 ? "郁晚舟" : "守案药师");
    advancePlot(s, { kind: "consent" });
    advancePlot(s, { kind: "ferryOutcome", outcome: "open" });
    expect(q.last).toContain(prior === "break" ? "副联" : "渡客");
    expect(q.last).not.toContain("头一条船");
    expect(ferryKin(s, true).speech).toContain("住处");
  }
});
