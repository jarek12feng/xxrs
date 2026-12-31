import { it, expect } from "vitest";
import { createGame, type State } from "../src/core";
import { coveredBeat } from "../src/combat";
import { teachingAvailable } from "../src/scene2d/combat/training";
import { keys } from "../src/progression/hidden-site-content";
import { skySites } from "../src/nascent-journey/sky-road";
import { returnPuzzle, type ReturnCommand } from "../src/progression/revisit";
const start = () => createGame("沈行舟", "sword", 127, "perceptive", "male");
type Site = ReturnCommand["site"];
function solve(s: State, k: Site, p = 0) {
  const queue: number[][] = [[]];
  for (const seq of queue) {
    const q = returnPuzzle(s, k, seq, p);
    if (!q) continue;
    if (q.solved) return seq;
    if (seq.length < 8) queue.push(...[0, 1, 2].map((n) => [...seq, n]));
  }
  throw Error("无解 " + k);
}
it("炼气后期收起试招推演，敌人能识破重招与两招交替", () => {
  const s = start();
  expect(
    [0, 119, 120, 239, 240, 359].map((qi) => teachingAvailable({ ...s, qi })),
  ).toEqual([true, true, true, true, false, false]);
  expect(teachingAvailable({ ...s, realm: 1 })).toBe(false);
  expect(["", "s", "dg", "dgd", "sgdg", "sgd"].map(coveredBeat)).toEqual([
    undefined,
    "s",
    "d",
    "g",
    "d",
    undefined,
  ]);
});
it("十四处各三局有解且起局不同，试演不写入存档", () => {
  const s = start(),
    copy = structuredClone(s);
  for (const k of [...keys, ...skySites]) {
    const variants = new Set<string>();
    for (let p = 0; p < 3; p++) {
      const steps = solve(s, k, p);
      expect(steps.length).toBeGreaterThan(k === "tide" ? 1 : 0);
      variants.add(JSON.stringify(returnPuzzle(s, k, [], p)));
      expect(returnPuzzle(s, k, steps, p)?.solved).toBe(true);
    }
    expect(variants.size, k).toBe(3);
  }
  expect(s).toEqual(copy);
});
