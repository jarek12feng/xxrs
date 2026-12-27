import { varyRecordedMoves } from "../tools/foundation-route-update";
import { beforeCrossing } from "./legacy-world";
import { pupilAt } from "../src/nascent-journey/pupils";
import { retreatNews } from "../src/timeline/retreat-years";
import { acquaintances } from "../src/timeline/people";
import { tideHint, tideSource } from "../src/nascent-journey/tide-inheritance";
import { draw } from "../src/combat";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type Intent,
  type State,
} from "../src/core";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import {
  fieldMove,
  oldSiteScene,
  type OldSite,
} from "../src/nascent-journey/old-sites";
import {
  lessonAt,
  lessonOptions,
  scaleAt,
} from "../src/nascent-journey/field-lessons";
import { farewellLead, lessonLead, returnTrails, unfinishedTrail } from "../src/nascent-journey/lesson-lead";
import { currentPractice } from "../src/progression/field-practice";
import { fieldReturn } from "../src/presentation/field-return";
import { retreatPlan } from "../src/retreat";
import {
  choices,
  replay,
  type Step,
  ferrySkill,
  stroke,
  tell,
} from "../src/retreat-rift/encounter";
import { lastExchange } from "../src/retreat-rift/review";
import { resume, spoils } from "../src/retreat-rift/rules";
import { readSpring, readBreath } from "./read-thunder-routes";

