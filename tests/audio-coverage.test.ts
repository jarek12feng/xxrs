import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import { existsSync, readdirSync } from "node:fs";
import { actionSound } from "../src/action-sound";
import { gameAudioScene } from "../src/audio-scene";
import { audioUrl, travelMusic } from "../src/foundation-audio";
import { sceneMusic } from "../src/local-music";
import { startRescue } from "../src/opening-combat/rules";
import { dispatch, type State } from "../src/core";

const state = () => createGame("声音覆盖", "wood", 42);
function market(): State {
  const s = createGame("坊市声音", "wood", 42, "insightful", "male");
  Object.assign(s.adventure, {
    step: "done",
    clue: true,
    method: "medicine",
    ready: true,
    attempts: 1,
    rescueChoice: "supplies",
  });
  s.adventure.road.stage = "market";
  s.adventure.road.thanked = true;
  s.adventure.road.met = true;
  s.adventure.road.commission = true;
  return s;
}

it("开场救援战按交锋配乐，招式与胜负各有反馈", () => {
  const fight = state();
  startRescue(fight);
  expect(gameAudioScene(fight, "", "听松渡口").music).toBe("crossing-blades");
  const hit = structuredClone(fight);
  hit.adventure.rescue = { ...fight.adventure.rescue!, turn: 1, effect: "strike" };
  expect(actionSound(fight, hit, { type: "adventure", action: "strike" })).toBe(
    "strike",
  );
  expect(actionSound(fight, hit, { type: "adventure", action: "guard" })).toBe(
    "guard",
  );
  expect(
    actionSound(fight, hit, { type: "adventure", action: "discern" }),
  ).toBe("discern");
  const won = structuredClone(fight);
  won.adventure.rescue = null;
  won.adventure.step = "home";
  expect(actionSound(fight, won, { type: "adventure", action: "strike" })).toBe(
    "victory",
  );
  const lost = structuredClone(fight);
  lost.adventure.rescue = null;
  expect(actionSound(fight, lost, { type: "adventure", action: "guard" })).toBe(
    "failure",
  );
  const left = structuredClone(fight);
  left.adventure.rescue = null;
  left.adventure.step = "apothecary";
  expect(
    actionSound(fight, left, { type: "adventure", action: "retreat" }),
  ).toBe("rest");
});

it("坊市短差接活、推进、完工、失手与交还各有声音", () => {
  const start = market();
  const accepted = dispatch(start, {
    type: "shortLoop",
    action: "accept:ledger",
    id: "sound-accept",
  });
  expect(
    actionSound(start, accepted, { type: "shortLoop", action: "accept:ledger" }),
  ).toBe("choice");
  const step = dispatch(accepted, {
    type: "shortLoop",
    action: "step:ledger:source",
    id: "sound-step",
  });
  expect(
    actionSound(accepted, step, {
      type: "shortLoop",
      action: "step:ledger:source",
    }),
  ).toBe("step");
  const done = dispatch(step, {
    type: "shortLoop",
    action: "step:ledger:omit",
    id: "sound-done",
  });
  expect(done.shortLoops.work).toBeNull();
  expect(
    actionSound(step, done, { type: "shortLoop", action: "step:ledger:omit" }),
  ).toBe("upgrade");
  const left = dispatch(accepted, {
    type: "shortLoop",
    action: "leave",
    id: "sound-leave",
  });
  expect(
    actionSound(accepted, left, { type: "shortLoop", action: "leave" }),
  ).toBe("rest");
  const risky = structuredClone(accepted);
  risky.shortLoops.work = { def: "ledger", step: 1, strain: 4 };
  risky.shortLoops.fatigue = 4;
  risky.shortLoops.fatigueAt = risky.month;
  const failed = dispatch(risky, {
    type: "shortLoop",
    action: "step:ledger:fill",
    id: "sound-fail",
  });
  expect(failed.shortLoops.work).toBeNull();
  expect(
    actionSound(risky, failed, {
      type: "shortLoop",
      action: "step:ledger:fill",
    }),
  ).toBe("failure");
});

