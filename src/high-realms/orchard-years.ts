import type { State } from "../world";
import { firstAnswer } from "../qi-journey/first-answer";
import { homeMemory, homeYears } from "../proof-chronicle/home-years";

// These are views into the same calendar as a return ticket. Only milestones
// actually dated in this life may bear the name of a breakthrough.
export function orchardYears(s: State) {
  const motive = s.qiJourney.narrative?.motive;
  const years = [{ month: 0, name: "离家", words: firstAnswer(motive, "ferry") || "父亲低着头翻药。阿禾替你紧了紧肩上的药囊。" }];
  for (const e of s.proofChronicle?.entries ?? []) {
    const f = e.fact;
    if (f === "foundation" || f === "golden" || f === "nascent") {
      years.push({month:e.month, name:{foundation:"筑基", golden:"结丹", nascent:"凝婴"}[f], words:firstAnswer(motive,f) ?? ""});
    } else if (f === "returnHome" || f === "leaveHome") {
      years.push({month:e.month, name:f === "returnHome" ? "归乡" : "退票", words:homeMemory(s,e)!.detail});
    }
  }
  if (s.high?.formed != null && !years.some(y=>y.name === "凝婴"))
    years.push({month:s.high.formed, name:"凝婴", words:""});
  // A long retreat can span their whole old age. Leave room to stop
  // between the recorded breakthroughs without claiming a visit then.
  for (const [age,name] of [[42,"旧架"],[66,"白发"]] as const) {
    const month = age*12 - (s.age-s.month);
    if (month > 0 && month < s.month && !years.some(y=>homeYears(s,y.month).stage===homeYears(s,month).stage))
      years.push({month,name,words:""});
  }
  years.push({month:s.month,name:"今日",words:""});
  return years.sort((a,b)=>a.month-b.month).map(y=>{
    const {stage,age,now} = homeYears(s,y.month);
    return {...y, stage, age, words: y.words || now};
  });
}
