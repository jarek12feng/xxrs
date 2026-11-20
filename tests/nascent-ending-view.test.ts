// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { createApp, h } from "vue";
import { migrateSave } from "../src/core";
import EndingPreview from "../src/nascent-journey/EndingPreview.vue";
import { endingScene } from "../src/nascent-journey/ending-scene";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import beacon from "../docs/nascent-endings-20261120/beacon-ascended.json";

describe("圆满后的门尺与天外书信",()=>{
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
});
