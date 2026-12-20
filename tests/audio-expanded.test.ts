import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { createCultivator } from "../tools/cultivator-fixture";
import { gameAudioScene } from "../src/audio-scene";
import { actionSound, breakthroughMusic } from "../src/action-sound";
import { journeySound } from "../src/journey-sound";
import { audioUrl } from "../src/foundation-audio";
import type { Intent } from "../src/core";

const fresh = () => createCultivator("听潮", "wood", 42);
it("uses the visible late-game place, clears old locations on cultivation and death", () => {
  const s = fresh();
  s.realm = 2;
  s.foundationJourney.location = "snow";
  s.outerSea.location = "ruins";
  expect(gameAudioScene(s, "", "山居", "sea")).toEqual({
    music: "hollow-stone",
    ambient: "waterside",
  });
  expect(gameAudioScene(s, "", "山居").music).toBe("vista");
  s.lizhao.location = "chamber";
  expect(gameAudioScene(s, "", "山居", "lizhao").music).toBe("lamps");
  s.lizhao.location = "inner";
  expect(gameAudioScene(s, "", "山居", "lizhao").music).toBe("sealed-depths");
  s.realm = 3;
  expect(gameAudioScene(s, "", "山居", "nascent").music).toBe("vista");
  s.status = "dead";
  expect(gameAudioScene(s, "", "山居", "nascent").music).toBe("last-lamp");
  expect(gameAudioScene(null, "", "山居", "lizhao").music).toBe("grand-theme");
});
it("云壁山门听乘风，初越云壁后在石台听沧海，切回洞府或会面后返山不重播", () => {
  const s = fresh();
  s.realm = 1;
  expect(gameAudioScene(s, "", "", "golden").music).toBe("vista");
  s.realm = 2;
  expect(gameAudioScene(s, "", "", "golden").music).toBe("grand-flight");
  s.goldenCore.farShore = true;
  expect(gameAudioScene(s, "", "", "sea")).toEqual({ music: "grand-ocean", ambient: "open-sea" });
  expect(gameAudioScene(s, "", "").music).toBe("vista");
  s.outerSea.met = true;
  expect(gameAudioScene(s, "", "", "sea").music).toBe("vista");
});
it("归潮秘境进入深殿才展开遗迹主题，交手时让给战曲", () => {
  const s = fresh();
  s.realm = 2;
  s.conclave.location = "vault";
  const scene = () => gameAudioScene(s, "", "", "conclave");
  expect(scene().music).toBe("hollow-stone");
  s.conclave.depth = 1;
  expect(scene()).toEqual({ music: "grand-ruins", ambient: "waterside" });
  s.conclave.duel = { kind: "vault", index: 1, hp: 40, enemy: 20, turn: 0, effect: "", effort: null };
  expect(scene().music).toBe("iron-pass");
  s.conclave.duel = null;
  s.conclave.location = "court";
  expect(scene().music).not.toBe("grand-ruins");
});
it("late-game combat interrupts exploration; withdrawal restores the place", () => {
  const s = fresh();
  s.realm = 2;
  s.outerSea.location = "ruins";
  s.outerSea.duel = { depth: 1, hp: 10, enemy: 10, turn: 0, effect: "" };
  expect(gameAudioScene(s, "", "山居", "sea").music).toBe("crossing-blades");
  const before = structuredClone(s);
  s.outerSea.duel = null;
  expect(gameAudioScene(s, "", "山居", "sea").music).toBe("hollow-stone");
  expect(
    actionSound(before, s, { type: "outerSea", action: { kind: "withdraw" } }),
  ).toBe("rest");
  expect(
    actionSound(before, s, {
      type: "outerSea",
      action: { kind: "move", move: "guard" },
    }),
  ).toBe("failure");
  s.outerSea.cleared = 1;
  expect(
    actionSound(before, s, {
      type: "outerSea",
      action: { kind: "move", move: "guard" },
    }),
  ).toBe("victory");
});
it("earned learning, medicine and rescue sound once; identical reloads do not celebrate", () => {
  const a = fresh();
  const cases: [Intent, (s: typeof a) => void, string][] = [
    [
      { type: "outerSea", action: { kind: "attune" } },
      (s) => {
        s.outerSea.attuned = true;
      },
      "upgrade",
    ],
    [
      { type: "goldenStory", action: { kind: "practice", move: "confirm" } },
      (s) => {
        s.goldenStory.teachings.push("spirit");
      },
      "ward-learn",
    ],
    [
      { type: "lizhao", action: { kind: "verify" } },
      (s) => {
        s.lizhao.recipeVerified = true;
      },
      "ward-test",
    ],
    [
      {
        type: "nascentSoul",
        action: { kind: "brew", method: "self", fire: "steady" },
      },
      (s) => {
        s.nascentSoul.pills = 1;
      },
      "medicine",
    ],
    [
      { type: "nascentSoul", action: { kind: "crossing", move: "advance" } },
      (s) => {
        s.nascentSoul.ability = "done";
      },
      "rescue-clear",
    ],
  ];
  for (const [intent, change, cue] of cases) {
    const b = structuredClone(a);
    change(b);
    expect(actionSound(a, b, intent)).toBe(cue);
    expect(journeySound(b, structuredClone(b), intent)).toBeNull();
  }
});
it("separates failed assay and practice from success, and death overrides all rewards", () => {
  const a = fresh(),
    b = structuredClone(a);
  b.lizhao.assay.mistakes++;
  expect(
    actionSound(a, b, {
      type: "lizhao",
      action: { kind: "assay", move: "bind" },
    }),
  ).toBe("failure");
  b.status = "dead";
  b.outerSea.cleared = 1;
  expect(
    actionSound(a, b, {
      type: "outerSea",
      action: { kind: "move", move: "guard" },
    }),
  ).toBe("death");
});
it("nascent advancement has its own original non-silent score and accent", () => {
  const a = fresh();
  a.realm = 2;
  const b = structuredClone(a);
  b.realm = 3;
  expect(breakthroughMusic(a, b)).toBe("nascent-rise");
  expect(
    actionSound(a, b, {
      type: "nascentSoul",
      action: { kind: "step", move: "unite" },
    }),
  ).toBe("nascent-breakthrough");
  for (const cue of ["nascent-rise", "nascent-breakthrough"]) {
    const path = `public${audioUrl(cue)}`;
    expect(existsSync(path)).toBe(true);
    expect(readFileSync(path).toString("ascii", 0, 4)).toBe("OggS");
    // The shipped file is compressed; its PCM master keeps the level guarantee.
    const wav = readFileSync(
      path.replace("public/audio/", "audio-masters/").replace(/\.ogg$/, ".wav"),
    );
    expect(wav.toString("ascii", 0, 4)).toBe("RIFF");
    let peak = 0;
    for (let i = 44; i + 1 < wav.length; i += 2)
      peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
    expect(peak).toBeGreaterThan(1000);
    expect(peak).toBeLessThan(30000);
  }
});

