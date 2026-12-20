import { expect, it } from "vitest";
import { gameAudioScene } from "../src/audio-scene";
import { createGame, dispatch, migrateSave, type MistAction } from "../src/core";
import { adventureOptions, type AdventureAction } from "../src/adventure";
import { storyChapter } from "../src/scene2d/story-routing";
import { adultAgeMonths } from "../src/hero-age";
import { commandFilm } from "../src/presentation/cinema-events";
import { filmMusic } from "../src/presentation/cinema";
import { foundationStep } from "../tools/foundation-playthrough";
import { seekerStep } from "../tools/initiation-policy";
import { sceneMusic } from "../src/local-music";
import { mistCheckpoint } from "../tools/mist-checkpoint";

it.each([
  ["wood", "medicine", "return"],
  ["sword", "guide", "takeHerbs"],
  ["wood", "ward", "takeHerbs"],
  ["sword", "guide", "return"],
  ["wood", null, "return"],
  ["sword", null, "takeHerbs"],
] as const)("%s 以 %s 入山，救人后选 %s，配乐跟随现场与救援结果", (path, method, choice) => {
  let s = createGame("归舟", path, 42, "perceptive", "male");
  const listen = () => gameAudioScene(s, "", "", storyChapter(s, ""));
  const act = (action: AdventureAction) => {
    const next = dispatch(s, { type: "adventure", action, id: "story-" + s.seen.length });
    expect(next, action).not.toBe(s);
    s = next;
    return listen().music;
  };
  const motive = !method ? "origin:quiet" : method === "guide" ? "origin:kin"
    : method === "medicine" ? "origin:life" : "origin:world";
  for (const action of ["entry:unload", "entry:steady", motive] as const)
    s = dispatch(s, { type: "qiJourney", action, id: action });
  act("inspect");
  expect(act("depart")).toBe("herb-lamplight");
  if (method) {
    expect(act(method)).toBe("herb-lamplight");
    expect(act("prepare")).toBe("herb-lamplight");
  } else {
    expect(act("depart")).toBe("bell-trail");
    expect(act("shortcut")).toBe("bell-trail");
    expect(act("challenge")).toBe("bell-trail");
    expect(act("retreat")).toBe("herb-lamplight");
  }
  expect(act("depart")).toBe("bell-trail");
  // Replay each available forest path from the same save, including origin-specific routes.
  const forest = s;
  const paths = adventureOptions(forest.adventure).map(o => o.action)
    .filter(action => action !== "shortcut" && action !== "traceBell");
  expect(paths).toContain("trail");
  for (const route of paths) {
    s = forest;
    if (route === "trail" && !s.adventure.ready) expect(act("traceBell")).toBe("bell-trail");
    expect(act(route)).toBe("bell-trail");
    expect(s.adventure.step).toBe("shrine");
    s = migrateSave(s);
    expect(listen()).toEqual({ music: "bell-trail", ambient: "mountain-wind" });
    expect(act("challenge")).toBe("basket-home");
    expect(listen().ambient).toBe("wind-chimes");
    expect(act(choice)).not.toBe("basket-home");
    expect(storyChapter(s, "")).toBe("admission");
  }
});

it.each([
  ["none", "sword", "perceptive"],
  ["dan", "wood", "sturdy"],
  ["jian", "sword", "insightful"],
] as const)("%s 路线从新档走到成年，按实际跨龄触发一次，读档后按当前场景选曲", (branch, path, aptitude) => {
  let s = createGame("问津", path, 43, aptitude, "male");
  const scene = () => gameAudioScene(s, "", "", storyChapter(s, ""));
  const screened: string[] = [];
  for (let i = 0; i < 150 && s.age < adultAgeMonths; i++) {
    const intent = seekerStep(s, branch) ?? foundationStep(s);
    const before = s;
    s = dispatch(before, { ...intent, id: "age-" + i });
    expect(s, JSON.stringify(intent)).not.toBe(before);
    const film = commandFilm(before, s, intent);
    if (film) {
      expect(before.age).toBeLessThan(adultAgeMonths);
      expect(s.age).toBeGreaterThanOrEqual(adultAgeMonths);
      screened.push(filmMusic(film));
      const location = scene();
      expect(location.music).not.toMatch(/^cinema-/);
      const loaded = migrateSave(s);
      expect(commandFilm(s, loaded, intent)).toBeUndefined();
      s = loaded;
      expect(scene()).toEqual(location);
    }
  }
  expect(s.journey.branch).toBe(branch);
  expect(screened).toEqual(["cinema-coming-of-age"]);
});

it.each(["garden", "station"] as const)(
  "雾海先走 %s 时，来信、废驿和灯室各有变奏，行路、入阵与归来各回现场",
  (route) => {
    let game = mistCheckpoint();
    const act = (action: MistAction) => {
      game = dispatch(game, { type: "mist", action, id: "score-" + action });
      return gameAudioScene(game, "", "云栈旅亭", "mist");
    };
    const letter = { music: "mist-letter", ambient: "rain-shelter" };
    const road = { music: "journey", ambient: "mountain-wind" };
    expect(act("receive")).toEqual(letter);
    expect(gameAudioScene(game, "", "不该到来的信", "road").music).not.toBe("mist-letter");
    expect(act("accept")).toEqual(road);
    act(route === "garden" ? "luchi" : "solo");
    if (route === "garden") {
      expect(act("garden")).toEqual(road);
      expect(act("attune")).toEqual({ music: "journey", ambient: "waterside" });
    } else {
      const station = { music: "mist-station", ambient: "rain-shelter" };
      expect(act("station")).toEqual(station);
      expect(act("decode")).toEqual(station);
    }
    expect(act("gate")).toEqual({ music: "trial", ambient: "mountain-wind" });
    act("steady");
    expect(act("challenge")).toEqual({ music: "mist-lamp", ambient: null });
    expect(act("read")).toEqual({ music: "home", ambient: "market-hum" });
    act("share");
    expect(act("shrine")).toEqual({ music: "mystery", ambient: "rain-shelter" });
    expect(act("illuminate")).toEqual({ music: "home", ambient: "wind-chimes" });
  },
);

it("废驿的地名不触发剧情曲，交锋优先于线索和赴约", () => {
  const game = structuredClone(mistCheckpoint());
  game.adventure.mist.stage = "station";
  expect(sceneMusic("无人的废驿")).toBe("mystery");
  game.outerSea.duel = { hp: 40, maxHp: 40, enemy: 50, turn: 1, effect: "", depth: 2 };
  const sound = () => gameAudioScene(game, "", "无人的废驿", "mist");
  expect(sound().music).toBe("iron-pass");
  game.pending = { id: "1:120:departure", kind: "departure" };
  expect(sound().music).toBe("iron-pass");
});
