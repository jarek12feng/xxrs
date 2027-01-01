// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { createApp, h, nextTick, shallowRef } from "vue";
import { afterEach, expect, it, vi } from "vitest";
import VolumeRival from "../src/presentation/VolumeRival.vue";
import VolumeCast from "../src/presentation/VolumeCast.vue";
import RivalFrames from "../src/scene2d/combat/RivalFrames.vue";
import {
  rivalClearance,
  rivalPoses,
  rivalSheet,
  rivalStance,
  techniqueSheets,
} from "../src/scene2d/combat/rival-poses";
import { closingDistance } from "../src/scene2d/combat/combat-footwork";
import { challenges } from "../src/foundation-journey/content";
import {
  combatExchange,
  type CombatPhase,
  type CombatSnapshot,
} from "../src/scene2d/combat/sequence";

it("22 位战场对手各有一张带透明通道的 2×2 图集，名字限定共用立绘的角色", () => {
  const sources = Object.keys(rivalPoses).map(rivalSheet);
  expect(new Set(sources).size).toBe(22);
  for (const url of sources) {
    const bytes = readFileSync("public" + url);
    expect(bytes.toString("ascii", 8, 16)).toBe("WEBPVP8X");
    expect(bytes[20]! & 16).toBe(16);
    expect([bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]).toEqual([
      1792, 896,
    ]);
  }
  for (const id of [
    "pactRival",
    "exit",
    "rank1",
    "rank2",
    "rank3",
    "rank4",
    "rank5",
  ] as const)
    expect(rivalSheet(challenges[id].foe)).toBeTruthy();
  expect(rivalSheet("段厉 · 炼气后期")).toBe(rivalSheet("段厉"));
  expect(rivalSheet("邱星罗 · 重整阵步")).toBe(rivalSheet("邱星罗"));
  for (const role of ["劫药客", "拍卖管事", "山河印影", "掌簿人", "toString"])
    expect(rivalSheet(role)).toBeUndefined();
});

it("长兵在掌击之前停步，短场不会退到开场位置之外", () => {
  const from = { offsetLeft: 0, offsetWidth: 140, offsetHeight: 200 };
  const distance = (name: string, offsetLeft = 300) =>
    closingDistance(from, { ...from, offsetLeft }, rivalClearance(name));
  expect(distance("守灯的后辈")).toBeLessThan(distance("许砚舟"));
  expect(distance("段厉 · 炼气后期")).toBe(distance("守灯的后辈"));
  expect(distance("罗砺", 120)).toBe(0);
});

type Playback = {
  name: string;
  portrait?: string;
  phase?: CombatPhase | "brief";
  turn: number;
  duration?: number;
  stance?: ReturnType<typeof rivalStance>;
};
function fixture() {
  const images: Sheet[] = [];
  class Sheet {
    naturalWidth = 1792;
    naturalHeight = 896;
    src = "";
    onload: (() => void) | null = null;
    constructor() {
      images.push(this);
    }
  }
  vi.stubGlobal("Image", Sheet);
  const state = shallowRef<Playback>({ name: "许砚舟", turn: 0 });
  const host = document.createElement("div");
  const app = createApp({ render: () => h(RivalFrames, state.value) });
  app.mount(host);
  return {
    images,
    state,
    host,
    app,
    step: async (phase?: Playback["phase"], turn = 1, name = "许砚舟") => {
      state.value = { name, phase, turn, duration: 120 };
      await nextTick();
    },
  };
}
afterEach(() => {
  vi.unstubAllGlobals();
});

it("等到整轮起手才换图，随已提交节拍推进，跳过即清，换人不借用上一张图", async () => {
  const { images, host, app, step } = fixture();
  try {
    expect(images).toHaveLength(1);
    await step("approach");
    images[0]!.onload!();
    await step("strike");
    expect(host.querySelector("i")).toBeNull();
    await step(undefined);
    for (const phase of ["approach", "strike", "impact", "return"] as const) {
      await step(phase, 2);
      expect(
        host.querySelector("[data-swing]")?.getAttribute("data-swing"),
      ).toBe(phase);
      expect(host.querySelector("i")?.style.backgroundImage).toContain(
        "xu-yanzhou-v1.webp",
      );
      expect(
        (host.firstElementChild as HTMLElement).style.getPropertyValue(
          "--swing-time",
        ),
      ).toBe("120ms");
    }
    await step("approach", 3);
    await step(undefined, 3);
    expect(host.querySelector("i")).toBeNull();
    await step(undefined, 0, "温序");
    await step(undefined, 0, "沈砺");
    expect(images[1]!.onload).toBeNull();
    images[2]!.naturalWidth = 0;
    images[2]!.onload!();
    await step("approach", 1, "沈砺");
    expect(host.querySelector("i")).toBeNull();
  } finally {
    app.unmount();
  }
  expect(images[2]!.onload).toBeNull();
});

