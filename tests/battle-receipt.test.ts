import { expect, it } from "vitest";
import { mergeBattleReceipt } from "../src/battle-receipt";
import type { State } from "../src/world";

const before = {
  stones: 3,
  herbs: 2,
  injury: 1,
  qi: 10,
  month: 4,
  status: "alive",
} as unknown as State;
const after = { ...before, stones: 5, month: 5 } as unknown as State;
const battle = {
  title: "战斗胜利",
  tone: "success",
  body: "傀儡的关节在最后一击后停住。",
  next: "可以继续沿旧阵查看。",
} as const;

it("战斗回执标题保留战果并在过长时退回短标题", () => {
  const short = mergeBattleReceipt(before, after, battle, {
    title: "药单誊清",
    notes: [],
    changes: [],
  } as never);
  expect(short.title).toBe("战斗胜利 · 药单誊清");
  expect(short.notes[0]).toBe("傀儡的关节在最后一击后停住。");

  const longTitle = "这是一段特别长的行动回执标题用来检查折叠宽度";
  const long = mergeBattleReceipt(before, after, battle, {
    title: longTitle,
    notes: [],
    changes: [],
  } as never);
  expect(long.title).toBe("战斗胜利");
  // The detail is not lost when the heading has to stay short.
  expect(long.notes[0]).toBe(longTitle);
});

it("战斗回执不重复同一句标题", () => {
  const merged = mergeBattleReceipt(before, after, battle, {
    title: "战斗胜利",
    notes: [],
    changes: [],
  } as never);
  expect(merged.title).toBe("战斗胜利");
  expect(merged.notes.filter((line) => line === "战斗胜利")).toHaveLength(0);
});

it("败退后保留重试指引，不追加通用完结提示", () => {
  const next = "到凝丹静室养伤，再备行装。";
  const merged = mergeBattleReceipt(before, after, {
    title: "战败 · 暂退整备", tone: "warning", body: "石偶仍守着药床。", next,
  }, { next: "此事已了，可以继续上路或修行。", changes: [] } as never);
  expect(merged.next).toBe(next);
});

it("终局回执只显示一次身陨标题，保留战场死因", () => {
  const death = { ...battle, tone: "warning" as const, title: "身陨 · 此战终结", body: "内府潮压击碎护体灵光。" };
  const receipt = mergeBattleReceipt(before, { ...after, status: "dead" }, death, {
    title: "身陨道止 · 此生落笔", notes: [], changes: [],
  } as never);
  expect(receipt.title).toBe(death.title);
  expect(receipt.notes).toContain(death.body);
});
