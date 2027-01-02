import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { rivalIntent } from "../src/combat/rivals";
import { highView } from "../src/high-realms/rules";
import { sceneFigure } from "../src/second-volume/attire";
import { rivalStudy, volumeRivalSheet } from "../src/presentation/volume-rival";

function play(s: State, ...actions: string[]) {
  for (const action of actions) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, { type: "volume", step, action, id: "scene-" + step });
    if (next === s || !validState(next)) throw Error("无法推进 " + step + " " + action);
    s = next;
  }
  return s;
}

function check(s: State, sheet: string, skill: string) {
  const { frame } = highView(s);
  const image = sceneFigure(s, frame.actor)!.src;
  const file = "/art/realm-duels/" + sheet + ".webp";
  expect(frame.tell).toContain(skill);
  expect(frame.publicTell).toBeDefined();
  expect(volumeRivalSheet(frame.actor, image, frame.publicTell)).toBe(file);
  expect(rivalStudy(frame.actor, image, frame.publicTell)?.image).toBe(file);
  return frame;
}

let snow: State, ford: State, he: State, gu: State;
const path: string[] = [];
beforeAll(() => {
  // Replay the route with and without the optional encounter. No edits to
  // dates, opponents, flags, random rolls or queued enemy moves.
  journey("blade", 428, "give", (s, action) => {
    if (!snow && s.second!.scene === "snow" && !s.second!.duel) snow = s;
    if (snow) path.push(action);
  }, true);
  run("blade", 428, "fair", (s, action) => {
    const v = s.high!;
    if (!ford && v.scene === "ford") ford = s;
    if (!ford) path.push(action);
    if (v.scene === "contest" && s.conclave.wins === 1 && action === "contest") he = s;
  });
  run("blade", 7553, "fair", (s) => {
    if (!gu && s.high!.scene === "champion") gu = s;
  }, {}, s => s.high!.scene === "assembly" && s.month < 2580 ? "work36" : undefined);
}, 60000);

it("雪岭合演后古渡听水下第四剑，退、败、胜都能继续，未赴约和割席不借剑", () => {
  const invited = (s: State) => highView(s).list.some(a => a.id === "fordPei");
  expect(invited(ford)).toBe(false);
  const meeting = play(snow, "swordFriend");
  const at = play(meeting, "showStep", ...path);
  expect(invited(at)).toBe(true);
  expect(invited(play(meeting, "sever", ...path))).toBe(false);
  const start = play(at, "fordPei");
  start.seed = 1287091;
  const duel = start.high!.duel!;
  expect(rivalIntent(duel, duel.name, duel.maxEnemy!)?.melee).toBeFalsy();
  const second = play(start, "guard");
  const saved = migrateSave(JSON.parse(JSON.stringify(second)))!;
  const frame = check(saved, "pei-golden", "第四剑自水下挑起");
  expect(frame.motion).toBe("fordSword");
  expect(frame.cast).toMatchObject({ technique: "疾剑连攻", artifact: "追风剑穗" });
  expect(play(saved, "guard")).toEqual(play(second, "guard"));
  for (const retreat of [play(start, "withdraw"), play(second, "guard", "guard")]) {
    expect(retreat.high!.marks).not.toContain("fordRule");
    expect(play(retreat, "sail").high!.scene).toBe("witness");
  }
  let won = start;
  while (won.high!.duel) won = play(won, "auto");
  expect(won.month).toBe(at.month);
  expect(won.high!.marks).toContain("fordRule");
  expect(invited(won)).toBe(false);
  expect(play(won, "shareSounding").high!.scene).toBe("witness");
}, 30000);

it("诸宗会金丹贺崇转身截脉，连守后分光破罡", () => {
  const first = play(he, "contest");
  expect(check(play(first, "guard"), "he-golden-turn", "飞剑截脉").cast?.technique).toBe("截潮剑经");
  expect(check(play(first, "strike", "guard", "guard"), "he-golden-open", "分光破罡").cast?.tactic).toBe("pierce");
});

it("晚赴诸宗会的顾沧遥已结婴，压境试掌仍有本境三势", () => {
  const first = play(gu, "champion");
  const opening = check(first, "gu-nascent", "举铃引浪");
  expect(opening.title).toContain("元婴");
  expect(opening.cast?.technique).toBe("卸潮掌法");
  check(play(first, "guard"), "gu-nascent-turn", "截气");
  expect(check(play(first, "strike", "guard", "guard"), "gu-nascent-open", "震脉").cast?.tactic).toBe("pierce");
});
