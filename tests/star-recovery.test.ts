import { it, expect } from "vitest";
import { freshSpirit, spiritExchange, orderReason } from "../src/combat";

it("每战四点、回合回一点；映隙须辨对，仅下合反击生效；定域占两合", () => {
  const p = freshSpirit();
  expect(spiritExchange(p, "shelter", "guard", true)).toMatchObject({
    body: 0.7,
    pool: { points: 3 },
  });
  expect(spiritExchange(p, "anchor", "guard", false)).toMatchObject({
    anchor: 0.7,
    body: 1,
  });
  expect(orderReason(p, "echo", 599, true)).toBeTruthy();
  expect(orderReason(p, "field", 1199, true)).toBeTruthy();
  expect(orderReason(p, "field", 1200, false)).toBeTruthy();
  const echo = spiritExchange(p, "echo", "discern", true);
  expect(spiritExchange(echo.pool, "rest", "strike", false).counter).toBe(
    1.2,
  );
  expect(spiritExchange(p, "echo", "discern", false).pool.echo).toBe(false);
  const field = spiritExchange(p, "field", "guard", true);
  expect(field.pool.points).toBe(2);
  expect(orderReason(field.pool, "field", 1200, true)).toBeTruthy();
  const second = spiritExchange(field.pool, "rest", "strike", false);
  expect([
    field.held,
    second.held,
    spiritExchange(second.pool, "rest", "guard", false).held,
  ]).toEqual([true, true, false]);
  expect(
    spiritExchange({ ...p, points: 6 }, "rest", "guard", true).pool.points,
  ).toBe(6);
});