const sword: Intent[] = varyRecordedMoves(readFileSync(
  "docs/verification/single-1223/played.jsonl",
  "utf8",
)
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line).intent));
const routes = [
  {
    form: "blade",
    start: () => createGame("沈行舟", "sword", 127, "perceptive", "male"),
    tape: sword,
    a: 671,
    b: 704,
    trip: ["visitSwordyard"],
    gain: 164,
  },
  {
    form: "spring",
    start: () => createGame("林知远", "wood", 277, "sturdy", "male"),
    tape: readSpring,
    a: 676,
    b: 703,
    trip: ["visitFerry", "visitOrchard"],
    gain: 164,
  },
  {
    form: "breath",
    start: () => createGame("江望舒", "wood", 541, "insightful", "male"),
    tape: readBreath,
    a: 633,
    b: 662,
    trip: ["visitFerry", "flyValley"],
    gain: 165,
  },
] as const;
function journey(kind: NascentJourneyMove): Intent {
  return { type: "nascentJourney", action: { kind } };
}
let serial = 0;
function send(s: State, c: Intent) {
  const n = dispatch(s, { ...c, id: "late-" + serial++ });
  if (n === s || !validState(n))
    throw Error(
      JSON.stringify(c) + " " + s.month + " " + s.nascentJourney.note,
    );
  return n;
}
function prove(s: State, site: OldSite) {
  const local = (at: State, k: Parameters<typeof fieldMove>[1]) =>
    send(at, journey(fieldMove(site, k)));
  const seen = local(local(s, "inspect"), "measure");
  const side = seen.nascentJourney.oldSites!.readings[site]!.side;
  const miss = local(seen, side ? "first" : "second");
  expect(lessonOptions(miss)).toEqual([]);
  return local(miss, side ? "second" : "first");
}
const level = (s: State) => s.nascentJourney.growth.cultivation;
for (const { form, start, tape, a, b, trip, gain } of routes)
  it(
    form + " · 实证、传艺、观照与劫云按同一人生结算",
    () => {
      const at = tape
        .slice(0, a)
        .reduce((s, c, i) => dispatch(s, { ...c, id: "run" + i }), start());
      const legacy = beforeCrossing(at);
      expect(migrateSave({ ...legacy, version: 133 })).toEqual(legacy);
      const site = lessonAt(at)!.site;
      expect(lessonLead(at)).toMatchObject({ site, ready: true, expiry: 1799 });
      const practice = currentPractice(at)!;
      const { activity, months } = practice;
      const trained = send(at, { type: "advance", activity, months });
      expect(trained.qi).toBe(at.qi);
      const receipt = fieldReturn(trained, { activity, months, changes: [] });
      expect(receipt).toContain(
        { blade: "剑鸣未歇", spring: "药根已种下", breath: "六息相合" }[form],
      );
      expect(
        fieldReturn(trained, { activity, months: 0, changes: [] }),
      ).toBeUndefined();
      if (form === "spring") {
        const ripe = send(trained, {
          type: "advance",
          activity: "cultivate",
          months: practice.path.ripen,
        });
        expect(
          fieldReturn(ripe, {
            activity: "cultivate",
            months: practice.path.ripen,
            changes: [],
          }),
        ).toContain("药根已熟");
      }
      if (months > 1) {
        const partial = send(at, { type: "advance", activity, months: 1 });
        expect(
          fieldReturn(partial, { activity, months: 1, changes: [] }),
        ).toContain("还差 " + (months - 1) + " 月");
      }
      const here = trip.reduce((s, k) => send(s, journey(k)), at);
      expect(dispatch(here, { id: "skip", ...journey("teachLesson") })).toBe(
        here,
      );
      const ready = prove(here, site);
      expect(
        send(ready, journey("keepLesson")).nascentJourney.growth.cultivation,
      ).toBe(1296);
      let s = send(ready, journey("teachLesson"));
      expect([s.month, s.seed, level(s)]).toEqual([
        here.month,
        here.seed,
        1248,
      ]);
      expect(() => migrateSave({ ...beforeCrossing(s), version: 133 })).toThrow();
      expect(dispatch(s, { id: "again", ...journey("keepLesson") })).toBe(s);
      checkTeaching(s);
      if (trip.length > 1) s = send(s, journey("returnFerry"));
      s = send(s, journey("returnHome"));
      for (const c of tape.slice(a, b)) {
        if (
          c.type === "nascentJourney" && c.action.kind === "surveyFull" &&
          !nascentJourneyQuote(s,"fundFull").error
        )
          continue;
        if (
          c.type === "advance" &&
          c.activity === "cultivate" &&
          level(s) === 1799
        )
          continue;
        s = send(s, c);
      }
      expect(lessonAt(s)?.ready).toBe(false);
      expect(lessonLead(s)).toMatchObject({ sign: "一钟双响", ready: false });
      s = send(s, {
        type: "advance",
        activity: "cultivate",
        months: retreatPlan(s, "long", scaleAt).batchMonths,
      });
      expect(level(s)).toBe(scaleAt);
      expect(lessonLead(s)).toMatchObject({ sign: "一钟双响", ready: true });
      checkInheritance(s, trip, form);
      const quay = prove(send(s, journey("visitFerry")), "ruler");
      expect(quay.nascentJourney.note).toContain("天门之外");
      const late = structuredClone(quay);
      delete late.nascentJourney.oldSites!.lessons;
      expect(level(send(late, journey("applyLesson")))).toBe(
        scaleAt + gain - 60,
      );
      delete late.nascentJourney.oldSites!.readings[site];
      expect(lessonOptions(late).map((o) => o.kind)).toEqual(["chartFerry"]);
      expect(
        dispatch(late, { id: "no-proof", ...journey("applyLesson") }),
      ).toBe(late);
      const ordinary = send(quay, journey("chartFerry"));
      expect(level(ordinary)).toBe(scaleAt + 120);
      expect([ordinary.stones, ordinary.herbs]).toEqual([
        quay.stones,
        quay.herbs,
      ]);
      expect(ferrySkill(ordinary)).toBeUndefined();
      const result = send(quay, journey("applyLesson"));
      expect([
        result.month,
        result.seed,
        level(result),
        result.herbs - quay.herbs,
      ]).toEqual([s.month, s.seed, scaleAt + gain, 0]);
      expect(result.stones).toBe(quay.stones);
      expect(lessonLead(result)).toBeUndefined();
      expect(lessonOptions(result)).toEqual([]);
      const bad = structuredClone(result);
      delete bad.nascentJourney.oldSites!.readings[site];
      expect(validState(bad)).toBe(false);
      const cap = structuredClone(quay);
      cap.nascentJourney.growth.cultivation = 2398;
      expect(level(send(cap, journey("applyLesson")))).toBe(2399);
      s = send(result, journey("returnHome"));
      const skill = ferrySkill(s)!;
      if (form === "blade") checkSwordDomain(s);
      // A full two-layer victory may never roll the school's signature tell.
      // Observe actual seeded battles, including the transition between layers.
      let observed = false;
      let trialSeed = 8756;
      for (let count = 0; count < 120 && !observed; count++) {
        trialSeed = draw(trialSeed).seed;
        const seed = trialSeed;
        const path: Step[] = [];
        let r = replay(s, 3, seed, path, s.herbs)!;
        const miss = stroke(s, r, tell(r) === "guard" ? "strike" : "guard")!;
        expect(miss.clean).toBe(false);
        expect(spoils(s, 3, seed, 1, miss).gain).toBe(24);
        while (
          !r.answered &&
          path.length < 14 &&
          (r.outcome === "ongoing" || (r.outcome === "win" && !r.layer))
        ) {
          path.push(r.outcome === "win" ? "deeper" : tell(r));
          r = replay(s, 3, seed, path, s.herbs)!;
        }
        if (!r.answered && r.layer === 1 && r.outcome === "win") {
          expect(r.clean).toBe(true);
          expect(r.reserve).toBeUndefined();
          expect(spoils(s, 3, seed, 1, r).gain).toBe(60);
          expect(spoils(s, 3, seed, 0, r).gain).toBe(9);
          observed = true;
        }
      }
      expect(observed).toBe(true);
      for (let index = 0; index < 14; index++) {
        const { run: r, seed } = resume(s)!;
        if (
          r.outcome === "ongoing" &&
          r.reserve === "breath" &&
          r.previous !== "guard"
        ) {
          expect(choices(s, r).find((a) => a.id === "qiWave")?.error).toBe("");
          expect(stroke(s, r, "qiWave")?.line).toContain("余息化刃");
        }
        if (r.reserve === "root" && r.outcome === "ongoing") {
          const miss = stroke(s, r, tell(r) === "guard" ? "strike" : "guard")!;
          expect(miss.line).toContain("护根卸力");
          expect(miss.reserve).toBeUndefined();
        }
        if (r.outcome === "win" && r.layer === 1) {
          expect(r.answered).toBe(true);
          expect(spoils(s, 3, seed, 1).gain).toBe(24);
          expect(spoils(s, 3, seed, 1, r).gain).toBe(60);
          const near = structuredClone(s);
          near.nascentJourney.growth.cultivation = 2369;
          expect(spoils(near, 3, seed, 1, r).gain).toBe(30);
          expect(spoils(near, 3, seed, 1, r).stock).toBe(
            spoils(near, 3, seed, 1).stock,
          );
          const taken = send(s, {
            type: "rift",
            action: { step: "take", index },
          });
          expect(level(taken)).toBe(level(s) + 60);
          expect(taken.log[0].text).toContain(skill.name);
          return;
        }
        if (r.outcome === "ongoing" && r.answered) {
          const left = send(s, {
            type: "rift",
            action: { step: "leave", index },
          });
          expect(level(left)).toBe(level(s));
          expect(resume(left)?.run.answered).toBe(false);
        }
        if (r.outcome === "win") expect(spoils(s, 3, seed, 0, r).gain).toBe(9);
        const step = r.outcome === "win" ? "deeper" : tell(r);
        const next = send(s, { type: "rift", action: { index, step } });
        s = migrateSave(JSON.parse(JSON.stringify(next)));
        expect(resume(s)?.run).toEqual(resume(next)?.run);
      }
      throw Error("两重未完成");
    },
    30000,
  );

