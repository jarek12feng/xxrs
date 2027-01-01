import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { guardianFor } from "../src/combat/guardians";
import { readSigns } from "../src/combat/signs";
import { createPlayerGame } from "../src/core";
import { newEstate } from "../src/economy/holdings";
import { openHouses } from "../src/economy/peers/house";
import { freshHigh } from "../src/high-realms/state";
import { rivalStudy, volumeRivalSheet } from "../src/presentation/volume-rival";
import { peerArt } from "../src/second-volume/attire";
import { glimpse, landscape } from "../src/second-volume/landscape";
import { freshSecond } from "../src/second-volume/state";

const moves = ["guard", "discern", "strike"] as const;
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
  expect(sheet("贺崇")).toBeUndefined();
  expect(peerArt(s, "阮芷", "ready")).toContain("ruan-golden-ready");
  expect(sheet("阮芷")).toBe("/art/realm-duels/ruan-golden.webp");
  people.he!.made = people.ruan!.made = s.month;
  expect(sheet("贺崇")).toBe("/art/returning-attire/he-open.webp");
  expect(peerArt(s, "阮芷", "ready")).toContain("ruan-nascent-ready");
  expect(sheet("阮芷")).toBe("/art/realm-duels/ruan-nascent.webp");
  expect(volumeRivalSheet("顾沧遥", "/art/peer-realms/gu-nascent.webp")).toBeUndefined();
  expect(volumeRivalSheet("裴逐风", "/art/arena-peers/pei-foundation-step.webp")).toBeUndefined();
});

it("六套人族交锋各有三势，暗招不显示转身、破绽或应对", () => {
  for (const [name, outfit, path, weapon] of [
    ["贺崇", "secret-pact/he-chong-combat", "duel-poses/he-chong-combat", /剑/],
    ["贺崇", "he-nascent-ready", "returning-attire/he", /剑/],
    ["顾沧遥", "gu-golden", "realm-duels/gu-golden", /掌/],
    ["纪闻霜", "ji-nascent", "realm-duels/ji-nascent", /剑|霜刃/],
    ["沈渡虚", "shen-nascent", "realm-duels/shen-nascent", /印/],
    ["韩砺舟", "review-fixes/han-lizhou", "duel-poses/han-lizhou", /刀/],
  ] as const) {
    const portrait = "/art/" + (outfit.includes("/") ? outfit : "peer-realms/" + outfit) + ".webp";
    const diagram = ["顾沧遥", "纪闻霜", "沈渡虚"].includes(name);
    expect(rivalStudy(name, portrait)).toBeUndefined();
    expect(volumeRivalSheet(name, portrait)).toBe("/art/" + path + ".webp");
    for (const [i, move] of moves.entries()) {
      const file = "/art/" + path + ["", "-turn", "-open"][i] + ".webp";
      expect(volumeRivalSheet(name, portrait, move)).toBe(file);
      if (diagram) expect(rivalStudy(name, portrait, move)?.image).toBe(file);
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
  expect(rivalStudy("顾沧遥", "/art/peer-realms/gu-nascent.webp", "strike")).toBeUndefined();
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
