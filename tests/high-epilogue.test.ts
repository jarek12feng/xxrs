import { expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, type State } from "../src/core";
import { epilogue } from "../src/high-realms/epilogue";

it("问心留下的剑穗随结局读回，不再一律摆灯", () => {
  let end!: State;
  run("breath", 85109, "friend", (s, action) => {
    if (action !== "ascend") return;
    end = dispatch(s, {
      type: "volume",
      id: "ascend-epilogue",
      step: s.qiJourney.volume!.step,
      action,
    });
  });
  expect(end.age).toBe(14 * 12 + end.month);
  expect(end.high!.heart).toEqual({ memory: "ore", choice: "carry" });
  const saved = JSON.stringify(end);
  const recalled = epilogue(end);
  expect(recalled.find((p) => p.text.includes("剑穗上的活结"))?.item).toBe(
    "sword",
  );
  expect(JSON.stringify(end)).toBe(saved);
  expect(epilogue(migrateSave(JSON.parse(saved))!)).toEqual(recalled);
}, 30000);
