import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { hanEscapeWindow, lizhaoRound, lizhaoTell } from "../src/lizhao/combat";
import { hanArtContext, hanArts } from "../src/lizhao/han-current";
import { lizhaoQuote, type LizhaoAction } from "../src/lizhao/rules";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { lizhaoRevisitCheckpoint } from "../tools/world-revisits-checkpoint";

let start: State;
beforeAll(() => {
  const p = goldenCompletionPlayer(lizhaoRevisitCheckpoint("seize"));
  p.lizhao({ kind: "rumor" });
  p.lizhao({ kind: "respond", response: "company" });
  p.lizhao({ kind: "fight" });
  start = p.state;
});

const play = (s: State, action: LizhaoAction) =>
  dispatch(s, { type: "lizhao", action, id: "han-" + s.lizhao.duel?.turn });
const bind = { kind: "move", move: "guard", art: "springBind" } as const;

it("伏潮湾可用已备的招式，守势和青木缚形各自结算，不重复耗草或回血", () => {
  expect(hanArts(start).map(a => a.id)).toEqual(expect.arrayContaining(["springBind", "pearlReflect"]));
  const forecast = lizhaoRound(start, "guard", "springBind")!;
  expect(forecast.healing).toBe(0);
  expect(forecast.damage).toBeLessThan(lizhaoRound(start, "guard")!.damage);
  const after = play(start, bind);
  expect(after.lizhao.duel).toMatchObject({ ...forecast.battle, effect: "guard" });
  expect(after.lizhao.last).toContain("青木缚形");
  expect(after.herbs).toBe(start.herbs - 1);
  expect(after.month).toBe(start.month);
  expect(after.seed).toBe(start.seed);
  expect(dispatch(after, { type: "lizhao", action: bind, id: "han-0" })).toBe(after);
  expect(play(after, { ...bind, art: "vialStream" })).toBe(after);
  expect(validState(after)).toBe(true);
});

it("追过浪头后韩砺舟借回流折返，渡船经历或阿满旧缆能辨暗流，横渡回流不等同外礁脱身", () => {
  const pursuit = play(play(start, bind), { kind: "move", move: "strike" });
  const reloaded = migrateSave(JSON.parse(JSON.stringify(pursuit)));
  expect(lizhaoTell(reloaded)).toContain("无名渡");
  expect(hanArtContext(reloaded)?.swordPursuit).toBe("bait");
  const unfamiliar = structuredClone(reloaded);
  unfamiliar.foundationJourney.ferryOutcome = "open";
  expect(lizhaoTell(unfamiliar)).not.toContain("无名渡");
  const miss = lizhaoRound(unfamiliar, "discern")!;
  const slip = lizhaoRound(reloaded, "discern")!;
  expect(miss.exchange.correct).toBe(false);
  expect(slip.exchange.correct).toBe(true);
  expect(slip.incoming).toBeLessThan(miss.incoming);
  expect(slip.damage).toBeLessThan(lizhaoRound(reloaded, "strike")!.damage);
  unfamiliar.lizhao.pilot = "herb";
  expect(lizhaoTell(unfamiliar)).toContain("阿满");
  expect(lizhaoRound(unfamiliar, "discern")!.exchange.contact).toContain("缆头");
  const cross = { kind: "move", move: "discern" } as const;
  const after = play(reloaded, cross);
  expect(after).toEqual(play(pursuit, cross));
  expect(hanEscapeWindow(after)).toBe(false);
  expect(after.lizhao.last).toContain("横过白线");
  expect(validState(after)).toBe(true);
});

it("借护识反照辨过外礁，可带药离湾或改用截击，撤离仍放弃雇契", () => {
  const shoal = play(play(start, bind), { kind: "move", move: "discern", art: "pearlReflect" });
  expect(hanEscapeWindow(shoal)).toBe(true);
  expect(hanArtContext(shoal)?.swordPursuit).toBe("intercept");
  expect(shoal.lizhao.last).toContain("护识反照");
  expect(play(shoal, { kind: "withdraw", route: "shoal" }).lizhao.pursuit).toBe("evaded");
});

it("拒收伪造、错位、缺装、缺药、非韩砺舟战招式，濒死不靠药气复活", () => {
  for (const art of ["", false, null, "__proto__", "qiWave", "pearlReflect"]) {
    const a = { ...bind, art } as LizhaoAction;
    expect(lizhaoQuote(start, a).error).toBeTruthy();
    expect(play(start, a)).toBe(start);
  }
  expect(lizhaoRound({ ...start, herbs: 0 }, "guard", "springBind")).toBeNull();
  const other = structuredClone(start);
  other.lizhao.duel!.kind = "inner";
  expect(hanArts(other)).toEqual([]);
  expect(lizhaoQuote(other, bind).error).toBeTruthy();
  const dying = structuredClone(start);
  dying.lizhao.duel!.hp = 1;
  const loss = lizhaoRound(dying, "guard", "vialStream")!;
  expect(loss.healing).toBe(0);
  expect(loss.outcome).toBe("loss");
});

it("同一式追风连剑，截住外礁退势与连追入回浪有别", () => {
  const second = play(start, bind);
  const committed = play(second, { kind: "move", move: "strike" });
  const read = play(second, { kind: "move", move: "discern" });
  // Change only the projected main technique to compare its two forms on the same loadout.
  function rush(s: State) {
    const blade = structuredClone(s);
    blade.journey.main = "blade";
    return lizhaoRound(blade, "strike", "swordRush")!;
  }
  const bait = rush(committed), cut = rush(read);
  expect(cut.damage).toBeGreaterThan(bait.damage);
  expect(cut.incoming).toBeLessThan(bait.incoming);
  expect(cut.exchange.note).toContain("截住退势");
  expect(bait.exchange.contact).toContain("借回浪");
  expect(lizhaoRound(committed, "strike")!.incoming).toBeGreaterThan(lizhaoRound(committed, "discern")!.incoming);
});
