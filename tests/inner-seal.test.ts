import { outerSeaCheckpoint, seaPlayer, observeTide } from "../tools/outer-sea-checkpoint";
import { nascentFighter } from "./realm-fixtures";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type State } from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { seaExchange, seaExpectedMove } from "../src/outer-sea/rules";
import { sealExchange, type SealChoice } from "../src/secret-pact/inner-seal";
const use = (s: State, choice: SealChoice) =>
  dispatch(s, {
    type: "proofChronicle",
    action: { kind: "seal", choice },
    id: choice + s.seen.length,
  });
it("照玄旧影由当世实绩开启，首合破招得益，旧存档不追授", () => {
  const start = createGame("沈青禾", "sword", 127, "perceptive", "male");
  expect(use(start, "sealEdge")).toBe(start);
  const s = outerSeaCheckpoint("blade");
  const edge = use(s, "sealEdge"),
    trace = use(s, "sealTrace");
  expect(() => migrateSave({ ...beforeCrossing(s), version: 131 })).toThrow();
  expect(() => migrateSave({ ...edge, version: 131 })).toThrow();
  expect(migrateSave(edge)).toEqual(edge);
  expect(edge.month).toBe(s.month);
  expect(edge.seed).toBe(s.seed);
  expect(use(edge, "sealHeart")).toBe(edge);
  expect(use(trace, "sealEdge")).toBe(trace);
  const atSea = [s, edge, trace].map((g) => {
    const p = seaPlayer(g);
    p.work(40);
    p.herbs(16);
    p.send({ type: "outerSea", action: { kind: "sail" } });
    p.send({ type: "outerSea", action: { kind: "meet" } });
    observeTide(p.send);
    p.send({ type: "outerSea", action: { kind: "pact", pact: "share" } });
    for (const kind of ["prepare", "enter", "fight"] as const)
      p.send({ type: "outerSea", action: { kind } });
    return p.state;
  });
  for (const g of atSea) {
    expect(validState(g)).toBe(true);
    expect(use(g, "sealTrace")).toBe(g);
  }
  const move = seaExpectedMove(atSea[0]!.outerSea.duel!);
  const [plain, cut, keep] = atSea.map((g) => seaExchange(g, move)!);
  expect(cut!.damage).toBe(plain!.damage + 700);
  expect(keep!.damage).toBe(plain!.damage + 300);
  expect(keep!.incoming).toBeLessThanOrEqual(plain!.incoming);
  expect(sealExchange(edge, 0, false)).toBeUndefined();
  const n = nascentFighter();
  expect(use(n, "sealHeart")).toBe(n);
  const twice = use(use(n, "sealEdge"), "sealHeart");
  expect(migrateSave(twice)).toEqual(twice);
  expect(use(twice, "sealHeart")).toBe(twice);
  expect(sealExchange(twice, 1, true)).toMatchObject({ damage: 10 });
  expect(sealExchange(twice, 2, true)).toBeUndefined();
}, 30000);
