import { withoutOriginRoad } from "./legacy-world";
import { expect, it } from "vitest";
import { actionSound } from "../src/action-sound";
import { dispatch, migrateSave, type State } from "../src/core";
import type { NascentJourneyAction } from "../src/nascent-journey/rules";
import bridge from "../docs/wenlan-cloud-forge-20261120/before-forge.json";
import snow from "../docs/nascent-people-20261120/sparring.json";

let serial = 0;
function play(before: State, action: NascentJourneyAction) {
  const intent = { type: "nascentJourney" as const, action, id: "spar-sound-" + ++serial };
  const after = dispatch(before, intent);
  expect(after).not.toBe(before);
  return { after, cue: actionSound(before, after, intent) };
}

it("灯前约剑随招发声，赢、气力不继和主动让道各自收声", () => {
  const first = migrateSave(snow);
  expect(first.nascentJourney.people?.duel?.rival).toBeUndefined();
  const stop = play(first, {kind:"endYoungBout"});
  expect(stop.cue).toBe("rest");
  const start = play(stop.after, {kind:"inviteYoungSword"});
  expect(start.cue).toBe("sword-parry");
  for (const [kind, cue] of [["answerYoungDiscern","discern"],["answerYoungGuard","guard"],["answerYoungStrike","strike"]] as const)
    expect(play(start.after,{kind}).cue).toBe(cue);
  const second = play(start.after, {kind:"answerYoungDiscern"}).after;
  expect(second.nascentJourney.people?.duel?.rival).toMatchObject({ history:"d", pools:{focus:1} });
  expect(second.nascentJourney.note).toContain("木剑挑灯");
  expect(migrateSave(JSON.parse(JSON.stringify(second)))).toEqual(second);
  const bad = structuredClone(second);
  bad.nascentJourney.people!.duel!.rival!.history = "s";
  expect(()=>migrateSave(bad)).toThrow();
  const last = play(second, {kind:"answerYoungGuard"}).after;
  const win = play(last, {kind:"answerYoungStrike"});
  expect(win.after.nascentJourney.people?.challenge).toBe("won");
  expect(win.cue).toBe("victory");
  const exhausted = structuredClone(second);
  exhausted.nascentJourney.people!.duel!.hp = 1;
  const loss = play(exhausted, {kind:"answerYoungGuard"});
  expect(loss.after.nascentJourney.people?.challenge).toBe("yielded");
  expect(loss.cue).toBe("failure");
});

it("桥头陪练最后一槊按真实攻守判定；同合气尽由守桥人托住，主动停手保留退场声", () => {
  const start = play(migrateSave(bridge), {kind:"sparStar"});
  expect(start.cue).toBe("array-open");
  expect(play(start.after,{kind:"leaveStar"}).cue).toBe("rest");
  for (const move of ["guard","strike","discern"] as const)
    expect(play(start.after,{kind:"starTurn",move}).cue).toBe(move);
  const last = structuredClone(start.after);
  last.nascentJourney.starRecovery!.fight!.shell = 1;
  const win = play(last, {kind:"starTurn",move:"strike"});
  expect(win.after.nascentJourney.note).toContain("云鹤收槊");
  expect(win.cue).toBe("victory");
  last.nascentJourney.starRecovery!.fight!.hp = 1;
  const loss = play(last, {kind:"starTurn",move:"strike"});
  expect(loss.after.nascentJourney.note).toContain("守桥人托住本体");
  expect(loss.cue).toBe("failure");
});

it("守灯约剑前招入档，旧交锋不补上手，不能串用武技或透支灵草",()=>{
  const fresh=play(play(migrateSave(snow),{kind:"endYoungBout"}).after,{kind:"inviteYoungSword"}).after;
  fresh.qiJourney.traces=["wakeShard"];
  const after=play(fresh,{kind:"answerYoungGuard"}).after;
  const next=play(migrateSave(JSON.parse(JSON.stringify(after))),{kind:"answerYoungStrike",art:"swordRush"}).after;
  expect(next.nascentJourney.note).toContain("回澜剑");
  expect(()=>migrateSave({...withoutOriginRoad(after),version:118})).toThrow();
  const old=structuredClone(after);
  delete old.nascentJourney.people!.duel!.previous;
  const plain=play(migrateSave({...withoutOriginRoad(old),version:118}),{kind:"answerYoungStrike",art:"swordRush"}).after;
  expect(plain.nascentJourney.note).not.toContain("回澜剑");
  for(const kind of ["answerYoungGuard","endYoungBout"] as const)
    expect(dispatch(fresh,{id:"bad",type:"nascentJourney",action:{kind,art:"vialStream"}})).toBe(fresh);
});
