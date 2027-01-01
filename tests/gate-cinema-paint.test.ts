import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { prepareGate } from "../src/gate-cinema/paint";
import { prepareOneness } from "../src/gate-cinema/oneness";
import { echoes } from "../src/gate-cinema/echoes";
import type { State } from "../src/world";

afterEach(() => vi.unstubAllGlobals());

function studio() {
  const loaded: string[] = [];
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      width = 1350;
      height = 450;
      async decode() {
        expect(existsSync("public" + this.src)).toBe(true);
        loaded.push(this.src);
      }
    },
  );
  const draws: { name: string; coords: number[] }[] = [];
  const gradients = () => ({ addColorStop() {} });
  const c = new Proxy(
    {
      globalAlpha: 1,
      drawImage(image: HTMLImageElement, ...coords: number[]) {
        draws.push({ name: image.src.split("/").pop()!, coords });
      },
      createRadialGradient: gradients,
      createLinearGradient: gradients,
    },
    { get: (obj, key) => Reflect.get(obj, key) ?? (() => {}) },
  );
  const canvas = { getContext: () => c } as unknown as HTMLCanvasElement;
  return {
    canvas,
    loaded,
    frame: (paint: (seconds: number) => void, t: number) => {
      paint(t);
      const images = draws.splice(0);
      expect(images.every((d) => d.coords.every(Number.isFinite))).toBe(true);
      return images;
    },
  };
}

it("归一时分念沿旧路归窍，赠物依本人选择，定格接回天门", async () => {
  const { canvas, frame, loaded } = studio();
  const s = {
    age: 7212,
    story: { luchi: "foundation" },
    qiJourney: { volume: { flags: { boat: true } } },
    high: {
      marks: ["heDead"],
      homeward: { pear: "nursePear", cup: "nameSword", sword: "recordDuel", legacy: "bestow", relic: "tideSeal", answer: "boardAgain" },
    },
  } as unknown as State;
  const before = structuredClone(s);
  const paint = await prepareOneness(canvas, s);
  expect(echoes(s).lines.join(" ")).toMatch(/新芽.*听潮十二式.*姓名.*掌中空了.*那条船/);
  expect(loaded).toContain("/art/treasures/seal.webp");
  expect(loaded).not.toContain("/art/golden-artifact/tide-blade.webp");
  for (const [t, name] of [
    [1, "pear-orchard"], [3.5, "ceremony-tea-v1"], [6, "sword"], [9, "seal"],
    [11, "boy"], [14, "boy"], [17, "soul"], [19.5, "nascent-meditate"], [24, "gate"],
  ] as const) expect(frame(paint, t).some(d => d.name === name + ".webp")).toBe(true);
  expect(frame(paint, 21).some(d => d.name === "soul.webp")).toBe(false);
  const end = await prepareGate(canvas, "ascend", "male");
  expect(frame(paint, 28)).toEqual(frame(end, 0));
  expect(s).toEqual(before);
  const other = structuredClone(s);
  other.high!.marks = [];
  other.high!.homeward = { pear: "keepPear", cup: "nameSword", sword: "recordDuel", legacy: "finishBook", answer: "renewVow" };
  other.story.luchi = "distant";
  expect(echoes(other).lines.join(" ")).toMatch(/拓纸.*石墩.*三寸.*朱笔.*船工/);
  expect(echoes().lines.join(" ")).not.toMatch(/陆迟|那一战|新芽|那条船/);
});

it.each(["male", "female"] as const)(
  "天门定格与三个结局首帧连贯 %s",
  async (gender) => {
    const { canvas, frame, loaded } = studio();
    const gate = await prepareGate(canvas, "gate", gender);
    expect(frame(gate, 0).some((d) => d.name === "boat.webp")).toBe(true);
    const last = frame(gate, 20);
    expect(last.some((d) => d.name === gender + ".webp")).toBe(true);
    for (const kind of ["stay", "teach", "ascend"] as const) {
      const ending = await prepareGate(canvas, kind, gender);
      expect(frame(ending, 0)).toEqual(last);
    }
    expect(
      loaded.some((s) =>
        s.endsWith(gender === "male" ? "/female.webp" : "/male.webp"),
      ),
    ).toBe(false);
  },
);

