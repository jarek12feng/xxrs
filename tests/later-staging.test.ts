import { expect, it } from "vitest";
import { createPlayerGame } from "../src/core";
import { freshSecond } from "../src/second-volume/state";
import { sceneFigure } from "../src/second-volume/attire";
import { fieldTreasures } from "../src/second-volume/field-treasures";
import { exchangeMotion, fieldGesture } from "../src/second-volume/staging";

it("传承预演三脉，照玄玉简可依旧事换简或争简", () => {
  const s = createPlayerGame("江畔", "sword", 7142, "insightful", "male");
  const v = s.second = freshSecond(s);
  v.scene = "inherit";
  expect(fieldTreasures(s).map(site => site[0])).toEqual(["blade","spring","breath"]);
  expect(fieldGesture("inherit","spring")).toBe("spring");
  expect(fieldGesture("inherit","")).toBe("settle");
  v.scene = "pact";
  const jade = fieldTreasures(s)[0]!;
  expect([jade[0], ...jade[5]!]).toEqual(["yield","trade","defend","steal","leave"]);
  expect(fieldGesture("question","blade")).toBe("guard");
  expect(fieldGesture("pact","yield")).toBe("guard");
  expect(fieldGesture("stele","raceMap")).toBe("settle");
  expect(fieldGesture("windLetter","")).toBe("idle");
  expect(fieldGesture("windLetter","openLetter")).toBe("awaken");
  expect(fieldGesture("keys","grow")).toBe("meditate");
  expect(fieldGesture("oldBlade","handSword")).toBe("guard");
  expect(fieldGesture("onePlace","")).toBe("meditate");
});

it("裴逐风登台出剑时保持筑基衣冠", () => {
  const s = createPlayerGame("江畔", "sword", 7142, "insightful", "male");
  s.second = freshSecond(s);
  s.second.scene = "ring";
  s.second.duel = { foe:"pei" } as NonNullable<typeof s.second.duel>;
  expect(sceneFigure(s,"裴逐风")).toEqual({src:"/art/arena-peers/pei-foundation-step.webp",mirror:false});
});

it("只在同一对手新落招时呈现动作，切目标或重置不重播", () => {
  const before = { source:"guard",turn:1,hp:600,enemy:420,effect:"guard" };
  const after = {...before, turn:2, hp:515,enemy:201,effect:"strike"};
  expect(exchangeMotion(before,after,false)).toBe("strike");
  expect(exchangeMotion(before,after,true)).toBe("recoil");
  expect(exchangeMotion(before,{...after,hp:600},true)).toBe("miss");
  for (const old of [undefined,after,{...before,source:"another"}])
    expect(exchangeMotion(old,after,false)).toBe("");
  expect(exchangeMotion(before,{...after,effect:""},false)).toBe("");
});
