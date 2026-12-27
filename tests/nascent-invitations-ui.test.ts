// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import { dispatch, migrateSave, type State } from "../src/core";
import WarScene from "../src/nascent-journey/war/WarScene.vue";
import type { NascentJourneyAction } from "../src/nascent-journey/rules";
import prior from "../docs/old-sites-20261120/ordinary-before-gate.json";

function act(s: State, kind: NascentJourneyAction["kind"]) {
  return dispatch(s, {type:"nascentJourney", action:{ kind }, id:"preview-" + kind});
}

it("选帖展示对手与代价，取消和切换不发命令，确认只发一次", async () => {
  for (const gate of [false,true]) {
    const state = migrateSave(prior);
    const game = gate ? act(act(state,"halfOpen"),"brakeGate") : act(state,"returnFerry");
    const sent: NascentJourneyAction[] = [];
    const host = document.body.appendChild(document.createElement("div"));
    const app = createApp({render:() => h(WarScene, {
      game, busy:false, onAct: ({action}) => sent.push(action),
    })});
    app.mount(host);
    const click = async (label: string) => {
      const button = [...host.querySelectorAll("button")].find(b => b.textContent?.includes(label));
      expect(button,label).toBeDefined();
      button!.click();
      await nextTick();
    };
    try {
      if (!gate) await click("主动约战");
      await click(gate ? "合用遗迹" : "请纪闻霜");
      expect(host.textContent).toContain(gate ? "定标 +3" : "截霜剑意");
      await click("再想一想");
      await click(gate ? "接下守闸人" : "请顾沧遥");
      expect(host.textContent).toContain(gate ? "护婴 +3" : "卸潮掌法");
      expect(sent).toHaveLength(0);
      await click("确认");
      expect(sent).toEqual([{kind:gate ? "learnShen" : "inviteGu"}]);
    } finally {
      app.unmount();
      host.remove();
    }
  }
});
