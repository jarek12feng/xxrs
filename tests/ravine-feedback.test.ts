// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from "vue";
import { beforeAll, expect, it, vi } from "vitest";
import { play } from "../docs/verification/first-volume-1228/play";
import { dispatch, type Intent, type State } from "../src/core";
import VolumeScene from "../src/first-volume/VolumeScene.vue";
import { setting } from "../src/first-volume/presentation";
import { volumeResult } from "../src/presentation/volume-result";
import { volumeEffect } from "../src/presentation/volume-effect";

let cave: State;
beforeAll(() => {
  play("blade", 7553, "fair", s => {
    if (s.qiJourney.volume!.scene === "cave") cave = s;
  });
});

function step(s: State, action: string) {
  const v = s.qiJourney.volume!;
  const next = dispatch(s, { type: "volume", action, step: v.step, id: "ravine-" + v.step });
  expect(next, action).not.toBe(s);
  return next;
}

it("让卢雁回先下后先看她收札，开闸后等玩家转过石栏再见段厉", async () => {
  const game = shallowRef(cave);
  const host = document.createElement("div");
  document.body.append(host);
  const act = async (intent: Intent) => {
    if (intent.type !== "volume") return false;
    game.value = step(game.value, intent.action);
    return true;
  };
  const app = createApp(() => h(VolumeScene, { game: game.value, act, audible: false, paused: false, busy: false }));
  const actions = () => [...host.querySelectorAll<HTMLElement>(".action-bank [data-step]")];
  async function click(id: string) {
    await vi.waitFor(() => expect(host.querySelector(".view-land.changing")).toBeNull());
    const button = actions().find(b => b.dataset.step === id);
    expect(button, id).toBeDefined();
    button!.click();
    for (let i = 0; i < 6; i++) await nextTick();
  }
  try {
    app.mount(host);
    expect(host.textContent).toContain("二十灵石");
    expect(host.textContent).toContain("内府石匣");
    await click("let");
    const sluice = game.value;
    expect(volumeEffect(cave, sluice, "let", undefined, false)?.cue).toBe("linen-knot");
    expect(host.querySelector(".words")?.textContent).toContain("蜡封札记");
    expect(host.querySelector(".response")?.textContent).toContain("卢雁回带走原札");
    expect(actions().map(b => b.dataset.step)).toEqual(["depart"]);
    expect(setting(sluice, "", true).stop).toBeUndefined();
    await click("depart");
    expect(game.value).toBe(sluice);
    expect(host.querySelector(".volume-view")?.getAttribute("data-land")).toContain("well-echo-chamber");
    expect(host.querySelector(".field-item")).toBeNull();
    await click("flow");
    const knife = game.value;
    expect(volumeEffect(sluice, knife, "flow", undefined, false)?.cue).toBe("stone-echo");
    expect(host.querySelector(".sluice-release")).toBeTruthy();
    expect(host.querySelector(".words")?.textContent).toContain("刀光");
    expect(host.querySelector(".actor-body")).toBeNull();
    expect(actions().map(b => b.dataset.step)).toEqual(["depart"]);
    await click("depart");
    expect(game.value).toBe(knife);
    expect(host.querySelector(".words")?.textContent).toContain("段厉");
    expect(host.querySelector(".words")?.textContent).toContain("怀里那本蜡封札记");
    expect(host.querySelector(".words")?.textContent).toContain("书商肯出二十灵石");
    expect(host.querySelector(".ravine-lu")).toBeTruthy();
    expect(actions().map(b => b.dataset.step)).toContain("fight");
    expect([knife.month, knife.stones]).toEqual([cave.month, cave.stones]);
    await click("fight");
    expect(host.querySelector("h1")?.textContent).toContain("替卢雁回挡刀");
    expect(host.querySelector(".ravine-lu")).toBeTruthy();
  } finally {
    app.unmount();
    host.remove();
  }
});

it.each([
  ["share guard copy flow", "把原本搁在石阶上", "trick", "保住原札"],
  ["race take own flow", "把原本搁在石阶上", "give", "交出原札"],
  ["share guard give study", "姑娘", "trick", "卢雁回保住原札"],
  ["let flow", "姑娘", "walk", "段厉夺走原札"],
  ["race take leave flow", "篓子打开", "point", "段厉夺走原札"],
  ["share guard burn flow", "灰", "ash", "焦纸"],
])("%s 索札与退路对应真实去向", (route, request, action, receipt) => {
  const before = route.split(" ").reduce(step, cave);
  expect(setting(before).speech).toContain(request);
  expect(setting(before, "", true, "sluice").speech).toContain("札记");
  const v = step(before, action).qiJourney.volume!;
  expect(v.scene).toBe("door");
  expect(v.feedback + v.last).toContain(receipt);
});

it.each([
  ["share guard copy", "原札入囊", "记下晴川水路"],
  ["race take own", "原札入囊", ""],
  ["share cut copy", "原札入囊", "习得护脉法"],
  ["share guard burn", "原札已焚", "习得护脉法"],
  ["race take leave", "原札留在药床", ""],
])("%s 按实际归属回显原札和所学", (route, ownership, reward) => {
  const s = route.split(" ").reduce(step, cave);
  const v = s.qiJourney.volume!;
  expect(v.feedback).toContain(ownership);
  if (reward) expect(v.feedback).toContain(reward);
  expect(v.feedback.includes("记下晴川水路")).toBe(!!v.flags.shortcut);
  expect(v.feedback.includes("习得护脉法")).toBe(!!v.flags.learn);
  expect(setting(s, "", true, "notes").stop?.text).toContain("石闸");
});

it("段厉自动交锋先见原札归属与胜负，末招可回看，撤退不报胜", () => {
  let s = ["let", "flow", "fight"].reduce(step, cave);
  const result = (action: string) => {
    const { image, title } = setting(s);
    const next = step(s, action);
    const report = volumeResult({ before: s, action, image, title }, next, "");
    return { next, report };
  };
  expect(result("run").report).toMatchObject({ kind: "withdraw", gain: expect.stringContaining("段厉夺走原札") });
  for (let turn = 0; turn < 12; turn++) {
    const { next, report } = result("auto");
    if (report) {
      expect(report.kind).toBe("win");
      expect(report.gain).toContain("卢雁回保住原札");
      expect(report.body).toContain("段厉退了半步");
      expect(report.detail).toContain("你用「");
      expect(next.qiJourney.volume!.scene).toBe("blade");
      expect(setting(next).speech).toContain("谁在收");
      const asked = step(next, "ask");
      expect(asked.qiJourney.volume!.last).toContain("青布幌子");
      expect(setting(asked).speech).not.toContain("谁在收");
      return;
    }
    s = next;
  }
  throw Error("交锋结束未见战果");
});
