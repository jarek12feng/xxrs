import { describe, it, expect } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { ridgeAxleMark, ridgeSurveyReading } from "../src/nascent-journey/ridge-survey";
import middle from "../docs/nascent-journey-20261120/normal-month3853.json";
import monument from "../docs/nascent-completion-20261120/normal-lamp-complete.json";

function act(s:State,...moves:NascentJourneyMove[]) {
  for (const kind of moves) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    const next=dispatch(s,{type:"nascentJourney",action:{kind},id:`青嶂-${s.seen.length}-${s.month}-${kind}`});
    expect(next,kind).not.toBe(s);
    expect(validState(next),kind).toBe(true);
    s=migrateSave(next);
  }
  return s;
}
const fromHome=()=>act(migrateSave(middle),"visitPass","shelterCart","partWind");

describe("青嶂的量水与试车",()=>{
  it("探到桥面已断，放木浮、照平旧尺、合三段走向，空车实过才留渡线",()=>{
    let s=fromHome();
    const start=s.month;
    s=act(s,"learnBackwater","probeRidgeSpan","castRidgeFloats","alignRidgeRule");
    expect(s.month).toBe(start);
    const t=s.nascentJourney.voyage;
    expect(t.backwater).toBe(false);
    expect(t.ridgeSurvey?.turn).toBe("south");
    expect(ridgeSurveyReading(s.nascentJourney,"castRidgeFloats")).toContain("到南桩后才弯回");
    expect(ridgeSurveyReading(s.nascentJourney,"alignRidgeRule")).toContain("南桩背面新痕");
    s=act(s,"driveRidgeSouth");
    expect(s.nascentJourney.voyage).toMatchObject({backwater:true,ridgeSurvey:{crossed:true}});
    expect(nascentJourneyQuote(s,"driveRidgeSouth").error).toBeTruthy();
  });
  it("认错桩或把旧桥影当桥面都会磕断轴；待过真实一月，不重复收工期",()=>{
    const base=act(fromHome(),"learnBackwater");
    const broken=act(base,"driveRidgeMiddle","castRidgeFloats");
    expect(ridgeAxleMark(broken)).toContain('急水撞上梭身');
    expect(broken.nascentJourney.voyage.backwater).toBe(false);
    expect(nascentJourneyQuote(broken,"driveRidgeSouth").error).toBeTruthy();
    expect(nascentJourneyQuote(broken,"mendRidgeAxle").months).toBe(1);
    const repaired=act(broken,"mendRidgeAxle","driveRidgeSouth");
    expect(repaired.month).toBe(base.month+1);
    const revisit=act(base,"driveRidgeSpan","returnHome","visitPass");
    expect(ridgeAxleMark(revisit)).toContain('桥影底下的阵纹早已断裂');
    expect(nascentJourneyQuote(revisit,"mendRidgeAxle").months).toBe(0);
    const done=act(revisit,"mendRidgeAxle","driveRidgeSouth");
    expect(done.month).toBe(revisit.month);
    const invalid=structuredClone(broken);
    invalid.nascentJourney.voyage.ridgeSurvey!.axleAt=invalid.month+1;
    expect(validState(invalid)).toBe(false);
  });
  it("早年的赶车人口传仍有效，不凭口传补造试车、备用锚；可再来亲测",()=>{
    const s=fromHome();
    s.nascentJourney.voyage.backwater=true;
    expect(validState(s)).toBe(true);
    const noted=act(s,"learnBackwater");
    expect(noted.nascentJourney.voyage).toMatchObject({backwater:true,ridgeSurvey:{crossed:false}});
    expect(noted.nascentJourney.voyage.ridgeAnchor).toBeUndefined();
    expect(act(noted,"driveRidgeSouth").nascentJourney.voyage.ridgeSurvey?.crossed).toBe(true);
  });
  it("v79 保留旧渡法，但不能夹带新勘桥、锚位或尺艇处置",()=>{
    const current=act(fromHome(),"learnBackwater");
    const old=structuredClone(current);
    delete old.nascentJourney.voyage.ridgeSurvey;
    const legacy={...old,version:79};
    expect(migrateSave(legacy).nascentJourney.voyage.ridgeSurvey).toBeUndefined();
    expect(()=>migrateSave({...current,version:79})).toThrow();
    const fakeAnchor=structuredClone(legacy);
    fakeAnchor.nascentJourney.voyage.ridgeAnchor="kept";
    expect(()=>migrateSave(fakeAnchor)).toThrow();
    const fakeBoat=structuredClone(legacy);
    fakeBoat.nascentJourney.gate.ridgeSkiff="cutLoose";
    expect(()=>migrateSave(fakeBoat)).toThrow();
  });
  it("以前未在中期护车的圆满人物仍可自雪廊来到旧桥",()=>{
    const s=migrateSave(monument);
    s.nascentJourney.pass={sheltered:false,cleared:false};
    s.nascentJourney.voyage.backwater=false;
    expect(s.nascentJourney.location).toBe("pass");
    expect(s.nascentJourney.pilgrimage.pass).toBe(true);
    const j=act(s,"learnBackwater","driveRidgeSouth").nascentJourney;
    expect(j.voyage.ridgeSurvey?.crossed).toBe(true);
    expect(j.voyage.ridgeAnchor).toBeUndefined();
  });
});
