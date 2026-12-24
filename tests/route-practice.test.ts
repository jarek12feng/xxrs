import { readFoundationLines } from "../tools/foundation-route-update";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { currentPractice } from "../src/progression/field-practice";
import { crossroads } from "../src/progression/foundation-crossroads";
import { cultivationProjection, monthsAtCurrentRate, swordFlow } from "../src/progression/cultivation";
import { journeyOptions } from "../src/foundation-journey/view";
import { runQiJourney } from "../src/qi-journey/rules";
import { returnInvitation } from "../src/qi-journey/invitation";
import type { QiAction } from "../src/qi-journey/content";
import { letterConsequence, letterFollowUp, letterLessons, letterFulfilled } from "../src/foundation-journey/letter-practice";
import { hasSeal } from "../src/turning-point/borrow";
import spring from "../docs/verification/route-p1-1221/spring.json";
import blade from "../docs/verification/route-p1-1221/blade.json";
import breath from "../docs/verification/route-p1-1221/breath.json";

const paths = [
  ["spring", "wood", "sturdy", spring, "estate", "careful"],
  ["blade", "sword", "perceptive", blade, "snow", "swift"],
  ["breath", "wood", "insightful", breath, "frontier", "careful"],
] as const;

function act(s: State, action: Intent) {
  return dispatch(s, { ...action, id: "route-" + s.seen.length });
}

function atSpring(index: 1 | 2) {
  const [, path, aptitude, actions] = paths[index];
  let s = createGame("沈青禾", path, 127, aptitude, "male");
  for (const cmd of readFoundationLines(actions as Intent[])) {
    s = act(s, cmd);
    if (s.qiJourney.originRoad) return s;
  }
  throw Error("未到凝元");
}

it.each(paths)("%s 的筑基回信、现场取材与后期回报同档相承", (book, path, aptitude, actions, site, choice) => {
  let s = createGame("沈青禾", path, 127, aptitude, "male");
  let visits = 0;
  for (const cmd of readFoundationLines(actions as Intent[])) {
    const next = act(s, cmd);
    if (next === s) throw Error(JSON.stringify(cmd));
    if (cmd.type === "foundationJourney" && cmd.action.kind === "routePrepare" && cmd.action.method === "letter") {
      expect(letterFollowUp(s)?.text).toContain(letterLessons[book].method);
      expect(letterConsequence(s, site, choice)).toContain("契合旧约");
      expect(letterConsequence(s, site, choice === "swift" ? "careful" : "swift")).toContain("会错过");
      expect(letterFollowUp(next)?.text).toContain(letterLessons[book].material);
      expect(letterFollowUp(next)?.text).not.toContain(letterLessons[book].method);
      expect(journeyOptions(s, "journey")).toContainEqual(expect.objectContaining({ action: cmd.action, error: "" }));
      const missed = structuredClone(s);
      delete missed.foundationCrossroads;
      expect(act(missed, cmd)).toBe(missed);
      expect(next.foundationJourney.growth.routes[site]).toMatchObject({ prepared: true, choice, processed: false });
      expect(letterFulfilled(next, book)).toBe(false);
      expect(act(next, cmd)).toBe(next);
      expect(migrateSave(next)).toEqual(next);
      visits++;
    }
    if (cmd.type === "crossroads" && cmd.stage === 400) {
      expect(visits).toBe(1);
      expect(letterFulfilled(s, book)).toBe(true);
      expect(letterFollowUp(s)?.text).toContain("已炼化");
      expect(letterFollowUp(next)).toBeUndefined();
      const away = structuredClone(s);
      away.foundationJourney.location = "frontier";
      expect(letterFollowUp(away)?.text).toContain("回听松行前居或无名渡");
      expect(crossroads(away)).toEqual([]);
      if (book !== "spring") {
        const full = structuredClone(away);
        full.foundationJourney.cultivation = 600;
        expect(letterFollowUp(full)?.text).toContain("修为已满");
        expect(letterFollowUp(full)?.text).not.toMatch(/最多 36|至多 48/);
      }
      const changed = structuredClone(s);
      changed.journey.main = book === "spring" ? "blade" : "spring";
      expect(letterFollowUp(changed)?.text).toContain("换回");
      expect(crossroads(changed).find(x => x.stage === 400)?.follow).toContain("放弃旧约");
      const waiting = structuredClone(s);
      waiting.foundationJourney.growth.routes[site].processed = false;
      expect(crossroads(waiting).find(x => x.stage === 400)?.follow).toContain("现在回信会错过");
      expect(crossroads(s).find(x => x.stage === 400)?.follow).toBe("");
      const outcome = (state: State) => crossroads(state).find(r => r.stage === 400)!.options.find(o => o.choice === cmd.choice)!;
      const other = structuredClone(s);
      other.foundationJourney.growth.routes[site].choice = choice === "swift" ? "careful" : "swift";
      expect(letterFollowUp(other)?.missed).toBe(true);
      if (book === "spring") {
        expect(outcome(other).guard).toBe(false);
        expect(next.goldenCore.guard).toBe(true);
      } else expect(outcome(s).gain - outcome(other).gain).toBe(book === "blade" ? 36 : 48);
      expect(validState(next)).toBe(true);
      expect(act(next, cmd)).toBe(next);
      return;
    }
    s = next;
  }
  throw Error("未收到第二封信");
});

