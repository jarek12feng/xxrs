import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { gameAudioScene } from "../src/audio-scene";
import { actionSound } from "../src/action-sound";
import { actionReceipt } from "../src/action-feedback";
import { audioUrl } from "../src/foundation-audio";
import { films } from "../src/presentation/cinema";
import { eventScores } from "../src/presentation/event-music";
import { revealMusic } from "../src/presentation/reveal-music";
import { startRescue } from "../src/opening-combat/rules";
import { createCultivator } from "../tools/cultivator-fixture";
import { advancementPair } from "../tools/advancement-fixture";

const game = () => createCultivator("听风", "wood", 42);
const duel = { hp: 40, maxHp: 40, enemy: 50, turn: 1, effect: "" } as const;

it("新配乐及过场均有可定位的 Ogg，最后一帧随镜头结束", () => {
  const durations = new Map<string, number>();
  for (const cue of [
    ...Object.keys(eventScores),
    ...Object.values(films).map((f) => f.music),
    films.farewell.suMusic,
    "sword-lesson",
    "first-sword-flight",
  ]) {
    const bytes = readFileSync("public" + audioUrl(cue));
    expect(bytes.subarray(0, 4).toString()).toBe("OggS");
    const rate = bytes.readUInt32LE(bytes.indexOf("vorbis") + 11);
    const end = bytes.readBigUInt64LE(bytes.lastIndexOf("OggS") + 6);
    durations.set(cue, Number(end) / rate);
    expect(durations.get(cue)).toBeGreaterThan(3);
  }
  for (const film of Object.values(films))
    expect(durations.get(film.music), film.music).toBeCloseTo(film.seconds, 2);
  expect(durations.get(films.farewell.suMusic)).toBe(films.farewell.seconds);
  expect(durations.get("sword-lesson")).toBe(15);
  expect(durations.get("first-orbit")).toBeCloseTo(3.6);
  expect(durations.get("honoured-guests")).toBeCloseTo(7.2);
  expect(durations.get("top-of-the-roll")).toBeCloseTo(4.5);
});

it("外海由初探到内府，再到交锋与平息，不把遗迹带回洞府", () => {
  const s = game();
  s.realm = 2;
  s.outerSea.location = "ruins";
  const music = () => gameAudioScene(s, "", "", "sea").music;
  expect(music()).toBe("hollow-stone");
  s.outerSea.cleared = 1;
  expect(music()).toBe("sealed-depths");
  s.outerSea.duel = { ...duel, depth: 2 };
  expect(music()).toBe("iron-pass");
  s.outerSea.duel = null;
  expect(music()).toBe("sealed-depths");
  s.outerSea.cleared = 2;
  expect(music()).toBe("sunken");
  expect(gameAudioScene(s, "", "").music).toBe("vista");
});

it("救援险境加压，天劫按三重雷势换曲，陨落优先", () => {
  const s = game();
  const music = () => gameAudioScene(s, "", "").music;
  startRescue(s);
  s.adventure.rescue!.hp = 12;
  expect(music()).toBe("iron-pass");
  s.adventure.rescue = null;
  s.realm = 2;
  for (const [wave, score] of [
    "sky-weight",
    "split-echo",
    "heavens-close",
  ].entries()) {
    s.nascentSoul.thunder.battle = { ...duel, kind: "tribulation", wave };
    expect(music()).toBe(score);
  }
  s.status = "dead";
  expect(music()).toBe("last-lamp");
});

it("大比候场、比试、终场与夺魁分开，普通考核不冒充决赛", () => {
  const s = game();
  s.realm = 1;
  s.sectContest.stage = "entered";
  const music = () => gameAudioScene(s, "", "", "contest").music;
  expect(music()).toBe("terrace-call");
  s.sectContest.duel = { ...duel };
  expect(music()).toBe("trade-moves");
  s.sectContest.results = ["win", "win"];
  expect(music()).toBe("last-banner");
  const won = structuredClone(s);
  won.sectContest.best = 3;
  won.sectContest.duel = null;
  won.sectContest.results.push("win");
  won.sectContest.stage = "finished";
  const action = {
    type: "sectContest",
    action: { kind: "move", move: "strike" },
  } as const;
  expect(revealMusic(actionReceipt(s, won, action)!)).toBe("top-of-the-roll");
  won.sectContest.best = 2;
  won.sectContest.results[2] = "loss";
  expect(revealMusic(actionReceipt(s, won, action)!)).toBeUndefined();
  s.sectContest.duel = null;
  s.realm = 2;
  s.conclave.duel = { ...duel, kind: "contest", index: 2, effort: null };
  s.conclave.tournament.wins = 2;
  expect(music()).toBe("crossing-blades");
  s.conclave.duel.tournament = true;
  expect(music()).toBe("last-banner");
});

