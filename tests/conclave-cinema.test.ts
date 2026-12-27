import { existsSync } from "node:fs";
import { effectScope, nextTick, shallowRef } from "vue";
import { expect, it, vi } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { conclaveEdition } from "../src/conclave/calendar";
import { commandFilm } from "../src/presentation/cinema-events";
import { prepareFilm } from "../src/presentation/prepare-film";
import { useStoryTravel } from "../src/wayfaring/useStoryTravel";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";

const visit = { type: "conclave", action: { kind: "visit" } } as const;
function embark(remaining: number) {
  const s = structuredClone(conclaveCheckpoint("blade"));
  const month = conclaveEdition(s, 1)!.closeAt - remaining;
  s.age += month - s.month;
  s.month = month;
  s.outerSea.reminded = true;
  return s;
}

it.each([3, 2, 1])("还有 %i 月散会，抵达当月决定是否接管普通行舟镜头", async remaining => {
  const before = embark(remaining);
  const state = shallowRef(before);
  const scope = effectScope();
  try {
    const travel = scope.run(() => useStoryTravel(() => state.value, () => false, intent => {
      state.value = dispatch(state.value, { ...intent, id: "sail" });
    }))!;
    travel.act(visit);
    expect(travel.route.value?.to).toBe("court");
    travel.depart();
    await nextTick();
    const after = state.value;
    expect(after.month).toBe(before.month + 2);
    expect(after.conclave.location).toBe("court");
    expect(after.conclave.introduced).toBe(false);
    expect(commandFilm(before, after, visit)).toEqual(remaining > 2 ? { kind: "conclave" } : undefined);
    expect(travel.arrived.value).toBe(remaining <= 2);
    expect(Boolean(travel.route.value)).toBe(remaining <= 2);
  } finally { scope.stop(); }
});

it("未交谈便返航、正常重访、读档、未抵达或女主旧路线均不重播", () => {
  const before = embark(22);
  const first = dispatch(before, { ...visit, id: "arrival" });
  expect(commandFilm(before, first, visit)?.kind).toBe("conclave");
  expect(commandFilm(before, before, visit)).toBeUndefined();
  expect(commandFilm(before, { ...first, social: { ...first.social, gender: "female" } }, visit)).toBeUndefined();
  expect(commandFilm(first, migrateSave(first), visit)).toBeUndefined();
  for (const state of [first, dispatch(first, { type: "conclave", action: { kind: "meet" }, id: "meet" })]) {
    const away = dispatch(state, { type: "conclave", action: { kind: "leave" }, id: "leave" });
    expect(away.conclave.location).toBe("away");
    const back = dispatch(away, { ...visit, id: "return" });
    expect(back.conclave.location).toBe("court");
    expect(validState(back)).toBe(true);
    expect(commandFilm(away, back, visit)).toBeUndefined();
  }
});

it("按秒重绘，穿峡、会谷和台前使用各自的画面，不依赖上一帧", async () => {
  vi.stubGlobal("Image", class {
    src = "";
    async decode() { expect(existsSync("public" + this.src)).toBe(true); }
  });
  const drawn: string[] = [];
  const gradient = () => ({ addColorStop() {} });
  const context = new Proxy({
    drawImage(img: HTMLImageElement, ...values: number[]) {
      expect(values.every(Number.isFinite)).toBe(true);
      drawn.push(img.src);
    },
    createLinearGradient: gradient, createRadialGradient: gradient,
  }, { get: (target, key) => Reflect.get(target, key) ?? (() => {}) });
  try {
    const canvas = { getContext: () => context } as unknown as HTMLCanvasElement;
    const paint = await prepareFilm(canvas, { kind: "conclave" }, "male");
    function frame(t: number) {
      paint(t);
      return drawn.splice(0);
    }
    expect(frame(2.6)).toContain("/art/wayfaring/first-prow.webp");
    const view = frame(5.75);
    expect(view).toContain("/art/conclave/assembly.webp");
    expect(frame(9.12)).toContain("/art/conclave/court-empty-v1.webp");
    expect(frame(10.82)).toContain("/art/duel-poses/ji-wenshuang-v1.webp");
    expect(frame(14)).toContain("/art/conclave/guests.webp");
    expect(frame(5.75)).toEqual(view);
  } finally { vi.unstubAllGlobals(); }
});