function checkSwordDomain(home: State) {
  const act = (s: State, step: Step | "leave") => send(s, {
    type: "rift", action: { step, index: resume(s)!.active?.path.length ?? 0 },
  });
  // A direct guard followed by a false image. Reload with the sword stored.
  const base = { ...home, seed: 23 };
  delete base.rift;
  expect(tell(resume(base)!.run)).toBe("guard");
  const armed = act(base, "guard");
  expect(armed.rift).toMatchObject({ rules: 13 });
  const preDuel = beforeCrossing(armed);
  expect(() => migrateSave({ ...preDuel, version: 138 })).toThrow();
  const older = migrateSave({ ...preDuel, version: 138, rift: { ...armed.rift, rules: 3 } });
  expect(resume(older)!.run.reserve).toBe("sword");
  const saved = JSON.parse(JSON.stringify(armed));
  const loaded = migrateSave(saved);
  const held = resume(loaded)!.run;
  expect(held.reserve).toBe("sword");
  expect(tell(held)).toBe("discern");
  const cut = act(loaded, "strike");
  const after = resume(cut)!.run;
  expect(after).toMatchObject({ parried: true, reserve: undefined, clean: false, consecutive: 0 });
  expect(after.line).toContain("截断来招");
  expect(cut.seed).toBe(armed.seed);
  const review = lastExchange(cut)!;
  expect(review.options.find(o => o.id === "strike")?.name).toContain("回剑");
  expect(review.compare("strike")?.line).toBe(after.line);
  expect(review.compare("discern")?.line).not.toContain("回剑");
  expect(resume(loaded)!.run).toEqual(held);
  expect(resume(act(loaded, "leave"))!.run.reserve).toBeUndefined();

  // The disambiguating marker must never enter pre-v138 saves. Preserve the
  // original first-strike effect throughout a migrated, unfinished encounter.
  expect(() => migrateSave({ ...preDuel, version: 137 })).toThrow();
  const legacy = migrateSave({ ...preDuel, version: 137, rift: { ...saved.rift, rules: 2 } });
  expect(resume(legacy)!.run.reserve).toBeUndefined();
  expect(ferrySkill(legacy)?.move).toBe("strike");
  const missed = act(legacy, "strike");
  expect(missed.rift).toMatchObject({ rules: 2 });
  expect(resume(missed)!.run.parried).toBe(false);
  expect(ferrySkill(act(legacy, "leave"))?.move).toBe("guard");

  const open = replay(home, 3, draw(9).seed, [], home.herbs)!;
  const guard = stroke(home, open, "guard")!;
  expect(tell(guard)).toBe("strike");
  expect(stroke(home, guard, "strike")!.line).toContain("乘隙加锋");
  expect(stroke(home, guard, "swordRush")!.reserve).toBe("sword");
  const next = replay(home, 3, draw(9).seed, ["guard", "swordRush", "deeper"], home.herbs)!;
  expect(next.reserve).toBe("sword");
  const whet = stroke(home, next, "whet")!;
  expect(stroke(home, whet, "strike")!.reserve).toBe("sword");
  const used = stroke(home, next, "strike")!;
  expect(stroke(home, used, "guard")!.reserve).toBeUndefined();
}

