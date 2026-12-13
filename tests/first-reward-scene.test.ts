import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { it, expect } from "vitest";
import { dispatch, type Intent } from "../src/core";
import Learning from "../src/LearningChoices.vue";
import Practice from "../src/scene2d/FirstPractice.vue";
function rescued() {
  let game = createGame("新学试招", "wood", 42);
  for (const [index, action] of (
    [
      "inspect",
      "depart",
      "medicine",
      "prepare",
      "depart",
      "trail",
      "challenge",
      "return",
    ] as const
  ).entries()) {
    game = dispatch(game, {
      type: "adventure",
      action,
      id: `gift-rescue-${index}`,
    });
  }
  return game;
}
it("谢礼木匣观察不领取；保存回传前不消失，成功后只领取一次", async () => {
  const game = shallowRef(rescued());
  const commands: Intent[] = [];
  let exits = 0;
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(Learning, {
        game: game.value,
        busy: false,
        standalone: true,
        onAct: (i: Intent) => commands.push(i),
        onClose: () => exits++,
      }),
  });
  app.mount(host);
  try {
    expect(host.querySelector(".narrative-inspector")).toBeNull();
    const before = JSON.stringify(game.value);
    host.querySelector<HTMLButtonElement>('[data-hotspot="book"]')!.click();
    await nextTick();
    expect(commands).toEqual([]);
    expect(JSON.stringify(game.value)).toBe(before);
    expect([...host.querySelectorAll(".manual-gifts .heading > span")].map(el => el.textContent)).toEqual(["守势", "反击", "辨影"]);
    const uses = [...host.querySelectorAll(".manual-gifts .use")].map(el => el.textContent);
    expect(uses[0]).toContain("伤害 −2");
    expect(uses[1]).toContain("承伤 +2");
    expect(uses[2]).toContain("承伤 −2");
    expect(host.querySelector(".manual-gifts details")?.hasAttribute("open")).toBe(false);
    for (const cover of host.querySelectorAll<HTMLImageElement>(".manual-gifts img")) cover.click();
    for (const description of host.querySelectorAll<HTMLElement>(".manual-gifts .use")) description.click();
    expect(commands).toEqual([]);
    const learn = [
      ...host.querySelectorAll<HTMLButtonElement>(".gift-option button"),
    ][1]!;
    expect(learn.textContent).toContain("学会并主修");
    learn.click();
    await nextTick();
    expect(commands).toEqual([
      { type: "learning", choice: "blade", equip: true },
    ]);
    expect(host.querySelector('[data-hotspot="book"]')).not.toBeNull();
    game.value = dispatch(game.value, { ...commands[0]!, id: "gift-accepted" });
    await nextTick();
    expect(game.value.journey.main).toBe("blade");
    expect(host.querySelector('[data-hotspot="book"]')).toBeNull();
    const exit = host.querySelector<HTMLButtonElement>('[data-hotspot="exit"]')!;
    expect(exit.querySelector('.wooden-arrow--signpost')).not.toBeNull();
    exit.click();
    await nextTick();
    expect(exits).toBe(1);
  } finally {
    app.unmount();
  }
});
it("抄本和法器都未领取时可以分别查看，确认后才发出领受命令", async () => {
  const game = rescued();
  game.expedition.cleared = 1;
  const commands: Intent[] = [];
  const host = document.createElement("div");
  const app = createApp(Learning, { game, standalone:true, busy:false, onAct:(intent: Intent) => commands.push(intent) });
  app.mount(host);
  try {
    const relic = host.querySelector<HTMLButtonElement>('[data-hotspot="relic"]')!;
    expect(relic.querySelectorAll("img")).toHaveLength(2);
    expect(relic.querySelector(".hotspot-mark")).toBeNull();
    expect(host.querySelector('[data-hotspot="book"]')).not.toBeNull();
    relic.click();
    await nextTick();
    expect(commands).toEqual([]);
    const vial = [...host.querySelectorAll<HTMLButtonElement>(".gift-option button")]
      .find(button => button.textContent?.includes("归元灵瓶"))!;
    vial.click();
    expect(commands).toEqual([{type:"learning",choice:"vial"}]);
  } finally {
    app.unmount();
  }
});
it("独立试招直接进入现场，三种招式及退出不修改角色资源或时间", async () => {
  const game = dispatch(rescued(), {
    type: "learning",
    choice: "blade",
    equip: true,
    id: "practice-book",
  });
  const before = JSON.stringify(game);
  let exits = 0;
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(Practice, {
        game,
        busy: false,
        standalone: true,
        onClose: () => exits++,
      }),
  });
  app.mount(host);
  try {
    expect(host.querySelector(".practice-actors")).not.toBeNull();
    expect(host.textContent).toContain("无奖励");
    const teacher = host.querySelector<HTMLButtonElement>('[data-hotspot="guide"]')!;
    const target = host.querySelector<HTMLButtonElement>('[data-hotspot="target"]')!;
    expect(teacher?.querySelector('img[alt="季衡"]')).toBeTruthy();
    teacher.click(); await nextTick();
    expect(host.querySelector('.npc-speech .spoken-accessible')?.textContent).toBeTruthy();
    expect(host.querySelector('.practice-moves')).toBeNull();
    target.click(); await nextTick();
    expect(host.querySelectorAll('.practice-moves button')).toHaveLength(3);
    expect(host.querySelector('.practice-moves [aria-pressed="true"], .practice-trace, .exchange-reading')).toBeNull();
    for (const label of ["守势", "反击", "辨影"]) {
      const button = [...host.querySelectorAll<HTMLButtonElement>(".practice-moves button")]
        .find(item => item.textContent?.trim() === label)!;
      button.click();
      await nextTick();
      expect(host.querySelector('[role="status"]')?.textContent).toContain("→");
      const counter = button.textContent?.trim() === "反击";
      expect(host.textContent?.includes("炉房替人打第一把听松灵剑")).toBe(counter);
      expect(host.textContent?.includes("刚才那一击预计能伤敌")).toBe(counter);
      teacher.click(); await nextTick();
      target.click(); await nextTick();
      expect(host.querySelector('.practice-moves [aria-pressed="true"]')?.textContent?.trim()).toBe(button.textContent?.trim());
    }
    expect(JSON.stringify(game)).toBe(before);
    host.querySelector<HTMLButtonElement>(".practice-exit")!.click();
    await nextTick();
    expect(exits).toBe(1);
  } finally {
    app.unmount();
  }
});
it("独立试招在busy状态不能启动招式", async () => {
  const game = dispatch(rescued(), {
    type: "learning",
    choice: "spring",
    equip: true,
    id: "practice-busy",
  });
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(Practice, { game, busy: true, standalone: true }),
  });
  app.mount(host);
  try {
    expect(
      [
        ...host.querySelectorAll<HTMLButtonElement>(".practice-moves button"),
      ].every((b) => b.disabled),
    ).toBe(true);
    expect(host.querySelector('[role="status"]')).toBeNull();
  } finally {
    app.unmount();
  }
});

it("缺草时可以借草重试守势，同招显示回气差异，换招后收起模拟", async () => {
  const game = dispatch(rescued(), { type: "learning", choice: "spring", equip: true, id: "compare-herb" });
  const before = JSON.stringify(game);
  const host = document.createElement("div");
  const app = createApp({ render: () => h(Practice, { game, busy: false, standalone: true }) });
  app.mount(host);
  try {
    const click = async (text: string) => {
      [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === text)!.click();
      await nextTick();
    };
    await click("守势");
    await click("借一株草再守");
    expect(host.querySelector(".exchange-reading thead")?.textContent).toContain("带草守势");
    expect(host.querySelector(".exchange-reading tbody tr:last-child")?.textContent).toBe("回气07");
    await click("辨影");
    expect(host.querySelector(".herb-trial")).toBeNull();
    expect(JSON.stringify(game)).toBe(before);
  } finally { app.unmount(); }
});
