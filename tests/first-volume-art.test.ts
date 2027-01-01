import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { createPlayerGame } from "../src/core";
import { actions } from "../src/first-volume/actions";
import { begin } from "../src/first-volume/combat";
import { responses, rivals } from "../src/first-volume/encounters";
import { exchangeOptions } from "../src/first-volume/exchange";
import { setting } from "../src/first-volume/presentation";
import { volumeRivalSheet } from "../src/presentation/volume-rival";

function make() {
  const s = createPlayerGame("江畔", "sword", 56231, "insightful", "male");
  s.journey.main = "blade";
  return { s, v: s.qiJourney.volume!, frame: () => setting(s) };
}

it("三处历练、岩坡、巡廊与内台各有其地，守芝兽与系铃灵貂分开", () => {
  const { v, frame } = make();
  v.scene = "duel";
  for (const [foe, place] of [
    ["marten", "herb-trail"], ["guard", "knife-yard"], ["copper", "bronze-pass"],
    ["badger", "badger"], ["idol", "stone-gallery"], ["lord", "qingshi-inner-platform"],
    ["heron", "sect-medicine-court"],
  ] as const) {
    v.foe = foe;
    expect(frame().image).toContain(place);
    expect(existsSync("public" + frame().image)).toBe(true);
  }
  v.foe = "spider";
  v.flags.mature = true;
  expect(frame().image).toContain("spirit-field");
  expect(frame().actor).toContain("herb-marten");
  v.foe = "marten";
  expect(frame().actor).toContain("guest-duel/marten");
  expect(existsSync("public/art/guest-duel/marten-poses.webp")).toBe(true);
});

it("争匣时可见丹瓶，迟到只见空匣，追船后不再站回内府", () => {
  const { v, frame } = make();
  v.scene = "coffer";
  expect(frame()).toMatchObject({ who: "严策", actor: "", item: "/art/items/foundation-pill.webp" });
  expect(frame().image).toContain("sealed-cache");
  v.flags.late = true;
  expect(frame().item).toBe("");
  v.scene = "duel";
  v.foe = "race";
  expect(frame().image).toContain("ferry");
  v.flags.key = true;
  v.scene = "coffer";
  expect(frame().image).toContain("ferry");
  expect(frame().item).toContain("foundation-pill");
});

it("交锋取本人的招式，试刀与护炉用不同兵器", () => {
  const { v, frame } = make();
  v.scene = "duel";
  for (const [foe, sheet] of [
    ["pei", "peizhufeng"], ["smith", "peizhufeng"], ["rank", "peizhufeng"],
    ["gong", "gongyan"], ["banner", "gongyan"], ["duan", "duan-li"],
    ["guard", "ferry-guard"], ["heron", "foundation-guard"],
  ] as const) {
    v.foe = foe;
    const src = volumeRivalSheet(rivals[foe][0], frame().actor, frame().stance);
    expect(src).toBe("/art/duel-poses/" + sheet + ".webp");
    expect(existsSync("public" + src)).toBe(true);
  }
});

it("暗招的文字和姿势都不泄招，认得头两步后按公共战斗的预告显形", () => {
  const { s, v, frame } = make();
  begin(actions(s), "marten");
  for (const [i, move] of responses.entries()) {
    v.roll = 90 + i;
    delete v.flags.sawMarten;
    expect(frame().stance).toBeUndefined();
    expect(frame().speech).toContain("气机未明");
    expect(exchangeOptions(actions(s)).choices.every(row => row.concealed)).toBe(true);
    v.flags.sawMarten = true;
    expect(frame().stance).toBe(move);
    expect(frame().speech).toContain(rivals.marten[2].split("|")[i]);
    expect(exchangeOptions(actions(s)).choices.find(row => row.id === move)?.result.exchange.correct).toBe(true);
  }
  v.foe = "heron";
  v.turn = 1;
  expect(frame().stance).toBe("discern");
  expect(frame().speech).toContain("横剑护炉");
});
