import { board, seals, type Draft } from "../../../src/high-realms/puzzles";
export function solutions(d: Draft, all = false) {
  const found: number[][] = [],
    seen = new Set<string>();
  function walk(moves: number[]) {
    const v = board({ ...d, moves });
    if (v.verdict !== undefined) {
      if (!v.verdict) found.push(moves);
      return;
    }
    if (["rings", "jars"].includes(seals[d.key].kind)) {
      const state = v.tokens.join("/") + "." + moves.length;
      if (seen.has(state)) return;
      seen.add(state);
    }
    for (const a of v.actions) {
      walk([...moves, a.id]);
      if (found.length && !all) return;
    }
  }
  walk([]);
  return found;
}