it("共用战场也能载入本境大图，旧衣图集迟到不会覆盖新姿态", async () => {
  const { images, state, host, app } = fixture();
  try {
    const fighter = { name: "顾沧遥", turn: 1, portrait: "/art/peer-realms/gu-nascent.webp" };
    state.value = fighter;
    await nextTick();
    const atlas = images.at(-1)!;
    expect(atlas.src).toContain("gu-nascent.webp");
    atlas.naturalWidth = 2048;
    atlas.naturalHeight = 1024;
    atlas.onload!();
    expect(images[0]!.onload).toBeNull();
    state.value = { ...fighter, phase: "approach" };
    await nextTick();
    expect(host.querySelector("i")?.style.backgroundImage).toContain("gu-nascent.webp");
  } finally {
    app.unmount();
  }
});

it("短交锋在收式时交还原图，连点不同回合重播", async () => {
  const { images, host, app, step } = fixture();
  try {
    images[0]!.onload!();
    await step("brief");
    host.querySelector("i")!.dispatchEvent(new Event("animationend"));
    await nextTick();
    expect(host.querySelector("i")).toBeNull();
    await step("brief", 2);
    expect(host.querySelector("i")).toBeTruthy();
  } finally {
    app.unmount();
  }
});

it("减少动态效果时不加载对手图集", async () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const { images, host, app, step } = fixture();
  try {
    await step("approach");
    expect(images).toHaveLength(0);
    expect(host.querySelector("i")).toBeNull();
  } finally {
    app.unmount();
  }
});

const duel: CombatSnapshot = {
  id: "contest",
  player: 80,
  enemy: 40,
  enemyName: "许砚舟",
  effect: "guard",
  turn: 0,
  tell: "discern",
  desperate: false,
};
it("七人三式各用独立图集，同名带后缀仍认人，未报招式时保留旧演出", () => {
  const sheets = new Set<string>();
  const drawings = new Set<string>();
  for (const enemyName of [
    "许砚舟",
    "沈砺",
    "韩砺舟 · 金丹后期",
    "贺崇",
    "顾沧遥",
    "纪闻霜",
    "沈渡虚",
  ]) {
    const forms = techniqueSheets(rivalSheet(enemyName)!);
    const titles = new Set<string>();
    for (const tell of ["guard", "strike", "discern"] as const) {
      const stance = rivalStance({ ...duel, enemyName, tell })!;
      titles.add(stance.title);
      const url = forms[stance.tell];
      const bytes = readFileSync("public" + url);
      expect(bytes[20]! & 16).toBe(16);
      expect([
        bytes.readUIntLE(24, 3) + 1,
        bytes.readUIntLE(27, 3) + 1,
      ]).toEqual([1792, 896]);
      sheets.add(url);
      drawings.add(bytes.toString("base64"));
    }
    expect(titles.size).toBe(3);
  }
  expect(sheets.size).toBe(21);
  expect(drawings.size).toBe(21);
  expect(rivalStance({ ...duel, tell: undefined })).toBeUndefined();
  expect(rivalStance({ ...duel, enemyName: "温序" })).toBeUndefined();
  expect(rivalStance({ ...duel, enemy: 0 })).toBeUndefined();
});

it("跨入残势时当前招保持原姿态，仅在确实打断时切后仰；下一合摆出新预兆", async () => {
  const { images, state, host, app } = fixture();
  const after = {
    ...duel,
    turn: 1,
    enemy: 25,
    tell: "guard",
    answered: true,
    desperate: true,
  } as const;
  const exchange = combatExchange(duel, after)!;
  const pose = () => host.querySelector<HTMLElement>(".rival-frames")!;
  const show = async (phase?: CombatPhase, answered = true) => {
    const beat = phase
      ? {
          ...exchange,
          snapshot: { ...after, answered },
          phase,
          phaseMs: 220,
          impactMs: 420,
        }
      : null;
    state.value = {
      name: duel.enemyName,
      turn: 1,
      phase,
      stance: rivalStance(after, beat),
    };
    await nextTick();
  };
  try {
    state.value = { name: duel.enemyName, turn: 0, stance: rivalStance(duel) };
    await nextTick();
    for (const img of images) img.onload?.();
    await nextTick();
    expect(pose().dataset.swing).toBe("ready");
    expect(pose().dataset.form).toBe("旋身扫掌");
    const count = images.length;
    await show("approach");
    await show("strike");
    await show("impact");
    expect(pose().dataset.desperate).toBeUndefined();
    expect(pose().querySelector("i")!.style.backgroundImage).toContain(
      "-turn.webp",
    );
    expect(pose().style.getPropertyValue("--recovery")).toContain("-open.webp");
    expect(pose().dataset.break).toBe("discern");
    await show();
    expect(pose().dataset.form).toBe("沉肩推掌");
    expect(pose().dataset.desperate).toBe("true");
    await show("approach", false);
    await show("impact", false);
    expect(pose().dataset.break).toBeUndefined();
    expect(pose().style.getPropertyValue("--recovery")).toContain("-turn.webp");
    expect(images.length).toBe(count);
  } finally {
    app.unmount();
  }
});