it("distinguishes earned artifact growth from spirit injury and repeated results", () => {
  const a=fresh();
  const cases:[Intent,(s:typeof a)=>void,string][]=[
    [{type:"artifactGrowth",action:{kind:"attune"}},s=>{s.itemGrowth.golden.blade="attuned";},"upgrade"],
    [{type:"itemGrowth",action:{kind:"reforge",relic:"sword"}},s=>{s.itemGrowth.reforged.sword=true;},"upgrade"],
    [{type:"spirit",action:{kind:"study"}},s=>{s.spirit.manual="learned";},"upgrade"],
    [{type:"spirit",action:{kind:"move",move:"reach"}},s=>{s.spirit.trauma=1;},"hurt"],
  ];
  for(const [intent,change,cue] of cases){
    const b=structuredClone(a);change(b);
    expect(actionSound(a,b,intent)).toBe(cue);
    expect(journeySound(b,structuredClone(b),intent)).toBeNull();
  }
});

it("tolerates the previous rendered chapter during advancement before Vue updates it", () => {
  const s=fresh();s.realm=2;
  expect(gameAudioScene(s,"","山居","foundation").music).toBe("vista");
});

it('礼庭到古渡保留同曲，环境声随实际场景改变，返回洞府不沿用渡口',()=>{
 const s=fresh();
 s.realm=3;s.nascentSoul.emerged=true;
 expect(gameAudioScene(s,'','山居','nascent')).toEqual({music:'vista',ambient:'wind-chimes'});
 s.nascentSoul.ability='surveyed';
 expect(gameAudioScene(s,'','山居','nascent')).toEqual({music:'vista',ambient:'waterside'});
 expect(gameAudioScene(s,'','山居').ambient).not.toBe('waterside');
});
