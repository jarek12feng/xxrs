import { conclaveRound } from "../src/conclave/rules";
import { nextExchange } from "../src/conclave/next-exchange";
import { conclavePhase } from "../src/conclave/phases";
import { conclaveContact } from "../src/conclave/battle-feedback";
import { championConversation } from "../src/conclave/champion-conversation";
import { draw } from "../src/combat";
import { crownArt, earnedArts, crownPool } from "../src/techniques/earned";
import { withoutChronicle } from './legacy-world';
import { actionReceipt } from '../src/action-feedback';
import { tournamentMove } from "../tools/conclave-tournament-policy";
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  conclaveCheckpoint,
} from "../tools/conclave-checkpoint";
import { conclaveCalendar, conclaveEdition } from "../src/conclave/calendar";
import {
  conclaveQuote,
  conclaveFoe,
  type ConclaveAction,
} from "../src/conclave/rules";
import {
  examinationFoe,
  freshTournament,
  tournamentFoe,
  tournamentReward,
} from "../src/conclave/tournament";
import { goldenCombat } from "../src/golden-scene/presentation";
import { SAVE_VERSION } from "../src/save-version";
const baseline = conclaveCheckpoint();
function fixture(edition = 1, start = baseline) {
  const s = structuredClone(start),
    month = conclaveEdition(s, edition)!.openAt;
  s.age += month - s.month;
  s.month = month;
  s.outerSea.reminded = true;
  s.conclave.location = "court";
  s.conclave.introduced = true;
  s.stones = 500;
  s.herbs = 80;
  expect(validState(s)).toBe(true);
  return s;
}
function veteran() {
  const s = migrateSave(
    JSON.parse(
      readFileSync(
        "docs/lizhao-continuation-20261113/normal-save-month2921.json",
        "utf8",
      ),
    ),
  );
  const month = conclaveCalendar(s).next!.openAt;
  s.age += month - s.month;
  s.month = month;
  s.conclave.location = "court";
  s.herbs = 80;
  s.stones = 500;
  expect(validState(s)).toBe(true);
  return s;
}
let serial = 0;
function act(s: State, action: ConclaveAction) {
  const n = dispatch(s, {
    type: "conclave",
    action,
    id: `tourney-${++serial}`,
  });
  expect(n).not.toBe(s);
  expect(validState(n), JSON.stringify(n.conclave)).toBe(true);
  return n;
}
function fight(s: State) {
  while (s.conclave.duel)
    s = act(s, tournamentMove(s));
  return s;
}
describe("循环诸宗大比", () => {
  it("常设考核在前辈结婴后由同门金丹接手，候场、战中读档与战报一致", () => {
    let s = fixture();
    const at = (month: number) => {
      s.age += month - s.month;
      s.month = month;
    };
    for (const [year, prior, next] of [[231, "顾沧遥", "章行川"], [259, "纪闻霜", "陆寒松"]] as const) {
      at(year * 12 - 2);
      const early = examinationFoe(s);
      expect(early.name).toBe(prior);
      at(year * 12 - 1);
      const preview = examinationFoe(s);
      expect(preview).toMatchObject({name: next, hp:early.hp, attack:early.attack, stage:early.stage, pattern:early.pattern});
      s = act(s, {kind: "contest"});
      expect(conclaveFoe(s).name).toBe(next);
      expect(goldenCombat(s, "conclave")?.enemyName).toBe(next);
      s = fight(migrateSave(JSON.parse(JSON.stringify(s))));
      expect(s.conclave.last).toContain(next);
      expect(s.conclave.last).toContain("18 中品");
    }
  });
  it("正式大比按开场年月换上同门金丹，重载与战报沿用同一位对手", () => {
    const first = fixture();
    expect(tournamentFoe(first, 1, 0).name).toBe("顾沧遥");
    expect(tournamentFoe(first, 1, 1).name).toBe("纪闻霜");
    let s = act(fixture(5, veteran()), {kind: "tournament"});
    expect(conclaveFoe(s).name).toBe("章行川");
    expect(goldenCombat(s, "conclave")?.enemyImage).toContain("chengyuan-envoy");
    expect(conclavePhase(s)?.next).toContain("章行川");
    expect(conclaveContact(s, "strike", 1)).toContain("章行川");
    s = fight(migrateSave(JSON.parse(JSON.stringify(s))));
    expect(s.conclave.last).toContain("章行川收势认负");
    s = act(s, {kind: "tournament"});
    expect(conclaveFoe(s).name).toBe("陆寒松");
    expect(goldenCombat(s, "conclave")?.enemyImage).toContain("duty-envoy");
    expect(conclavePhase(s)?.next).toContain("陆寒松");
    expect(fight(s).conclave.last).toContain("陆寒松收势认负");
  });
  it("夺魁后与本届末轮的照霜门金丹相谈", () => {
    let s = fixture(6, veteran());
    s.conclave.preparation = "ward";
    for (let round = 0; round < 3; round++) s = fight(act(s, {kind: "tournament"}));
    expect(championConversation(s)?.speaker).toBe("陆寒松");
    expect(championConversation(s)?.partner).toContain("duty-envoy");
  });
  it("只读日程、每届名单和奖单稳定，名单与人物图、招式对应", () => {
    const s = fixture(),
      copy = structuredClone(s);
    const a = conclaveEdition(s, 1)!,
      b = conclaveEdition(s, 2)!;
    expect(b.openAt - a.openAt).toBe(600);
    expect(a.closeAt - a.openAt).toBe(24);
    expect(a.roster).not.toEqual(b.roster);
    expect(a.reward).not.toEqual(b.reward);
    expect(conclaveCalendar(s).registrationError).toBe("");
    expect(s).toEqual(copy);
    const n = act(fixture(2), { kind: "tournament" });
    expect(conclaveFoe(n).name).toBe("叶问苓");
    expect(goldenCombat(n, "conclave")?.enemyImage).toContain("ye-wenling");
    expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
  });
  it("晚到等下届、报名留足三轮；跨期不续战也不清掉主线胜绩", () => {
    let s = fixture();
    const close = conclaveCalendar(s).current!.closeAt;
    s.age += close - 3 - s.month;
    s.month = close - 3;
    expect(conclaveQuote(s, { kind: "tournament" }).error).toContain(
      "余期不足",
    );
    s = act(fixture(), { kind: "tournament" });
    s = fight(s);
    expect(s.conclave.tournament.wins).toBe(1);
    s.age += close - s.month;
    s.month = close;
    expect(conclaveCalendar(s).active).toBe(false);
    expect(conclaveQuote(s, { kind: "tournament" }).error).toContain("等下届");
    expect(s.conclave.wins).toBe(1);
    const next = conclaveCalendar(s).next!.openAt;
    s.age += next - s.month;
    s.month = next;
    s = act(s, { kind: "tournament" });
    expect(s.conclave.tournament.edition).toBe(2);
    expect(s.conclave.tournament.wins).toBe(0);
  });
  it("撤离、败退、重试、刷新均不能重报本届；常设考核仍可恢复主线", () => {
    let s = act(fixture(), { kind: "tournament" });
    s = act(s, { kind: "withdraw" });
    expect(s.injury).toBe(0);
    expect(s.conclave.tournament.result).toBe("retired");
    expect(conclaveQuote(s, { kind: "tournament" }).error).toContain("等下届");
    expect(conclaveQuote(migrateSave(s), { kind: "contest" }).error).toBe("");
    s = act(fixture(), { kind: "tournament" });
    s.conclave.duel!.hp = 1;
    const beforeLoss = s;
    const finalMove = { kind: "move", move: "strike", useHerbs: false } as const;
    s = act(s, finalMove);
    expect(s.conclave.tournament.result).toBe("lost");
    expect(s.injury).toBe(2);
    const defeat = actionReceipt(beforeLoss, s, { type: 'conclave', action: finalMove });
    expect(defeat?.tone).toBe('warning');
    expect(defeat?.notes[0]).toContain('入境胜绩');
    expect(defeat?.next).toContain('歇脚处静养');
    expect(defeat?.milestone).toBeUndefined();
    expect(conclaveQuote(s, { kind: "tournament" }).error).toContain("等下届");
  });
  it("两胜保留入境资格，正式第三轮更强，夺魁奖原子结算且永久退籍", () => {
    let s = veteran();
    s.conclave.preparation = "ward";
    const before = s.stones,
      herbs = s.herbs,
      pills = s.growth.medicines.spirit;
    const moves: ConclaveAction[] = [];
    for (let round = 0; round < 3; round++) {
      s = act(s, { kind: "tournament" });
      moves.push({ kind: "tournament" });
      expect(conclaveFoe(s).hp).toBe(tournamentFoe(s, 3, round).hp);
      while (s.conclave.duel) {
        const action = tournamentMove(s);
        moves.push(action);
        const previous = s;
        s = act(s, action);
        const feedback = actionReceipt(previous, s, {type:'conclave', action});
        if (!s.conclave.duel) {
          expect(feedback?.spotlight).toBe(true);
          expect(feedback?.milestone?.kind).toBe(round === 2 ? 'champion' : undefined);
          if (round === 2) {
            for (const [i, seed] of [1,7000,13000].entries()) {
              const before = { ...previous, seed };
              const after = act(before, action);
              const art = earnedArts[crownPool[i]!];
              expect(after.seed).toBe(draw(seed).seed);
              expect(crownArt(after)).toEqual(art);
              expect(after.conclave.last).toContain(art.name);
              expect(crownArt(migrateSave(after))).toEqual(art);
              expect(crownArt(act(before, action))).toEqual(art);
              const left = act(after,{kind:"leave"});
              expect(left.seed).toBe(after.seed);
              expect(crownArt(left)).toEqual(art);
            }
            expect(feedback?.milestone?.hero).toContain('golden-idle');
            expect(feedback?.milestone?.title).toContain('第3届');
            expect(feedback?.milestone?.championship).toEqual({winner: s.name, venue: 'conclave'});
            expect(feedback?.changes.some(change => change.label === '灵石')).toBe(true);
            expect(actionReceipt(s, structuredClone(s), {type:'conclave', action})?.milestone).toBeUndefined();
          }
        }
      }
      expect(s.conclave.tournament.wins, s.conclave.last).toBe(round + 1);
      if (round === 1)
        expect(conclaveCalendar(s).supplement.qualified).toBe(true);
    }
    const reward = tournamentReward(3);
    expect(s.stones - before).toBe(reward.stones); // no per-round prize
    expect(s.herbs).toBeLessThanOrEqual(herbs + reward.herbs);
    expect(s.growth.medicines.spirit - pills).toBe(reward.spirit);
    expect(s.conclave.tournament.championEdition).toBe(3);
    expect(conclaveQuote(s, { kind: "tournament" }).error).toContain("永久");
    const old = structuredClone(s);
    s = dispatch(s, {
      type: "conclave",
      action: { kind: "move", move: "strike" },
      id: "double-prize",
    });
    expect(s).toEqual(old);
    const future = conclaveCalendar(s).next!.openAt;
    s.age += future - s.month;
    s.month = future;
    expect(
      conclaveQuote(migrateSave(s), { kind: "tournament" }).error,
    ).toContain("永久");
    const replay = () => {
      let n = veteran();
      n.conclave.preparation = "ward";
      return moves.reduce(
        (g, a, i) =>
          dispatch(g, { type: "conclave", action: a, id: `replay-${i}` }),
        n,
      );
    };
    expect(replay()).toEqual(replay());
  });
  it("已开局不跨月，死亡/事件冻结；战中身份与届次不可伪造", () => {
    const s = act(fixture(2), { kind: "tournament" }),
      month = s.month;
    const n = act(s, { kind: "move", move: "discern" });
    expect(n.month).toBe(month);
    const bad = structuredClone(s);
    bad.conclave.duel!.index = 0;
    expect(validState(bad)).toBe(false);
    for (const status of ["dead", "complete"] as const) {
      const locked = structuredClone(s);
      locked.status = status;
      expect(
        dispatch(locked, {
          type: "conclave",
          action: { kind: "move", move: "strike" },
          id: "frozen",
        }),
      ).toBe(locked);
    }
  });
  it("首届可提前两月赴会，遇会讯暂停后继续航程不会提前入场", () => {
    let s = fixture();
    s.month -= 2;
    s.age -= 2;
    s.outerSea.reminded = false;
    s.conclave.location = "away";
    s.conclave.introduced = false;
    expect(validState(s)).toBe(true);
    expect(conclaveQuote(s, { kind: "visit" }).error).toBe("");
    s = act(s, { kind: "visit" });
    if (s.conclave.location === "away") s = act(s, { kind: "visit" });
    expect(s.conclave.location).toBe("court");
    expect(s.month).toBeGreaterThanOrEqual(conclaveEdition(s, 1)!.openAt);
  });
  it("v62进行中的旧第三场可收束，但不追认冠军、不允许新开第三场", () => {
    const old: any = withoutChronicle(fixture());
    old.version = 62;
    old.conclave.wins = 2;
    delete old.conclave.tournament;
    old.conclave.duel = {
      kind: "contest",
      index: 2,
      hp: 100,
      enemy: 1,
      turn: 0,
      effect: "",
      effort: null,
    };
    let s = migrateSave(old);
    expect(validState(s)).toBe(true);
    s = act(s, { kind: "move", move: "strike" });
    expect(s.conclave.wins).toBe(3);
    expect(s.conclave.tournament).toEqual(freshTournament());
    expect(conclaveQuote(s, { kind: "contest" }).error).toBeTruthy();
  });
  it("精确境界限制与损坏/未来存档保护；v62旧三胜不补冠、不补奖", () => {
    const s = fixture();
    s.realm = 3;
    expect(conclaveQuote(s, { kind: "tournament" }).error).toBeTruthy();
    expect(
      dispatch(s, {
        type: "conclave",
        action: { kind: "tournament" },
        id: "bad-realm",
      }),
    ).toBe(s);
    const old: any = withoutChronicle(fixture());
    old.version = 62;
    old.conclave.wins = 3;
    delete old.conclave.tournament;
    const n = migrateSave(old);
    expect(n.version).toBe(SAVE_VERSION);
    expect(n.conclave.tournament).toEqual(freshTournament());
    expect(n.stones).toBe(old.stones);
    expect(n.conclave.wins).toBe(3);
    expect(old.conclave.tournament).toBeUndefined();
    expect(() => migrateSave({ ...old, version: SAVE_VERSION + 1 })).toThrow();
    for (const data of [
      { ...freshTournament(), wins: 3 },
      { ...freshTournament(), edition: 1, championEdition: 1 },
      { ...freshTournament(), result: "bogus" },
    ]) {
      const bad = structuredClone(n);
      Object.assign(bad.conclave.tournament, data);
      expect(validState(bad)).toBe(false);
      expect(() => migrateSave(bad)).toThrow();
    }
  });
});

