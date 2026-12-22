// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import { dispatch, migrateSave, type Intent, type State } from "../src/core";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import normal from "../docs/nascent-journey-20261120/normal-month3853.json";
import ResumeRetreat from "../src/growth-continuity/ResumeRetreat.vue";
import { nextRetreat } from "../src/growth-continuity/next-retreat";

function repeat(game: State, planned: number, busy = false) {
  const commands: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(ResumeRetreat, { game, planned, busy, onAct: (i: Intent) => commands.push(i) }),
  });
  app.mount(host);
  const text = host.textContent;
  const button = [...host.querySelectorAll("button")].find((b) => b.textContent?.includes("续修至多"));
  button?.click();
  app.unmount();
  return { text, commands };
}

it("筑基续修沿用当前时长，内比到期出关，寿尽前一月和忙碌时不结算", () => {
  const s = structuredClone(mistCheckpoint());
  expect(repeat(s, 6).commands).toEqual([{ type: "advance", activity: "cultivate", months: 6 }]);
  expect(repeat(s, 6, true).commands).toEqual([]);
  expect(repeat(s, 0).commands).toEqual([]);
  Object.assign(s.sectContest, { stage: "invited", reminded: false, starts: s.month + 3 });
  expect(repeat(s, 24).commands[0]).toMatchObject({ months: 3 });
  s.sectContest.reminded = true;
  expect(repeat(s, 24).commands).toEqual([]);
  s.sectContest.stage = "deferred";
  s.limit = s.age + 1;
  expect(repeat(s, 24).commands).toEqual([]);
});

it("金丹只至会期来信，仍由本人选择行程", () => {
  const s = conclaveCheckpoint();
  const { text, commands } = repeat(s, 120);
  expect(text).toContain("会期来信即停");
  const next = dispatch(s, { ...commands[0]!, id: "repeat-golden" });
  expect(next.month).toBe(s.outerSea.notice! + 600);
  expect(next.outerSea.reminded).toBe(true);
  expect(repeat(next, 120).commands).toEqual([]);
  expect(next.conclave.location).toBe("away");
  const later = dispatch(next, { type: "advance", activity: "cultivate", months: 12, id: "remain" });
  expect(repeat(later, 12).commands[0]).toMatchObject({ months: 12 });
});

it("元婴十年续修后按余量缩短，婴元至 1199 停下，不替玩家试航", () => {
  let s = migrateSave(normal);
  let rounds = 0;
  const start = s.month;
  while (rounds < 24) {
    const { plan } = nextRetreat(s, 120);
    if (!plan) break;
    const { commands } = repeat(s, 120);
    const next = dispatch(s, { ...commands[0]!, id: "repeat-nascent-" + rounds });
    expect(next.month).toBe(s.month + plan.batchMonths);
    expect(plan.batchMonths).toBeLessThanOrEqual(120);
    expect(next.nascentJourney.growth.cultivation).toBe(plan.current + plan.batchGain);
    s = next;
    ++rounds;
  }
  expect(rounds).toBeGreaterThan(1);
  expect(s.month - start).toBeLessThan(120 * rounds);
  expect(s.nascentJourney.growth.cultivation).toBe(1199);
  expect(repeat(s, 120).commands).toEqual([]);
});

it("筹资和续修分开确认，重算可支付月份，按钮不替玩家连过年月", async () => {
  let game = migrateSave(normal);
  game.stones = 0;
  const commands: Intent[] = [];
  const render = (funding:boolean) => {
    const host = document.createElement("div");
    const app = createApp({
      render: () => h(ResumeRetreat, { game, funding, planned: 600, busy: false, onAct: (i:Intent) => commands.push(i) }),
    });
    app.mount(host);
    return { app, find:(name:string) => [...host.querySelectorAll("button")].find(b => b.textContent?.includes(name))! };
  };
  const first = render(false);
  first.find("先镇守界隙").click();
  await nextTick();
  expect(commands).toHaveLength(0);
  first.find("确认镇守界隙").click();
  first.app.unmount();
  expect(commands).toHaveLength(1);
  expect(commands[0]).toMatchObject({ activity:"work" });
  game = dispatch(game,{ ...commands[0]!, id:"finance" });
  const second = render(true);
  expect(commands).toHaveLength(1);
  second.find("布阵续修").click();
  second.app.unmount();
  expect(commands[1]).toMatchObject({ activity:"cultivate", spiritArray:true });
  const after = dispatch(game,{ ...commands[1]!, id:"funded" });
  expect(after.month).toBeGreaterThan(game.month);
  expect(after.stones).toBeGreaterThanOrEqual(0);
});
