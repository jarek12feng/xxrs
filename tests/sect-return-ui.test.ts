// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { migrateSave, type Intent } from "../src/core";
import { recordFact } from "../src/proof-chronicle/rules";
import { lives } from "../src/timeline/cultivators";
import { styleSoundKey } from "../src/scene2d/combat/style-sound";
import WenCourt from "../src/sect-return/WenCourt.vue";
import MountainCourt from "../src/sect-return/MountainCourt.vue";
import { provideCinema } from "../src/presentation/cinema";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import InkVault from "../src/sect-return/InkVault.vue";
import FalseLetter from "../src/outer-sea/FalseLetter.vue";
import old from "../docs/returning-tide-continuation-20261113/normal-save-month1922.json";

async function click(host: Element, text: string) {
  const button = [...host.querySelectorAll("button")].find((b) => b.textContent?.includes(text));
  expect(button?.disabled).toBe(false);
  button!.click();
  await nextTick();
}

it("主动归山才鸣金钟，演出结束由玩家还礼，暂离后重进不连播", async () => {
  const game = outerSeaCheckpoint("blade");
  const host = document.createElement("div");
  const act = vi.fn(), sound = vi.fn();
  let cinema!: ReturnType<typeof provideCinema>;
  const app = createApp({ setup() {
    cinema = provideCinema(vi.fn());
    return () => h(MountainCourt, { game, busy: false, onAct: act, onSound: sound });
  }});
  app.mount(host);
  try {
    const court = document.querySelector<HTMLDialogElement>(".mountain-court")!;
    expect(cinema.active.value).toBeUndefined();
    await click(host, "听松金钟");
    expect(cinema.active.value?.kind).toBe("homecoming");
    expect(court.open).toBe(false);
    cinema.finish();
    await nextTick();
    await nextTick();
    expect(court.open).toBe(true);
    expect(sound).not.toHaveBeenCalledWith("vault-bronze");
    expect(court.textContent).toContain(game.journey.branch === "none" ? "山外客" : "为你一人而鸣");
    await click(court, "离开山门");
    await click(host, "听松金钟");
    expect(cinema.active.value).toBeUndefined();
    await click(court, "还礼");
    expect(court.textContent).toContain("七道符");
    expect(act).not.toHaveBeenCalled();
  } finally { app.unmount(); }
});

it("已解七道剑符的金丹存档进问剑台不重演迎礼", async () => {
  const game = structuredClone(outerSeaCheckpoint());
  recordFact(game, "goldWard");
  const host = document.createElement("div");
  let cinema!: ReturnType<typeof provideCinema>;
  const app = createApp({ setup() {
    cinema = provideCinema(vi.fn());
    return () => h(MountainCourt, { game, busy: false });
  }});
  app.mount(host);
  try {
    await click(host, "青岳宗山门");
    expect(cinema.active.value).toBeUndefined();
    expect(document.querySelector(".mountain-court[open]")?.textContent).toContain("问剑台");
  } finally { app.unmount(); }
});

it("药庐先搭脉再遇袭，兼救报价、确认命令与落下的铜印相符", async () => {
  const game = shallowRef(migrateSave(old));
  const g = game.value;
  g.journey.main = "blade";
  g.journey.equipped = null;
  g.growth.training.blade = 0;
  g.workshop.ward = 1;
  const onTake = vi.fn(),
    onSound = vi.fn();
  const host = document.createElement("div");
  const app = createApp({
    render: () => h(WenCourt, { game: game.value, busy: false, onTake, onSound }),
  });
  app.mount(host);
  try {
    expect(host.textContent).toContain("手伸过来");
    expect(host.querySelector(".fire")).toBeNull();
    await click(host, "翻开旧引荐帖");
    expect(onSound).toHaveBeenCalledWith("stone-echo");
    expect(host.textContent).toContain("身亡");
    await click(host, "护脉丹 −1");
    expect(onTake).toHaveBeenCalledWith("wenSeal", true);
    expect(host.querySelector(".fire")).toBeTruthy();
    const after = structuredClone(g);
    recordFact(after, "wenSeal");
    game.value = after;
    await nextTick();
    if (host.textContent?.includes("略过")) await click(host, "略过");
    expect(host.textContent).toContain("两件证物");
    expect(host.querySelector(".fire")).toBeNull();
    expect(host.querySelector(".stamp")).toBeTruthy();
  } finally {
    app.unmount();
  }
});

it("寿尽后药庐只有遗物，乔砚墓前可不战而退", async () => {
  const game = migrateSave(old);
  game.realm = 3;
  game.month = lives.qiao.end;
  const host = document.createElement("div");
  const onFinish = vi.fn();
  const app = createApp({
    render: () =>
      h("main", [h(WenCourt, { game, busy: false }), h(InkVault, { game, busy: false, onFinish })]),
  });
  app.mount(host);
  try {
    expect(host.querySelector(".mentor")).toBeNull();
    await click(host, "翻开旧引荐帖");
    expect(host.querySelector(".hermitage")?.textContent).toContain("后山最后一场雪");
    expect(host.querySelector(".hermitage")?.textContent).not.toContain("毒焰");
    await click(host, "墓前折钉");
    expect(onFinish).toHaveBeenCalledWith({ kind: "hall", choice: "inkGrave" });
  } finally {
    app.unmount();
  }
});

it("验帖只读，案房收件走命令，旧档没有抄帖旧识", async () => {
  const game = migrateSave(old);
  const host = document.createElement("div");
  const calls: Intent[] = [];
  const sound = { play: vi.fn(), stop: vi.fn() };
  const app = createApp({
    render: () => h(FalseLetter, { game, busy: false, onAct: (a: Intent) => calls.push(a) }),
  });
  app.provide(styleSoundKey, sound);
  app.mount(host);
  try {
    expect(host.textContent).not.toContain("替你抄帖");
    await click(host, "迎光重叠");
    expect(host.querySelector(".overlay")?.textContent).toMatch(/原帖.*折缝内.*伪帖.*折缝外/);
    expect(calls).toEqual([]);
    expect(sound.play).toHaveBeenCalledWith("map-brush");
    await click(host, "转交案房");
    expect(calls).toEqual([
      { type: "proofChronicle", action: { kind: "blood", choice: "bloodHand", moves: [] } },
    ]);
  } finally {
    app.unmount();
  }
  expect(sound.stop).toHaveBeenCalled();
});
