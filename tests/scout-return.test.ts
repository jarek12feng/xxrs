// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { createApp, h, nextTick, type App } from "vue";
import { createGame, dispatch, validState, type State } from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import { scoutReturn } from "../src/foundation-journey/scout-return";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";

function oldRoad(route: "medicine" | "wander", years = 20, male = false) {
  let s = createGame(male ? "顾衡" : "陆青萝", "wood", 42, "insightful", male ? "male" : "female");
  for (let n = 0; !s.realm && n < 700; n++) {
    s = dispatch(s, { ...foundationStep(s, true, route), id: "journey-" + n });
  }
  expect(s.realm).toBe(1);
  for (let n = 0; n < years; n++) {
    s = dispatch(s, {
      type: "advance",
      activity: "work",
      months: 12,
      id: "year-" + n,
    });
  }
  expect(validState(s)).toBe(true);
  return s;
}

const road = oldRoad("medicine");

it("筑基满二十年，须有旧日药路和实录，才有许照岚的徒弟认得自己", () => {
  expect(scoutReturn(road, false)?.years).toBe(20);
  expect(
    scoutReturn({ ...road, month: road.month - 1 }, false),
  ).toBeUndefined();
  expect(
    scoutReturn({ ...road, proofChronicle: undefined }, false),
  ).toBeUndefined();
  expect(scoutReturn({ ...road, realm: 2 }, false)).toBeUndefined();
  expect(scoutReturn(road, true, "master")).toBeUndefined();
  const late = oldRoad("wander");
  expect(scoutReturn(late, true)).toBeUndefined();
  late.qiJourney.people.scout = late.qiJourney.people.beastLesson = true;
  expect(scoutReturn(late, true)).toBeUndefined();
});

it("药路又过二十年，徒弟也带出了新领队", () => {
  const before = { ...road, month: road.month + 20 * 12 - 1 };
  expect(scoutReturn(before, true, "trace")?.spot.speech).toContain(
    "七个人都走着回来了",
  );
  const late = dispatch(before, {
    id: "another-month",
    type: "advance",
    activity: "work",
    months: 1,
  });
  const meeting = scoutReturn(late, true, "trace")!;
  expect(meeting.years).toBe(40);
  expect(meeting.spot.speech).toContain("自己领队");
  expect(meeting.result).toContain("新图");
});

it.each([
  ["medicine", "双结", "回春散"],
  ["money", "二十四块", "护袖"],
] as const)("已换 %s 的旧蜕只对应自己的实物和记忆", (reward, words, action) => {
  const s = dispatch(road, {
    type: "qiJourney",
    action: `reward:scales-${reward}`,
    id: reward,
  });
  const reload: State = JSON.parse(JSON.stringify(s));
  expect(validState(reload)).toBe(true);
  const memory = scoutReturn(reload, true, "pack")!;
  expect(memory.action).toContain(action);
  expect(memory.spot.speech).toContain(words);
  expect(reload).toEqual(s);
});

let app: App;
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
});

it.each([
  ["许照岚", road, "带上蟒蜕", "xu-zhaolan", "檐下"],
  ["阿荇", oldRoad("medicine", 40, true), "请阿荇验看蟒蜕", "stay-apprentice-write", "小徒弟"],
] as const)("领队核册、指路、接篓都不扣年月，交蜕由%s受理", async (keeper, game, trade, actor, note) => {
  vi.useFakeTimers();
  const submit = vi.fn();
  app = createApp({
    render: () =>
      h(FoundationPanel, { game, busy: false, onAct: submit }),
  });
  app.mount(document.body.appendChild(document.createElement("div")));
  const pose = () =>
    document.querySelector<HTMLImageElement>(
      ".scene-actor[data-hotspot=scout] img",
    )?.src;
  const click = async (name: string) => {
    const el = [...document.querySelectorAll("button")].find((b) =>
      (b.getAttribute("aria-label") ?? b.textContent)?.includes(name),
    );
    expect(el?.disabled, name).toBe(false);
    el!.click();
    await nextTick();
    await vi.advanceTimersByTimeAsync(5000);
    await nextTick();
  };
  expect(pose()).toContain("wait.webp");
  await click("阿荇");
  expect(pose()).toContain("write.webp");
  expect(document.body.textContent).toContain(game.name);
  expect(document.body.textContent).toContain(note);
  await click("沿旧墨");
  expect(pose()).toContain("wait.webp");
  expect(document.body.textContent).toContain("七个人");
  await click("药篓 · 把药篓");
  expect(pose()).toContain("reach.webp");
  expect(document.body.textContent).toContain("岩獾");
  await click(trade);
  expect(pose()).toContain(actor);
  expect(submit).not.toHaveBeenCalled();
  await click("交付蟒蜕 · 灵石");
  expect(submit).toHaveBeenCalledExactlyOnceWith({
    type: "qiJourney",
    action: "reward:scales-money",
  });
  for (const reward of ["money", "medicine"] as const) {
    const result = dispatch(game, { type: "qiJourney", action: `reward:scales-${reward}`, id: "late-"+reward });
    expect(validState(result)).toBe(true);
    expect(result.qiJourney.last).toContain(keeper);
    expect(result.month).toBe(game.month + 1);
    if (keeper === "阿荇")
      expect(scoutReturn(result, true, "pack")?.spot.speech).not.toContain("师父");
  }
});
