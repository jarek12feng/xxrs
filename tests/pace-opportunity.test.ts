// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { createApp, nextTick } from "vue";
import { beforeAll, expect, it } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  type Intent,
  type State,
} from "../src/core";
import CultivationOutlook from "../src/CultivationOutlook.vue";
import { messageStatus } from "../src/correspondence/rules";
import { messageLead } from "../src/correspondence/leads";
import { letterDesk } from "../src/correspondence/desk";
import { tidePause } from "../src/tide-survey/retreat";
import { opening, riftTarget } from "../src/retreat-rift/rules";
import { retreatReturn } from "../src/nascent-journey/view";

const checkpoints = new Map<number, State>();
beforeAll(() => {
  const tape = readFileSync(
    "docs/verification/single-1223/played.jsonl",
    "utf8",
  )
    .trim()
    .split("\n");
  let s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  for (const [i, line] of tape.slice(0, 700).entries()) {
    const { intent, id } = JSON.parse(line) as { intent: Intent; id: string };
    s = dispatch(s, { ...intent, id });
    if ([290, 400, 431, 502, 565, 662, 682, 683, 700].includes(i + 1))
      checkpoints.set(i + 1, s);
  }
}, 30000);
function at(n: number) {
  return checkpoints.get(n)!;
}
function step(s: State, intent: Intent) {
  const result = dispatch(s, { ...intent, id: "pace-" + s.seen.length });
  expect(result).not.toBe(s);
  expect(validState(result)).toBe(true);
  return result;
}
it("只把已送达、此刻还能追索的信列作线索，已读不等于办完，退赛后不再邀赛", () => {
  const ids = (n: number) =>
    letterDesk(at(n)).leads.map((row) => row.letter.id);
  expect(ids(290)).toContain("contest:1");
  expect(ids(400)).toContain("conclave-tournament:1");
  expect(ids(431)).not.toContain("conclave-tournament:1");
  const s = at(565),
    desk = letterDesk(s);
  const notice = s.correspondence.letters.find((l) =>
    l.id.startsWith("conclave:notice:"),
  )!;
  expect(messageStatus(s, notice)).toContain("两层已探明");
  const posts = s.correspondence.letters.find(
    (l) => l.id === "return-lamp:posts",
  )!;
  expect(messageStatus(s, posts)).toContain("双灯下的红影");
  const found = step(s, { type: "lamp", action: "east" });
  expect(messageStatus(found, posts)).toContain("岸边的陌生女子");
  expect(messageLead(found, posts)).toContain("已捞起");
  expect(desk.threads).toHaveLength(54);
  expect(desk.current).toHaveLength(22);
  expect(
    desk.leads.find((x) => x.letter.id === "tide:37:notice"),
  ).toMatchObject({ last: 4447, place: expect.stringContaining("深探") });
  const read = step(s, {
    type: "correspondence",
    action: { kind: "read", letter: "old-debt:shore" },
  });
  expect(
    letterDesk(read).leads.find((x) => x.letter.id === "old-debt:shore")?.letter
      .read,
  ).toBe(true);
  expect(read.month).toBe(s.month);
  expect(ids(662)).not.toContain("old-debt:shore");
});
it("候潮只能缩短清修，按原进境出关，探过一次后撤下提示", () => {
  const s = at(502);
  expect(tidePause(at(290), 60)).toBeUndefined();
  expect(tidePause(s, 10)).toBeUndefined();
  expect(tidePause(s, 60)).toMatchObject({
    kind: "wait",
    months: 11,
    gain: 3,
    misses: true,
  });
  const awake = step(s, { type: "advance", activity: "cultivate", months: 11 });
  expect(awake.month).toBe(2160);
  expect(awake.outerSea.cultivation - s.outerSea.cultivation).toBe(3);
  expect(tidePause(awake, 0)).toMatchObject({ kind: "open", left: 8 });
  const done = step(awake, { type: "tideSurvey", action: "careful" });
  expect(tidePause(done, 0)).toBeUndefined();
  expect(
    letterDesk(done).leads.some((l) => l.letter.id === "tide:18:notice"),
  ).toBe(false);
  const shallow = step(awake, {
    type: "advance",
    activity: "cultivate",
    months: 8,
  });
  expect(
    letterDesk(shallow).leads.find((l) => l.letter.id === "tide:18:notice"),
  ).toMatchObject({
    timing: "本月须动身",
    place: expect.stringContaining("浅探"),
  });
});
it("劫云收功后自选停点，清修与布阵都能停在同一婴元，取消仍按长关", async () => {
  expect(riftTarget(at(682))).toBeUndefined();
  const game = at(683);
  expect(riftTarget(game)).toMatchObject({ target: 1353, missing: 108 });
  const host = document.createElement("div"),
    commands: Intent[] = [];
  const app = createApp(CultivationOutlook, {
    game,
    automatic: true,
    compact: true,
    busy: false,
    onAct: (c: Intent) => commands.push(c),
  });
  app.mount(host);
  try {
    const check = host.querySelector<HTMLInputElement>(".rift-stop input")!;
    const start = host.querySelector<HTMLButtonElement>(".retreat-start")!;
    expect(check.checked).toBe(false);
    check.checked = !check.checked;
    check.dispatchEvent(new Event("change"));
    await nextTick();
    start.click();
    const array = host.querySelector<HTMLDetailsElement>(".array-plan")!;
    array.open = true;
    array.dispatchEvent(new Event("toggle"));
    await nextTick();
    array.querySelector<HTMLButtonElement>(".array-start")!.click();
    check.checked = !check.checked;
    check.dispatchEvent(new Event("change"));
    await nextTick();
    start.click();
    expect(commands.map((c) => c.type === "advance" && c.months)).toEqual([
      483, 355, 600,
    ]);
    for (const [i, c] of commands.slice(0, 2).entries()) {
      const after = step(game, c);
      expect(after.nascentJourney.growth.cultivation).toBe(1353);
      expect(game.stones - after.stones).toBe(i ? 1590400 : 0);
      expect(opening(after)?.fresh).toBe(true);
      expect(riftTarget(after)).toBeUndefined();
    }
  } finally {
    app.unmount();
  }
});
it("从船尾循信去梨园，查年轮不扣月，返程仍逐段走古渡和静室", () => {
  const ferry = at(662);
  const move = (
    s: State,
    kind:
      | "readLetter"
      | "visitOrchard"
      | "inspectTree"
      | "returnFerry"
      | "returnHome",
  ) => step(s, { type: "nascentJourney", action: { kind } });
  const read = move(ferry, "readLetter");
  expect(read.month).toBe(ferry.month);
  const tree = move(move(read, "visitOrchard"), "inspectTree");
  expect(tree.nascentJourney.boat.tree).toBe(true);
  expect(tree.month).toBe(5135);
  expect(retreatReturn(tree)).toEqual({ kind: "returnFerry", months: 2 });
  expect(retreatReturn(at(700))).toEqual({ kind: "returnFerry", months: 3 });
  const quay = move(tree, "returnFerry");
  expect(retreatReturn(quay)).toEqual({ kind: "returnHome", months: 0 });
  const room = move(quay, "returnHome");
  expect(room.month).toBe(5137);
  expect(retreatReturn(room)).toBeUndefined();
});
