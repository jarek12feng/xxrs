import { firstRosterEnds } from "../timeline/first-roster";
import type { State } from "../world";
import { activityInterruption } from "../scene-activity";

export type DuanChoice = "reclaimNotes" | "returnNotes";
export function duanAtPass(s:State) {
  return s.social.gender === "male" && s.realm === 1 && s.month < firstRosterEnds && s.adventure.road.stage === "pass"
    && !s.adventure.road.passed && s.qiJourney.narrative.pursuit === "yielded"
    && s.foundationJourney.location === "home" && s.secretPact.site === "away"
    && s.sectContest.stage !== "entered" && !s.shortLoops.work && !activityInterruption(s);
}
export function settleDuan(s:State, choice:DuanChoice) {
  const n = s.qiJourney.narrative;
  if(s.qiJourney.volume?.book==="duan"){
    s.qiJourney.volume.book=choice==="reclaimNotes"?"me":"lu";
    s.qiJourney.volume.economy.bookSale=0;
  }
  n.pursuit = choice === "reclaimNotes" ? "reclaimed" : "returned";
  const move = s.journey.main === "blade" ? "剑还在鞘里，段厉的刀穗已断作两截。"
    : s.journey.main === "spring" ? "你屈指轻弹，一缕青气绕过腕脉。段厉五指一松，刀落在地上。"
    : "段厉的刀尖递到你袖前，隔着一寸，怎么也递不进去。";
  const end = choice === "reclaimNotes"
    ? "你摊开手。他两手奉上札记。末页添了几个墨圈，标的是重门阵的暗槽。"
    : "你抽出札记，翻到第三道阵槽。卢雁回当年蹲过的那处石台，旁边还有半道刻痕。你把札记封好，托人送回石涧。";
  n.last = choice === "returnNotes" && n.company !== "together"
    ? move + "你从段厉手里抽回札记，封好书口，托人交给石涧的卢雁回。"
    : move + end;
  if (choice === "returnNotes") n.last += "回程的药工替卢雁回捎来一根打着活结的细绳，附了一张听风落钉的图。";
  s.qiJourney.last = n.last;
  s.adventure.road.result = n.last;
}
