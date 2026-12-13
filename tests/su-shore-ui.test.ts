// @vitest-environment happy-dom
import { beforeAll, expect, it, vi } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, type Intent, type State } from "../src/core";
import { suAgendaInvitation, suAgendaLastMeet } from "../src/friend-journey/agenda";
import CorrespondencePanel from "../src/correspondence/CorrespondencePanel.vue";
import { tideEdition } from "../src/tide-survey";
import OuterSeaPanel from "../src/outer-sea/OuterSeaPanel.vue";
import { friendSiteText } from "../src/friend-journey/visit";
import { departedSuSurveyFixture } from "./world-echoes-fixture";

let invited: State;
let sequence = 0;
const run = (s: State, intent: Intent) => dispatch(s, { ...intent, id: `shore-work-${++sequence}` });
const work = (s: State, months: number) => run(s, { type: "advance", activity: "work", months });
beforeAll(() => {
  invited = departedSuSurveyFixture();
  for (let i = 0; !invited.suAgenda && i < 150; i++) invited = work(invited, 1);
  expect(invited.suAgenda).toBeDefined();
}, 30_000);

it("看信时能先看同探代价，回信后约定栏显示最后可会合的月份", async () => {
  const state = shallowRef(invited);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(CorrespondencePanel, {
    game: state.value, busy: false, onAct: (intent: Intent) => { state.value = run(state.value, intent); },
  }) });
  app.mount(host);
  try {
    const invitation = [...host.querySelectorAll<HTMLButtonElement>(".mail-card")]
      .find(button => button.textContent?.includes("趁退潮同探侧廊"))!;
    invitation.click();
    await nextTick();
    const letter = host.querySelector(".mail-letter")!;
    expect(letter.textContent).toContain("灵石6、灵草2");
    expect(letter.textContent).toContain("回信不耗月份");
    const accept = [...letter.querySelectorAll("button")].find(b => b.textContent?.includes("同探侧廊"))!;
    expect(accept.disabled).toBe(false);
    accept.click();
    await nextTick();
    expect(state.value.suAgenda?.reply?.answer).toBe("accepted");
    expect(state.value.month).toBe(invited.month);
    expect(state.value.stones).toBe(invited.stones);
    expect(state.value.herbs).toBe(invited.herbs);
    const last = suAgendaLastMeet(invited.suAgenda!.edition);
    expect(host.querySelector(".appointment-detail summary")?.textContent).toContain(`最迟第${last}月`);
    expect(letter.textContent).not.toContain("这次不同行");
  } finally { app.unmount(); }
});

