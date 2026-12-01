import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dispatch, migrateSave, type State } from "../src/core";
import { commitmentTiming } from "../src/correspondence/digest";
import { messageLead } from "../src/correspondence/leads";
import { commitmentRetreatLimit } from "../src/correspondence/retreat-planning";
import { messageStatus } from "../src/correspondence/rules";
import { commitments, commitmentWarnings } from "../src/correspondence/view";
import { tideQuote } from "../src/tide-survey";

const normal = migrateSave(
  JSON.parse(
    readFileSync(
      "docs/lizhao-continuation-20261113/normal-save-month2921.json",
      "utf8",
    ),
  ),
);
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

it("关注退潮预告按当前位置与剩余航程预留四月往返，整备后仍赶得上", () => {
  const s = followedTide();
  expect(
    s.correspondence.letters.find((l) => l.id === noticeId)?.followed,
  ).toBe(true);
  s.treasures.goldenKnown = true;
  const check = (state: State, travelMonths: number) => {
    expect(commitment(state)).toMatchObject({ travelMonths, deadline: 3008 });
    expect(commitmentRetreatLimit(state, 3).next?.month).toBe(
      3007 - travelMonths - 3,
    );
    expect(commitmentTiming(state, commitment(state)!)).toContain("返渡");
  };
  check(s, 0);
  check({ ...s, outerSea: { ...s.outerSea, location: "home" } }, 6);
  check({ ...s, outerSea: { ...s.outerSea, location: "guild" } }, 2);
  check({ ...s, conclave: { ...s.conclave, location: "court" } }, 2);
  check({ ...s, conclave: { ...s.conclave, location: "vault" } }, 2);
  check({ ...s, lizhao: { ...s.lizhao, location: "harbor" } }, 6);
  check({ ...s, lizhao: { ...s.lizhao, location: "inner" } }, 6);
  check(
    {
      ...s,
      outerSea: { ...s.outerSea, location: "home" },
      wayfaring: {
        ...s.wayfaring,
        passage: { route: "sea:sail", total: 6, remaining: 1 },
      },
    },
    1,
  );
  const unrelated = {
    ...s,
    wayfaring: {
      ...s.wayfaring,
      passage: { route: "sea:home" as const, total: 6, remaining: 4 },
    },
  };
  expect(commitment(unrelated)?.travelMonths).toBeNull();
});

it("及时返渡优先保留深探，临界只剩浅探，再晚显示下一潮期", () => {
  const s = followedTide();
  s.outerSea.location = "home";
  const letter = s.correspondence.letters.find((l) => l.id === noticeId)!;
  s.month = 3001;
  expect(messageLead(s, letter)).toContain("深探");
  expect(commitmentWarnings(s, 1).join()).toContain("仍可改为浅探");
  s.month++;
  expect(messageStatus(s, letter)).toContain("仅来得及浅探");
  expect(commitment(s)?.deadline).toBe(3009);
  expect(commitmentWarnings(s, 1).join()).toContain("返渡");
  s.month++;
  expect(messageStatus(s, letter)).toContain("已赶不上");
  expect(messageLead(s, letter)).toContain("第3120月");
  expect(commitment(s)).toBeUndefined();
  expect(commitmentRetreatLimit(s, 1).months).toBeUndefined();
  s.month = 3009;
  expect(commitment(s)).toBeUndefined();
});

it("从听松行前居按出关预算整备，实走海路仍能在涨潮前返渡", () => {
  const s = followedTide();
  const home = dispatch(s, {
    type: "outerSea",
    action: { kind: "home" },
    id: "tide-plan-return-home",
  });
  expect(home.outerSea.location).toBe("home");
  const months = commitmentRetreatLimit(home, 1).months!;
  expect(home.month + months).toBe(3000);
  const out = dispatch(home, {
    type: "advance",
    activity: "cultivate",
    months,
    id: "tide-plan-retreat",
  });
  const ready = dispatch(out, {
    type: "advance",
    activity: "work",
    months: 1,
    id: "tide-plan-prep",
  });
  const ferry = dispatch(ready, {
    type: "outerSea",
    action: { kind: "sail" },
    id: "tide-plan-outbound",
  });
  expect(ferry.month).toBe(3007);
  expect(tideQuote(ferry, "deep").error).toBe("");
  const returned = dispatch(ferry, {
    type: "tideSurvey",
    action: "deep",
    id: "tide-plan-return",
  });
  expect(returned.month).toBe(3011);
  expect(returned.outerSea.location).toBe("ferry");
});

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
