// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dispatch, type State } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { localStoryCheckpoint } from "../docs/narrative-implementation/foundation/local-story-checkpoint";
import TravelMap from "../src/wayfaring/TravelMap.vue";
import SecretPactPanel from "../src/secret-pact/SecretPactPanel.vue";
import { foundationActionObject } from "../src/foundation-journey/scene-objects";
import { pactView } from "../src/secret-pact/view";
const saved = () => JSON.parse(readFileSync("docs/playtest-20261113/normal-save-month583.json", "utf8")) as State;
it("照玄入口不重放沉井旧回执，当前行动仍显示且重载后使用阶段引导", async () => {
  const s = saved();
  s.secretPact.last = "你将水痕与井壁刻度逐一对齐。";
  const state = shallowRef(s);
  const host = document.createElement("div");
  const mount = () => createApp({render: () => h(SecretPactPanel, {game: state.value, busy:false})});
  let app = mount(); app.mount(host);
  try {
    const select = async () => { (host.querySelector('[data-hotspot="terms"]') as HTMLButtonElement).click(); await nextTick(); };
    await select();
    expect(host.textContent).not.toContain("井壁刻度");
    state.value = {...s, secretPact: {...s.secretPact, stage:"promised", last:"叶照收起阵盘，记下同行之约。"}};
    await nextTick(); await select();
    expect(host.textContent).toContain("记下同行之约");
    app.unmount(); app = mount(); app.mount(host); await select();
    expect(host.textContent).not.toContain("记下同行之约");
    expect(host.textContent?.match(/叶照在拓图上圈出了会合的石门/g)).toHaveLength(1);
    expect(host.textContent).toContain("你已取过主材");
    [...host.querySelectorAll("button")].find(button => button.textContent?.trim() === "此地见闻")!.click();
    await nextTick();
    const notes = host.querySelector('[aria-label="此地见闻"]');
    expect(notes?.textContent?.match(/叶照在拓图上圈出了会合的石门/g)).toHaveLength(1);
    expect(notes?.textContent).not.toContain("记下同行之约");
  } finally { app.unmount(); }
});
it("道别与联络同在人身上；雪线让宝完成后不引导重做古道主材", () => {
  expect(foundationActionObject({kind:"depart"})).toBe("encounter");
  const s=saved();
  s.secretPact.stage="resolved"; s.secretPact.outcome="yield"; s.secretPact.trial="complete";
  expect(pactView(s).next).toContain("继续修炼");
  expect(pactView(s).next).not.toContain("古道主材");
  s.foundationJourney.growth.refined=false;
  expect(pactView(s).next).toContain("凝练已得主材");
});

it("照玄地图所在地与实际行程起点一致", () => {
  const s=saved(); s.foundationJourney.location="frontier";
  s.secretPact.site="zhaoxuan"; s.secretPact.stage="promised";
  const host=document.createElement("div");
  const app=createApp(TravelMap,{game:s,busy:false}); app.mount(host);
  try { expect(host.querySelector(".where")?.textContent).toContain("照玄遗府"); }
  finally { app.unmount(); }
});

it.each([
  ["ferry", "observeScale", "沉井旧刻已拓下"],
  ["ending", "replyHome", "回信已托付药队"],
  ["ending", "keepHome", "家乡旧信已收好"],
] as const)("%s 的 %s 在现场交代结果", (place, action, title) => {
  const before = localStoryCheckpoint(place);
  const intent = { type: "secretPact", action, id: "local-story" } as const;
  const after = dispatch(before, intent);
  expect(after).not.toBe(before);
  expect(actionReceipt(before, after, intent)).toMatchObject({ title, sceneLocal: true, spotlight: false, next: "" });
});