it("剑经须有护送实绩与截流手，跨过 300 后不再吃剑势，预判与实修相同", () => {
  const s = atSpring(1);
  expect(swordFlow(s)).toBe(true);
  const alternative = structuredClone(s);
  for (const p of alternative.qiJourney.preparations) p.sect = 0;
  expect(swordFlow(alternative)).toBe(false);
  expect(swordFlow({ ...s, qi: 300 })).toBe(false);
  expect(swordFlow({ ...s, journey: { ...s.journey, main: "breath" } })).toBe(false);
  expect(swordFlow({ ...s, qiJourney: { ...s.qiJourney, vaultFind: "readSeal" } })).toBe(false);
  const needed = cultivationProjection(s, 320).monthsToTarget!;
  expect(needed).toBe(monthsAtCurrentRate(s, 320 - s.qi));
  expect(cultivationProjection(alternative, 320).monthsToTarget! - needed).toBeGreaterThan(72);
  let n = s;
  for (let left = needed; left > 0; left -= 120)
    n = act(n, { type: "advance", activity: "cultivate", months: Math.min(120, left) });
  expect(n.qi).toBe(320);
  expect(n.month - s.month).toBe(needed);
  const master = { ...s, mastery: 12 };
  expect(currentPractice(master)?.sitUntil).toBe(s.month + 4);
  expect(currentPractice(act(master, { type: "advance", activity: "cultivate", months: 5 }))?.expired).toBe(true);
});

it("借岁和泉底收功互斥，启阵后仍可下泉护脉。旧档不追扣", () => {
  const ready = act(atSpring(2), { type: "advance", activity: "work", months: 6 });
  const spend = { type: "qiJourney", action: "seal:years" } as const;
  const close = { type: "fieldPractice", choice: "retreat" } as const;
  const used = act(ready, spend);
  expect(used.qi).toBe(ready.qi + 30);
  expect(act(used, close)).toBe(used);
  const protectedState = act(used, { type: "fieldPractice", choice: "seek", hire: true });
  expect(protectedState.fieldPractice?.qi?.choice).toBe("seek");
  expect(migrateSave(protectedState)).toEqual(protectedState);
  const closed = act(ready, close);
  expect(closed.qi).toBeLessThan(320);
  expect(hasSeal(closed)).toBe(false);
  expect(act(closed, spend)).toBe(closed);
  const old = structuredClone(closed);
  old.qiJourney.sealUse = "seal:years";
  old.qi = 320;
  old.limit -= 144;
  expect(migrateSave(old)).toEqual(old);
});

it.each(paths)("%s 邀约认旧事，独行和撤退不继承协力进度", (book, path, aptitude, actions) => {
  const [route, name, cost, resource, moves] = ({
    spring: ["medicine", "许照岚", 2, "herbs", ["valley:harvest"]],
    blade: ["sect", "季衡", 8, "stones", ["guard", "discern"]],
    breath: ["wander", "裴铸", 10, "stones", ["discern"]],
  } as const)[book];
  const invite: Intent = { type: "qiJourney", action: `prep:${route}:invite` };
  let s = createGame("沈青禾", path, 127, aptitude, "male");
  for (const cmd of readFoundationLines(actions as Intent[])) {
    if (cmd.type === "qiJourney" && cmd.action === `prep:${route}:trial`) {
      if (s.qiJourney.gates === 1) break;
      expect(act(s, invite)).toBe(s);
    }
    s = act(s, cmd);
  }
  expect(returnInvitation(s, route)?.speaker).toBe(name);
  const stranger = structuredClone(s);
  stranger.qiJourney.preparations[0]![route] = 0;
  expect(act(stranger, invite)).toBe(stranger);
  const unprepared = structuredClone(s);
  unprepared.qiJourney.preparations[1]![route] = 1;
  expect(act(unprepared, invite)).toBe(unprepared);
  const short = { ...s, [resource]: cost - 1 };
  expect(act(short, invite)).toBe(short);
  const interrupted = runQiJourney(s, invite.action, "on-road", game => ({
    ...game, month: game.month + 1, age: game.age + 1, pending: { kind: "relic", id: "letter" },
  }));
  expect(interrupted.month).toBe(s.month + 1);
  expect(interrupted[resource]).toBe(s[resource]);
  expect(interrupted.qiJourney.trial).toBeNull();
  expect(interrupted.qiJourney.preparations[1]![route]).toBe(2);
  const hired = act(s, invite);
  expect(hired.month).toBe(s.month + 1);
  expect(hired[resource]).toBe(s[resource] - cost);
  expect(hired.qiJourney.last).toContain(name);
  expect(validState(hired)).toBe(true);
  expect(migrateSave(hired)).toEqual(hired);
  expect(act(hired, invite)).toBe(hired);
  const back = act(hired, { type: "qiJourney", action: "withdraw" });
  expect(validState(back)).toBe(true);
  const alone = act(back, { type: "qiJourney", action: `prep:${route}:trial` });
  expect(alone.qiJourney.trial).toBe(route);
  expect(alone.qiJourney.trialProgress).toBe(0);
  expect(alone[resource]).toBe(hired[resource]);
  let n = hired;
  const finish = (state: State, action: QiAction) => act(state, { type: "qiJourney", action });
  for (const move of moves) n = finish(n, move);
  expect(n.qiJourney.preparations[1]![route]).toBe(3);
  expect(returnInvitation(n, route)).toBeUndefined();
  expect(act(n, invite)).toBe(n);
  expect(validState(n)).toBe(true);
});
