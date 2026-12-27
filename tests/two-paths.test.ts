import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createGame, dispatch, validState, type Intent } from "../src/core";
import { actionSound } from "../src/action-sound";
import { audioUrl } from "../src/foundation-audio";
import { realmEffects, workEffects } from "../src/presentation/realm-effects";
import { nascentJourneyView } from "../src/nascent-journey/view";
import { teachEndingMoment } from "../src/nascent-journey/teach-ending-moment";
import { actionReceipt } from "../src/action-feedback";
import { gameAudioScene } from "../src/audio-scene";
import { dutyCase } from "../src/qi-cultivation/sect-service";
import { stormSound } from "../src/presentation/realm-effects";
import { encounter } from "../src/retreat-rift/encounter";
import { readSpring as spring, readBreath as breath } from "./read-thunder-routes";

for (const first of [true, false]) {
  const form = first ? "spring" : "breath";
  it(form + " 连续走完此生，结局沿用本人的器物和过门方法", () => {
    let s = first ? createGame("林知远","wood",277,"sturdy","male") : createGame("江望舒","wood",541,"insightful","male");
    const marks: number[] = [];
    for (const [i, cmd] of ((first ? spring : breath) as Intent[]).entries()) {
      const old = s;
      s = dispatch(old, { ...cmd, id: form + i });
      expect(s !== old && validState(s), form + i).toBe(true);
      if (cmd.type === "sectContest" && cmd.action.kind === "reward")
        expect(old.sectContest.results).toEqual(["win","win","win"]);
      if (s.realm > old.realm) {
        marks.push(s.month);
        const music = gameAudioScene(s, "", "", undefined, false, undefined, true);
        expect(music.music).toBe(["return","grand-ocean","grand-realm"][s.realm-1]);
      }
      if (first && old.realm === 1 && s.realm === 2) {
        for (const duty of ["herbs","watch","copy"] as const) {
          const enter = {type:"duty",duty} as const;
          const ready = duty === "herbs"
            ? dispatch(s,{type:"advance",activity:"gather",months:1,id:"gather-dew"})
            : s;
          if (duty === "herbs") expect(dispatch(s,{...enter,id:"missing-dew"})).toBe(s);
          let job = dispatch(ready, {...enter,id:"enter"});
          expect(actionReceipt(ready, job, enter)?.sceneLocal).toBe(true);
          expect(job.herbs).toBe(ready.herbs);
          if (duty === "herbs") expect(job.materials!.golden).toBe(ready.materials!.golden-3);
          expect(gameAudioScene(job, "", "", "qi").music).toBe(
            {herbs:"herb-lamplight",watch:"frontier",copy:"mystery"}[duty]);
          const cues = new Set([actionSound(ready,job,enter)]);
          for (let turn=0; turn<3; turn++) {
            const pressure = job.qiJourney.cultivation.work!.pressure;
            const answer = dutyCase(job.realm,duty,pressure).answer;
            const move: Intent = {type:"qiJourney", action:`cultivation:${answer}`};
            const next = dispatch(job,{...move,id:"step"+turn});
            expect(validState(next)).toBe(true);
            cues.add(actionSound(job,next,move));
            job=next;
          }
          expect(job.journey.duties).toBe(s.journey.duties+1);
          expect(job.stones-ready.stones).toBe({watch:1800,herbs:3000,copy:2100}[duty]);
          expect(cues.size).toBeGreaterThanOrEqual(3);
          for(const cue of cues)expect(audioUrl(cue)).toContain("/realm-actions-v1/");
        }
      }
      if (cmd.type === "advance" && cmd.activity === "work" && old.realm)
        expect(actionSound(old,s,cmd)).toBe(workEffects[old.realm-1]);
      if (cmd.type === "advance" && cmd.activity === "cultivate" && old.realm)
        expect(s.log[0]!.text).not.toContain("属性未变");
      if (cmd.type === "nascentJourney" && cmd.action.kind === "sweepSnowPass") {
        expect(JSON.stringify(nascentJourneyView(old))).toContain("以长春诀");
        expect(s.log[0]!.text).toContain("青藤");
      }
    }
    expect(s.daoLineage?.form).toBe(form);
    expect(s.journey.equipped).toBe("vial");
    expect(s.nascentJourney.ending.legacy.witnessed).toBe(true);
    if (first) {
      expect(marks.slice(1)).toEqual([1549,3894]);

      expect(s.nascentSoul.office).toBe("accepted");
      expect(s.nascentJourney.people).toMatchObject({ trail:"exchanged", challenge:"won" });
      expect(s.nascentJourney.ending.outcome).toBe("stay");
      expect(s.log[0]!.text).toContain("瓶口");
      expect(s.month).toBe(8786);
    } else {
      // 炼气先多做四月短工筹药钱，后续吐纳补足进境多用一月。
      expect(marks).toEqual([418,1399,4018]);
      expect(s.nascentJourney.people?.skiff).toBe("returned");
      expect(s.nascentJourney.ending).toMatchObject({outcome:"teach",legacy:{recipient:"archive"}});
      expect(teachEndingMoment(s.nascentJourney)?.line).toContain("余息");
      expect(s.log[0]!.text).toContain("余息");
      expect(s.month).toBe(9637);
    }
  }, 15000);
}

it("各境阵务与劫云战场音效可独立载入", () => {
  for (const cue of realmEffects) {
    const bytes = readFileSync("public" + audioUrl(cue));
    expect(bytes.subarray(0,4).toString()).toBe("OggS");
    expect(bytes.length).toBeGreaterThan(4096);
  }
});


it("天印与雷蛟按来势配音，守招与破招有别", () => {
  const seal = encounter(3,1,0), wyrm = encounter(3,2,0);
  expect(stormSound(seal.image,"guard")).toBe("thunder-seal");
  expect(stormSound(wyrm.image,"guard")).toBe("storm-wyrm");
  for(const enemy of [seal,wyrm]){
    expect(new Set((["guard","discern","strike"] as const).map(m=>stormSound(enemy.image,m))).size).toBe(3);
    expect(readFileSync("public/art/"+enemy.image+".webp").subarray(8,12).toString()).toBe("WEBP");
  }
});
