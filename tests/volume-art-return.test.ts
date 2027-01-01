import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { guardianFor } from "../src/combat/guardians";
import { readSigns } from "../src/combat/signs";
import { createPlayerGame } from "../src/core";
import { newEstate } from "../src/economy/holdings";
import { openHouses } from "../src/economy/peers/house";
import { freshHigh } from "../src/high-realms/state";
import { rivalStudy, volumeRivalSheet, volumeStroke } from "../src/presentation/volume-rival";
import { peerArt } from "../src/second-volume/attire";
import { glimpse, landscape } from "../src/second-volume/landscape";
import { freshSecond } from "../src/second-volume/state";

const moves = ["guard", "discern", "strike"] as const;

it("同人换装和同衣异招都选独立四帧，战斗外的衣装不取战姿", () => {
  const assets = new Set<string>();
  for (const [name, outfit, key, shape] of [
    ["夺药客", "characters/raider", "thief-qi", "hook"],
    ["截车刀客", "characters/raider", "caravan-qi", "cut"],
    ["严策", "sect-contest/shen-li-v1", "yan-qi", "sleeve"],
    ["裴逐风", "arena-peers/pei-foundation-step", "pei-foundation", "wind"],
    ["裴逐风", "arena-peers/pei-golden-step", "pei-golden", "wind"],
    ["陆迟", "peer-realms/lu-foundation", "lu-foundation", "surf"],
    ["祝庭", "review-fixes/chengyuan-envoy-v1", "zhu-foundation", "scroll"],
    ["叶照", "secret-pact/ye-zhao-field-v1", "zhao-foundation", "pins"],
    ["青衣人", "sect-contest/wen-xu-v1", "threshold", "steps"],
    ["秦照晚", "peer-realms/qin-foundation-ready", "qin-foundation", "fire"],
    ["秦照晚", "peer-realms/qin-golden-ready", "qin-golden", "fire"],
    ["秦照晚", "peer-realms/qin-nascent-ready", "qin-nascent", "fire"],
    ["苏婉宁", "companionship/shentinglan-tide", "su-foundation", "mirror"],
    ["苏婉宁", "peer-realms/su-golden-ready", "su-golden", "mirror"],
    ["苏婉宁", "peer-realms/su-nascent-ready", "su-nascent", "mirror"],
    ["俞枭", "peer-realms/xiao-foundation-broken", "xiao-foundation", "lines"],
    ["俞枭", "peer-realms/xiao-golden", "xiao-golden", "lines"],
    ["阙行舟", "peer-realms/que-nascent", "que-nascent", "star"],
    ["贺崇", "peer-realms/he-golden-ready", "he-golden", "moon"],
    ["顾沧遥", "peer-realms/gu-nascent", "gu-nascent", "bell"],
  ] as const) {
    const portrait = "/art/" + outfit + ".webp";
    expect(existsSync("public" + portrait)).toBe(true);
    expect(volumeStroke(name)).toBe(shape);
    expect(volumeRivalSheet(name, portrait)).toBe("/art/realm-duels/" + key + ".webp");
    if (outfit === "characters/raider")
      expect(volumeRivalSheet(name, "/art/characters/raider-attack.webp")).toBe(volumeRivalSheet(name, portrait));
    for (const move of moves) assets.add(volumeRivalSheet(name, portrait, move)!);
  }
  expect(assets.size).toBe(24);
  for (const path of assets) {
    const file = readFileSync("public" + path);
    expect(file.toString("ascii", 8, 16)).toBe("WEBPVP8X");
    expect(file[20]! & 16).toBe(16);
    expect([file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1]).toEqual([2048, 1024]);
  }
  expect(volumeRivalSheet("苏婉宁", "/art/peer-realms/su-nascent-tea.webp")).toBeUndefined();
  expect(volumeRivalSheet("秦照晚", "/art/peer-realms/su-golden-ready.webp")).toBeUndefined();
  expect(volumeRivalSheet("裴逐风", "/art/arena-peers/pei-golden-talk.webp")).toBeUndefined();
});
function field() {
  const s = createPlayerGame("江畔", "sword", 56231, "insightful", "male");
  s.second = freshSecond(s);
  return s;
}

it("主角结婴后，贺崇和阮芷的剑姿仍随他们自己的修为", () => {
  const s = field();
  s.realm = 3;
  s.month = 1800;
  s.high = freshHigh(s);
  const { people } = openHouses(s, (s.estate = newEstate()));
  const sheet = (name: string) => volumeRivalSheet(name, peerArt(s, name, "ready")!, "strike");
  expect(peerArt(s, "贺崇", "ready")).toContain("he-golden-ready");
  expect(sheet("贺崇")).toBe("/art/realm-duels/he-golden-open.webp");
  expect(peerArt(s, "阮芷", "ready")).toContain("ruan-golden-ready");
  expect(sheet("阮芷")).toBe("/art/realm-duels/ruan-golden.webp");
  people.he!.made = people.ruan!.made = s.month;
  expect(sheet("贺崇")).toBe("/art/returning-attire/he-open.webp");
  expect(peerArt(s, "阮芷", "ready")).toContain("ruan-nascent-ready");
  expect(sheet("阮芷")).toBe("/art/realm-duels/ruan-nascent.webp");
  expect(volumeRivalSheet("顾沧遥", "/art/peer-realms/gu-nascent.webp")).toBe("/art/realm-duels/gu-nascent.webp");
  expect(volumeRivalSheet("裴逐风", "/art/arena-peers/pei-foundation-step.webp")).toBe("/art/realm-duels/pei-foundation.webp");
});

