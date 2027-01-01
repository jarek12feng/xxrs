import { expect, it } from "vitest";
import { createPlayerGame } from "../src/core";
import { gameAudioScene } from "../src/audio-scene";
import { volumeEffect } from "../src/presentation/volume-effect";
import { freshSecond } from "../src/second-volume/state";
import { freshHigh } from "../src/high-realms/state";

function start() {
  return createPlayerGame("江畔","wood",7142,"insightful","male");
}

it("梨园的取纸和翻信轻于普通翻页",()=>{
  const s=start();
  s.qiJourney.volume!.cue="cloth-lift";
  const gain=(id:string)=>volumeEffect(s,s,id,undefined,false)!.gain;
  for(const id of ["road-orchPaper","road-orchTurn"]) expect(gain(id)).toBeLessThan(gain("road-brookMap"));
});

it("药市、险弯和丹炉有各自的声场，失手保留败意",()=>{
  const s=start(), v=s.qiJourney.volume!;
  v.scene="cart";
  expect(gameAudioScene(s,"","")).toEqual({music:"cart-bells",ambient:"market-hum"});
  v.scene="cross";
  expect(gameAudioScene(s,"","")).toEqual({music:"iron-pass",ambient:"mountain-wind"});
  v.scene="heat";
  expect(gameAudioScene(s,"","").music).toBe("herb-lamplight");
  v.cue="failure";
  expect(gameAudioScene(s,"","").music).toBe("parting");
});

it("井室、渡头和天门跟随现地，斗法不叠日常环境声",()=>{
  const s=start();
  s.qiJourney.volume!.scene="done";
  s.realm=1;
  const v=s.second=freshSecond(s);
  v.scene="inherit";
  expect(gameAudioScene(s,"","").ambient).toBe("waterside");
  s.realm=2;
  const h=s.high=freshHigh(s);
  h.scene="question";
  expect(gameAudioScene(s,"","").ambient).toBe("waterside");
  h.scene="cross";
  h.marks.push("proof");
  expect(gameAudioScene(s,"","").music).toBe("last-manuscript");
  s.realm=3;
  h.scene="windLetter";
  expect(gameAudioScene(s,"","")).toEqual({music:"crooked-stroke",ambient:"mountain-wind"});
  h.scene="beyond";
  h.marks.push("loneStep");
  expect(gameAudioScene(s,"","")).toEqual({music:"parting",ambient:"mountain-wind"});
  h.scene="mark";
  h.duel={source:"mark"} as NonNullable<typeof h.duel>;
  expect(gameAudioScene(s,"","")).toEqual({music:"heavens-close",ambient:null});
});

it("同为轻反馈，按实际动作分辨笔墨、灯、剑与纸，不能盖过失手",()=>{
  const s=start();
  const v=s.qiJourney.volume!;
  v.scene="notes"; v.cue="minor-settle";
  const cue=(id:string)=>volumeEffect(s,s,id,undefined,false)?.cue;
  expect(cue("copy")).toBe("map-brush");
  v.scene="done";
  s.second=freshSecond(s);
  const h=s.high=freshHigh(s);
  h.scene="question";
  expect(cue("proof")).toBe("manuscript-fold");
  expect(cue("copyInk")).toBe("map-brush");
  expect(cue("blade")).toBe("blade-ring");
  h.scene="windLetter";
  expect(cue("openLetter")).toBe("heir-page");
  h.scene="crossing";
  expect(cue("lendLamp")).toBe("lamp-align");
  v.cue="failure";
  expect(cue("lendLamp")).toBe("failure");
});

it("首卷自动仍按整拍落招，传承随本次所选功法发声",()=>{
  const s=start(), v=s.qiJourney.volume!;
  v.scene="duel"; v.turn=2; v.cue="guard";
  expect(volumeEffect(s,s,"auto",undefined,true)?.cue).toBe("guard");
  v.scene="done";
  s.second=freshSecond(s);
  s.second.scene="inherit";
  const n=structuredClone(s);
  n.second!.scene="trial";
  n.qiJourney.volume!.cue="routine-cultivate";
  const play=(id:string)=>volumeEffect(s,n,id,undefined,false)?.cue;
  expect(["blade","spring","breath"].map(play)).toEqual(["edge-flight","vine-return","mirror-breath"]);
  expect(play("sit")).toBe("routine-cultivate");
});
