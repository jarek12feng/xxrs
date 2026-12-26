// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { dispatch, migrateSave, type Intent } from "../src/core";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";
import { outerSeaCheckpoint, seaPlayer } from "../tools/outer-sea-checkpoint";
import { actionReceipt } from "../src/action-feedback";
import { gameAudioScene } from "../src/audio-scene";
import { provideSceneScore } from "../src/presentation/scene-score";
import SeaPanel from "../src/outer-sea/OuterSeaPanel.vue";
let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
async function click(label: string) {
  const b = Array.from(document.querySelectorAll("button")).find((b) =>
    b.textContent?.includes(label),
  );
  expect(b, label).toBeTruthy();
  expect(b!.disabled, label).toBe(false);
  b!.click();
  await nextTick();
  await nextTick();
}
function mountFerry() {
  const game = shallowRef(goldenLateCheckpoint());
  let id = 0;
  let score!: ReturnType<typeof provideSceneScore>;
  const music = () => gameAudioScene(game.value, "", "", "sea", false, score.value?.music).music;
  const mount = () => {
    app = createApp({
      setup() { score = provideSceneScore(); },
      render: () =>
        h(SeaPanel, {
          game: game.value,
          busy: false,
          onAct: (intent: Intent) =>
            (game.value = dispatch(game.value, {
              ...intent,
              id: `reunion-ui:${++id}`,
            })),
        }),
    });
    app.mount(document.body.appendChild(document.createElement("div")));
  };
  mount();
  return { game, music, mount };
}
it("古渡主场景进入重逢、布锚读档续做、分别撤下人物且可返回", async () => {
  const { game, music, mount } = mountFerry();
  await click("故人之约");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
  await click("绳尺与古渡信路");
  await click("托驿使回信");
  const invited = game.value;
  expect(music()).not.toBe("long-reunion");
  await click("循新记号相见");
  expect(music()).toBe("long-reunion");
  expect(actionReceipt(invited, game.value, {type: "goldenStory", action: {kind: "reunion", action: {kind: "meet"}}})?.sceneLocal).toBe(true);
  expect(document.querySelector(".reunion-partner")).toBeTruthy();
  expect(document.querySelector(".reunion-partner image")?.getAttribute("href")).toContain("su-tide-work-v2");
  expect(document.querySelector(".reunion-opening")?.textContent).toContain("手抖得解不开");
  expect(document.querySelector(".reunion-scene .narrative-inspector")).toBeNull();
  expect(document.querySelector(".reunion-scene .hotspot-mark")).toBeNull();
  const met = game.value;
  await click("下一句");
  expect(music()).toBe("long-reunion");
  expect(document.querySelector(".ruler-pose")?.getAttribute("src")).toBe("/art/reunions/su-offer.webp");
  document.querySelector(".ruler-pose")!.dispatchEvent(new Event("error"));
  await nextTick();
  expect(document.querySelector(".ruler-pose")).toBeNull();
  expect(document.querySelector<HTMLElement>(".reunion-partner")?.style.display).not.toBe("none");
  expect(document.querySelector(".reunion-opening.unbound")?.textContent).toContain("来，替我拿一下尺");
  expect(document.querySelector(".reunion-opening")?.textContent).not.toContain("回流");
  await click("接过水尺，商量分工");
  expect(document.activeElement).toBe(document.querySelector(".reunion-scene .speech-content"));
  expect(document.querySelector(".reunion-opening")).toBeNull();
  expect(document.querySelector(".reunion-rows")?.textContent).toContain("辨清双影");
  expect(game.value).toBe(met);
  await click("水尺");
  expect(music()).toBe("survey");
  expect(document.querySelector(".reunion-opening")).toBeNull();
  expect(document.querySelector(".reunion-scene .narrative-inspector")?.textContent).toContain("侧堤这一栏还空着");
  await click("辨清双影");
  expect(actionReceipt(met, game.value, { type: "goldenStory", action: { kind: "reunion", action: { kind: "plan", approach: "survey" } } })?.sceneLocal).toBe(true);
  document.querySelector('.reunion-hero .walk-crop img')?.dispatchEvent(new Event('load'));
  await click("水尺");
  await click("侧堤归绳");
  expect(document.querySelector(".ruler-pose")).toBeNull();
  expect(document.querySelector('.narrative-inspector')?.textContent).toContain('先系归绳');
  const planned = game.value;
  await click("先系归绳");
  expect(actionReceipt(planned, game.value, { type: "goldenStory", action: { kind: "reunion", action: { kind: "anchor" } } })?.sceneLocal).toBe(true);
  expect(game.value.goldenStory.reunion.stage).toBe("anchored");
  app.unmount();
  document.body.innerHTML = "";
  game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
  mount();
  await click("故人之约");
  await click("侧堤归绳");
  await click("沿侧堤实测");
  await click("苏婉宁");
  const resolved = game.value;
  expect(document.querySelector(".spoken-accessible")?.textContent).toContain("只报险处，等咱们再探一回");
  await click("暂留完整底图");
  const receipt = actionReceipt(resolved, game.value, {type: "goldenStory", action: {kind: "reunion", action: {kind: "share", sharing: "private"}}});
  expect(receipt?.title).toBe("险点已告知 · 底图暂留");
  expect(receipt?.sceneLocal).toBe(true);
  expect(document.querySelector('.reunion-receipt')?.textContent).toContain('8 中品灵石');
  expect(receipt?.notes.filter(note => note === game.value.goldenStory.reunion.last)).toHaveLength(1);
  await click("互留信路");
  expect(game.value.goldenStory.reunion.stage).toBe("departed");
  expect(document.querySelector(".reunion-partner")).toBeNull();
  expect(document.querySelector(".reunion-chart-copy")).not.toBeNull();
  await click("留下的共同批注");
  expect(music()).not.toBe("long-reunion");
  expect(document.body.textContent).toContain("完整底图仍由苏婉宁收着");
  expect(document.body.textContent).toContain("问法席上，这一法已经亲手试成");
  await click("回古渡");
  expect(document.querySelectorAll(".narrative-stage")).toHaveLength(1);
  expect(document.body.textContent).toContain("同行旧记");
});