it("各境人族交锋各有三势，暗招不显示转身、破绽或应对", () => {
  for (const [name, outfit, path, weapon] of [
    ["贺崇", "secret-pact/he-chong-combat", "duel-poses/he-chong-combat", /剑/],
    ["贺崇", "he-golden-ready", "realm-duels/he-golden", /剑/],
    ["贺崇", "he-nascent-ready", "returning-attire/he", /剑/],
    ["顾沧遥", "gu-golden", "realm-duels/gu-golden", /掌/],
    ["顾沧遥", "gu-nascent", "realm-duels/gu-nascent", /掌/],
    ["纪闻霜", "ji-nascent", "realm-duels/ji-nascent", /剑|霜刃/],
    ["沈渡虚", "shen-nascent", "realm-duels/shen-nascent", /印/],
    ["韩砺舟", "review-fixes/han-lizhou", "duel-poses/han-lizhou", /刀/],
  ] as const) {
    const portrait = "/art/" + (outfit.includes("/") ? outfit : "peer-realms/" + outfit) + ".webp";
    expect(rivalStudy(name, portrait)).toBeUndefined();
    expect(volumeRivalSheet(name, portrait)).toBe("/art/" + path + ".webp");
    for (const [i, move] of moves.entries()) {
      const file = "/art/" + path + ["", "-turn", "-open"][i] + ".webp";
      expect(volumeRivalSheet(name, portrait, move)).toBe(file);
      expect(rivalStudy(name, portrait, move)?.image).toBe(file);
      expect(existsSync("public" + file)).toBe(true);
      const signs = (hidden: boolean) => readSigns("human", move, hidden, undefined, undefined, undefined, undefined, name);
      expect(signs(false).tell).toMatch(weapon);
      expect(signs(true)).toEqual({ tell: "气机未明", reading: "气机未明" });
    }
  }
});

it("飞刀、剑灯和凝露盘在场上与招解共用本境动作，换人或境界不符不借衣", () => {
  for (const [name, outfit, file] of [
    ["罗砺", "luo-foundation", "luo-foundation"],
    ["阮芷", "ruan-golden-ready", "ruan-golden"],
    ["阮芷", "ruan-nascent-ready", "ruan-nascent"],
    ["叶问苓", "ye-golden", "ye-golden"],
  ] as const) {
    const portrait = "/art/peer-realms/" + outfit + ".webp";
    const sheet = "/art/realm-duels/" + file + ".webp";
    expect(existsSync("public" + sheet)).toBe(true);
    expect(rivalStudy(name, portrait)).toBeUndefined();
    for (const move of moves) {
      expect(volumeRivalSheet(name, portrait, move)).toBe(sheet);
      expect(rivalStudy(name, portrait, move)?.image).toBe(sheet);
    }
    expect(volumeRivalSheet("纪闻霜", portrait, "guard")).toBeUndefined();
  }
  expect(rivalStudy("顾沧遥", "/art/peer-realms/gu-nascent.webp", "strike")?.image).toBe("/art/realm-duels/gu-nascent-open.webp");
});

it("择路可先见兽，药庄随时节换景，雷蛟只在劫海龙脊现身", () => {
  const s = field();
  for (const id of ["estate", "snow", "frontier"])
    expect(existsSync("public" + glimpse(id))).toBe(true);
  expect(glimpse("")).toBeUndefined();
  s.second!.scene = "garden";
  for (const [month, room] of [[0, "gallery"], [4, "hall"], [7, "ginkgo"], [10, "gallery"]] as const) {
    s.month = month;
    const file = landscape(s, "estate-root-channel-v1");
    expect(file).toContain("estate-" + room);
    expect(existsSync("public" + file)).toBe(true);
  }
  expect(guardianFor("双岸雷潮")).toBeUndefined();
  const dragon = guardianFor("双岸雷潮", "spine");
  expect(dragon?.name).toBe("劫海雷蛟");
  for (const g of [dragon, ...["玄鳞螈", "霜角鹿", "衔月灵虺"].map(name => guardianFor(name))]) {
    expect(existsSync("public/art/" + g!.art + ".webp")).toBe(true);
    for (const move of moves)
      expect(readSigns("array", move, false, undefined, undefined, g).tell).toContain(g!.signs[move][1]);
  }
});
