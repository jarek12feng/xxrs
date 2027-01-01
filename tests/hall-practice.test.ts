// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { beforeAll, expect, it, vi } from "vitest";
import { dispatch, migrateSave, type State, validState } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { highView } from "../src/high-realms/rules";
import { forms, type Art } from "../src/high-realms/hall-practice";
import { canBestow } from "../src/high-realms/bequest";
import { artifactIds } from "../src/equipment/control";
import { toDecision } from "./walk-old-places";
import HallPractice from "../src/second-volume/HallPractice.vue";
import { provideRoadSound } from "../src/second-volume/road-sound";

import { example, imitate, schools, vault } from "../src/high-realms/teaching";
let hall: State;
beforeAll(() => {
  run("blade", 38359, "friend", (s) => {
    if (s.high!.scene === "oldHall") hall ??= s;
  });
}, 30000);

function play(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, {
      type: "volume",
      step,
      action,
      id: "tutor-test-" + step,
    });
    expect(n, action).not.toBe(s);
    expect(validState(n), action).toBe(true);
    expect([n.seed, n.month, n.high!.power]).toEqual([s.seed, s.month, 2399]);
    s = migrateSave(JSON.parse(JSON.stringify(n)));
  }
  return s;
}

const scene = (s: State) => highView(s);
it("三次失手都能在原处重新施教，弟子独自成招后才有传承选择", () => {
  const near = play(
    hall,
    "road-tutorHeavy",
    "road-tutorHush",
    "road-tutorShowEarly",
    "road-tutorShowRight",
    "road-tutorHalf",
    "road-tutorFreeLate",
  );
  expect(scene(near).frame.story).toContain("灵力仍压在上面");
  expect(scene(near).list.some((a) => a.id === "passArt")).toBe(false);
  const solo = play(near, "road-tutorFreeRight");
  expect(scene(solo).frame.story).toBe(forms.blade.alone);
  for (const n of [
    play(solo, "road-tutorWitness"),
    toDecision(hall),
    toDecision(hall, true),
  ])
    expect(scene(n).list.some((a) => a.id === "passArt")).toBe(true);
  const old = structuredClone(hall);
  old.high!.homeward!.path = ["hallBell:seat"];
  expect(validState(old)).toBe(true);
  expect(scene(toDecision(old)).list.some((a) => a.id === "passArt")).toBe(
    true,
  );
});

it("真正解印后才能看到新主人第一次御使，领用未改变失去法宝的事实", () => {
  const s = toDecision(hall);
  const k = artifactIds.find((tool) => canBestow(s, tool))!;
  const handed = play(s, "offer-" + k, "bestow", "road-tutorUnseal");
  expect(scene(handed).frame.title).toContain("初御");
  expect(scene(handed).frame.story).toContain("掌门");
  const home = play(handed, "road-tutorBook");
  expect(scene(home).frame.story).toBe(vault[k]);
  const out = play(home, "road-leave");
  expect(out.treasures.artifacts).not.toContain(k);
  expect(out.high!.homeward?.relic).toBe(k);
});

it.each(["blade", "spring", "breath"] as Art[])(
  "主修 %s 亲演和撤手的实际动作",
  (main) => {
    const s = structuredClone(hall);
    s.journey.main = main;
    expect(scene(s).frame.story).toContain(forms[main].mistake);
    const f = schools[main],
      model = example(main),
      first = imitate(main, model, "mirror"),
      last = imitate(main, model, "half");
    for (const [n, m] of f.moves.entries()) {
      expect(m.fault(...model[n]!)).toBe("");
      expect(m.fault(...m.novice)).not.toBe("");
      let ways = 0;
      for (let a = 0; a <= 5; a++)
        for (let b = 0; b <= 5; b++) if (!m.fault(a, b)) ways++;
      expect(ways).toBeGreaterThan(1);
    }
    expect(first[0]).toEqual(model[0]);
    expect(last[2]).toEqual(model[2]);
    for (const pupil of [first, last])
      expect(f.moves.some((m, i) => m.fault(...pupil[i]!))).toBe(true);
    expect(first).not.toEqual(last);
  },
);

