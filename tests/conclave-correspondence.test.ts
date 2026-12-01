import { expect, it } from "vitest";
import { dispatch, migrateSave, type State } from "../src/core";
import { conclaveEdition } from "../src/conclave/calendar";
import { conclaveQuote } from "../src/conclave/rules";
import { commitmentTiming } from "../src/correspondence/digest";
import { messageLead } from "../src/correspondence/leads";
import { commitmentRetreatLimit } from "../src/correspondence/retreat-planning";
import { messageStatus } from "../src/correspondence/rules";
import { commitments, commitmentWarnings } from "../src/correspondence/view";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";

const noticeId = "conclave-tournament:2";
const baseline = conclaveCheckpoint();

function beforeNotice(edition = 2) {
  const s = structuredClone(baseline);
  const event = conclaveEdition(s, edition)!;
  s.age += event.announceAt - 1 - s.month;
  s.month = event.announceAt - 1;
  s.outerSea.reminded = edition > 1;
  return { s, event };
}

function receive() {
  const { s, event } = beforeNotice();
  return {
    s: dispatch(s, {
      type: "advance",
      activity: "work",
      months: 2,
      id: "reach-notice",
    }),
    event,
  };
}

function followed() {
  const { s, event } = receive();
  const next = dispatch(s, {
    type: "correspondence",
    action: { kind: "follow", letter: noticeId },
    id: "follow-tournament",
  });
  return { s: migrateSave(JSON.parse(JSON.stringify(next))), event };
}

it("循环会讯在预告月送达，每届独立、读取存档后保持且不重发", () => {
  const { s, event } = receive();
  const letter = s.correspondence.letters.find((l) => l.id === noticeId);
  expect(letter).toMatchObject({
    received: event.announceAt,
    read: false,
    followed: false,
  });
  expect(letter?.body).toContain("三轮");
  expect(commitments(s).some((c) => c.id === noticeId)).toBe(false);
  const { s: loaded } = followed();
  expect(
    loaded.correspondence.letters.find((l) => l.id === noticeId)?.followed,
  ).toBe(true);
  const after = dispatch(loaded, {
    type: "advance",
    activity: "work",
    months: 1,
    id: "advance-after-reload",
  });
  expect(
    after.correspondence.letters.filter((l) => l.id === noticeId),
  ).toHaveLength(1);
});

it("会讯窗口内的旧档可收当届会讯，已经截止的旧届不会补发", () => {
  const { s, event } = beforeNotice();
  s.month = event.announceAt + 1;
  s.age += 2;
  const legacy = migrateSave(JSON.parse(JSON.stringify(s)));
  const mail = dispatch(legacy, {
    type: "correspondence",
    action: { kind: "collect" },
    id: "old-save-collect",
  });
  const notices = mail.correspondence.letters.filter((l) =>
    l.id.startsWith("conclave-tournament:"),
  );
  expect(notices.map((l) => [l.id, l.received])).toEqual([[noticeId, s.month]]);
  const repeat = dispatch(mail, {
    type: "correspondence",
    action: { kind: "collect" },
    id: "old-save-collect-again",
  });
  expect(repeat).toBe(mail);
});

it("首届预告区分两月航程与会谷航船的最早开航月", () => {
  const { s, event } = beforeNotice(1);
  const arrived = dispatch(s, {
    type: "advance",
    activity: "work",
    months: 1,
    id: "first-notice",
  });
  const notice = arrived.correspondence.letters.find(
    (l) => l.id === "conclave-tournament:1",
  )!;
  expect(messageLead(arrived, notice)).toContain(`第${event.openAt - 2}月起`);
  expect(messageLead(arrived, notice)).toContain("2个月");
});

it("按所在安全地点及实际剩余航程预留三轮、整备和散会边界", () => {
  const { s, event } = followed();
  s.treasures.goldenKnown = true;
  const planning = (state: State, travel: number) => {
    const c = commitments(state).find((c) => c.id === noticeId)!;
    const limit = commitmentRetreatLimit(state, 6);
    expect(c.travelMonths).toBe(travel);
    expect(c.deadline).toBe(event.closeAt - 3);
    expect(limit.next?.month).toBe(event.closeAt - 1 - 3 - travel - 6);
    expect(commitmentTiming(state, c)).toContain("交锋");
    expect(
      commitmentWarnings(
        state,
        event.closeAt - 3 - travel - state.month,
      ).join(),
    ).toContain("三轮");
  };
  planning({ ...s, outerSea: { ...s.outerSea, location: "home" } }, 8);
  planning({ ...s, outerSea: { ...s.outerSea, location: "guild" } }, 4);
  planning(s, 2);
  planning({ ...s, conclave: { ...s.conclave, location: "court" } }, 0);
  planning(
    {
      ...s,
      outerSea: { ...s.outerSea, location: "home" },
      wayfaring: {
        ...s.wayfaring,
        passage: { route: "sea:sail", total: 6, remaining: 3 },
      },
    },
    5,
  );
});

it("留足三轮的末月可报名，错过后旧信指向下一届并退出闭关安排", () => {
  const { s, event } = followed();
  s.month = event.closeAt - 5;
  expect(commitmentRetreatLimit(s, 3).warning).toContain("已赶不上");
  s.conclave.location = "court";
  s.conclave.introduced = true;
  s.month = event.closeAt - 4;
  expect(conclaveQuote(s, { kind: "tournament" }).error).toBe("");
  s.month++;
  const letter = s.correspondence.letters.find((l) => l.id === noticeId)!;
  expect(conclaveQuote(s, { kind: "tournament" }).error).toContain("余期不足");
  expect(commitments(s).some((c) => c.id === noticeId)).toBe(false);
  expect(messageStatus(s, letter)).toContain("报名已截止");
  expect(messageLead(s, letter)).toContain(
    `第${conclaveEdition(s, 3)!.openAt}月`,
  );
});

it("元婴和正式冠军不会再收到报名会讯", () => {
  const { s } = beforeNotice();
  s.conclave.tournament = {
    edition: 1,
    wins: 3,
    result: "champion",
    championEdition: 1,
  };
  const champion = dispatch(s, {
    type: "advance",
    activity: "work",
    months: 2,
    id: "champion-work",
  });
  expect(champion.month).toBeGreaterThan(s.month);
  expect(champion.correspondence.letters.some((l) => l.id === noticeId)).toBe(
    false,
  );
  const old = receive().s;
  const letter = old.correspondence.letters.find((l) => l.id === noticeId)!;
  expect(messageStatus({ ...old, realm: 3 }, letter)).toContain("金丹");
});

it("已报名者若来不及再登台，旧信提示候下届", () => {
  const { s, event } = followed();
  s.conclave.location = "court";
  s.conclave.introduced = true;
  s.conclave.tournament = {
    edition: 2,
    wins: 1,
    result: "active",
    championEdition: null,
  };
  const letter = s.correspondence.letters.find((l) => l.id === noticeId)!;
  s.month = event.closeAt - 2;
  expect(messageStatus(s, letter)).toContain("继续交锋");
  s.month++;
  expect(conclaveQuote(s, { kind: "tournament" }).error).toContain("余期不足");
  expect(messageStatus(s, letter)).toContain("本届余期不足");
  expect(messageLead(s, letter)).toContain(
    `第${conclaveEdition(s, 3)!.openAt}月`,
  );
});