it("留界沿山路交替迈步，远处人物缩小，不载入传法与飞升素材", async () => {
  const { canvas, frame, loaded } = studio();
  const stay = await prepareGate(canvas, "stay", "male");
  const poses = Array.from(
    { length: 36 },
    (_, i) =>
      frame(stay, 16 + i / 4).find((d) => d.name === "male.webp")!.coords,
  );
  expect(new Set(poses.map((p) => p[0])).size).toBeGreaterThanOrEqual(2);
  expect(poses.at(-1)![7]).toBeLessThan(poses[0][7]);
  expect(frame(stay, 25).some((d) => d.name === "path.webp")).toBe(true);
  expect(loaded.some((s) => /handoff|prints/.test(s))).toBe(false);
});

it("传法在灯下绘图，交接书卷的两手各自进出，回看不依赖前帧", async () => {
  const { canvas, frame, loaded } = studio();
  const teach = await prepareGate(canvas, "teach", "female");
  const hands = (t: number) =>
    frame(teach, t).filter((d) => d.name === "handoff.webp");
  const shared = hands(21.7);
  expect(shared).toHaveLength(3);
  expect(frame(teach, 14).map((d) => d.name)).toEqual(
    expect.arrayContaining(["ink.webp", "chart.webp"]),
  );
  expect(hands(27)).toHaveLength(2);
  expect(hands(21.7)).toEqual(shared);
  expect(loaded.some((s) => /path|prints/.test(s))).toBe(false);
});

it("飞升回望药舟，过门后石阶只余泥印", async () => {
  const { canvas, frame, loaded } = studio();
  const ascend = await prepareGate(canvas, "ascend", "female");
  expect(frame(ascend, 11).some((d) => d.name === "boat.webp")).toBe(true);
  expect(frame(ascend, 17).some((d) => d.name === "female.webp")).toBe(true);
  const end = frame(ascend, 30).map((d) => d.name);
  expect(end).toContain("prints.webp");
  expect(end).not.toContain("female.webp");
  expect(loaded.some((s) => /path|handoff/.test(s))).toBe(false);
});

it("男主登阶后短暂回到药舟，仰望姿态与开场相同，回看不改变收尾", async () => {
  const { canvas, frame, loaded } = studio();
  const gate = await prepareGate(canvas, "gate", "male");
  const held = frame(gate, 20);
  const glance = frame(gate, 16.3);
  expect(loaded.filter(path => path.endsWith("/boy.webp"))).toEqual([
    "/art/cloud-prologue/boy.webp",
  ]);
  expect(glance.map(d => d.name)).toEqual(
    expect.arrayContaining(["river.webp", "boat.webp", "boy.webp"]),
  );
  expect(glance.find(d => d.name === "boy.webp")!.coords.slice(0, 4)).toEqual([955, 0, 955, 823]);
  expect(glance.some(d => d.name === "male.webp")).toBe(false);
  for (const t of [15.5, 17.6]) {
    expect(frame(gate, t).map(d => d.name)).toEqual(
      expect.arrayContaining(["male.webp", "boy.webp"]),
    );
  }
  for (const t of [14.9, 18, 20]) {
    const names = frame(gate, t).map(d => d.name);
    expect(names).toContain("male.webp");
    expect(names).not.toContain("boy.webp");
  }
  expect(frame(gate, 16.3)).toEqual(glance);
  expect(frame(gate, 20)).toEqual(held);
});

it("只有男主天门重现需要少年图，缺图仍可停在门前", async () => {
  const { canvas, frame, loaded } = studio();
  await prepareGate(canvas, "gate", "female");
  for (const end of ["teach", "stay", "ascend"] as const) {
    await prepareGate(canvas, end, "male");
  }
  expect(loaded.some(path => path.endsWith("/boy.webp"))).toBe(false);
  vi.stubGlobal("Image", class {
    src = "";
    async decode() {
      if (this.src.endsWith("/boy.webp")) throw new Error("故障注入");
    }
  });
  const gate = await prepareGate(canvas, "gate", "male");
  for (const t of [16, 20]) {
    expect(frame(gate, t).map(d => d.name)).toContain("male.webp");
  }
});
