import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { createPlayerGame, migrateSave, type State } from "../src/core";
import { sceneFigure } from "../src/second-volume/attire";
import { company } from "../src/second-volume/company";
import { freshSecond } from "../src/second-volume/state";
import { freshHigh } from "../src/high-realms/state";
import { highView } from "../src/high-realms/rules";
import { suAttire } from "../src/presentation/su-attire";
import { run } from "../docs/verification/high-1229/play";

function dressed(s: State, name: string, outfit: string) {
  const src = "/art/peer-realms/" + outfit + ".webp";
  expect(sceneFigure(s, name)).toEqual({ src, mirror: false });
  expect(existsSync("public" + src), src).toBe(true);
}

function meeting() {
  const s = createPlayerGame("江畔", "sword", 428, "insightful", "male");
  s.second = freshSecond(s);
  return s;
}

it("地炉看听雪的出炉年月，故人看各自筑基的年月和结果", () => {
  const s = meeting();
  s.month = 35 * 12;
  dressed(s, "郁晚舟", "wan-foundation");
  expect(sceneFigure(s, "郁青")?.src).toContain("characters/yuqing");
  s.second!.scene = "forge";
  expect(company(s)?.name).toBe("俞枭");
  dressed(s, "俞枭", "xiao-foundation-broken");
  expect(sceneFigure(s, "俞枭")?.src).not.toBe(sceneFigure(s, "段厉")?.src);
  dressed(s, "罗砺", "luo-foundation");
  dressed(s, "秦照晚", "qin-foundation");
  s.second!.scene = "fire";
  expect(company(s)).toBeUndefined();
  dressed(s, "秦照晚", "qin-foundation-ready");
  s.second!.scene = "commission";
  dressed(s, "秦照晚", "qin-foundation");
  s.month = 57 * 12;
  dressed(s, "郁青", "yu-foundation");
  dressed(s, "秦照晚", "qin-golden");
  expect(sceneFigure(s, "陆迟")?.src).toContain("characters/luchi");
  s.story.luchi = "foundation";
  dressed(s, "陆迟", "lu-foundation");
  s.second!.scene = "shoreMap";
  s.social.met = true;
  s.social.metMonth = 120;
  s.month = 1200;
  expect(sceneFigure(s, "苏婉宁")?.src).toBe(suAttire.tide);
  s.goldenStory.companionGoldenAt = 1080;
  s.goldenStory.companionConfirmedAt = 1180;
  dressed(s, "苏婉宁", "su-golden");
});

it("镇水、掌针、争印的修士沿用本人年表，冲关失利不升境", () => {
  const s = meeting();
  s.high = freshHigh(s);
  s.month = 230 * 12;
  dressed(s, "顾沧遥", "gu-golden");
  dressed(s, "俞枭", "xiao-golden");
  dressed(s, "阙行舟", "que-nascent");
  expect(sceneFigure(s, "纪闻霜")?.src).toContain("conclave/ji-wenshuang");
  s.month = 303 * 12;
  dressed(s, "顾沧遥", "gu-nascent");
  dressed(s, "纪闻霜", "ji-nascent");
  dressed(s, "沈渡虚", "shen-nascent");
  dressed(s, "温蘅", "wen-golden");
  dressed(s, "叶问苓", "ye-golden");
  expect(sceneFigure(s, "七针残阵")).toBeUndefined();
  expect(sceneFigure(s, "沈砚舟")).toBeUndefined();
});

it("金丹和元婴各自换装，渡劫前仍是金丹，旧档没有试雷记录也能观劫", () => {
  const s = meeting();
  const v = (s.high = freshHigh(s));
  s.realm = 3;
  v.scene = "promise";
  v.bond = "su";
  dressed(s, "苏婉宁", "su-golden-tea");
  v.bladeTrial = { due: 2200, attempts: 1, paid: 9600, formed: 0 };
  dressed(s, "秦照晚", "qin-golden");
  v.marks.push("suLearn");
  dressed(s, "苏婉宁", "su-nascent-tea");
  v.bond = "none";
  dressed(s, "苏婉宁", "su-nascent");
  v.scene = "vow";
  expect(sceneFigure(s, "苏婉宁")?.src).toBe(suAttire.ceremony);
  v.scene = "crossing";
  delete v.bladeTrial;
  v.passage = {
    wife: "qin",
    mode: "first",
    step: 0,
    turn: 0,
    seed: 1,
    training: 0,
    since: 0,
    backed: false,
    helped: false,
  };
  dressed(s, "秦照晚", "qin-nascent-ready");
});

it("新档连走归潮、北台、旧剑和独渡，观劫切换笔与珠，重载不换人", () => {
  const at: Record<string, State> = {};
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      const h = s.high!;
      const key = h.scene + (h.passage?.step ?? "") + (h.duel ? "D" : "");
      at[key] ??= s;
    },
    {
      ford: ["sail"],
      oldBlade: ["leaveSword"],
      separateTide: ["seeTide"],
      stele: ["readWithSu", "work4"],
      north: ["north"],
    },
  );
  dressed(at.moon!, "苏婉宁", "su-golden");
  dressed(at.lotusDuelD!, "苏婉宁", "su-golden-ready");
  dressed(at.north!, "秦照晚", "qin-nascent");
  dressed(at.north!, "贺崇", "he-golden");
  dressed(at.northD!, "贺崇", "he-golden-ready");
  expect(highView(at.northD!).frame.title).toBe("贺崇 · 金丹圆满");
  dressed(at.disciple!, "阮芷", "ruan-golden");
  dressed(at.keysD!, "秦照晚", "qin-nascent-ready");
  expect(highView(at.keysD!).frame.title).toMatch(/^秦照晚 · 元婴..$/);
  const oldCourt = at.oldCourt!;
  expect(highView(oldCourt).frame.actor).toBe("贺崇");
  expect(highView(oldCourt).frame.story).toContain("并指引剑");
  dressed(oldCourt, "贺崇", "he-nascent-ready");
  const visit = structuredClone(oldCourt);
  visit.high!.marks = visit.high!.marks.filter((m) => m !== "taughtLamp");
  expect(highView(visit).frame.story).toContain("把酒搁在台阶上");
  dressed(visit, "贺崇", "he-nascent");
  dressed(at.oldCourt!, "阮芷", "ruan-nascent");
  dressed(at.oldCourt!, "顾沧遥", "gu-nascent");
  dressed(at.crossing0!, "苏婉宁", "su-nascent-brush");
  const save = structuredClone(at.crossing1!);
  dressed(at.crossing1!, "苏婉宁", "su-nascent-ready");
  expect(at.crossing1).toEqual(save);
  dressed(migrateSave(save)!, "苏婉宁", "su-nascent-ready");
  dressed(at.crossing2!, "苏婉宁", "su-nascent-brush");
}, 30000);
