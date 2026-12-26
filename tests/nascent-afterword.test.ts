import { expect,it } from "vitest";
import { dispatch,migrateSave,validState } from "../src/core";
import { afterReading } from "../src/nascent-journey/su-afterword";
import { nascentJourneyQuote,type NascentJourneyMove } from "../src/nascent-journey/rules";
import desk from "../docs/su-voyage-20261120/joined-at-desk.json";
import missed from "../docs/nascent-final-audit-20261120/guard-missed.json";
import school from "../docs/nascent-final-audit-20261120/school.json";
import fleet from "../docs/nascent-final-audit-20261120/fleet.json";

it("留界后到约好的药驿还能接远测舟；低灯认错，人和舟不会凭空靠岸",()=>{
  let s=migrateSave(desk);
  let serial=0;
  const go=(kind:NascentJourneyMove)=>{
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s=dispatch(s,{id:"药驿接舟"+ ++serial,type:"nascentJourney",action:{kind}});
    expect(validState(s),kind).toBe(true);
    s=migrateSave(s);
  };
  go("leaveChronicle");go("visitFerry");go("suReadReturn");go("suCatchLow");
  expect(s.nascentJourney.ending.legacy.suAfter).toBe("missed");
  expect(nascentJourneyQuote(s,"suCatchHigh").error).toBeTruthy();
  go("suRelight");go("suCatchHigh");
  expect(afterReading(s)).toContain("私图");
  const apart = structuredClone(s);
  apart.nascentJourney.fourth = { accepted: 0, tie: "captain", invitation: "race", tide: "seize" };
  expect(afterReading(apart)).toContain("公图");
  expect(afterReading(apart)).not.toMatch(/邀你|约你|明春同去/);
  expect(nascentJourneyQuote(s,"suReadReturn").error).toBeTruthy();
  expect(()=>migrateSave({...s,version:81})).toThrow();
});
it("读档能区分全法领船与半图办学，也不能挪用结局签名",()=>{
  const full=migrateSave(fleet), half=migrateSave(school);
  expect(afterReading(full)).toContain("返界船队");
  expect(afterReading(half)).toContain("第二卷");
  delete half.nascentJourney.ending.legacy.chart;
  expect(validState(half)).toBe(false);
  const early=migrateSave(missed);
  early.nascentJourney.ending.legacy.suAfter="moored";
  expect(validState(early)).toBe(false);
});

it("先后渡的约纸可留作旧信，已经寄出的旧版信匣也能照常签收",()=>{
  let s=migrateSave(missed);
  let serial=0;
  function go(kind:NascentJourneyMove) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s=dispatch(s,{id:"候舟归卷"+ ++serial,type:"nascentJourney",action:{kind}});
  }
  go("recoverTrace");go("anchorReverse");go("landBeyond");
  expect(nascentJourneyQuote(s,"sendRoot").error).toContain("接妥");
  const prior=structuredClone(s);
  s.foundationJourney.whereabouts="missing";
  go("sendRoot");go("receiveSkyReply");
  expect(s.nascentJourney.ending.legacy.companion).toBe("oldLetter");
  s=prior;
  s.nascentJourney.ending.legacy.gift="root";
  expect(nascentJourneyQuote(s,"suReadReturn").error).toBeTruthy();
  go("receiveSkyReply");
  expect(s.status).toBe("complete");
});
