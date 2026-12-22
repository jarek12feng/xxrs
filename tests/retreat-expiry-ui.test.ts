// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { createApp, h, nextTick, ref } from "vue";
import { createGame } from "../src/core";
import {
  practiceDuration,
  retreatRisks,
  riskTiming,
} from "../src/correspondence/retreat-risks";
import { useRetreatWarning } from "../src/correspondence/use-retreat-warning";
import {retreatShortcut} from "../src/growth-continuity/retreat-shortcut";
import RetreatWarning from "../src/correspondence/RetreatWarning.vue";

function withStoneLetter() {
  const s = createGame("青禾", "wood", 43, "insightful", "male");
  s.month = 87;
  s.story.stage = "waiting";
  s.memories.letter = true;
  s.memories.visit = true;
  s.correspondence.letters.push({
    id: "stone:ask",
    received: 78,
    expires: 96,
    title: "托石",
    body: "见信速回。",
    read: false,
    followed: false,
    reliability: "personal",
    response: "none",
    sender: "温蘅",
    destination: "story",
    kind: "request",
  });
  return s;
}

it("来信无论已读未读，出关恰好撞上取石月才提示，上月尚可赶到", () => {
  const s = withStoneLetter();
  for (const read of [false, true]) {
    s.correspondence.letters[0]!.read = read;
    expect(retreatRisks(s, 8)).toEqual([]);
    expect(retreatRisks(s, 9)).toMatchObject([{ id: "stone:ask", last: 95 }]);
    expect(retreatRisks(s, 12)[0]?.warning).toContain("巩砚");
    expect(s.correspondence.letters[0]?.read).toBe(read);
  }
  expect(riskTiming(95, 95)).toContain("只剩本月");
  s.qiJourney.breathStone = { month: 87, action: "stone:clinic" };
  expect(retreatRisks(s, 12)).toEqual([]);
  delete s.qiJourney.breathStone;
  s.month = 96;
  expect(retreatRisks(s, 12)).toEqual([]);
});

it("自动行动确认仅对本轮有效，取消或查看来信不执行", async () => {
  const s = withStoneLetter();
  const dialog = ref("");
  const { warning, ask, reset } = useRetreatWarning(dialog);
  const proceed = vi.fn();
  const open = (id: string) => {
    expect(id).toBe("stone:ask");
    dialog.value = "correspondence";
  };
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      warning.value &&
      h(RetreatWarning, {
        risks: warning.value.risks,
        month: s.month,
        months: warning.value.months,
        onProceed: warning.value.continueAction,
        onLetter: open,
        onCancel: () => {
          dialog.value = "";
        },
      }),
  });
  app.mount(host);
  for (const action of ["先看温蘅的信", "暂缓", "照常继续"]) {
    dialog.value = "";
    expect(ask(s, 12, true, proceed)).toBe(true);
    await nextTick();
    expect(host.textContent).toContain("第 99 月");
    expect(host.textContent).toContain("余9月");
    expect(proceed).not.toHaveBeenCalled();
    const button = [...host.querySelectorAll("button")].find((el) =>
      el.textContent.includes(action),
    );
    button!.click();
    if (action === "先看温蘅的信") expect(dialog.value).toBe("correspondence");
    await nextTick();
    expect(warning.value).toBeUndefined();
  }
  expect(proceed).toHaveBeenCalledOnce();
  s.month = 95;
  expect(ask(s, 1, true, proceed)).toBe(false);
  reset();
  expect(ask(s, 1, true, proceed)).toBe(true);
  app.unmount();
});

it("手动三月会受疗伤和约期约束，自动队列按实际下一步检查", () => {
  const s = withStoneLetter();
  s.injury = 1;
  expect(
    practiceDuration(s, { type: "advance", activity: "rest", months: 3 }),
  ).toBe(1);
  s.month = 119;
  s.story.deadline = 120;
  expect(
    practiceDuration(s, { type: "advance", activity: "cultivate", months: 3 }),
  ).toBe(1);
  s.journey.queue = [{ action: "cultivate", remaining: 4 }];
  expect(practiceDuration(s, { type: "queueTick" })).toBe(1);
});

it("泉底回流要给采药和药熟留足时间，最后一个月仍可准备", () => {
  const s = withStoneLetter();
  s.correspondence.letters = [];
  s.journey.main = "spring";
  s.fieldPractice = { qi: { form: "spring", opened: s.month, progress: 0 } };
  expect(retreatRisks(s, 33)).toHaveLength(0);
  expect(retreatRisks(s, 36)[0]?.practice).toBe("泉底回流");
  s.month += 33;
  expect(retreatRisks(s, 1)).toHaveLength(1);
  expect(retreatRisks(s, 3, {type:"advance",activity:"gather",months:3})).toHaveLength(0);
  s.journey.queue = [{action:"gather", remaining:3}];
  expect(retreatRisks(s, 1, {type:"queueTick"})).toHaveLength(0);
  s.month++;
  expect(retreatRisks(s, 1)).toHaveLength(0);
});

it("劳作和聚灵阵都能调息，满剑意时长关会提前触发剑鸣", () => {
  const s = withStoneLetter();
  s.correspondence.letters = [];
  s.journey.main = "breath";
  s.fieldPractice = { qi: { form: "breath", opened: s.month - 42, progress: 0 } };
  expect(retreatRisks(s, 6)).toHaveLength(1);
  expect(retreatRisks(s, 6, {type:"advance",activity:"work",months:6})).toHaveLength(0);
  expect(retreatRisks(s, 6, {type:"advance",activity:"cultivate",months:6,spiritArray:true})).toHaveLength(0);
  s.journey.main = "blade";
  s.mastery = 12;
  s.fieldPractice.qi = {form:"blade",opened:s.month,progress:0};
  expect(retreatRisks(s, 4)).toHaveLength(0);
  expect(retreatRisks(s, 5)[0]?.warning).toContain("剑鸣");
  expect(retreatRisks(s, 5, {type:"advance",activity:"work",months:5})).toHaveLength(0);
});


it("续修临期可缩短至留有整备时间的一关，临期当月不另开长关",()=>{
  const s=withStoneLetter();
  s.qiJourney.cultivation.middle=true;
  s.qi=120;
  const extra=retreatShortcut(s,12)!;
  expect(extra.label).toBe("留期续修");
  expect(extra.batchMonths).toBe(7);
  expect(retreatRisks(s,extra.batchMonths)).toEqual([]);
  s.month=95;
  expect(retreatShortcut(s,12)).toBeUndefined();
});