it("听松剑经能边试边改，也能一次演三手，撤下演法台后不继续发指令", async () => {
  const trial = play(hall, "road-tutorHush");
  const host = document.body.appendChild(document.createElement("div"));
  const onTake = vi.fn();
  vi.useFakeTimers();
  const app = createApp(HallPractice, {
    game: trial,
    actions: scene(trial).list,
    locked: false,
    onTake,
  });
  try {
    app.mount(host);
    await nextTick();
    const sliders = host.querySelectorAll<HTMLElement>("[data-stream]");
    const press = (k: number, key: string) =>
      sliders[k]!.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
    press(0, " ");
    await nextTick();
    expect(host.querySelector(".line")!.textContent).toContain("抢着出鞘");
    expect(onTake).not.toHaveBeenCalled();
    for (const [n, amounts] of example("blade").entries()) {
      host.querySelectorAll<HTMLButtonElement>(".pose")[n]!.click();
      for (const [k, v] of amounts.entries()) {
        press(k, "Home");
        for (let j = 0; j < v; j++) press(k, "ArrowUp");
      }
      if (n === 0) {
        press(0, "Enter");
        await nextTick();
        const pose = host.querySelector<HTMLButtonElement>(".pose")!;
        expect(pose.textContent).toContain("成");
        pose.click();
        press(0, "ArrowDown");
        await nextTick();
        expect(pose.classList.contains("learned")).toBe(false);
        press(0, "ArrowUp");
      }
    }
    press(1, " ");
    vi.advanceTimersByTime(2900);
    expect(onTake).toHaveBeenCalledExactlyOnceWith("road-tutorShowRight");
    press(0, " ");
  } finally {
    app.unmount();
    host.remove();
    vi.advanceTimersByTime(4000);
    vi.useRealTimers();
  }
  expect(onTake).toHaveBeenCalledTimes(1);
});

it("倒拆后只扶未学会的分光，能中途撤手重试，当场看到弟子教同门", async () => {
  const pupil = play(
    hall,
    "road-tutorHush",
    "road-tutorShowRight",
    "road-tutorHalf",
  );
  const host = document.body.appendChild(document.createElement("div"));
  const audio = { play: vi.fn(), stop: vi.fn() };
  const onTake = vi.fn();
  const mount = (game: State) => {
    const app = createApp({
      setup() {
        provideRoadSound(audio);
        return () =>
          h(HallPractice, {
            game,
            actions: scene(game).list,
            locked: false,
            onTake,
          });
      },
    });
    app.mount(host);
    return app;
  };
  vi.useFakeTimers();
  let app = mount(pupil);
  const click = (selector: string) =>
    host.querySelector<HTMLButtonElement>(selector)!.click();
  try {
    click(".run");
    vi.advanceTimersByTime(1000);
    await nextTick();
    expect(host.querySelector(".line")!.textContent).toContain("两锋相撞");
    expect(audio.play).toHaveBeenCalledWith("stone-echo", 0.52);
    expect(onTake).not.toHaveBeenCalled();
    click("[aria-label=增强先剑]");
    click(".run");
    click(".run");
    expect(onTake).toHaveBeenCalledExactlyOnceWith("road-tutorFreeRight");
    app.unmount();
    expect(audio.stop).toHaveBeenCalledTimes(1);
    app = mount(play(pupil, "road-tutorFreeRight"));
    click(".teach");
    await nextTick();
    expect(host.querySelectorAll(".pupil")).toHaveLength(2);
    expect(host.querySelector(".line")!.textContent).toBe(schools.blade.teach);
    click("[data-id=road-tutorWitness]");
    expect(onTake).toHaveBeenLastCalledWith("road-tutorWitness");
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});
