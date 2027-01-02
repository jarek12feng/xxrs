import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { createPlayerGame } from "../src/core";
import { setting } from "../src/first-volume/presentation";
import { fieldPose } from "../src/first-volume/staging";
import { freshSecond } from "../src/second-volume/state";
import { sceneFigure } from "../src/second-volume/attire";
import { headName, luRetires } from "../src/household/head";

function game() {
  return createPlayerGame("江畔", "sword", 56231, "insightful", "male");
}

it("灯下、押车的故人朝左说话，交手时转用本人的起手式", () => {
  const s = game(),
    v = s.qiJourney.volume!;
  for (const [scene, foe, name] of [
    ["lamp", "pei", "peizhufeng"],
    ["cart", "gong", "gongyan"],
  ] as const) {
    v.scene = scene;
    expect(setting(s)).toMatchObject({
      actor: `/art/arena-peers/${name}-talk.webp`,
      mirror: false,
    });
    v.scene = "duel";
    v.foe = foe;
    expect(setting(s)).toMatchObject({
      actor: `/art/arena-peers/${name}-step.webp`,
      mirror: false,
    });
  }
  v.scene = "cross";
  expect(setting(s)).toMatchObject({
    actor: "/art/arena-peers/gongyan-step.webp",
    mirror: false,
  });
});

it("重回听松台，裴逐风肯出第三剑时才伸手接剑", () => {
  const s = game();
  const v = s.qiJourney.volume!;
  v.scene = "land";
  const pose = () => fieldPose(v, "pei");
  expect(pose()).toBe("guard");
  expect(setting(s, "pei").actor).toBe("/art/duel-poses/peizhufeng.webp");
  v.flags.betray = true;
  expect(pose()).toBe("idle");
  expect(setting(s, "pei").actor).toBe("/art/arena-peers/peizhufeng-talk.webp");
  expect(fieldPose(v)).toBe("idle");
});

it("首飞择路和旧档归山都在有落脚处的山道，不能把御剑立绘留在空中", () => {
  const s = game(), v = s.qiJourney.volume!;
  for (const stage of ["flight", "land"] as const) {
    v.scene = stage;
    expect(fieldPose(v)).toBe("idle");
    expect(setting(s).image).not.toContain("realm-cinema/ridge");
    expect(setting(s).speech).toMatch(/石阶|落脚|落在|落地|收剑/);
  }
  expect(setting(s, "home").image).toContain("sect-medicine-court");
});

it("严策从泉边、抢丹到药畦持同一柄剑，与封府的祝庭分开", () => {
  const s = game(),
    v = s.qiJourney.volume!;
  const src = "/art/sect-contest/shen-li-v1.webp";
  s.month = v.economy.valley = 77;
  v.scene = "spring";
  expect(setting(s)).toMatchObject({ actor: src, mirror: false });
  v.scene = "duel";
  for (const foe of ["yan", "race"] as const) {
    v.foe = foe;
    expect(setting(s)).toMatchObject({ actor: src, mirror: false });
  }
  s.second = freshSecond(s);
  expect(sceneFigure(s, "严策")).toEqual({ src, mirror: false });
  expect(sceneFigure(s, "祝庭")).toEqual({
    src: "/art/review-fixes/chengyuan-envoy-v1.webp",
    mirror: false,
  });
});

it("已筑基的裴逐风在雪岭和诸宗擂台不换回炼气装", () => {
  const s = game(),
    b = s.qiJourney.volume!;
  b.economy.north = "pei";
  b.economy.ready = 240;
  b.flags.paid = true;
  b.scene = "land";
  s.month = 251;
  expect(setting(s, "pei").actor).toContain("duel-poses/peizhufeng");
  s.month++;
  expect(setting(s, "pei")).toMatchObject({
    actor: "/art/arena-peers/pei-foundation-step.webp", mirror: false, speech: expect.stringContaining("剑谱"),
  });
  const v = (s.second = freshSecond(s));
  s.month = 251;
  expect(sceneFigure(s, "裴逐风")?.src).toContain("peizhufeng-talk");
  s.month++;
  for (const scene of ["snow", "fourth", "meet", "ring"] as const) {
    v.scene = scene;
    expect(sceneFigure(s, "裴逐风")).toEqual({
      src: scene === "fourth" ? "/art/arena-peers/pei-foundation-talk.webp" : "/art/arena-peers/pei-foundation-idle.webp",
      mirror: false,
    });
  }
});

it("采药女修与天关青衣人各自对着来者，立绘不混用", () => {
  const s = game();
  for (const [name, path, mirror] of [
    ["柳知微", "scene-people/cen-ji-standing-v1", true],
    ["青衣人", "sect-contest/wen-xu-v1", false],
  ] as const) {
    const src = `/art/${path}.webp`;
    expect(sceneFigure(s, name)).toEqual({ src, mirror });
    expect(existsSync("public" + src)).toBe(true);
  }
});

it("青岳交印前后各有其人，继任掌门不用百药谷老妪的执杖图", () => {
  const s = game();
  s.month = luRetires - 1;
  const elder = sceneFigure(s, headName(s));
  s.month++;
  const successor = sceneFigure(s, headName(s));
  expect(elder?.src).toContain("duty-envoy");
  expect(successor?.src).toContain("hengxuan-envoy");
  expect(successor?.src).not.toBe(sceneFigure(s, "执旗修士")?.src);
  for (const person of [elder, successor]) {
    expect(person?.mirror).toBe(true);
    expect(existsSync("public" + person?.src)).toBe(true);
  }
});
