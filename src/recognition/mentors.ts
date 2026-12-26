import type { State } from "../world";
import { firstRosterEnds } from "../timeline/first-roster";
import { wenStory } from "../sect-return/mentor";

// 同辈以入门先后排长幼。季衡在先，温蘅在后。破境和山门职务不改师承。
export function wenTitle(s: State) {
  return { dan: "师父", jian: "温师叔", none: "温前辈" }[s.journey.branch];
}

export function jiTitle(s: State) {
  return { dan: "季师伯", jian: "师父", none: "季前辈" }[s.journey.branch];
}

// 任职、委托簿与结算都按当月值册。卸下教席不代表故人已过世。
export function dutyMentor(s: State) {
  const branch = s.journey.branch;
  if (branch === "none") return { successor: false, speaker: "药队管事" };
  return teachingPost(s, branch);
}

// 药坪引荐和试剑坡授课按各堂当月值册，不要求来者已经入门。
export function teachingPost(s: State, branch: "dan" | "jian") {
  const dan = branch === "dan";
  const successor =
    s.month >= firstRosterEnds || (dan && s.realm >= 2 && wenStory(s).gone);
  const speaker = dan
    ? successor ? "掌药人" : "温蘅"
    : successor ? "守门弟子" : "季衡";
  return { successor, speaker };
}
