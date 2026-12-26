// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import { createGame, dispatch } from "../src/core";
import AdmissionChoices from "../src/initiation/AdmissionChoices.vue";
import GameHelp from "../src/feedback/GameHelp.vue";
import { admissionReferral, runInitiation } from "../src/initiation/rules";
import { teacherAt } from "../src/initiation/teacher";
import { jiTitle } from "../src/recognition/mentors";
import { lives } from "../src/timeline/cultivators";
import { firstRosterEnds } from "../src/timeline/first-roster";
import { runWayfaring } from "../src/wayfaring/rules";

function returning(month: number) {
  const s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  s.month = month;
  s.realm = 1;
  s.adventure.step = "done";
  Object.assign(s.qiJourney.narrative.initiation, {
    arrival: "sensed", admission: "deferred", practice: "passed", kit: "independent",
  });
  s.expedition.cleared = 1;
  s.journey.known = ["guard"];
  return s;
}

it("换值前后分清当值引路人和旧师承，试剑以起课时的教席为准", () => {
  const s = returning(firstRosterEnds - 1);
  s.journey.branch = "jian";
  const study = (game: typeof s) => runWayfaring(game, { kind: "study" }, "lesson",
    current => ({ ...structuredClone(current), month: current.month + 1 }));
  expect(study(s).log[0].text).toContain("向季衡请教");
  s.month = firstRosterEnds;
  expect(jiTitle(s)).toBe("师父");
  expect(teacherAt(s, "jian").speaker).toBe("守门弟子");
  s.month = lives.ji.end + 24;
  const learned = study(s);
  expect(learned.log[0].text).toContain("守门弟子");
  expect(learned.log[0].text).not.toContain("季衡");
  expect(learned.wayfaring.swordFlight).toBe("practiced");
});

it("故去后凭旧簿引荐，剑院只记名；两堂预告与实领相同且不重发入道行装", async () => {
  const s = returning(lives.ji.end + 24);
  const seeking = runInitiation(s, "entry:seek", "seek");
  expect(admissionReferral(seeking)).toContain("药车平安抵达的回执");
  expect(seeking.qiJourney.last).not.toContain("绳阵");
  const review = runInitiation(seeking, "entry:review", "review");
  expect(review.qiJourney.last).toContain("药车平安抵达的回执");
  expect(review.qiJourney.last).not.toContain("季衡");
  const game = runInitiation(review, "entry:terms", "terms");
  const html = await renderToString(h(AdmissionChoices, { game, busy: false }));
  expect(html).not.toMatch(/向季衡行礼|向温蘅行礼|只在门册/);
  expect(html).toContain("习得辅修《辨草录》");
  expect(html).toContain("已学《护身诀》· 下品灵石 +12");
  const sword = dispatch(game, { id: "sword", type: "join", branch: "jian" });
  expect(sword.stones - s.stones).toBe(12);
  expect(sword.log.some(l => l.text.includes("剑院名册"))).toBe(true);
  expect(sword.log.some(l => l.text.includes("季衡收你"))).toBe(false);
  const herb = dispatch(game, { id: "herb", type: "join", branch: "dan" });
  expect(herb.journey.known).toContain("herb");
  expect(herb.stones).toBe(s.stones);
  expect(herb.month).toBe(s.month);
});

it("旧档已有护送回执，回药坪直接请执事评议，不重演少年试阵", async () => {
  const s = returning(120);
  Object.assign(s.qiJourney.narrative.initiation, { arrival: "legacy", practice: "none", kit: "legacy" });
  const game = runInitiation(s, "entry:seek", "seek");
  expect(admissionReferral(game)).toContain("药车平安抵达的回执");
  const html = await renderToString(h(AdmissionChoices, { game, busy: false }));
  expect(html).toContain("请执事评议");
  expect(html).not.toMatch(/左绳|右绳|一圈归绳/);
  expect(runInitiation(game, "entry:review", "review").qiJourney.narrative.initiation.witness).toBe("escort");
});

it("修行要略写明根基与养伤的硬门槛，离开炼气后不再催去青嶂旧阵", async () => {
  const game = returning(lives.ji.end + 24);
  expect(await renderToString(h(GameHelp, { game }))).not.toMatch(/当前准备|重返青嶂旧阵/);
  game.realm = 0;
  const help = await renderToString(h(GameHelp, { game }));
  expect(help).toContain("根基至少 12，伤势清零");
  expect(help).toContain("当前准备");
});
