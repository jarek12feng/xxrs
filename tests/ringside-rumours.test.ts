import { it, expect } from "vitest";
import { messageSources } from "../src/correspondence/sources";
import { arenaFixture } from "../tools/growth-balance";
import { flagMonths } from "../src/arena/escort-flag";

it("听松看客分清三场结果，头旗归属只在争过旗时提起", () => {
  const s = arenaFixture("blade");
  s.social.arena.duel = null;
  const arena = s.social.arena;
  const report = () => messageSources(s).find(m => m.id === "arena:qi:" + arena.wins);
  arena.wins = 0;
  expect(report()).toBeUndefined();
  arena.wins = 1;
  expect(report()?.body).not.toMatch(/领了头车|扛旗回来/);
  arena.flag = {opened: 1, won: 1 + flagMonths};
  const first = report()!;
  expect(first.body).toContain("领了头车");
  arena.flag.won = 2 + flagMonths;
  expect(report()?.body).toContain("扛旗回来");
  arena.wins = 2;
  const second = report()!;
  expect(second.body).toContain("石粉");
  arena.wins = 3;
  const third = report()!;
  expect(third.body).toContain("榜首");
  expect(new Set([first.title, second.title, third.title]).size).toBe(3);
});
