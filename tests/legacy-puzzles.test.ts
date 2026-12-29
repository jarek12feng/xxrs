import { describe, expect, it } from "vitest";
import { puzzleBoard, validPosition, type Puzzle } from "../src/puzzles";
import { solutions } from "../docs/verification/paths-1229/solve";
import { board, type Draft } from "../src/high-realms/puzzles";
import { halls } from "../src/high-realms/lineage";
describe("传承阵", () => {
  for (const key of [...halls.twinRiver, ...halls.heavenScale]) {
    it(key + " 的每组线索有解且终局不能多走", () => {
      for (
        let seed = 0;
        seed <
        { voices: 10, bridge: 10, balance: 16, maze: 16, solitaire: 8 }[key];
        seed++
      ) {
        const d: Draft = { seed, key, hint: false, moves: [], failures: 0 };
        const paths = solutions(
          d,
          key === "maze" || key === "balance" || key === "voices",
        );
        expect(paths.length, key + " " + seed).toBeGreaterThan(0);
        if (key === "maze" || key === "balance") expect(paths.length).toBe(1);
        if (key === "voices") expect(paths.length).toBe(2);
        const moves = paths[0]!;
        expect(board({ ...d, moves }).verdict).toBe("");
        expect(
          validPosition({ kind: key }, { seed, moves: [...moves, 0] }),
        ).toBe(false);
      }
    });
  }
  for (const depth of [4, 6] as const)
    it("水闸 " + depth + " 道能在步数内解开", () => {
      const spec: Puzzle = { kind: "valves", depth };
      for (let seed = 0; seed < 8; seed++) {
        const possible = (moves: number[]): boolean => {
          const v = puzzleBoard(spec, { moves, seed });
          return v.verdict !== undefined
            ? v.verdict === ""
            : v.actions.some(
                (a) =>
                  a.id > (moves.at(-1) ?? -1) && possible([...moves, a.id]),
              );
        };
        expect(possible([])).toBe(true);
      }
    });
});
