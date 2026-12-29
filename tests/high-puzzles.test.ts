import { it, describe, expect } from "vitest";
import { solutions } from "../docs/verification/paths-1229/solve";
import {
  board,
  deal,
  seals,
  puzzleKeys,
  validDraft,
  type Draft,
  type PuzzleKey,
} from "../src/high-realms/puzzles";
const draft = (key: PuzzleKey, seed: number): Draft => ({
  key,
  seed: deal(key, seed),
  moves: [],
  hint: false,
  failures: 0,
});
describe("天外封印", () => {
  it("每一种机关在同一生中分配不同的题型参数", () => {
    for (const spec of puzzleKeys.map(k=>seals[k])) {
      const keys = puzzleKeys.filter((k) => seals[k].kind === spec.kind);
      for (let offset = 0; offset < 100; offset++)
        expect(
          new Set(
            keys.map(
              (k) =>
                deal(k, offset) %
                { order: 6, numbers: 14, rings: 27, jars: 8 }[spec.kind],
            ),
          ).size,
        ).toBe(keys.length);
    }
  });
  for (const key of ["starSea", "forgeEcho", "starRuins", "headwater"] as const)
    it(key + " 的所有题面都能通过合法操作解开", () => {
      const checked = new Map<string, number>();
      for (let seed = 0; seed < 100; seed++) {
        const d = draft(key, seed);
        const shape = JSON.stringify(board(d));
        if (checked.has(shape)) continue;
        const answers = solutions(d, key === "starSea");
        expect(answers.length).toBeGreaterThan(0);
        if (key === "starSea") expect(answers.length).toBe(1);
        d.moves = answers[0]!;
        expect(validDraft(d, seed)).toBe(true);
        expect(board(d).verdict).toBe("");
        if (key === "headwater") expect(d.moves).toHaveLength(7);
        expect(validDraft({ ...d, moves: [...d.moves, 0] }, seed)).toBe(false);
        checked.set(shape, d.moves.length);
      }
      expect(checked.size).toBeGreaterThan(5);
    });
  it("不能腾空一只空瓶、重复取火或提交无效证词", () => {
    for (const [key, moves] of [
      ["headwater", [1]],
      ["forgeEcho", [1, 1]],
      ["starSea", [1, 2, 1]],
    ] as const)
      expect(validDraft({ ...draft(key, 0), moves: [...moves] }, 0)).toBe(
        false,
      );
  });
});

it("三瓶八阵不能照抄七步，参详所见的第四倾能走通", () => {
  const paths = new Set<string>();
  for (let seed = 0; seed < 8; seed++) {
    const d = draft("headwater", seed);
    const moves = solutions(d)[0]!;
    paths.add(moves.join());
    const { tokens, hint } = board({ ...d, moves: moves.slice(0, 4) });
    const amount = Number(tokens[1]!.match(/\d+/)![0]);
    expect(hint).toContain(amount ? "恰有 " + amount + " 滴" : "恰好倒空");
  }
  expect(paths.size).toBe(8);
});
it("十四组丹火都有能按参详末手合成的解法", () => {
  for (let seed = 0; seed < 14; seed++) {
    const d = draft("forgeEcho", seed);
    const last = board(d).hint.split("是 ")[1]!.slice(0, -1);
    expect(
      solutions(d, true).some(
        (moves) => board({ ...d, moves }).lines.at(-1) === last + " ＝ 24",
      ),
    ).toBe(true);
  }
});
