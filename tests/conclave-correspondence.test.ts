import { expect, it } from "vitest";
import { dispatch, migrateSave } from "../src/core";
import { conclaveEdition } from "../src/conclave/calendar";
import { conclaveQuote } from "../src/conclave/rules";

import { messageLead } from "../src/correspondence/leads";
import { messageStatus } from "../src/correspondence/rules";
import { commitments } from "../src/correspondence/view";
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
