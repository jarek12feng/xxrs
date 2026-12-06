import { it } from "vitest";
import { assertSeededRecovery } from "./helpers/balance-recovery";

it("replays first and consecutive failures and recovery across all wood seeds", () => {
  assertSeededRecovery("wood");
}, 180000);
