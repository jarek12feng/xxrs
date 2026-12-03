import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { lifeReview } from "../src/life-review";
import { endingReview, legacyError, legacyView, resolveLegacy, validLegacy } from "../src/nascent-journey/ending-legacy";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import locks from "../docs/nascent-completion-20261120/normal-locks-4756.json";
import beacon from "../docs/nascent-completion-20261120/normal-beacon-complete.json";

let sequence=0;
function walk(s:State,...moves:NascentJourneyMove[]) {
  for (const kind of moves) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    const next = dispatch(s,{id:`end:${sequence++}:${s.month}:${kind}`,type:"nascentJourney",action:{kind}});
    expect(next,kind).not.toBe(s);
    expect(validState(next),kind).toBe(true);
    s=next;
  }
  return s;
}
describe.each([[lamp,"药庄的分水板"],[locks,"接舟岸的双闸水尺"],[beacon,"天炉碑阴的归锚副刻"]] as const)("$1 的人界行卷",(save,object)=>{
  function ferry() {
    const start=migrateSave(save);
    return start.nascentJourney.location==="pass" ? walk(start,"returnHome","visitFerry") : walk(start,"returnFerry");
  }
  it("正式留界仍可巡游，但不可再叩门",()=>{
    const stayed=walk(ferry(),"returnHome","leaveChronicle");
    expect(stayed.status).toBe("alive");
    expect(endingReview(stayed).records.join("")).toContain(object);
    const traveled=walk(stayed,"visitFerry","visitGate");
    expect(nascentJourneyQuote(traveled,"startKnock").error).toBeTruthy();
    expect(endingReview(migrateSave(traveled))).toEqual(endingReview(stayed));
  });
  it("失误后选定收卷人，后辈实际用出最低一关的补法",()=>{
    const failed=walk(ferry(),"visitGate","startKnock","splitRush","abandonTrace","guardRecall","abandonTrace","anchorGlare","abandonTrace");
    expect(failed.nascentJourney.ending.outcome).toBe("teach");
    if (failed.nascentJourney.ending.snapshot?.projectAnchor) {
      expect(failed.nascentJourney.note).toContain("直追门心的强光");
      expect(endingReview(failed).records.join("")).toContain("直追门心的强光");
    }
    const taught=walk(failed,"teachEstate","seeTeaching");
    const idx=failed.nascentJourney.ending.rounds.map(r=>r.score);
    const mark=failed.nascentJourney.ending.snapshot?.projectAnchor;
    expect(endingReview(taught).body).toContain(mark==="mirror" ? "图背" : mark ? "白根" : ["薄纹","婴影","背刻暗标"][idx.indexOf(Math.min(...idx))]);
    expect(lifeReview(taught).records.join("")).toContain("晴川药庄");
    expect(taught.status).toBe("complete");
    expect(migrateSave(taught)).toEqual(taught);
    expect(dispatch(taught,{type:"advance",activity:"work",months:1,id:"after-last-page"})).toBe(taught);
  });
  it("独自踏上天外，在人界收得实证而来的药囊",()=>{
    const passed=walk(ferry(),"visitGate","startKnock","splitSeam","guardRecall","anchorReverse");
    expect(passed.nascentJourney.ending.outcome).toBe("ascend");
    expect(nascentJourneyQuote(passed,"sendRoot").error).toBeTruthy();
    const landed=walk(passed,"landBeyond");
    expect(legacyView(landed).description).toContain("回舟正待开航");
    const sealed=walk(landed,"sendRoot","receiveSkyReply");
    expect(sealed.month).toBe(passed.month);
    expect(lifeReview(sealed).records.join("")).toContain("界瘴褪色的根须药囊");
    expect(endingReview(sealed).body).toContain("根须");
    expect(endingReview(sealed).records.join("")).toContain(object);
    expect(sealed.nascentJourney.ending.legacy.companion).not.toBe("joined");
    expect(sealed.status).toBe("complete");
    expect(migrateSave(sealed)).toEqual(sealed);
  });
});

it("旧版已出航、未回到接舟桩的存档可以照原航记靠岸",()=>{
  const s=migrateSave(locks), j=s.nascentJourney, l=j.ending.legacy;
  s.goldenStory.companionGoldenAt=2200; s.goldenStory.companionConfirmedAt=2205; s.goldenStory.companionLetters.push(4);
  s.goldenStory.reunion.stage="departed";
  j.location="trialBank";
  l.pilot="sailed";
  expect(legacyError(s,"meetSuPilot")).toBe("");
  resolveLegacy(s,"meetSuPilot");
  j.location="home";
  expect(legacyError(s,"agreeSuTogether")).toBeTruthy();
  s.nascentSoul.ceremony="renewed";
  expect(legacyError(s,"agreeSuTogether")).toBe("");
  resolveLegacy(s,"agreeSuTogether");
  expect(l.pact).toBe("together");
  expect(legacyError(s,"agreeSuMap")).toBeTruthy();
  l.pilot="none";
  expect(validLegacy(j,s)).toBe(false);
});