it("药庄合作、学艺与买卖使用对应声音", () => {
  const before = state();
  const medicine = structuredClone(before);
  medicine.estateLife.completed.medicine = 1;
  expect(
    actionSound(before, medicine, { type: "estateLife", action: "herbs" }),
  ).toBe("medicine");
  const escort = structuredClone(before);
  escort.estateLife.completed.escort = 1;
  expect(
    actionSound(before, escort, { type: "estateLife", action: "stones" }),
  ).toBe("handover");
  const trained = structuredClone(before);
  trained.estateLife.completed.medicine = 1;
  const learned = structuredClone(trained);
  learned.estateLife.packing = true;
  expect(
    actionSound(trained, learned, { type: "estateLife", action: "learn" }),
  ).toBe("ward-learn");
  expect(
    actionSound(before, structuredClone(before), {
      type: "estateLife",
      action: "buy",
    }),
  ).toBe("medicine");
});

it("书信、潮隙探查与旧地补给不再落回通用脚步", () => {
  const before = state(),
    after = structuredClone(before);
  expect(
    actionSound(before, after, {
      type: "correspondence",
      action: { kind: "visitFriend" },
    }),
  ).toBe("reunion");
  expect(
    actionSound(before, after, {
      type: "correspondence",
      action: { kind: "supplyFriend" },
    }),
  ).toBe("handover");
  expect(
    actionSound(before, after, {
      type: "correspondence",
      action: { kind: "collect" },
    }),
  ).toBe("gather");
  expect(
    actionSound(before, after, {
      type: "correspondence",
      action: { kind: "write", recipient: "su", topic: "greeting" },
    }),
  ).toBe("study");
  expect(
    actionSound(before, after, {
      type: "correspondence",
      action: { kind: "read", letter: "world:1" },
    }),
  ).toBe("discovery");
  const careful = structuredClone(before);
  careful.tideSurvey.outcome = "careful";
  expect(
    actionSound(before, careful, { type: "tideSurvey", action: "careful" }),
  ).toBe("discovery");
  const retreated = structuredClone(before);
  retreated.tideSurvey.outcome = "retreated";
  expect(
    actionSound(before, retreated, { type: "tideSurvey", action: "deep" }),
  ).toBe("hurt");
  expect(
    actionSound(before, after, {
      type: "revisit",
      action: { site: "estate", offer: "herbs" },
    }),
  ).toBe("handover");
});

it("坊市与山道各有场景曲与底噪，不再借用洞府曲", () => {
  expect(sceneMusic("山下坊市")).toBe("journey");
  expect(sceneMusic("归途上的药篓")).toBe("journey");
  const atMarket = market();
  expect(gameAudioScene(atMarket, "", "山下坊市", "road")).toEqual({
    music: "journey",
    ambient: "market-hum",
  });
  const atPass = market();
  atPass.adventure.road.stage = "pass";
  expect(gameAudioScene(atPass, "", "青嶂关", "road").ambient).toBe(
    "mountain-wind",
  );
  const indoors = market();
  indoors.adventure.road.stage = "home";
  expect(gameAudioScene(indoors, "", "有人记得你", "road").ambient).toBeNull();
});

it("发布的音频只用压缩文件，母带不再进入安装包", () => {
  expect(audioUrl("home")).toMatch(/\.ogg$/);
  expect(audioUrl("mountain-wind")).toContain("foundation-v2/");
  const shipped = (
    readdirSync("public/audio", { recursive: true }) as string[]
  ).filter((f) => f.endsWith(".wav"));
  expect(shipped).toEqual([]);
  for (const cue of ["home", "step", "waterside", "market-hum", "sword-lift", "sword-touchdown", "open-sea", "dan-lift", "cloud-touchdown", "boat-cast-off", "boat-dock", "trail-step", "void-lift", "void-touchdown", ...Object.keys(travelMusic)])
    expect(existsSync(`public${audioUrl(cue)}`)).toBe(true);
});
