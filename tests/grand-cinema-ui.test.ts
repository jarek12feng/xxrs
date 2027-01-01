// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h, nextTick } from "vue";
import { films, provideCinema } from "../src/presentation/cinema";
import CinemaScreen from "../src/presentation/CinemaScreen.vue";
import { provideRevealMusic } from "../src/presentation/reveal-music";
import ActionFeedback from "../src/ActionFeedback.vue";
import type { ActionReceipt } from "../src/action-feedback";

vi.mock("../src/presentation/prepare-film", () => ({ prepareFilm: async () => () => {} }));
afterEach(() => vi.unstubAllGlobals());

it("冷加载超过四秒仍能看完分念，卷首接手前雾幕不露出下一幕", async () => {
  vi.useFakeTimers();
  let release!: () => void, frame!: FrameRequestCallback;
  const module = await import("../src/presentation/prepare-film");
  const cold = vi.spyOn(module, "prepareFilm").mockImplementationOnce(() =>
    new Promise(resolve => { release = () => resolve(() => {}); }));
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => { frame = fn; return 1; });
  const host = document.body.appendChild(document.createElement("div"));
  const done = vi.fn(), ready = vi.fn(), returning = vi.fn();
  const app = createApp({ render: () => h(CinemaScreen, {
    film: { kind: "moment", moment: {
      shot: "mind", shadow: false, title: "分念千里", description: "远处钟声",
      seconds: 7.5, music: "cinema-river", cues: [],
    } }, gender: "male", intoVerse: true, onReady: ready, onFinish: done, onReturning: returning,
  }) });
  try {
    app.mount(host);
    await vi.dynamicImportSettled();
    await vi.advanceTimersByTimeAsync(4800);
    expect(done).not.toHaveBeenCalled();
    release();
    await vi.advanceTimersByTimeAsync(1);
    expect(ready).toHaveBeenCalledOnce();
    frame(10); frame(1010); frame(7400);
    expect(returning).toHaveBeenCalledOnce();
    expect(host.querySelector("canvas")!.style.opacity).toBe("0");
    expect(host.querySelector("dialog")!.style.opacity).toBe("");
    frame(7520);
    expect(done).toHaveBeenCalledOnce();
  } finally {
    cold.mockRestore(); app.unmount(); host.remove(); vi.useRealTimers();
  }
});

it.each([["boat","cloth-lift"], ["rope","wet-wicker"]] as const)("渡口选 %s，先遮住旧景再换人，收尾先接回水声", async (mark, first) => {
  let frame!: FrameRequestCallback;
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => { frame = f; return 1; });
  const covered = vi.fn(), returning = vi.fn(), cue = vi.fn(), done = vi.fn();
  const game = { qiJourney: { volume: { scene: "shore", flags: { [mark]: true } } } } as unknown as import("../src/world").State;
  const app = createApp({ setup() {
    const cinema = provideCinema(vi.fn());
    cinema.show({ kind: "stillRiver" }, done);
    return () => cinema.active.value && h(CinemaScreen, {
      film: cinema.active.value, game, gender: "male", onReady: cinema.ready, onFinish: cinema.finish,
      onCovered: covered, onReturning: returning, onCue: cue,
    });
  } });
  const host = document.body.appendChild(document.createElement("div"));
  try {
    app.mount(host);
    await vi.dynamicImportSettled();
    frame(10); frame(220);
    expect(covered).not.toHaveBeenCalled();
    expect(Number(host.querySelector("canvas")!.style.opacity)).toBeCloseTo(.5);
    frame(480); frame(810);
    expect(covered).toHaveBeenCalledOnce();
    expect(cue.mock.calls).toEqual([[first]]);
    frame(12010);
    expect(returning).not.toHaveBeenCalled();
    frame(12410); frame(12810);
    expect(returning).toHaveBeenCalledOnce();
    expect(host.querySelector("canvas")!.style.opacity).toBe("0");
    expect(done).not.toHaveBeenCalled();
    frame(13020);
    expect(done).toHaveBeenCalledOnce();
  } finally { app.unmount(); host.remove(); }
});

it.each([
  ["foundation", "cinema-grand-foundation", "grand-realm"],
  ["golden", "cinema-grand-elixir", "grand-golden"],
] as const)("%s 演出结束后仅在查看所得时接续长曲", async (kind, filmScore, resultScore) => {
  let cinema!: ReturnType<typeof provideCinema>;
  let music!: ReturnType<typeof provideRevealMusic>;
  const receipt: ActionReceipt = {
    title: "出关", ritual: "break", changes: [], notes: [], cost: "", next: "", months: 1, tone: "success",
    milestone: { kind, title: "出关", hero: "standing", seated: "seated", beats: ["凝神", "叩关", "出关"] },
  };
  const app = createApp({ setup() {
    cinema = provideCinema(vi.fn());
    music = provideRevealMusic(vi.fn());
    return () => h(ActionFeedback, { receipt, expanded: true });
  } });
  const host = document.body.appendChild(document.createElement("div"));
  try {
    app.mount(host);
    cinema.ready();
    expect(cinema.score.value).toBe(filmScore);
    expect(music.value).toBeUndefined();
    cinema.finish();
    await nextTick();
    expect(music.value).toBe(resultScore);
  } finally { app.unmount(); host.remove(); }
  expect(music.value).toBeUndefined();
});

