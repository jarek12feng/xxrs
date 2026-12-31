// @vitest-environment happy-dom
import { createApp } from "vue";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { dispatch, type State } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import { localStoryCheckpoint } from "../docs/narrative-implementation/foundation/local-story-checkpoint";
import TravelMap from "../src/wayfaring/TravelMap.vue";

const saved = () => JSON.parse(readFileSync("docs/playtest-20261113/normal-save-month583.json", "utf8")) as State;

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