it("首次小周天、正式观礼和简礼只跟随新结果", () => {
  for (const stage of [1, 2] as const) {
    const { before, after } = advancementPair(0, stage);
    const receipt = actionReceipt(before, after, {
      type: "advance",
      activity: "cultivate",
      months: 1,
    })!;
    expect(revealMusic(receipt)).toBe(stage === 1 ? "first-orbit" : undefined);
  }
  const s = game();
  s.realm = 3;
  s.nascentSoul.emerged = true;
  for (const choice of ["formal", "simple"] as const) {
    const after = structuredClone(s);
    after.nascentSoul.celebration = choice;
    const receipt = actionReceipt(s, after, {
      type: "nascentSoul",
      action: { kind: "celebrate", choice, office: "declined" },
    })!;
    expect(revealMusic(receipt)).toBe(
      choice === "formal" ? "honoured-guests" : "shared-tea",
    );
    expect(gameAudioScene(after, "", "", "nascent").music).toBe("vista");
  }
});

it("先听家乡药包的曲子，起铃后才入疑踪，雾林到阵门不断曲，救人后才松弛", async () => {
  const { createGame, dispatch } = await import("../src/core");
  const { adventureScenes } = await import("../src/adventure");
  let s = createGame("归舟", "wood", 42);
  const score = () => gameAudioScene(s, "", adventureScenes[s.adventure.step].name, "opening").music;
  expect(score()).toBe("herb-ferry");
  for (const cue of ["herb-ferry", "ferry-rain", "cloth-lift", "sword-passing", "quay-steps", "wet-wicker"]) {
    expect(readFileSync("public" + audioUrl(cue)).subarray(0, 4).toString()).toBe("OggS");
  }
  for (const action of ["entry:unload", "entry:steady", "origin:kin"] as const) {
    const before = s;
    const intent = { type: "qiJourney", action } as const;
    s = dispatch(s, { ...intent, id: action });
    if (action === "entry:unload") expect(actionSound(before, s, intent)).toBe("cloth-lift");
    expect(score()).toBe(action === "origin:kin" ? "mystery" : "herb-ferry");
    expect(gameAudioScene(s, "", "听松渡口", "opening").ambient).toBe("ferry-rain");
  }
  const act = (action: import("../src/adventure").AdventureAction) =>
    s=dispatch(s,{type:"adventure",action,id:action+s.seen.length});
  const beforeInspect = s;
  act("inspect");
  expect(actionSound(beforeInspect, s, { type: "adventure", action: "inspect" })).toBe("wet-wicker");
  act("depart");
  expect(score()).toBe("herb-lamplight");
  act("depart");
  expect(score()).toBe("bell-trail");
  act("traceBell");
  act("trail");
  expect(s.adventure.step).toBe("shrine");
  expect(score()).toBe("bell-trail");
  const gate = s;
  act("confront");
  expect(score()).toBe("crossing-blades");
  s = gate;
  act("challenge");
  expect(s.adventure.step).toBe("home");
  expect(score()).toBe("basket-home");
});

it("小周天在静室行功，收功后读完对照才听到山下车铃，不盖住实际交锋", () => {
  const { before, after } = advancementPair(0, 1);
  const room = { music: "home", ambient: "wind-chimes" };
  const audio = (s: typeof before, panel = "") =>
    gameAudioScene(s, panel, "听松山下", "qi", false, "cart-bells");
  before.qiJourney.cultivation.work = {
    kind: "circulation", progress: 4, pressure: 2, vigor: 8, prepared: true, turn: 3,
  };
  expect(audio(before)).toEqual(room);
  expect(audio(after, "advancement")).toEqual(room);
  expect(audio(after)).toEqual({ music: "cart-bells", ambient: "market-hum" });
  startRescue(after);
  expect(audio(after, "advancement").music).toBe("crossing-blades");
});
