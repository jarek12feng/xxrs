// @vitest-environment happy-dom
import { createApp, h } from "vue";
import { expect, it } from "vitest";
import { dispatch, type Intent, type State } from "../src/core";
import { openingRun } from "../tools/opening-pace";
import ResumeBreath from "../src/qi-cultivation/ResumeBreath.vue";

function review(game: State, busy = false) {
  const commands: Intent[] = [];
  const host = document.createElement('div');
  const app = createApp({ render: () => h(ResumeBreath, {
    game, busy, onAct: (intent: Intent) => commands.push(intent),
  }) });
  app.mount(host);
  const again = [...host.querySelectorAll('button')].find(b => b.textContent?.includes('续修'));
  again?.click();
  app.unmount();
  return { commands, text: again?.textContent };
}

it("收功可接续一月到家书，途中不自动作答，不能越过约期", () => {
  const start = openingRun("spring", true).finish;
  const s = dispatch(start,{type:"advance",activity:"cultivate",months:11-start.month,id:"reach"});
  expect(s.month).toBe(11);
  const { commands, text } = review(s);
  expect(text).toContain("逢约出关");
  expect(commands).toEqual([{type:"advance",activity:"cultivate",months:1}]);
  const next = dispatch(s, { ...commands[0]!, id:"continue" });
  expect(next.pending?.kind).toBe("letter");
  expect(next.month).toBe(12);
  expect(review(next).commands).toEqual([]);
  expect(review(s, true).commands).toEqual([]);
  s.qi = 119;
  expect(review(s).text).toBeUndefined();
});