it.each([true, false])("首帧等待解码有上限，音频能否启动 %s", async starts => {
  let frame!: FrameRequestCallback;
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => { frame = fn; return 1; });
  let position = 0;
  const cue = vi.fn(), done = vi.fn();
  const app = createApp({ setup() {
    const cinema = provideCinema(vi.fn(), () => position);
    cinema.show({ kind: "ascend" }, done);
    return () => cinema.active.value && h(CinemaScreen, {
      film: cinema.active.value, gender: "male", onReady: cinema.ready, onFinish: cinema.finish, onCue: cue,
    });
  } });
  const host = document.body.appendChild(document.createElement("div"));
  try {
    app.mount(host);
    await vi.dynamicImportSettled();
    frame(10); frame(310);
    if (starts) position = .02;
    frame(330);
    frame(5010);
    expect(cue).not.toHaveBeenCalled();
    frame(5620);
    expect(cue).toHaveBeenCalledWith("stone-echo");
    frame(30620);
    expect(done).toHaveBeenCalledOnce();
  } finally { app.unmount(); host.remove(); }
});

it.each([
  ["opening", "cinema-grand-opening", "boat-dock"],
  ["stillRiver", "cinema-river", "cloth-lift"],
  ["homecoming", "cinema-homecoming", "sword-passing"],
  ["heart", "cinema-heart", "blade-ring"],
  ["north", "cinema-north", "furrow-water"],
  ["foundation", "cinema-grand-foundation", "breakthrough"],
  ["golden", "cinema-grand-elixir", "golden-breakthrough"],
  ["nascent", "cinema-grand-nascent", "nascent-breakthrough"],
  ["cloudWall", "cinema-grand-ocean", "cloud-touchdown"],
  ["halfGate", "cinema-sluice", "gate-shut"],
  ["conclave", "cinema-conclave", "blade-ring"],
  ["well", "cinema-grand-well", "sluice-knock"],
  ["gate", "cinema-grand-gate", "stone-echo"],
  ["oneness", "cinema-oneness", "stone-echo"],
  ["ascend", "cinema-grand-ascend", "sword-passing"],
  ["vow", "cinema-vow-su", "vow"],
  ["farewell", "cinema-farewell-su", "shore-footfall"],
  ["return", "cinema-return", "water-drop"],
  ["comingOfAge", "cinema-coming-of-age", "water-drop"],
  ["stay", "cinema-stay", "chronicle-seal"],
  ["teach", "cinema-teach", "heir-page"],
] as const)("%s 从首帧启用定长配乐，保留现场音效，随末帧停止", async (kind, music, effect) => {
  let frame!: FrameRequestCallback;
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => { frame = fn; return 1; });
  const stop = vi.fn(), cue = vi.fn(), done = vi.fn();
  let cinema!: ReturnType<typeof provideCinema>;
  const app = createApp({ setup() {
    cinema = provideCinema(stop);
    cinema.show(kind === "farewell" ? { kind, partner: "su" } : { kind }, done);
    return () => cinema.active.value && h(CinemaScreen, {
      film: cinema.active.value, gender: "male", onReady: cinema.ready, onFinish: cinema.finish, onCue: cue,
    });
  } });
  const host = document.body.appendChild(document.createElement("div"));
  try {
    app.mount(host);
    expect(cinema.score.value).toBeUndefined();
    await vi.dynamicImportSettled();
    expect(cinema.score.value).toBe(music);
    frame(10);
    const impact = kind === "homecoming" ? [6060, "ward-bell"] as const
      : kind === "north" ? [1520, "water-drop"] as const
      : kind === "cloudWall" ? [8520, "cloud-touchdown"] as const : null;
    if (impact) {
      const [ms, sound] = impact;
      frame(10 + ms - 40);
      expect(cue).not.toHaveBeenCalledWith(sound);
      frame(10 + ms + 10);
      expect(cue).toHaveBeenCalledWith(sound);
    }
    const end = 10 + films[kind].seconds * 1000;
    frame(end - 50);
    expect(cue).toHaveBeenCalledWith(effect);
    expect(stop).not.toHaveBeenCalled();
    frame(end + 10);
    await nextTick();
    expect(stop).toHaveBeenCalledExactlyOnceWith(music);
    expect(done).toHaveBeenCalledOnce();
    expect(cinema.score.value).toBeUndefined();
    expect(host.querySelector("dialog")).toBeNull();
  } finally { app.unmount(); host.remove(); }
});
