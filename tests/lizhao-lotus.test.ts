import { it, expect } from "vitest";
import type { State } from "../src/core";
import { lizhaoFixture, lizhaoTick } from "../tools/lizhao-fixture";
import { lizhaoQuote, runLizhao } from "../src/lizhao/rules";
import { validLizhao } from "../src/lizhao/state";
import { lotusChoices, lotusSpeech, lotusWard, oldBox, openLotus, type LotusMove } from "../src/lizhao/lotus";
import { heartAt } from "../src/nascent-soul/heart";

import { journeySound } from "../src/journey-sound";

function atPool(main: "blade" | "breath" | "spring" = "spring") {
  const s = lizhaoFixture(main);
  Object.assign(s.lizhao, {location:"inner",route:"cooperate",preparation:"purify",outerCleared:true,cleared:true,reagent:2});
  openLotus(s);
  return s;
}
function move(s: State, move: LotusMove) {
  const action = {kind:"lotus", move} as const;
  expect(lizhaoQuote(s, action).error).toBe("");
  const next = runLizhao(s, action, move, lizhaoTick);
  expect(next).not.toBe(s);
  expect(validLizhao(next)).toBe(true);
  expect(runLizhao(s, action, move, lizhaoTick)).toEqual(next);
  expect(runLizhao(next, action, move, lizhaoTick)).toBe(next);
  return JSON.parse(JSON.stringify(next)) as State;
}
it("争、换、合炼与放弃互斥，旧档不补发莲露", () => {
  const s = atPool("blade");
  expect(openLotus(s)).toBe("");
  const trade = move(s, "trade");
  expect(trade.lizhao.reagent).toBe(1);
  expect(lotusWard(trade)).toBe(2);
  expect(lotusChoices(trade)).toEqual([]);
  expect(lotusWard(move(s, "share"))).toBe(1);
  expect(move(move(s,"contest"),"strike").lizhao.lotus?.phase).toBe("taken");
  const left = runLizhao(s, {kind:"chamber"}, "leave", lizhaoTick);
  expect(left.lizhao.lotus).toBeUndefined();
  expect(runLizhao(move(s,"contest"),{kind:"chamber"},"leave-after-clash",lizhaoTick).lizhao.lotus?.phase).toBe("left");
  expect(lotusWard(left)).toBe(0);
  expect(validLizhao(left)).toBe(true);
  expect(validLizhao({...s, version:156} as unknown as State)).toBe(false);
  const invalid = structuredClone(s);
  invalid.lizhao.lotus!.su = true;
  expect(validLizhao(invalid)).toBe(false);
  delete left.lizhao.lotus;
  expect(validLizhao(left)).toBe(true);
  expect(lotusChoices(left)).toEqual([]);
});
it("苏婉宁已结丹又收到确讯才到场，失约独返没有陆迟的手", () => {
  const s = atPool();
  expect(lotusSpeech(s)).toBe("");
  s.story.choice = "self";
  s.story.luchi = "distant";
  expect(oldBox(s)).not.toContain("陆迟");
  expect(heartAt(s,0)?.move).toBe("ferry");
  Object.assign(s.social, {met:true,metMonth:42});
  Object.assign(s.goldenStory, {companionGoldenAt:1400,companionConfirmedAt:1410});
  delete s.lizhao.lotus;
  openLotus(s);
  expect(lotusSpeech(s)).toContain("我也要结婴");
  expect(validLizhao(s)).toBe(true);
  const late = structuredClone(s);
  late.month = 6000;
  delete late.lizhao.lotus;
  openLotus(late);
  expect(lotusSpeech(late)).toBe("");
  expect(lotusSpeech(move(s,"trade"))).toContain("辅药我收了");
});
it("深潜时三门主修与出战法宝各有用处，普通护丹与灵草也能取第二份", () => {
  const spring = atPool(), blade = atPool("blade"), breath = atPool("breath");
  const root = move(move(spring,"dive"),"guard");
  expect(runLizhao(root,{kind:"lotus",move:"guard"},"double",lizhaoTick)).toBe(root);
  const a = move(root,"brace");
  expect(a.lizhao.lotus?.phase).toBe("both");
  expect(a.herbs).toBe(spring.herbs-2);
  expect(a.month).toBe(spring.month);
  const b = move(move(move(blade,"dive"),"guard"),"strike");
  expect(b.herbs).toBe(blade.herbs-2);
  expect(b.lizhao.lotus?.phase).toBe("both");
  breath.outerSea.seal = true;
  breath.outerSea.attuned = true;
  breath.treasures.artifacts = ["tideSeal"];
  const c = move(move(move(breath,"dive"),"discern"),"brace");
  expect(c.lizhao.lotus?.phase).toBe("both");
  expect(c.herbs).toBe(breath.herbs);
  expect(move(move(move(spring,"dive"),"guard"),"strike").herbs).toBe(spring.herbs-4);
});
it("潜水受伤不扣辅药，另订扣足半年工钱与草药且不能重领", () => {
  const pool = atPool();
  const dive = move(pool, "dive");
  const loss = move(dive,"discern");
  expect(journeySound(pool, dive, {type:"lizhao", action:{kind:"lotus",move:"dive"}})).toBe("tide-still");
  expect(journeySound(dive, loss, {type:"lizhao", action:{kind:"lotus",move:"discern"}})).toBe("hurt");
  expect(loss.injury).toBe(2);
  expect(loss.lizhao.reagent).toBe(2);
  const port = runLizhao(loss, {kind:"return"},"port",lizhaoTick);
  expect(lotusChoices(port)).toEqual([]);
  port.lizhao.recipeVerified = true;
  expect(lizhaoQuote({...port, herbs:0}, {kind:"lotus", move:"replace"}).error).toContain("灵草");
  const saved = move(port,"replace");
  expect(journeySound(port, saved, {type:"lizhao", action:{kind:"lotus",move:"replace"}})).toBe("medicine");
  expect([saved.month-port.month,port.stones-saved.stones,port.herbs-saved.herbs]).toEqual([6,2400,4]);
  expect(lotusChoices(saved)).toEqual([]);
});
