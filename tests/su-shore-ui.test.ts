// @vitest-environment happy-dom
import { beforeAll, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, type Intent, type State } from "../src/core";
import { suAgendaLastMeet } from "../src/friend-journey/agenda";
import CorrespondencePanel from "../src/correspondence/CorrespondencePanel.vue";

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
