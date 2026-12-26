import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, it, expect } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { dispatch, type Intent } from "../src/core";
import { actionReceipt } from "../src/action-feedback";
import Panel from "../src/qi-journey/QiJourneyPanel.vue";
import { qiNarrativeNext, qiNarrativeEnemy } from "../src/qi-journey/narrative";
import { qiError } from "../src/qi-journey/rules";
import { foundationStep } from "../tools/foundation-playthrough";
let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
});
it("真实命令检查点可通过热点完成药窟，再返回原历练界面", async () => {
  let s = createGame("界面检查", "wood", 42, "insightful");
  for (let i = 0; i < 450; i++) {
    if (qiNarrativeNext(s) === "cave:depart" && !qiError(s, "cave:depart"))
      break;
    s = dispatch(s, { ...foundationStep(s), id: `ui-pre${i}` });
  }
  expect(qiError(s, "cave:depart")).toBe("");
  const game = shallowRef(s);
  let id = 0;
  app = createApp({
    render: () =>
      h(Panel, {
        game: game.value,
        busy: false,
        onAct: (c: Intent) => {
          game.value = dispatch(game.value, { ...c, id: `ui-n${id++}` });
        },
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  async function click(text: string) {
    const b = Array.from(document.querySelectorAll("button")).find((b) =>
      (b.getAttribute("aria-label") ?? b.textContent)?.includes(text),
    );
    expect(b, text).toBeTruthy();
    expect(b!.disabled, text).toBe(false);
    b!.click();
    await nextTick();
    await nextTick();
  }
  await click("药坪与药窟");
  await click("药队与温蘅");
  expect(document.querySelector('[data-stage="qi-narrative-home"] .hotspot-mark')).toBeNull();
  expect(document.querySelector(".npc-speech")?.textContent).not.toContain("搭一搭脉");
  const beforeBriefing = game.value;
  await click("问药队与青岳宗");
  expect(document.querySelector(".cave-response")?.textContent).toContain("陆怀真");
  expect(actionReceipt(beforeBriefing, game.value, { type: "qiJourney", action: "origin:sect" })?.sceneLocal).toBe(true);
  await click("石涧与青嶂支路");
  await click("沿药路前往石涧");
  expect(game.value.qiJourney.narrative.location).toBe("cave");
  await click("卢雁回");
  await click("互守退路");
  const beforeBed = game.value;
  await click("废药床与旧阵");
  expect(document.querySelector('.painted-targets [data-hotspot="bed"]')).not.toBeNull();
  expect(game.value).toBe(beforeBed);
  const bed = document.querySelector('[aria-label="现场操作"]')!;
  expect(bed.textContent).toContain("试药须留两株灵草");
  expect(bed.textContent?.includes("长春诀守势")).toBe(game.value.journey.main === "spring");
  await click("刻录阵路");
  expect(document.querySelector(".cave-actions")?.textContent).not.toContain("配药诱引");
  expect(document.querySelector('[aria-label="现场操作"]')?.textContent).toContain("去右侧干地系好绳");
  await click("右侧退路");
  await click("系绳试路");
  await click("废药床与旧阵");
  expect(document.querySelector('[aria-label="现场操作"]')?.textContent).toContain("阵路已刻在石片上");
  await click("亲自踏入逆流阵");
  expect(document.querySelector(".combat-enemy .reverse-bed img")?.getAttribute("src")).toContain("reverse-bed.webp");
  for (let i = 0; game.value.qiJourney.narrative.duel && i < 16; i++) {
    const d = game.value.qiJourney.narrative.duel!,
      e = qiNarrativeEnemy(game.value);
    const move = e.pattern[d.turn % e.pattern.length];
    expect(document.querySelector(".combat-enemy .reverse-bed")?.getAttribute("data-tell")).toBe(move);
    const labels = { guard: "守势", strike: "反击", discern: "辨影" };
    await click(labels[move]);
  }
  expect(game.value.qiJourney.narrative.phase).toBe("won");
  await click("跳过招式演出");
  await click("额外札记");
  expect(document.querySelector('[aria-label="现场操作"]')?.textContent).toContain("去药性处置台练护脉法");
  await click("药性处置台");
  await click("分离燥烈药气");
  await click("用药液逆流调息");
  expect(game.value.qiJourney.narrative.phase).toBe("applied");
  const beforeNotes = game.value;
  await click("额外札记");
  expect(game.value).toBe(beforeNotes);
  expect(document.querySelector('[aria-label="现场操作"]')?.textContent).toContain("护脉法已经练成");
  expect(document.querySelector('[data-hotspot="notes"] .cave-notebook')).not.toBeNull();
  await click("分抄札记");
  expect(document.querySelector('[data-hotspot="notes"] .cave-notebook')).toBeNull();
  expect(document.querySelector('[data-hotspot="notes"]')?.getAttribute("aria-label")).toBe("札记原处");
  const actions = document.querySelector(".cave-actions")!;
  expect(actions.textContent).toContain("沿退路回山下");
  expect(actions.textContent).not.toContain("独占额外札记");
  await click("沿退路回山下");
  expect(game.value.qiJourney.narrative.last).not.toContain("下回进窟");
  await click("石涧与青嶂支路");
  const road = document.querySelector('[aria-label="现场操作"]')!;
  expect(road.textContent).toContain("护脉法已练成");
  expect(road.textContent).not.toMatch(/沿药路前往石涧|另用两株|还有逆流/);
  await click("药队与温蘅");
  expect(document.querySelector(".npc-speech")?.textContent).toContain("搭一搭脉");
  expect(document.querySelector('.narrative-heading-actions')?.textContent).toContain('回到山下街口');
  expect(document.querySelector('.narrative-world')?.textContent).not.toContain('回到山下街口');
  await click("回到山下街口");
  expect(document.body.textContent).toContain("凝元内府");
});