it('本届退赛后可直接候至下一届，实扣年月且不补发奖品', () => {
  let s = act(fixture(), {kind: 'tournament'});
  expect(conclaveCalendar(s).waitMeeting).toBeNull();
  expect(conclaveQuote(s, {kind:'wait', until:'meeting'}).error).toBeTruthy();
  s = act(s, {kind:'withdraw'});
  const next = conclaveCalendar(s).next!;
  expect(conclaveCalendar(s).waitMeeting?.openAt).toBe(next.openAt);
  const months = next.openAt - s.month;
  expect(conclaveQuote(s, {kind:'wait', until:'meeting'}).months).toBe(months);
  const n = act(s, {kind:'wait', until:'meeting'});
  expect(n.month).toBe(next.openAt);
  expect(n.age - s.age).toBe(months);
  expect(n.stones).toBe(s.stones);
  expect(n.herbs).toBe(s.herbs);
  expect(n.conclave.tournament.championEdition).toBeNull();
  expect(conclaveCalendar(n).registrationError).toBe('');
  expect(conclaveCalendar(n).waitMeeting).toBeNull();
});

it("试招能看见暗潮，开局先守再辨才可借潮，重载与结算一致", () => {
  for (const [main, response, title, feedback] of [
    ["spring", "guard", "引潮回春", "拢起青气"],
    ["blade", "strike", "借暗潮破印", "托起"],
    ["breath", "discern", "循潮照印", "逆行"],
  ] as const) {
    let s = act(fixture(1, conclaveCheckpoint(main)), { kind: "tournament" });
    for (const move of ["guard", "discern"] as const) {
      const copy = structuredClone(s);
      const result = conclaveRound(s, move)!;
      const next = nextExchange(s, move, result);
      expect(s).toEqual(copy);
      expect(next).toBe(move === "guard" ? "暗潮" : title);
      s = migrateSave(act(s, { kind: "move", move }));
      expect(conclavePhase(s)?.title).toBe(next);
    }
    const hit = conclaveRound(s, response)!;
    expect(hit.exchange.note).toContain(feedback);
    const after = act(s, { kind: "move", move: response });
    expect(after.conclave.duel?.enemy).toBe(hit.battle.enemy);
    expect(conclavePhase(after)?.window).toBeUndefined();
  }
  let other = act(fixture(), { kind: "tournament" });
  for (const move of ["strike", "discern"] as const) other = act(other, { kind: "move", move });
  expect(conclavePhase(other)?.window).toBeUndefined();
});

it("霜影与潮掌按时机反制，换势和终局不留旧提示", () => {
  for (const edition of [2, 3]) {
    const s = act(fixture(edition), { kind: "tournament" });
    const d = s.conclave.duel!;
    d.enemy = 12000;
    d.turn = 3;
    d.effect = "discern";
    d.effort!.moves.discern = 3;
    const title = edition === 2 ? "分水截掌" : "踏影截剑";
    expect(conclavePhase(s)?.title).toBe(title);
    expect(conclaveRound(s, "strike")!.exchange.note).toContain(edition === 2 ? "干纹" : "手腕");
    d.effect = "guard";
    expect(conclavePhase(s)?.window).toBeUndefined();
    d.enemy = 100;
    expect(nextExchange(s, "strike", conclaveRound(s, "strike")!)).toBeUndefined();
  }
});