it("旧侧堤按本期勘潮留下去向，不能把正在同一渡口的人说成已回山", async () => {
  const state = shallowRef(work(invited, tideEdition(invited.suAgenda!.edition).opens - invited.month));
  const host = document.createElement("div");
  const app = createApp({ render: () => h(OuterSeaPanel, { game: state.value, busy: false }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="reunion"]')!.click();
    await nextTick();
    host.querySelector<HTMLButtonElement>('[data-hotspot="friend"]')!.click();
    await nextTick();
    expect(host.textContent).toContain("潮隙口");
    expect(host.textContent).not.toContain("回去静修");
    expect(host.querySelector(".visit-partner")).toBeNull();
    expect(host.querySelector(".left-note")?.getAttribute("alt")).toContain("潮隙口");
    const away = work(state.value, 3);
    expect(friendSiteText(away)).toContain("入廊");
    const back = work(away, 4);
    expect(friendSiteText(back)).toContain("潮隙口");
    expect(friendSiteText(back)).toContain("近壁");
    const gone = work(back, 4);
    expect(friendSiteText(gone)).toContain("图台");
    expect(friendSiteText(gone)).not.toContain("等你");
  } finally { app.unmount(); }
});

it("古渡岸上先对尺，独行时只留副图夹，返渡理页，离开后只在图台留抄本", async () => {
  const state = shallowRef(invited);
  const onAct = vi.fn();
  const host = document.createElement("div");
  const app = createApp({ render: () => h(OuterSeaPanel, { game: state.value, busy: false, onAct }) });
  app.mount(host);
  const shore = () => host.querySelector(".su-shore-work");
  const marker = () => host.querySelector<HTMLButtonElement>('[data-hotspot="tide-survey"]')!;
  async function show(next: State) { state.value = next; await nextTick(); }
  try {
    expect(shore()).toBeNull();
    const agenda = invited.suAgenda!;
    const opens = tideEdition(agenda.edition).opens;
    const letter = suAgendaInvitation(agenda.edition);
    const read = run(invited, { type: "correspondence", action: { kind: "read", letter } });
    await show(work(read, opens - invited.month));
    expect(shore()?.getAttribute("data-pose")).toBe("greet");
    expect(shore()?.querySelector('button[data-hotspot="tide-survey"]')?.getAttribute("aria-label")).toBe("苏婉宁");
    expect(host.querySelectorAll('[data-hotspot="tide-survey"]')).toHaveLength(1);
    marker().click();
    await nextTick();
    expect(shore()?.getAttribute("data-pose")).toBe("unfold");
    expect(host.textContent).toContain("要一道走，回我那封信");
    const declined = run(read, { type: "correspondence", action: { kind: "decline", letter } });
    await show(work(declined, opens - invited.month));
    expect(host.textContent).toContain("信收到了");
    expect(host.textContent).not.toContain("与苏婉宁核测浅廊");
    const accepted = run(read, { type: "correspondence", action: { kind: "accept", letter } });
    const waiting = work(accepted, opens - invited.month);
    await show(waiting);
    expect(shore()?.querySelector('[role="img"]')?.getAttribute("aria-label")).toContain("潮尺");
    expect(shore()?.querySelector("svg image")).not.toBeNull();
    const join = Array.from(host.querySelectorAll<HTMLButtonElement>(".tide-survey button"))
      .find(button => button.textContent?.includes("与苏婉宁核测浅廊"));
    expect(join?.disabled).toBe(false);
    join!.click();
    expect(onAct.mock.calls).toEqual([[{ type: "tideSurvey", action: "careful" }]]);
    await show(run(waiting, onAct.mock.calls[0]![0]));
    expect(shore()?.querySelector('[role="img"]')?.getAttribute("aria-label")).toContain("测页");
    expect(host.textContent).toContain("你替我按住纸角");
    expect(host.querySelector(".agenda-chart")).toBeNull();
    await show(run(waiting, { type: "tideSurvey", action: "deep" }));
    expect(shore()?.querySelector('[role="img"]')?.getAttribute("aria-label")).toContain("卷回图夹");
    expect(host.textContent).toContain("记在各自的图上");

    const missed = work(waiting, 3);
    await show(missed);
    expect(shore()?.querySelector('[role="img"]')?.getAttribute("aria-label")).toContain("副图夹");
    expect(shore()?.querySelector("svg image")).toBeNull();
    expect(shore()?.querySelector("button")).toBeNull();
    expect(marker().classList.contains("narrative-hotspot")).toBe(true);
    expect(host.textContent).toContain("她已沿近壁下去");
    const returned = work(missed, 4);
    await show(returned);
    expect(shore()?.getAttribute("data-pose")).toBe("trace");
    expect(shore()?.querySelector("svg image")).not.toBeNull();
    expect(host.textContent).toContain("深处我听不清，留空吧");
    await show(work(returned, 1));
    expect(shore()?.getAttribute("data-pose")).toBe("unfold");
    await show(work(returned, 3));
    expect(shore()?.getAttribute("data-pose")).toBe("close");
    await show(work(returned, 4));
    expect(shore()).toBeNull();
    expect(host.querySelector(".agenda-chart")).not.toBeNull();
    expect(onAct).toHaveBeenCalledTimes(1);
  } finally { app.unmount(); }
});
