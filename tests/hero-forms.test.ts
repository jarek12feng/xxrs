// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import HeroPortrait from "../src/presentation/HeroPortrait.vue";
import HeroFrames from "../src/scene2d/combat/HeroFrames.vue";
import { heroForm, heroSheets } from "../src/scene2d/combat/hero-forms";
import { heroArt, characterArt } from "../src/presentation/art";
import type { CombatArt } from "../src/combat";
import type { CombatBeat } from "../src/scene2d/combat/sequence";
import type { BattleLoadout } from "../src/scene2d/combat/cultivation-echo";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("少年开局，男主十八岁按境界换肖像，坏图退回当下衣冠", async () => {
  const props = shallowRef({ gender: "male", realm: 0, age: 168 });
  const host = document.createElement("div");
  const app = createApp({ render: () => h(HeroPortrait, props.value) });
  app.mount(host);
  const src = () => host.querySelector("img")!.getAttribute("src");
  try {
    expect(src()).toBe("/art/hero-life/youth-portrait.webp");
    props.value = { ...props.value, age: 215 };
    await nextTick();
    expect(src()).toBe("/art/hero-life/youth-portrait.webp");
    for (const [realm, outfit] of [
      "qi",
      "foundation",
      "golden",
      "nascent",
    ].entries()) {
      props.value = {
        gender: "male",
        realm,
        age: 216 + realm * 1000,
      };
      await nextTick();
      expect(src()).toBe("/art/hero-life/" + outfit + "-portrait.webp");
      expect(readFileSync("public" + src()).toString("ascii", 8, 12)).toBe(
        "WEBP",
      );
      host.querySelector("img")!.dispatchEvent(new Event("error"));
      await nextTick();
      expect(src()).toBe(characterArt(heroArt("male", realm)));
    }
  } finally {
    app.unmount();
  }
});

it("五套衣冠的三种功法各有独立的透明四格图集", () => {
  const all = new Set<string>();
  for (const id of [heroArt("male", 0, 192), ...[0, 1, 2, 3].map(level => heroArt("male", level))]) {
    for (const src of Object.values(heroSheets(id)!)) {
      const bytes = readFileSync("public" + src);
      expect(bytes.toString("ascii", 8, 16)).toBe("WEBPVP8X");
      expect(bytes[20]! & 16).toBe(16);
      expect([
        bytes.readUIntLE(24, 3) + 1,
        bytes.readUIntLE(27, 3) + 1,
      ]).toEqual([1792, 896]);
      all.add(src);
    }
  }
  expect(all.size).toBe(15);
  expect(heroSheets("raider")).toBeUndefined();
});

it("同一攻守按已生效的主修配身法，封功和御器不借用功法动作", () => {
  for (const [main, move] of [
    ["blade", "strike"],
    ["spring", "guard"],
    ["breath", "discern"],
  ] as const) {
    const kit = { journey: { main }, growth: {} } as BattleLoadout;
    expect(heroForm(move, undefined, kit)).toBe(main);
    expect(
      heroForm(move, undefined, {
        ...kit,
        conclave: { method: "still" },
      } as BattleLoadout),
    ).toBeUndefined();
    expect(heroForm(move, "tideCut", kit)).toBeUndefined();
  }
  expect(heroForm("strike", "backlash")).toBe("blade");
  expect(heroForm("guard")).toBeUndefined();
});

it("锁定已提交的四拍，不在半途加载换人，跳过与败北交回原立绘", async () => {
  class Sheet {
    src = "";
    naturalWidth = 1792;
    naturalHeight = 896;
    onload: (() => void) | null = null;
    constructor() {
      images.push(this);
    }
  }
  const images: Sheet[] = [];
  vi.stubGlobal("Image", Sheet);
  const beat = shallowRef<CombatBeat | null>(null);
  const art = shallowRef<CombatArt>("springBind");
  const host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(HeroFrames, { actor: "hero-male", beat: beat.value, art: art.value }),
  });
  const play = async (phase: CombatBeat["phase"], player = 80) => {
    beat.value = {
      phase,
      phaseMs: 160,
      impactMs: 310,
      previousPlayer: 100,
      previousEffect: "guard",
      enemyLost: 20,
      playerLost: 100 - player,
      snapshot: {
        id: "e",
        turn: 1,
        enemy: 60,
        enemyName: "许砚舟",
        player,
        effect: "guard",
      },
    };
    await nextTick();
  };
  const figure = () => host.querySelector<HTMLElement>("[data-hero-form]");
  app.mount(host);
  try {
    expect(images).toHaveLength(3);
    await play("approach");
    for (const image of images) image.onload?.();
    await play("strike");
    expect(figure()).toBeNull();
    beat.value = null;
    await nextTick();
    for (const phase of ["approach", "strike", "impact", "return"] as const) {
      await play(phase);
      expect(figure()?.dataset.heroForm).toBe("spring");
      expect(figure()?.dataset.beat).toBe(phase);
      art.value = "swordRush";
    }
    beat.value = null;
    await nextTick();
    expect(figure()).toBeNull();
    await play("approach");
    expect(figure()?.dataset.heroForm).toBe("blade");
    await play("impact", 0);
    expect(figure()).toBeNull();
  } finally {
    app.unmount();
  }
  expect(images.every((x) => !x.onload)).toBe(true);
});
