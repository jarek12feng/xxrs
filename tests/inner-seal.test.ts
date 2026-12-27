import { varyRecordedMoves } from "../tools/foundation-route-update";
import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type Intent,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { seaExchange } from "../src/outer-sea/rules";
import { sealExchange, type SealChoice } from "../src/secret-pact/inner-seal";
import rawBlade from "../docs/verification/lifetime-1222/blade127.json";
const tape=varyRecordedMoves(rawBlade as Intent[]);

const use = (s: State, choice: SealChoice) =>
  dispatch(s, {
    type: "proofChronicle",
    action: { kind: "seal", choice },
    id: choice + s.seen.length,
  });
const run = (s: State, start: number, end: number) =>
  (tape as Intent[])
    .slice(start, end)
    .reduce((g, a, i) => dispatch(g, { ...a, id: "run" + (start + i) }), s);
it("照玄旧影由当世实绩开启，首合破招得益，旧存档不追授", () => {
  const start = createGame("沈青禾", "sword", 127, "perceptive", "male");
  expect(use(start, "sealEdge")).toBe(start);
  const s = run(start, 0, 360);
  const edge = use(s, "sealEdge"),
    trace = use(s, "sealTrace");
  expect(migrateSave({ ...beforeCrossing(s), version: 131 })).toEqual(beforeCrossing(s));
  expect(() => migrateSave({ ...edge, version: 131 })).toThrow();
  expect(migrateSave(edge)).toEqual(edge);
  expect(edge.month).toBe(s.month);
  expect(edge.seed).toBe(s.seed);
  expect(use(edge, "sealHeart")).toBe(edge);
  expect(use(trace, "sealEdge")).toBe(trace);
  const atSea = [s, edge, trace].map((g) => run(g, 360, 371));
  for (const g of atSea) {
    expect(validState(g)).toBe(true);
    expect(use(g, "sealTrace")).toBe(g);
  }
  const [plain, cut, keep] = atSea.map((g) => seaExchange(g, "guard")!);
  expect(cut!.damage).toBe(plain!.damage + 700);
  expect(keep!.damage).toBe(plain!.damage + 300);
  expect(keep!.incoming).toBeLessThanOrEqual(plain!.incoming);
  expect(sealExchange(edge, 0, false)).toBeUndefined();
  const n = run(s, 360, 659);
  expect(use(n, "sealHeart")).toBe(n);
  const twice = use(use(n, "sealEdge"), "sealHeart");
  expect(migrateSave(twice)).toEqual(twice);
  expect(use(twice, "sealHeart")).toBe(twice);
  expect(sealExchange(twice, 1, true)).toMatchObject({ damage: 10 });
  expect(sealExchange(twice, 2, true)).toBeUndefined();
}, 30000);
