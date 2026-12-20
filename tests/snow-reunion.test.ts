// @vitest-environment happy-dom
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { createApp, h, shallowRef, nextTick, type App } from "vue";
import { dispatch, type Intent, type State } from "../src/core";
import { firstRosterEnds } from "../src/timeline/first-roster";
import { formatLifeMonths } from "../src/progression";
import { replayMistCheckpoint } from "../tools/mist-checkpoint";
import { replayJourney, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";
import {
  snowPouchAge,
  snowStitch,
} from "../src/foundation-journey/snow-reunion";
import { snowWitnesses } from "../src/foundation-journey/snow-witnesses";
import { gameAudioScene } from "../src/audio-scene";
import { innSnowNote } from "../src/foundation-journey/inn-scene";

let base: State;
let app: App;
beforeAll(() => {
  // Reach the original roster through a quicker build and paid practice.
  const mist = replayMistCheckpoint(42, "wood", "male", false, "supplies", "sturdy");
  const p = journeyPlayer(replayJourney(mist, false, "spring"), true);
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  p.act({ kind: "inherit", technique: "spring" });
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  p.act({ kind: "travel", destination: "snow" });
  p.act({ kind: "sideInvestigate", side: "snow" });
  p.fight("snow");
  base = p.state;
  expect(base.month).toBeLessThan(firstRosterEnds);
});
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
});

it("补囊年月有据，试线不推进，封存原页且亲自留引后才有过客回音", async () => {
  vi.useFakeTimers();
  const game = shallowRef(base);
  let calls = 0;
  app = createApp({
    render: () =>
      h(FoundationPanel, {
        game: game.value,
        busy: false,
        onAct: (intent: Intent) => {
          game.value = dispatch(game.value, {
            ...intent,
            id: "pouch-" + ++calls,
          });
        },
      }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  const click = async (name: string) => {
    const b = [...document.querySelectorAll("button")].find((el) =>
      el.textContent?.includes(name),
    );
    expect(b, name).toBeTruthy();
    b!.click();
    await nextTick();
    await vi.advanceTimersByTimeAsync(5000);
    await nextTick();
  };
  const sewn = base.proofChronicle!.entries.find(entry => entry.fact === "pouch")!.month;
  const elapsed = base.month - sewn;
  expect(elapsed).toBeGreaterThanOrEqual(20 * 12);
  expect(snowPouchAge(base)).toBe(elapsed);
  expect(
    gameAudioScene(base, "world", "", "foundation", false, "winter-tea"),
  ).toEqual({ music: "winter-tea", ambient: "snow-wind" });
  expect(gameAudioScene(base, "world", "", "foundation").music).toBe(
    "frontier",
  );
  const actor = (id: string) =>
    document
      .querySelector(`[data-hotspot="snow-${id}"] img`)
      ?.getAttribute("src");
  await click("季衡");
  expect(actor("jiheng")).toMatch(/ji-bow.webp$/);
  await click("温蘅");
  expect(actor("jiheng")).toMatch(/ji-page.webp$/);
  expect(actor("wenheng")).toMatch(/wen-inspect.webp$/);
  expect(document.querySelector(".snow-pouch")?.textContent).toContain(formatLifeMonths(elapsed));
  await click("扯右边的直线");
  expect(actor("wenheng")).toMatch(/wen-stop.webp$/);
  expect(document.querySelector(".npc-speech")?.textContent).toContain(
    "别使劲",
  );
  expect(document.body.textContent).toContain("越收越死");
  await click("挑起左边的线弯");
  expect(actor("wenheng")).toMatch(/wen-loop.webp$/);
  expect(document.querySelector(".npc-speech")?.textContent).toContain(
    "眼神经用",
  );
  expect(calls).toBe(0);
  await click("封存原诊页");
  expect(game.value.foundationJourney.sides.snow.outcome).toBe("protect");
  expect(innSnowNote(game.value)).toBeUndefined();
  expect(document.querySelector(".return-loop")).toBeNull();
  await click("陪温蘅照囊口");
  expect(game.value.foundationJourney.aftermath.snow).toBe(true);
  expect(document.querySelector(".return-loop")).toBeTruthy();
  expect(innSnowNote(game.value)).toContain("多谢留绳的人");
  expect(document.body.textContent).not.toContain("陪温蘅照囊口");
});

it("没有补囊纪事或日期异常不假定旧事，三种石案抉择都能独立完成", () => {
  const old = structuredClone(base);
  delete old.proofChronicle;
  expect(snowStitch(old)).toBeUndefined();
  expect(snowPouchAge({ ...base, month: 0 })).toBeUndefined();
  for (const outcome of ["protect", "public", "repair"] as const) {
    const state = dispatch(old, {
      type: "foundationJourney",
      action: { kind: "sideResolve", side: "snow", outcome },
      id: outcome,
    });
    expect(state.foundationJourney.sides.snow.outcome).toBe(outcome);
  }
});

it("第六十年交班，见证人和针样由后人接下", () => {
  const last = { ...base, month: 719 };
  const later = { ...base, month: 720 };
  expect(snowWitnesses(last).map((w) => w.label)).toEqual(["季衡", "温蘅"]);
  expect(snowWitnesses(later).map((w) => w.label)).toEqual([
    "守门弟子",
    "掌药人",
  ]);
  expect(snowStitch(later)?.reply).toContain("照着温蘅的针样");
  expect(snowWitnesses(later, "loose")[1]?.actor).not.toContain("reunions");
  expect(snowWitnesses(later, "loose")[1]?.speech).toContain("针样");
  const sewn = base.month - snowPouchAge(base)!;
  expect(
    snowWitnesses({ ...base, month: sewn + 239 }, "tight")[1]?.actor,
  ).toContain("young-stop");
  expect(
    snowWitnesses({ ...base, month: sewn + 240 }, "tight")[1]?.actor,
  ).toContain("wen-stop");
});
