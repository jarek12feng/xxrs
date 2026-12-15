import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { auctionMapInfo } from "../src/auction/map";
import { actionSound } from "../src/action-sound";
import { actionReceipt } from "../src/action-feedback";
import { seaQuote, type SeaAction } from "../src/outer-sea/rules";
import { SAVE_VERSION } from "../src/save-version";
import { storyRoute } from "../src/wayfaring/story-routes";
import { travelScenery } from "../src/wayfaring/travel-scenery";
import { observeTide, seaPlayer } from "../tools/outer-sea-checkpoint";
import oldCloudGate from "../docs/zhaoxuan-crossing-20261120/golden-core.json";

type SimpleSeaAction = Exclude<SeaAction["kind"], "pact" | "reward" | "method" | "move">;
const sea = (kind: SimpleSeaAction): Intent => ({ type: "outerSea", action: { kind } });

let atFerry: State;
let prepared: State;
beforeAll(() => {
  const p = seaPlayer(migrateSave(oldCloudGate));
  p.send({ type: "goldenStory", action: { kind: "direction", choice: "independent" } });
  p.send({ type: "goldenCore", action: { kind: "farShore" } });
  p.send(sea("sail"));
  p.send(sea("auctionNews"));
  atFerry = p.state;
  p.send(sea("meet"));
  observeTide(p.send);
  p.send({ type: "outerSea", action: { kind: "pact", pact: "private" } });
  p.send(sea("prepare"));
  prepared = p.state;
});

it("出发前按实际抵达月分别预告未张榜、可领目录、入场与截止后的下一届", () => {
  const arrival = (month: number) => auctionMapInfo({ ...atFerry, month }, "guild", 2)?.arrivalOpportunity;
  expect(arrival(1633)).toContain("第 1635 月抵达 · 目录尚未公布（第 1656 月张榜）");
  expect(arrival(1654)).toContain("第 1656 月抵达 · 可领目录（第 1680 月开场）");
  expect(arrival(1678)).toContain("第 1680 月抵达 · 可以入场（最迟第 1685 月入场）");
  expect(arrival(1684)).toContain("第 1686 月抵达 · 目录尚未公布（第 1776 月张榜）");
  expect(auctionMapInfo(atFerry, "guild")).toMatchObject({ arrivalOpportunity: "" });
  expect(atFerry.treasures.auction).toBeNull();
});

it("非会期在会馆抄图后立即得知路线，保存后才有声效，读档不夺取遗迹资格", () => {
  const p = seaPlayer(atFerry);
  const read = sea("readGuildChart");
  expect(dispatch(atFerry, { ...read, id: "shore-cannot-read" })).toBe(atFerry);
  p.send(sea("guild"));
  const atGuild = p.state;
  p.send(read);
  const charted = p.state;
  expect(charted).toMatchObject({
    month: atGuild.month, seed: atGuild.seed, stones: atGuild.stones,
    outerSea: { location: "guild", guildChart: true, pact: "none", met: false, prepared: false },
  });
  expect(actionSound(atGuild, charted, read)).toBe("discovery");
  expect(actionSound(charted, charted, read)).not.toBe("discovery");
  expect(actionReceipt(atGuild, charted, read)?.sceneLocal).toBe(true);
  expect(dispatch(charted, { ...read, id: "no-second-chart" })).toBe(charted);
  expect(seaQuote(charted, { kind: "guildToRuins" }).error).toContain("古渡备好避潮行装");
  p.send(sea("guildReturn"));
  expect(p.state.outerSea).toMatchObject({ location: "ferry", guildChart: true });
  expect(seaQuote(p.state, { kind: "enterByChart" }).error).toContain("行装");
  const legacy = { ...atGuild, version: 86 };
  const oldCopy = structuredClone(legacy);
  expect(migrateSave(legacy)).toEqual({ ...oldCopy, version: SAVE_VERSION });
  expect(legacy).toEqual(oldCopy);
  expect(() => migrateSave({ ...charted, version: 86 })).toThrow();
  expect(validState({ ...charted, outerSea: { ...charted.outerSea, guildChart: false } })).toBe(false);
});

it("备好行装可从会馆直航，或回古渡用一月石槽，旧两月石道保留", () => {
  const p = seaPlayer(prepared);
  expect(seaQuote(p.state, { kind: "enterByChart" }).error).toContain("潮图");
  p.send(sea("guild"));
  p.send(sea("readGuildChart"));
  const atGuild = p.state;
  const direct = sea("guildToRuins");
  expect(seaQuote(atGuild, { kind: "guildToRuins" })).toEqual({ months: 2, stones: 0, herbs: 0, error: "" });
  expect(storyRoute(atGuild, direct)).toMatchObject({ from: "guild", to: "ruins", months: 2, mode: "sail", path: ["guild", "ruins"] });
  const scenery = travelScenery({ domain: "sea", from: "guild", to: "ruins", mode: "sail", context: { seaCleared: 1 } });
  expect(scenery).toMatchObject({
    departure: "/art/auction/golden-guild-quay.webp", destination: "/art/outer-sea/ruins.webp",
    boatLeavesOnApproach: true, sound: "coast",
  });
  p.send(direct);
  expect(p.state).toMatchObject({
    month: atGuild.month + 2, seed: atGuild.seed, stones: atGuild.stones, herbs: atGuild.herbs,
    outerSea: { location: "ruins", cleared: 0, duel: null, prepared: true },
    wayfaring: { passage: null },
  });
  const shore = seaPlayer(atGuild);
  shore.send(sea("guildReturn"));
  expect(seaQuote(shore.state, { kind: "enter" })).toEqual({ months: 2, stones: 0, herbs: 0, error: "" });
  expect(storyRoute(shore.state, sea("enterByChart"))).toMatchObject({
    from: "ferry", to: "ruins", mode: "walk", months: 1, error: "",
  });
  const before = shore.state;
  shore.send(sea("enterByChart"));
  expect(shore.state).toMatchObject({ month: before.month + 1, outerSea: { location: "ruins", prepared: true, duel: null } });
  const later = structuredClone(atGuild);
  later.outerSea.cleared = 1;
  expect(seaQuote(later, { kind: "guildToRuins" }).error).toContain("内府潮压");
});

it("外礁航行被会谷来信打断后，读档只结算余程", () => {
  const p = seaPlayer(prepared);
  p.send(sea("guild"));
  p.send(sea("readGuildChart"));
  const start = p.state;
  // A controlled deadline tests the ordinary passage interrupt at the first sea month.
  Object.assign(start.outerSea, {
    cleared: 1, reward: "seal", seal: true, attuned: true, cultivation: 60,
    notice: start.month - 599, reminded: false,
  });
  const direct = sea("guildToRuins");
  p.send(direct);
  const midway = p.state;
  expect(midway).toMatchObject({
    month: start.month + 1, outerSea: { location: "guild", guildChart: true, reminded: true },
    wayfaring: { passage: { route: "sea:guildToRuins", total: 2, remaining: 1 } },
  });
  expect(storyRoute(midway, direct)?.months).toBe(1);
  expect(() => migrateSave({ ...midway, version: 86 })).toThrow();
  p.send(direct);
  expect(p.state).toMatchObject({
    month: start.month + 2, outerSea: { location: "ruins", cleared: 1, duel: null },
    wayfaring: { passage: null },
  });
});
