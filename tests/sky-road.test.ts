import { expect, it } from "vitest";
import { createGame } from "../src/core";
import { sealTurn } from "../src/retreat-rift/tempering";

it("雷印追斩要先换招，长春印另有护身之效", () => {
  const s = createGame("沈行舟", "sword", 127);
  s.realm = 3;
  s.riftSeals = [3];
  expect(sealTurn({ ...s, thunderSeal: "blade" }, "strike", 1, "guard")).toMatchObject({ damage: 18 });
  expect(sealTurn({ ...s, thunderSeal: "blade" }, "strike", 1, "strike")).toBeUndefined();
  expect(sealTurn({ ...s, thunderSeal: "spring" }, "guard", 1, "discern")).toMatchObject({ incoming: -18 });
  expect(sealTurn({ ...s, thunderSeal: "breath" }, "guard", 1, "discern")).toMatchObject({ damage: 10, incoming: -10 });
});