function checkTideCut(home: State) {
  const base = { ...home, seed: 9 };
  delete base.rift;
  const attack = (s: State, step: Step) => send(s, {
    type: "rift", action: { step, index: resume(s)!.active?.path.length ?? 0 },
  });
  const guard = attack(base, "guard");
  expect(resume(guard)!.run.reserve).toBeUndefined();
  const kill = attack(guard, "swordRush");
  expect(resume(kill)!.run).toMatchObject({ outcome: "win", edge: 12 });
  const next = migrateSave(JSON.parse(JSON.stringify(attack(kill, "deeper"))));
  const r = resume(next)!.run;
  const move = tell(r);
  const direct = attack(next, move);
  const hit = resume(direct)!.run;
  expect(hit.edge).toBe(0);
  expect(hit.line).toContain("截潮余锋");
  const old = migrateSave({ ...beforeCrossing(next), version: 137, rift: { ...next.rift, rules: 2 } });
  expect(resume(old)!.run.edge).toBe(0);
  expect(ferrySkill(old)?.hint).not.toContain("余锋");
  expect(hit.exchange!.damage - resume(attack(old, move))!.run.exchange!.damage).toBe(12000);
  for (const id of ["whet", "swordRush", move === "guard" ? "discern" : "guard"] as const) {
    const miss = stroke(next, r, id)!;
    expect(miss.edge).toBe(0);
    expect(miss.line).toContain("余锋散去");
  }
  const open = replay(base, 3, draw(3).seed, [], base.herbs)!;
  expect(stroke(base, open, "strike")).toMatchObject({ answered: true, edge: 0 });
}