it("隐招只在落子后显出刀光，不显虚实、法宝和下合动作", async () => {
  const media = { matches: false };
  vi.stubGlobal("matchMedia", () => media);
  const host = document.createElement("div");
  const cast = shallowRef<InstanceType<typeof VolumeCast>>();
  const style = shallowRef<{shape: string; motion?: string; tell?: "discern"}>({ shape: "lines" });
  const app = createApp(() => h("section", [
    h("div", { class: "hero-body" }), h("div", { class: "actor-body" }),
    h(VolumeCast, { ref: cast, ...style.value }),
  ]));
  app.mount(host);
  try {
    for (const selector of ["section", ".hero-body", ".actor-body"]) {
      const element = host.querySelector(selector)!;
      vi.spyOn(element, "getBoundingClientRect").mockReturnValue(
        new DOMRect(selector === ".actor-body" ? 600 : 0, 0, selector === "section" ? 900 : 180, 260),
      );
    }
    expect(host.querySelector("svg")).toBeNull();
    const pending = cast.value!.exchange(true);
    await nextTick();
    const effect = host.querySelector("svg.quick")!;
    expect(effect.getAttribute("data-cast")).toBe("lines");
    expect(effect.hasAttribute("data-tell")).toBe(false);
    expect(effect.classList.contains("invoked")).toBe(false);
    expect(effect.querySelectorAll("path")).toHaveLength(3);
    await pending;
    for (const [shape, motion, selector, number] of [
      ["scroll", "riverSeal", "g g g", 2],
      ["mirror", "doubleMoon", "ellipse", 1],
      ["mirror", "doubleMoon", "g g g path", 2],
      ["pins", "sixPins", "g g path", 6],
      ["pins", "sevenPins", "g g path", 7],
      ["fire", "furnaceBlades", "g g path[transform]", 3],
      ["moon", "crescent", "g g g", 2],
      ["bell", "mountain", "g g g", 2],
      ["wind", "fordSword", "g g path[transform]", 3],
    ] as const) {
      style.value = {shape, motion, tell:"discern"};
      await nextTick();
      const playing = cast.value!.exchange(false);
      await nextTick();
      expect(host.querySelectorAll("svg " + selector), motion).toHaveLength(number);
      await playing;
    }
    await nextTick();
    expect(host.querySelector("svg")).toBeNull();
    media.matches = true;
    await cast.value!.exchange(false);
    expect(host.querySelector("svg")).toBeNull();
  } finally {
    app.unmount();
  }
});

it("地炉演示仍用俞枭断刀，演完复原，减弱动态时不收起立绘", async () => {
  const media = { matches: false };
  vi.stubGlobal("matchMedia", () => media);
  const rival = shallowRef<InstanceType<typeof VolumeRival>>();
  const host = document.createElement("div");
  const portrait = "/art/peer-realms/xiao-foundation-broken.webp";
  const app = createApp(() => h(VolumeRival, { ref: rival, name: "俞枭", portrait, turn: 0, demonstration: true }));
  app.mount(host);
  try {
    expect(host.querySelector("img")?.getAttribute("src")).toBe(portrait);
    const pending = rival.value!.exchange(false);
    await nextTick();
    expect(host.querySelector("img")).toBeNull();
    expect(host.querySelector<HTMLElement>(".demonstration .swing")?.style.backgroundImage).toContain("xiao-foundation.webp");
    await pending;
    await nextTick();
    media.matches = true;
    await rival.value!.exchange(false);
    expect(host.querySelector(".swing")).toBeNull();
    expect(host.querySelector("img")?.getAttribute("src")).toBe(portrait);
  } finally {
    app.unmount();
  }
});

it("本境四帧先交锋再结算，换招、读档和减弱动态时不补播", async () => {
  const media = { matches: false };
  vi.stubGlobal("matchMedia", () => media);
  const host = document.createElement("div");
  const props = shallowRef({
    name: "顾沧遥", portrait: "/art/peer-realms/gu-golden.webp",
    tell: "discern" as "discern" | "strike", turn: 1, effect: "guard", gathering: false,
  });
  const rival = shallowRef<InstanceType<typeof VolumeRival>>();
  const app = createApp(() => h(VolumeRival, { ...props.value, ref: rival }));
  app.mount(host);
  const stroke = () => host.querySelector<HTMLElement>(".swing");
  try {
    expect(stroke()).toBeNull();
    const pending = rival.value!.exchange(false);
    await nextTick();
    expect(stroke()?.style.backgroundImage).toContain("gu-golden-turn.webp");
    await pending;
    props.value = { ...props.value, tell: "strike", turn: 2 };
    await nextTick();
    expect(stroke()).toBeNull();
    expect(host.querySelector<HTMLElement>(".wind-up")?.style.backgroundImage).toContain("gu-golden-open.webp");
    props.value = { ...props.value, portrait: "/art/peer-realms/gu-nascent.webp", gathering: true };
    await nextTick();
    const gather = rival.value!.exchange(true);
    await nextTick();
    expect(stroke()?.style.backgroundImage).toContain("gu-nascent-open.webp");
    expect(stroke()?.matches(".quick.gathering")).toBe(true);
    await gather;
    media.matches = true;
    await rival.value!.exchange(true);
    expect(stroke()).toBeNull();
  } finally {
    app.unmount();
  }
});
