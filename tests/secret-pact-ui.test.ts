// @vitest-environment happy-dom

import { expect, it } from "vitest";
import { dispatch } from "../src/core";

import { pactView } from "../src/secret-pact/view";
import { secretPactCheckpoint } from "../tools/secret-pact-checkpoint";

import { recordFact } from "../src/proof-chronicle/rules";

it("照玄夺简的预告与满伤时的结算一致", () => {
  const state = secretPactCheckpoint();
  state.injury = 6;
  recordFact(state, "keeping");
  const choice = pactView(state).actions.find(action => action.action === "seize");
  expect(choice?.detail).toContain("伤势已达上限");
  const next = dispatch(state, { type: "secretPact", action: "seize", id: "pact-capped-recoil" });
  expect(next.secretPact.last).toContain("伤势已达上限");
  expect(next.injury).toBe(6);
});
