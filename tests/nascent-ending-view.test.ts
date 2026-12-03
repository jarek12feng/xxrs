// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, migrateSave, type Intent } from "../src/core";
import EndingPreview from "../src/nascent-journey/EndingPreview.vue";
import EndingStage from "../src/nascent-journey/EndingStage.vue";
import { endingScene } from "../src/nascent-journey/ending-scene";
import taught from "../docs/nascent-endings-20261120/lamp-teaching.json";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import beacon from "../docs/nascent-endings-20261120/beacon-ascended.json";
import gate from "../docs/project-anchor-20261120/gate-lamp.json";
import desk from "../docs/su-voyage-20261120/joined-at-desk.json";

describe("圆满后的门尺与天外书信",()=>{
  it.each([
    ["agreeSuTogether","together","门外的水，我到了自己量"],
    ["agreeSuLater","later","我领完这班船"],
  ] as const)("古渡去留案先听邀约，只在答过 %s 后听她的回应", async (kind,pact,response) => {
    const game = shallowRef(migrateSave(desk));
    const host = document.createElement("div");
    const app = createApp({render:()=>h(EndingStage,{game:game.value,busy:false,onAct:(intent: Intent)=>{
      game.value=dispatch(game.value,{...intent,id:"去留案答复"});
    }})});
    app.mount(host);
    try {
      const figure=host.querySelector('.su-ending-figure')!;
      expect(figure.querySelector('image[href*="shentinglan-work"]')).not.toBeNull();
      const atlas=figure.querySelector('image[href*="su-visit-poses"]')!;
      atlas.dispatchEvent(new Event('load'));
      await nextTick();
      expect(figure.querySelector('image[href*="shentinglan-work"]')).toBeNull();
      expect(host.querySelector('[data-journey-action="agreeSuTogether"]')).toBeNull();
      host.querySelector<HTMLButtonElement>('[data-hotspot="su-desk"]')!.click();
      await nextTick();
      const choices = [...host.querySelectorAll<HTMLButtonElement>('[data-journey-action]')];
      expect(choices.map(choice => choice.dataset.journeyAction)).toEqual(["agreeSuTogether","agreeSuLater"]);
      expect(choices.map(choice => choice.textContent?.trim())).toEqual(["一人一舟，同去。","我先行，渡头见。"]);
      const inspector=host.querySelector('.narrative-inspector')!;
      expect(inspector.querySelectorAll('p')).toHaveLength(1);
      expect(inspector.textContent).not.toContain(response);
      choices.find(choice => choice.dataset.journeyAction === kind)!.click();
      await nextTick();
      expect(game.value.nascentJourney.ending.legacy.pact).toBe(pact);
      expect(inspector.textContent).toContain(response);
      expect(inspector.querySelector('[data-journey-action]')).toBeNull();
      expect(host.querySelector('[data-confirm-ending]')).toBeNull();
    } finally { app.unmount(); }
  });
  it("守灯案前首屏指出未验的退路与当下能过的门槛",()=>{
    const game = migrateSave(lamp);
    const host = document.createElement("div");
    const app = createApp({render:()=>h(EndingPreview,{game})});
    app.mount(host);
    expect(host.textContent).toContain("根标还要接上两岸的活水");
    expect(host.textContent).toContain("直接入门，读准云缝");
    expect(host.textContent).toContain("花一月系副绳");
    app.unmount();
  });
  it("天外双标的落点是人界旧闸，灵界系信石出现在此前一幕",()=>{
    const game = migrateSave(beacon);
    expect(endingScene(game)).toMatchObject({prop:"/art/nascent-journey/sky-gift-star.webp",image:"/art/nascent-journey/half-gate.webp"});
    game.nascentJourney.ending.legacy.witnessed=false;
    expect(endingScene(game)).toMatchObject({image:"/art/nascent-journey/spirit-landing.webp",focus:"目送归舟",prop:""});
    game.nascentJourney.ending.legacy.gift="none";
    expect(endingScene(game).image).toBe("/art/nascent-journey/spirit-landing.webp");
  });
  it("门前动作紧随简要试算，正式叩门仍须再次确认", async () => {
    const host = document.createElement("div");
    const events: string[] = [];
    const app = createApp(EndingStage, {
      game: migrateSave(gate), busy: false,
      onAct: (intent: { action: { kind: string } }) => events.push(intent.action.kind),
    });
    app.mount(host);
    const panel = host.querySelector(".knock-preview")!;
    const readout = panel.textContent!;
    expect(readout.indexOf("预计均分")).toBeLessThan(readout.indexOf("熄主标，实走副路"));
    expect(readout.indexOf("正式叩天门")).toBeLessThan(readout.indexOf("查验装配、实证与三关分解"));
    expect(panel.querySelector("details")?.open).toBe(false);
    host.querySelector<HTMLButtonElement>("[data-journey-action=startKnock]")!.click();
    await nextTick();
    expect(events).toEqual([]);
    host.querySelector<HTMLButtonElement>("[data-confirm-ending]")!.click();
    expect(events).toEqual(["startKnock"]);
    app.unmount();
  });
  it("未竟手稿的三个收卷选择并列出现，并保留各自的交付说明", async () => {
    const game = migrateSave(taught);
    Object.assign(game.nascentJourney.ending.legacy, { recipient: "none", witnessed: false, sealedAt: null });
    game.status = "alive";
    const host = document.createElement("div");
    const app = createApp(EndingStage, { game, busy: false });
    app.mount(host);
    try {
      host.querySelector<HTMLButtonElement>('[data-hotspot="ending-focus"]')!.click();
      await nextTick();
      const options = host.querySelector(".recipient-options")!;
      expect([...options.querySelectorAll("button")].map(button => button.dataset.journeyAction)).toEqual(
        ["teachDisciple", "teachEstate", "teachArchive"],
      );
      expect(options.textContent).toContain("把原卷交给抄书人");
    } finally { app.unmount(); }
  });
  it("飞升开信换回人界场景，收起天外离舟和主角身影", () => {
    const host = document.createElement("div");
    const app = createApp(EndingStage, { game: migrateSave(beacon), busy: false });
    app.mount(host);
    expect(host.textContent).toContain("人界 · 开信");
    expect(host.textContent).not.toContain("灵界 · 送舟");
    expect(host.querySelector(".outbound-skiff, .ending-hero")).toBeNull();
    app.unmount();
  });
});