it("重逢问候中回古渡即收曲，重新进场不重奏", async () => {
  const { music } = mountFerry();
  await click("故人之约");
  await click("绳尺与古渡信路");
  await click("托驿使回信");
  await click("循新记号相见");
  expect(music()).toBe("long-reunion");
  await click("回古渡");
  expect(music()).toBe("survey");
  await click("故人之约");
  expect(document.querySelector(".reunion-opening")).toBeTruthy();
  expect(music()).toBe("survey");
});

function earlyCheckpoint() {
  const p = seaPlayer(outerSeaCheckpoint());
  p.send({ type: "outerSea", action: { kind: "sail" } });
  p.send({ type: "outerSea", action: { kind: "meet" } });
  p.send({ type: "goldenStory", action: { kind: "companion" } });
  return p.state;
}
it.each([
  [earlyCheckpoint, "辨清双影", "unfold", "calm", "收紧半尺", "放出半尺", 1],
  [goldenLateCheckpoint, "稳住回流", "trace", "measure", "放出半尺", "收紧半尺", 2],
] as const)("苏婉宁会面递尺，按 %s / %s 分工压浪或下尺，收图告别", async (start, job, chart, gesture, wrong, right, knots) => {
  const game = shallowRef(start());
  let id=0;
  app = createApp({render:()=>h(SeaPanel,{
    game:game.value,busy:false,onAct:(intent:Intent)=>{
      game.value=dispatch(game.value,{...intent,id:"su-poses-"+(++id)});
    }
  })});
  app.mount(document.body.appendChild(document.createElement("div")));
  const pose=()=>document.querySelector(".chart-pose, .ruler-pose")?.getAttribute("data-pose");
  await click("故人之约");
  await click("绳尺与古渡信路");
  await click("托驿使回信");
  await click("循新记号相见");
  expect(pose()).toBeUndefined();
  await click("下一句");
  expect(pose()).toBe("offer");
  await click("苏婉宁");
  expect(pose()).toBe(chart);
  await click(job);
  const planned=game.value;
  await click("接过苏婉宁的尺绳");
  expect(game.value).toBe(planned);
  expect(pose()).toBe(gesture);
  expect(document.querySelector(".ruler-pose")?.getAttribute("src")).toBe(`/art/reunions/su-${gesture}.webp`);
  expect(document.querySelector(".tide-signal")?.querySelectorAll("circle")).toHaveLength(knots);
  await click(wrong);
  expect(document.querySelector(".reunion-response")?.textContent).toContain("用去一月");
  expect(pose()).toBe(gesture);
  await click(right);
  expect(pose()).toBe("unfold");
  expect(game.value.goldenStory.reunion.stage).toBe("resolved");
  expect(document.querySelector(".reunion-receipt")?.textContent).not.toContain("灵草");
  await click("暂留完整底图");
  expect(pose()).toBe("close");
  expect(document.querySelector(".reunion-response")).toBeNull();
});
