// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { clickSceneAction, openSceneNotes, skipFinishingStrike } from "./golden-scene-navigation";
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, migrateSave, validState, type Intent } from "../src/core";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import Panel from "../src/outer-sea/OuterSeaPanel.vue";

it("温养后的镇潮印可在古渡随身法宝中出战，重载仍保留实际状态", async () => {
  const ready = conclaveCheckpoint();
  const before = dispatch(ready, { type: "treasure", action: { kind: "withdraw", item: "tideSeal" }, id: "dock-hold-seal" });
  expect(before.treasures.artifacts).not.toContain("tideSeal");
  const game = shallowRef(before);
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(Panel, { game: game.value, busy: false, onAct: (intent: Intent) => {
      game.value = dispatch(game.value, { ...intent, id: "dock-deploy-seal" });
    } }),
  });
  app.mount(host);
  try {
    await clickSceneAction(host, "让镇潮印出战");
    expect(game.value.treasures.artifacts).toContain("tideSeal");
    expect(game.value.month).toBe(before.month);
    expect(game.value.stones).toBe(before.stones);
    expect(game.value.herbs).toBe(before.herbs);
    expect(game.value.seed).toBe(before.seed);
    game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
    await nextTick();
    expect(host.querySelector(".treasures")?.textContent).toContain("镇潮印 · 已出战");
    expect(host.querySelector(".treasures")?.textContent).not.toContain("让镇潮印出战");
  } finally { app.unmount(); }
});
it("外海按钮从相识到探险、法宝与闭关均发送命令，显示五十年约定", async () => {
  const s = shallowRef(outerSeaCheckpoint());
  s.value.stones += 20000;
  s.value.herbs += 20;
  let i = 0;
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(Panel, {
        game: s.value,
        busy: false,
        onAct: (intent: Intent) => {
          const n = dispatch(s.value, { ...intent, id: `sea-ui-${++i}` });
          expect(n).not.toBe(s.value);
          expect(validState(n)).toBe(true);
          s.value = n;
        },
      }),
  });
  app.mount(host);

  const click = (text: string) => clickSceneAction(host, text);
  try {
    await click("循海路");
    const before = JSON.stringify(s.value);
    host
      .querySelector<HTMLButtonElement>('[aria-label="与修堤者交谈"]')!
      .click();
    await nextTick();
    expect(host.querySelector(".narrative-inspector")?.textContent).toContain(
      "与修堤者",
    );
    expect(JSON.stringify(s.value)).toBe(before);
    await click("与修堤者");
    const hotspot = async (id: string) => {
      const point = host.querySelector<HTMLButtonElement>(
        `[data-hotspot="${id}"]`,
      );
      expect(point, `scene hotspot: ${id}`).toBeTruthy();
      point!.click();
      await nextTick();
    };
    await hotspot("friends");
    const meetMonth = s.value.month;
    await click("随两人到堤边观潮");
    expect(s.value.month).toBe(meetMonth);
    expect(host.querySelectorAll(".narrative-stage")).toHaveLength(1);
    await hotspot("gauge");
    await click("刻下今日满潮线");
    await hotspot("flow");
    await click("测读堤后回流");
    await hotspot("duty");
    await click("我来护堤");
    const measuredAt = s.value.month;
    const herbsBefore = s.value.herbs;
    await click("按分工复测一个潮期");
    expect(s.value.goldenStory.tideComplete).toBe(true);
    expect(s.value.goldenStory.observations).toEqual(["gauge", "flow"]);
    expect(s.value.month).toBe(measuredAt + 1);
    expect(s.value.herbs).toBe(herbsBefore - 2);
    expect(s.value.outerSea.pact).toBe("none");
    await hotspot("exit");
    expect(host.querySelectorAll(".narrative-stage")).toHaveLength(1);
    expect(host.querySelector(".outer-sea")).toBeTruthy();
    await hotspot("friends");
    expect(host.textContent).toContain("你手里的绳才松");
    await click("共享潮图");
    expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
    await hotspot("friends");
    expect(host.textContent).toContain("潮图上的接应处");
    await click("筹备避潮");
    await click("踏上退潮");
    await click("应对镇潮");
    expect(s.value.outerSea.duel?.turn).toBe(0);
    while (s.value.outerSea.duel) {
      const { turn } = s.value.outerSea.duel;
      await click(["辨影", "守势", "反击"][turn % 3]!);
      if (s.value.outerSea.duel) expect(s.value.outerSea.duel.turn).toBe(turn + 1);
    }
    await skipFinishingStrike(host);
    await click("先取镇潮印");
    await click("交接潮图");
    await hotspot("friends");
    expect(host.textContent).toContain("药船已照新图通行");
    expect(host.textContent).not.toContain("入府前，先说好怎样接应");
    await openSceneNotes(host);
    expect(host.textContent).toContain("尚余 600 月");
    await click("温养镇潮印");
    await openSceneNotes(host);
    expect(host.textContent).toContain("已温养");
    await click("开始闭关");
    expect(s.value.outerSea.cultivation).toBeGreaterThan(30);
    expect(host.textContent).toContain("出关年龄");
    expect(host.querySelector('.scene-response')).toBeNull();
    await openSceneNotes(host);
    expect(host.textContent).toContain(s.value.outerSea.last);
  } finally {
    app.unmount();
  }
});

