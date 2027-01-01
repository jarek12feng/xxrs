import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { createPlayerGame } from "../src/core";
import { freshHigh } from "../src/high-realms/state";
import { recordFact } from "../src/proof-chronicle/rules";
import { memoryFigure } from "../src/threshold/echo";
import { sceneFigure } from "../src/second-volume/attire";
import { freshSecond } from "../src/second-volume/state";

function field() {
  const s = createPlayerGame("江畔", "sword", 56231, "insightful", "male");
  const v = (s.second = freshSecond(s));
  function check(name: string, file: string, mirror = false, inspecting = false) {
    const person = sceneFigure(s, name, inspecting);
    expect(person?.mirror).toBe(mirror);
    expect(person?.src).toContain(file);
    expect(existsSync("public" + person?.src)).toBe(true);
  }
  return { s, v, check };
}

it("合图要看旧约，投珠后才量水，接住腕绳才收尺", () => {
  const { s, v, check } = field();
  v.scene = "chart";
  expect(sceneFigure(s, "苏婉宁")?.motion).toBe("unfold");
  expect(sceneFigure(s, "苏婉宁", true)?.motion).toBe("trace");
  v.flags.snatch = true;
  check("苏婉宁", "disagree", true);
  v.scene = "threshold";
  check("苏婉宁", "shentinglan-tide");
  v.flags.mirror = true;
  check("苏婉宁", "su-measure", true);
  v.scene = "split";
  s.foundationJourney.cliff = { turns: ["he"] };
  check("苏婉宁", "su-offer");
  s.foundationJourney.cliff.turns = ["rope"];
  check("苏婉宁", "su-calm", true);
});

it("照玄外阵区分贺崇另寻一门、察伤和受助", () => {
  const { s, v, check } = field();
  v.scene = "outer";
  s.secretPact.stage = "promised";
  v.flags.alone = true;
  check("贺崇", "he-turn", true);
  check("贺崇", "he-wrist", true, true);
  v.flags.wrist = true;
  check("贺崇", "he-wrist", true);
  delete v.flags.wrist;
  v.flags.lend = true;
  check("贺崇", "he-ready", true);
});

it("西门破阵才回礼，药庐只凭旧药囊认青线", () => {
  const { s, v, check } = field();
  v.scene = "westGate";
  check("季衡", "ji-page");
  check("季衡", "ji-rope", false, true);
  s.foundationJourney.won.push("snow");
  check("季衡", "ji-bow");
  v.scene = "needle";
  check("温蘅", "wenheng", true);
  recordFact(s, "pouch");
  check("温蘅", "young-inspect", true);
  s.month += 240;
  check("温蘅", "wen-loop", false, true);
  v.flags.record = true;
  check("温蘅", "wen-stop");
  s.month = 768;
  check("温蘅", "wen-golden");
});

it("当下重逢看本人修为，分丹和药庐遇袭按旧事当时的衣装", () => {
  for (const month of [767, 768]) {
    const { s, check } = field();
    s.high = freshHigh(s);
    s.high.scene = "answer";
    s.month = month;
    const wen = sceneFigure(s, "温蘅");
    check("温蘅", month === 767 ? "old-friends/wen-hurt" : "old-friends/gold-hurt");
    recordFact(s, "loseWen");
    s.month = 1800;
    expect(memoryFigure(s, "wen")).toEqual(wen);
    s.story.luchi = "foundation";
    check("陆迟", "lu-foundation");
    expect(memoryFigure(s, "pill")?.src).toBe("/art/characters/luchi.webp");
  }
});

it("古渡执铃和校盘保持各自的金丹法衣", () => {
  const { s, check } = field();
  const h = (s.high = freshHigh(s));
  h.scene = "ford";
  h.marks.push("fordRule");
  s.month = 100 * 12;
  check("叶问苓", "ye-golden");
  expect(sceneFigure(s, "叶问苓")?.motion).toBeUndefined();
  check("顾沧遥", "gu-golden");
  expect(sceneFigure(s, "顾沧遥")?.motion).toBeUndefined();
  s.month = 231 * 12;
  check("顾沧遥", "gu-nascent");
});

it("秦照晚守炉、伤臂、山崖晚照与辞别都穿本境衣装，遇袭才拔刀", () => {
  const { s, check } = field();
  const h = (s.high = freshHigh(s));
  s.month = 1867;
  for (const stage of ["golden", "nascent"] as const) {
    if (stage === "nascent")
      h.bladeTrial = { due: 1800, attempts: 1, paid: 9600, formed: 1850 };
    const coat = "peer-realms/qin-" + stage;
    for (const scene of ["cross", "furnace", "mend", "ridge", "tea"] as const) {
      h.scene = scene;
      check("秦照晚", coat + ".webp");
    }
    h.bond = "su";
    check("秦照晚", coat + ".webp");
    h.scene = "mend";
    if (!h.marks.includes("qinHurt")) h.marks.push("qinHurt");
    check("秦照晚", coat + ".webp");
    h.scene = "ambush";
    check("秦照晚", coat + "-ready.webp");
  }
  h.scene = "surrender";
  check("秦照晚", "peer-realms/qin-surrender.webp");
});

it("药包里散出江图才探身，按着涨落两道线比画，落印时收笔", () => {
  const { s, check } = field();
  const h = (s.high = freshHigh(s));
  h.scene = "one";
  h.homeward = { answer: "newRoad", path: ["@:answered", "boyPack:riverMap"] };
  check("持帖少年", "apprentice-reach", true);
  h.homeward.path!.push("boyGap:spring");
  check("持帖少年", "apprentice-kneel", true);
  h.homeward.child = "writeBack";
  h.homeward.path!.push("boyTeach:book", "boyInk:ask", "@:after");
  check("持帖少年", "apprentice-write", true);
  h.homeward.path!.push("boyFold:own", "boyBack:stamp");
  check("持帖少年", "apprentice-wait", true);
});