function checkTeaching(at: State) {
  expect(pupilAt(at)?.years).toBe(0);
  const act = journey("learnFromPupil");
  expect(dispatch(at, { ...act, id: "tooSoon" })).toBe(at);
  const previous = beforeCrossing(at);
  delete previous.nascentJourney.oldSites!.lessons!.taughtAt;
  const legacy = migrateSave({ ...previous, version: 135 });
  expect(legacy).toEqual(previous);
  expect(pupilAt(legacy)).toBeUndefined();
  expect(retreatNews(legacy, 960).some(row => row.person === pupilAt(at)!.name)).toBe(false);
  expect(() => migrateSave({ ...beforeCrossing(at), version: 135 })).toThrow();
  const bad = structuredClone(at);
  const record = bad.nascentJourney.oldSites!.lessons!;
  record.revisedAt = at.month + 1;
  expect(validState(bad)).toBe(false);
  record.revisedAt = at.month;
  expect(validState(bad)).toBe(false);
  delete record.revisedAt;
  record.taughtAt = at.month + 1;
  expect(validState(bad)).toBe(false);
  record.taughtAt = at.month;
  record.first!.choice = "keep";
  expect(validState(bad)).toBe(false);
  for (const months of [11, 12, 240, 960]) {
    const p = pupilAt({ ...at, month: at.month + months })!;
    expect(p.canLearn).toBe(months >= 12);
    const later = { ...at, month: at.month + months };
    expect(retreatNews(later, 1).some(row => row.person === p.name)).toBe(months >= 12);
    expect(retreatNews({ ...later, month: later.month + 1 }, 1).some(row => row.person === p.name)).toBe(months === 11);
    expect(acquaintances(later).find(row => row.name === p.name)?.trace).toContain(p.text);
    expect(p.text).toContain(
      months < 12
        ? p.newHand
        : months < 240
          ? p.practising
          : months < 960
            ? p.master
            : p.heirs,
    );
  }
}

