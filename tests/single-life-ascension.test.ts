import { varyRecordedRows } from "../tools/foundation-route-update";
import { surveyAlreadyFunded } from "../tools/legacy-survey";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { createGame, dispatch, validState, type Intent } from "../src/core";

it("沈行舟从渡口到天外寄药囊，护送暂缓、大比退赛和虚雷反震后仍可飞升", () => {
  const lines = varyRecordedRows(readFileSync("docs/verification/single-1223/played.jsonl", "utf8").trim().split("\n").map(row=>JSON.parse(row)));
  let state = createGame("沈行舟", "sword", 127, "perceptive", "male");
  const months = [];
  for (const [i, line] of lines.entries()) {
    const {intent, id, month, seed} = line as {intent: Intent; id: string; month: number; seed: number};
    if (surveyAlreadyFunded(state, intent)) continue;
    const next = dispatch(state, { ...intent, id });
    // 先做十一月短工，再买两次药。第 132 步改为一月送药，日程重新汇合。
    const earlyWork = i >= 108 && i < 110 ? 11 : i >= 110 && i < 132 ? 5 : 0;
    if (next === state || !validState(next) || next.month !== month + earlyWork - (i > 693 ? 24 : 0) || next.seed !== seed)
      throw Error(`第 ${i + 1} 步与实玩不符，${JSON.stringify(intent)}`);
    if (next.realm !== state.realm) months.push(next.month);
    state = next;
  }
  expect(months).toEqual([381, 1085, 4473]);
  expect(state.status).toBe("complete");
  expect(state.nascentJourney.ending.outcome).toBe("ascend");
  expect(state.proofChronicle?.entries.some(e => e.fact === "pearBook")).toBe(true);
  expect(state.month).toBe(9079);
});
