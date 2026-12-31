import { beforeRites } from "./realm-fixtures";
import { expect, it } from "vitest";
import { dispatch, migrateSave, type State } from "../src/core";

import { commitments } from "../src/correspondence/view";
import { tideQuote } from "../src/tide-survey";

const normal = beforeRites();
const noticeId = "tide:25:notice";
function followedTide() {
  const s = structuredClone(normal);
  s.age += 2988 - s.month;
  s.month = 2988;
  const mail = dispatch(s, {
    type: "correspondence",
    action: { kind: "collect" },
    id: "tide-test-collect",
  });
  return dispatch(mail, {
    type: "correspondence",
    action: { kind: "follow", letter: noticeId },
    id: "tide-test-follow",
  });
}
function commitment(s: State) {
  return commitments(s).find((c) => c.id === noticeId);
}

it("读档保留关注，浅探返渡后退出安排且本期不重复结算", () => {
  const s = followedTide();
  s.month = 3008;
  s.age += 20;
  s.herbs += 2;
  const loaded = migrateSave(JSON.parse(JSON.stringify(s)));
  expect(commitment(loaded)?.deadline).toBe(3009);
  expect(tideQuote(loaded, "deep").error).toContain("赶不及");
  const command = {
    type: "tideSurvey",
    action: "careful",
    id: "tide-at-last-shallow-month",
  } as const;
  const done = dispatch(loaded, command);
  expect(done.month).toBe(3011);
  expect(done.tideSurvey.outcome).toBe("careful");
  const restored = migrateSave(JSON.parse(JSON.stringify(done)));
  expect(commitment(restored)).toBeUndefined();
  expect(
    restored.correspondence.letters.filter((l) => l.id === "tide:25:result"),
  ).toHaveLength(1);
  expect(dispatch(restored, { ...command, id: "repeat-tide-survey" })).toBe(
    restored,
  );
});
