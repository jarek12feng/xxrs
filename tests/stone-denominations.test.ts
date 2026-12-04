import { describe, expect, it } from "vitest";
import {
  formatStones,
  splitStones,
  stoneValue,
  stoneUnits,
  validStoneAmount,
  quoteSettlement,
  settleResources,
  formatResourceAmount,
} from "../src/economy";
import { lotInfo } from "../src/auction/catalog";
import { workshopQuote } from "../src/workshop/rules";
import { auctionFixture } from "../tools/auction-checkpoint";

describe("灵石百进制与精确结算", () => {
  it.each([
    [0, "0 下品"],
    [99, "99 下品"],
    [100, "1 中品"],
    [101, "1 中品 1 下品"],
    [9999, "99 中品 99 下品"],
    [10000, "1 上品"],
    [12345, "1 上品 23 中品 45 下品"],
    [1000000, "1 极品"],
    [1010101, "1 极品 1 上品 1 中品 1 下品"],
    [1000000000, "1000 极品"],
  ])("%i 下品精确显示为 %s", (value, text) =>
    expect(formatStones(value)).toBe(text),
  );
  it("报给人听时带上量词，零头照报", () => {
    expect(formatStones(9, "speech")).toBe("9枚下品灵石");
    expect(formatStones(102, "speech")).toBe("1枚中品灵石、2枚下品灵石");
  });
  it("四档拆分可无损还原且不改变数量", () => {
    for (const amount of [0, 1, 99, 100, 10001, 987654321, 1000000000]) {
      const parts = splitStones(amount);
      expect(
        Object.entries(parts).reduce(
          (sum, [grade, count]) =>
            sum + stoneValue(count, grade as keyof typeof stoneUnits),
          0,
        ),
      ).toBe(amount);
      expect(parts.lower).toBeLessThan(100);
      expect(parts.middle).toBeLessThan(100);
      expect(parts.upper).toBeLessThan(100);
    }
    expect(stoneValue(100, "lower")).toBe(stoneValue(1, "middle"));
    expect(stoneValue(100, "middle")).toBe(stoneValue(1, "upper"));
    expect(stoneValue(100, "upper")).toBe(stoneValue(1, "supreme"));
  });
  it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    "拒绝非法数量 %s",
    (value) => {
      expect(validStoneAmount(value)).toBe(false);
      expect(() => splitStones(value)).toThrow(RangeError);
    },
  );
  it("兑换拒绝溢出，但仍可显示超预算报价而不让界面崩溃", () => {
    expect(() => stoneValue(1001, "supreme")).toThrow(RangeError);
    expect(validStoneAmount(1e9 + 1)).toBe(false);
    expect(formatStones(1e9 + 1)).toBe("1000 极品 1 下品");
  });
  it("支付保留尾数、余额不足和溢出不部分扣款", () => {
    const s = { stones: 12345, herbs: 8 };
    expect(formatResourceAmount("stones", 12345)).toBe(
      "灵石 1 上品 23 中品 45 下品",
    );
    expect(settleResources(s, { stones: 10101 }, { herbs: 2 }).error).toBe("");
    expect(s).toEqual({ stones: 2244, herbs: 10 });
    const snapshot = { ...s };
    expect(settleResources(s, { stones: 2300, herbs: 1 }).error).toContain(
      "23 中品",
    );
    expect(s).toEqual(snapshot);
    expect(quoteSettlement(s, {}, { stones: 1e9 }).error).toBe(
      "资源超过可保存上限",
    );
  });
  it("炉房和拍卖同一丹药共用参考价，材料匣按实际内容核价", () => {
    const s = auctionFixture();
    s.stones = 12345;
    const before = structuredClone(s);
    for (const product of ["healing", "clarity", "ward", "spirit"] as const)
      expect(workshopQuote(s, { product, method: "buy" }).stones).toBe(
        lotInfo(product).price,
      );
    expect(lotInfo("temperingChest").price).toBe(
      12 * 2 + 4 * workshopQuote(s, { product: "iron", method: "buy" }).stones,
    );
    expect(lotInfo("herbChest").price).toBe(18 * 2);
    expect(s).toEqual(before);
  });
});