function checkInheritance(
  home: State,
  trip: readonly NascentJourneyMove[],
  form: "blade" | "spring" | "breath",
) {
  const walk = (at: State, ...moves: NascentJourneyMove[]) =>
    moves.reduce((s, k) => send(s, journey(k)), at);
  expect(returnTrails(home).map((r) => r.kind)).toEqual([
    trip[0],
    "visitFerry",
  ]);
  const near = walk(home, ...trip);
  expect(pupilAt(near)!.years).toBeGreaterThan(80);
  const revised = walk(near, "learnFromPupil");
  expect([revised.month, revised.seed, level(revised), revised.stones]).toEqual(
    [near.month, near.seed, level(near), near.stones],
  );
  expect(lessonOptions(revised)).toEqual([]);
  expect(returnTrails(revised).map((r) => r.sign)).toEqual(["陆家的封套"]);
  const again = migrateSave(JSON.parse(JSON.stringify(revised)));
  const post = walk(
    again,
    ...(trip.length === 2 ? ["returnFerry" as const] : []),
    "returnHome",
    "visitFerry",
    "readLuPost",
  );
  const knife = form !== "breath";
  expect(tideSource(post)).toBe(knife ? "knife" : "stone");
  expect(post.nascentJourney.note).toContain("青嶂关掌尺棚");
  const before = walk(
    post,
    form === "blade" ? "answerLuPost" : "closeLuPost",
    "returnHome",
    "visitPass",
  );
  expect(returnTrails(before).map((r) => r.kind)).toEqual(["visitPass"]);
  const right = knife ? "traceRising" : "traceFalling";
  expect(dispatch(before, { ...journey(right), id: "noRuler" })).toBe(before);
  const read = walk(before, "readYuRuler");
  const wrong = walk(read, knife ? "traceFalling" : "traceRising");
  expect(wrong.nascentJourney.people?.tide).toBeUndefined();
  const solved = walk(wrong, right);
  expect(returnTrails(solved)).toEqual([]);
  expect(dispatch(solved, { ...journey(right), id: "twice" })).toBe(solved);
  expect([solved.month, solved.seed, solved.stones, level(solved)]).toEqual([
    read.month,
    read.seed,
    read.stones,
    level(read),
  ]);
  expect(solved.nascentJourney.people?.tide).toBe(knife ? "knife" : "stone");
  expect(tideHint(solved)).toContain(knife ? "灯徒十二式" : "石墩");
  const forged = structuredClone(solved);
  forged.nascentJourney.people!.tide = knife ? "stone" : "knife";
  expect(validState(forged)).toBe(false);
  const ferry = walk(solved, "returnHome", "visitFerry");
  expect(
    dispatch(ferry, { ...journey("listenTide"), id: "noReflection" }),
  ).toBe(ferry);
  const ruler = (s: State) => oldSiteScene(s.nascentJourney, "ruler", s);
  expect(ruler(ferry).measure).toContain("拇指印");
  const preview = structuredClone(ferry);
  for (const [history, sign] of [
    ["pursued", "剑痕"],
    ["scattered", "药"],
    ["stopped", "停足"],
  ] as const) {
    preview.expedition.cargo = history;
    expect(ruler(preview).measure).toContain(sign);
    expect(ruler(preview).measurement[0]).toContain("左潮与你分毫不差");
    expect(ruler(preview).measurement[1]).toContain("右潮与你分毫不差");
  }
  delete preview.expedition.cargo;
  preview.shortLoops.completed.cart = 1;
  expect(ruler(preview).measure).toContain("短线");
  delete preview.nascentJourney.people;
  expect(ruler(preview).measureLabel).toBe("界外的回音");
  expect(tideSource({ ...ferry, month: 0 })).toBeUndefined();
  const noReply = structuredClone(ferry);
  delete noReply.nascentJourney.people!.luReply;
  expect(validState(noReply)).toBe(false);
  const quay = prove(ferry, "ruler");
  const cap = structuredClone(quay);
  cap.nascentJourney.growth.cultivation = 2399;
  expect(lessonOptions(cap).map((r) => [r.kind, r.gain])).toEqual([
    ["applyLesson", 0],
    ["listenTide", 0],
  ]);
  const tide = lessonOptions(cap).find(row => row.kind === "listenTide")!;
  expect(tide.detail).toContain(knife ? "破绽反击" : "守势破招");
  expect(tide.label.includes("灯徒十二式")).toBe(knife);
  expect(farewellLead(cap)?.detail).toContain("陆家的半招");
  expect(farewellLead(cap)?.detail).toContain(pupilAt(cap)!.skill.name);
  const late = walk(cap, "listenTide");
  expect(farewellLead(late)).toBeUndefined();
  expect([level(late), late.month, late.seed, late.stones]).toEqual([
    2399,
    cap.month,
    cap.seed,
    cap.stones,
  ]);
  expect(ferrySkill(migrateSave(late))?.move).toBe(knife ? "strike" : "guard");
  expect(lessonOptions(late)).toEqual([]);
  const student = walk(quay, "applyLesson");
  if (form === "blade") {
    expect(ferrySkill(student)).toMatchObject({ name: "横剑承灯", reserve: "root" });
    expect(ferrySkill(late)).toMatchObject({ name: "半寸截潮", move: "strike", damage: 12 });
    checkTideCut(walk(quay, "listenTide", "returnHome"));
  }
  if (form === "breath")
    expect(ferrySkill(student)).toMatchObject({ name: "叠响破岩", move: "strike", damage: 12 });
  if (form === "spring") {
    const room = walk(student, "returnHome");
    expect(ferrySkill(room)?.name).toBe("听霜辨芽");
    const wave = (r: NonNullable<ReturnType<typeof replay>>) =>
      choices(room, r).find(a => a.id === "qiWave");
    let checked = false;
    for (let seed = 1; seed <= 60; seed++) {
      const start = replay(room, 3, seed, [], room.herbs)!;
      if (tell(start) !== "discern") continue;
      expect(wave(start)).toBeUndefined();
      expect(stroke(room, start, "qiWave")).toBeNull();
      const charged = stroke(room, start, "discern")!;
      if (charged.outcome !== "ongoing") continue;
      expect(wave(charged)).toMatchObject({ error: "" });
      const used = stroke(room, charged, "qiWave")!;
      expect(used.line).toContain("余息化刃");
      expect(used.reserve).toBeUndefined();
      expect(wave(used)).toBeUndefined();
      expect(replay(room, 3, seed, ["discern", "qiWave"], room.herbs)).toEqual(used);
      const guarded = stroke(room, charged, "guard")!;
      if (guarded.outcome !== "ongoing") continue;
      expect(stroke(room, guarded, "qiWave")!.reserve).toBeUndefined();
      checked = true;
      break;
    }
    expect(checked).toBe(true);
  }
  expect(ferrySkill(student)?.move).toBe(
    { blade: "guard", spring: "discern", breath: "strike" }[form],
  );
  const result = walk(quay, "listenTide");
  expect(level(result)).toBe(level(quay) + 164);
  expect(lessonOptions(result)).toEqual([]);
  expect(dispatch(result, { ...journey("applyLesson"), id: "stack" })).toBe(
    result,
  );
  const bad = structuredClone(result);
  delete bad.nascentJourney.people!.tide;
  expect(validState(bad)).toBe(false);
  for (const at of [student, result]) {
    let s = walk(at, "returnHome");
    const skill = ferrySkill(s)!;
    if (at === student && form === "blade") checkRecovery(s);
    if (at === result) expect(skill.move).toBe(knife ? "strike" : "guard");
    let answered = false;
    for (let index = 0; index < 14; index++) {
      const { run } = resume(s)!;
      if (run.answered) {
        answered = true;
        break;
      }
      if (run.outcome === "win" && run.layer === 1) break;
      const step = run.outcome === "win" ? "deeper" : tell(run);
      s = migrateSave(send(s, { type: "rift", action: { index, step } }));
    }
    // Some seeds have no matching telegraph. Replay the first matching one.
    for (let seed = 1; !answered && seed <= 60; seed++) {
      const run = replay(s, 3, seed, [], s.herbs)!;
      if (tell(run) !== skill.move) continue;
      const turn = stroke(s, run, skill.move)!;
      expect(turn.line).toContain(skill.name);
      answered = turn.answered;
    }
    expect(answered).toBe(true);
  }
}