it('内府完成后可从静修处查看破境准备，重载不将旧记事冒充刚才的结果', async () => {
  const s = outerSeaCheckpoint();
  s.outerSea.location = 'ferry';
  s.outerSea.met = true;
  s.outerSea.cleared = 2;
  s.outerSea.last = '多年前参悟澄息篇';
  let opened = 0;
  const host = document.createElement('div');
  const app = createApp({ render: () => h(Panel, { game: s, busy: false, onMeeting: () => opened++ }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="chamber"]')!.click();
    await nextTick();
    await clickSceneAction(host, '凝炼丹元 · 查看破境准备');
    expect(opened).toBe(1);
    expect(host.querySelector('.scene-response')).toBeNull();
    await openSceneNotes(host);
    expect(host.textContent).toContain('多年前参悟澄息篇');
  } finally { app.unmount(); }
});

it('古渡分别回应两位人物，显示当前金丹收益，交谈不推进年月', async () => {
  const s = outerSeaCheckpoint();
  s.outerSea.location = 'ferry';
  s.outerSea.met = true;
  const before = JSON.stringify(s);
  const host = document.createElement('div');
  const app = createApp({render: () => h(Panel, {game:s, busy:false})});
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[aria-label="与叶问苓交谈"]')!.click();
    await nextTick();
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('叶问苓');
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('堤后的回水');
    expect(host.textContent).toContain('接应气势 +1200');
    expect(host.textContent).toContain('外府首通额外灵石 24 中品');
    for (const img of host.querySelectorAll<HTMLImageElement>('.shore-people img')) expect(img.style.transform).toBe('scaleX(-1)');
    host.querySelector<HTMLButtonElement>('[aria-label="与顾沧遥交谈"]')!.click();
    await nextTick();
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('顾沧遥');
    expect(await readDialogue(host)).toContain('先说好怎么回来');
    expect(JSON.stringify(s)).toBe(before);
  } finally { app.unmount(); }
});

it('手头船资不足时仍可读勘路旧刻，查看实价与缺口', async () => {
  const game = outerSeaCheckpoint();
  game.stones = 242;
  const host = document.createElement('div');
  const app = createApp({render: () => h(Panel, {game, busy:false})});
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="survey"]')!.click();
    await nextTick();
    expect(host.textContent).toContain('你添的那一道穿过云壁');
    host.querySelector<HTMLButtonElement>('[data-hotspot="path"]')!.click();
    await nextTick();
    expect(host.textContent).toContain('手头灵石 2 中品 42 下品，船资还差 9 中品 58 下品');
    expect(host.textContent).toContain('案几接劳作');
    expect(host.querySelector('.scene-choice button:disabled')).toBeTruthy();
  } finally { app.unmount(); }
});
