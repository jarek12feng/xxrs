// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import EndingPreview from "../src/nascent-journey/EndingPreview.vue";
import EndingStage from "../src/nascent-journey/EndingStage.vue";
import SkyLetterMoment from "../src/nascent-journey/SkyLetterMoment.vue";
import { endingReview } from "../src/nascent-journey/ending-legacy";
import { endingScene } from "../src/nascent-journey/ending-scene";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import taught from "../docs/nascent-endings-20261120/lamp-teaching.json";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import beacon from "../docs/nascent-endings-20261120/beacon-ascended.json";
import restoredBeacon from "../docs/project-anchor-20261120/recovered-beacon.json";
import gate from "../docs/project-anchor-20261120/gate-lamp.json";
import desk from "../docs/su-voyage-20261120/joined-at-desk.json";
import later from "../docs/nascent-final-audit-20261120/later.json";
import fleet from "../docs/nascent-final-audit-20261120/fleet.json";
import school from "../docs/nascent-final-audit-20261120/school.json";
import oldLetter from "../docs/nascent-final-audit-20261120/old-letter.json";

describe("圆满后的门尺与天外书信",()=>{
  it("旧约仍在但苏婉宁未赴渡时，验信首幕把新拓与旧信并陈", () => {
    const host = document.createElement("div");
    const app = createApp(SkyLetterMoment, { game: migrateSave(oldLetter), animate: false });
    app.mount(host);
    try {
      expect(host.querySelector(".reply")?.textContent).toContain("新拓搁在那封旧信旁");
      expect(host.querySelector(".letter-reader")).toBeNull();
    } finally { app.unmount(); }
  });

  it("远照开信首幕保留守图人与独行客过闸的实际结果", () => {
    const game = migrateSave(restoredBeacon);
    const host = document.createElement("div");
    const app = createApp(SkyLetterMoment, { game, animate: false });
    app.mount(host);
    try {
      const handoff = host.querySelector(".map-handoff")!.textContent!;
      expect(handoff).toContain("新图晾干了");
      expect(handoff).toContain("他凭新图过了闸");
      expect(endingReview(game).body).toContain(handoff);
    } finally { app.unmount(); }
  });

  it.each([
    ["先后渡", later, "等久了吧？上来，坐我旁边", "sendRoot"],
    ["返界船队", fleet, "两人各署一行名", "seeTeaching"],
    ["测潮学舍", school, "在第二卷上署名", "seeTeaching"],
  ] as const)("%s接舟后打开现场仍显示落款，并可进入下一段", async (_route, save, receipt, next) => {
    const game = migrateSave(save);
    // Revisit the same scene just before sealing the already completed return.
    game.status = "alive";
    Object.assign(game.nascentJourney.ending.legacy, { gift: "none", witnessed: false, sealedAt: null, companion: "none" });
    expect(validState(game)).toBe(true);
    const host = document.createElement("div");
    const app = createApp(EndingStage, { game, busy: false });
    app.mount(host);
    try {
      host.querySelector<HTMLButtonElement>('[data-hotspot="ending-focus"]')!.click();
      await nextTick();
      expect(host.querySelector(".field-tell")?.textContent).toContain(receipt);
      expect(host.querySelector(`[data-journey-action="${next}"]`)).not.toBeNull();
      expect(host.querySelector('[data-journey-action="suCatchHigh"]')).toBeNull();
    } finally { app.unmount(); }
  });

  it("开信由人界值船工回话，行卷只回顾确曾接舟的经过", () => {
    const game = migrateSave(later);
    const review = endingReview(game);
    const host = document.createElement("div");
    const app = createApp(SkyLetterMoment, { game, animate: false });
    app.mount(host);
    try {
      const reply = host.querySelector(".reply")?.textContent ?? "";
      expect(reply).toContain("末班药船刚到岸");
      expect(review.body).toContain(reply);
      expect(review.body).not.toContain("等久了吧");
      expect(review.records.join("")).toContain("测舟从候舟石背面的水道靠岸");
      expect(review.records.join("")).not.toContain("等久了吧");
      delete game.nascentJourney.ending.legacy.suAfter;
      expect(validState(game)).toBe(true);
      const historic = endingReview(game).records.join("");
      expect(historic).toContain("约好先后过门");
      expect(historic).not.toContain("测舟从候舟石背面");
    } finally { app.unmount(); }
  });

  it("同渡过门后首屏即可看到两舟靠岸的情形", () => {
    const journey: NascentJourneyMove[] = [
      "agreeSuTogether", "visitFerry", "visitGate", "startKnock",
      "splitBrace", "guardPress", "anchorReverse",
    ];
    const crossed = journey.reduce((game, kind) => dispatch(game, {
      type: "nascentJourney", action: { kind }, id: `together-crossing-${kind}`,
    }), migrateSave(desk));
    expect(crossed.nascentJourney.ending.outcome).toBe("ascend");
    const game = migrateSave(JSON.parse(JSON.stringify(crossed)));
    const host = document.createElement("div");
    const app = createApp(EndingStage, { game, busy: false });
    app.mount(host);
    try {
      expect(host.querySelector(".narrative-goal")?.textContent).toContain("两艘测舟一前一后越过界隙");
      expect(host.querySelector(".narrative-goal")?.textContent).toContain("苏婉宁已经绕到对岸");
      expect(host.querySelector(".narrative-goal")?.textContent).not.toContain("回声津");
    } finally { app.unmount(); }
  });

  it.each([
    ["agreeSuTogether","together","等都靠了岸，咱们再把图摊到一起"],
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
      expect(figure.querySelector('image[href*="shentinglan-tide"]')).not.toBeNull();
      const atlas=figure.querySelector('image[href*="su-visit-poses"]')!;
      atlas.dispatchEvent(new Event('load'));
      await nextTick();
      expect(figure.querySelector('image[href*="shentinglan-tide"]')).toBeNull();
      expect(host.querySelector('[data-journey-action="agreeSuTogether"]')).toBeNull();
      host.querySelector<HTMLButtonElement>('[data-hotspot="su-desk"]')!.click();
      await nextTick();
      const choices = [...host.querySelectorAll<HTMLButtonElement>('[data-journey-action]')];
      expect(choices.map(choice => choice.dataset.journeyAction)).toEqual(["agreeSuTogether","agreeSuLater"]);
      expect(choices.map(choice => choice.textContent?.trim())).toEqual(["一人一舟，同去。","我先行，渡头见。"]);
      const inspector=host.querySelector('.narrative-inspector')!;
      const speech = () => host.querySelector('.npc-speech')?.textContent ?? "";
      expect(speech()).toContain("门外第一道潮");
      expect(speech()).not.toContain(response);
      choices.find(choice => choice.dataset.journeyAction === kind)!.click();
      await nextTick();
      expect(game.value.nascentJourney.ending.legacy.pact).toBe(pact);
      expect(speech()).toContain(response);
      expect(inspector.querySelector('[data-journey-action]')).toBeNull();
      expect(host.querySelector('[data-confirm-ending]')).toBeNull();
      const settled = game.value;
      [...inspector.querySelectorAll("button")].find(button => button.textContent === "回到书案")!.click();
      await nextTick();
      expect(game.value).toBe(settled);
      expect(host.querySelector('[data-hotspot="ending-focus"]')?.getAttribute("aria-pressed")).toBe("true");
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
    expect(readout).toContain("正式叩天门");
    expect(readout).toContain("查看行装、过门准备和各关得分");
    expect(readout.indexOf("正式叩天门")).toBeLessThan(readout.indexOf("查看行装、过门准备和各关得分"));
    expect(panel.querySelector("details")?.open).toBe(false);
    host.querySelector<HTMLButtonElement>("[data-journey-action=startKnock]")!.click();
    await nextTick();
    expect(events).toEqual([]);
    host.querySelector<HTMLButtonElement>("[data-confirm-ending]")!.click();
    expect(events).toEqual(["startKnock"]);
    app.unmount();
  });
  it("燃寿前列出余寿，收手与首次选择均不发命令", async () => {
    let game = migrateSave(gate);
    game.nascentJourney.pilgrimage.second = false;
    for (const kind of ["startKnock", "splitRush", "recoverTrace", "guardPress", "anchorGlare"] as const)
      game = dispatch(game, { type: "nascentJourney", action: {kind}, id: "burn-" + kind });
    expect(validState(game)).toBe(true);
    const host = document.createElement("div");
    const events: string[] = [];
    const app = createApp(EndingStage, {
      game, busy: false,
      onAct: (intent: { action: { kind: string } }) => events.push(intent.action.kind),
    });
    app.mount(host);
    try {
      const click = async (selector:string) => {
        host.querySelector<HTMLButtonElement>(selector)!.click();
        await nextTick();
      };
      await click('[data-hotspot="ending-focus"]');
      expect(host.textContent).toContain("587 年 9 月 → 487 年 9 月");
      await click("[data-journey-action=burnGateLife]");
      expect(host.textContent).toContain("587 年 9 月 → 487 年 9 月");
      expect(events).toEqual([]);
      await click("[data-confirm-ending] + button");
      expect(host.querySelector("[data-confirm-ending]")).toBeNull();
      await click("[data-journey-action=burnGateLife]");
      expect(events).toEqual([]);
      await click("[data-confirm-ending]");
      expect(events).toEqual(["burnGateLife"]);
    } finally { app.unmount(); }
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