function checkRecovery(home: State) {
  let s = home,
    paid = false;
  for (let index = 0; index < 16; index++) {
    const { run, seed } = resume(s)!;
    if (run.outcome === "win" && run.layer === 1) {
      expect(run.answered).toBe(false);
      expect(run.clean).toBe(false);
      expect(run.consecutive).toBeGreaterThanOrEqual(3);
      expect(spoils(s, 3, seed, 1, run).gain).toBe(42);
      expect(spoils(s, 3, seed, 1, { ...run, consecutive: 2 }).gain).toBe(24);
      expect(spoils(s, 3, seed, 1, { ...run, answered: true }).gain).toBe(60);
      expect(spoils(s, 3, seed, 1, { ...run, clean: true }).gain).toBe(60);
      const taken = send(s, { type: "rift", action: { index, step: "take" } });
      expect(level(taken) - level(home)).toBe(42);
      expect(taken.log[0].text).toContain("连破三招");
      paid = true;
      break;
    }
    if (run.layer === 1 && run.outcome === "ongoing" && run.consecutive >= 3) {
      const left = send(s, { type: "rift", action: { index, step: "leave" } });
      expect(level(left)).toBe(level(home));
      expect(resume(left)?.run.consecutive).toBe(0);
    }
    const step =
      run.outcome === "win" ? "deeper" : index === 1 ? "discern" : tell(run);
    s = migrateSave(
      JSON.parse(
        JSON.stringify(send(s, { type: "rift", action: { index, step } })),
      ),
    );
    if (index === 1) expect(resume(s)!.run.consecutive).toBe(0);
  }
  expect(paid).toBe(true);
}

it("婴元抵达1799仍能传艺，合脉后不能补传或追领婴元", () => {
  const { a, tape, start } = routes[0];
  let s = tape
    .slice(0, a)
    .reduce((prev, c, i) => dispatch(prev, { ...c, id: "run" + i }), start());
  for (let i = 0; i < 10 && level(s) < 1799; i++) {
    s = send(s, {
      type: "advance",
      activity: "cultivate",
      months: retreatPlan(s, "long", 1799).batchMonths,
    });
  }
  expect(level(s)).toBe(1799);
  expect(lessonLead(s)?.timing).toContain("仍可传艺");
  expect(farewellLead(s)).toMatchObject({ action: "prepareUnity", leg: "visitSwordyard" });
  const yard = prove(send(s, journey("visitSwordyard")), "lamp");
  expect(lessonOptions(yard).map((q) => [q.kind, q.gain])).toEqual([
    ["teachLesson", 0],
  ]);
  const taught = send(yard, journey("teachLesson"));
  expect(level(taught)).toBe(1799);
  expect(lessonOptions(taught)).toEqual([]);
  const advanced = send(
    send(taught, journey("returnHome")),
    journey("prepareUnity"),
  );
  expect(level(advanced)).toBe(1800);
  expect(lessonAt(advanced)).toBeUndefined();
  expect(unfinishedTrail(advanced)?.reading).toContain("1950");
  expect(farewellLead(advanced)).toBeUndefined();
  const soon = send(advanced, { type: "advance", activity: "work", months: 9 });
  expect(returnTrails(soon)[0].sign).toBe("阿砚的木剑");
  expect(returnTrails(advanced).some((r) => r.site)).toBe(false);
});
