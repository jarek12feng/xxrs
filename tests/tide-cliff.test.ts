// @vitest-environment happy-dom
import { withoutShadows } from "./legacy-world";
import "./rival-policy";
import {
  mirrorOwner,
  type MoonMove,
} from "../src/foundation-journey/moon/record";
import {
  poolError,
  poolMoves,
  poolCost,
} from "../src/foundation-journey/moon/rules";
import { foundationBattleCue, foundationExchangeContact } from "../src/foundation-journey/battle-cues";
import { foundationTurn } from "../src/foundation-journey/combat";
import { foundationArtContext } from "../src/foundation-journey/combat-arts";
import { it, expect, beforeAll } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import {
  journeyPlayer,
  journeyCheckpoint,
} from "../tools/foundation-journey-checkpoint";
import {
  validState,
  migrateSave,
  dispatch,
  type State,
  type Intent,
} from "../src/core";
import {
  cliffMoves,
  cliffError,
} from "../src/foundation-journey/tide-cliff/rules";
import {
  type CliffMove,
  breaches,
} from "../src/foundation-journey/tide-cliff/record";
import { gateSkill } from "../src/foundation-journey/tide-cliff/preparation";
import { mainlineRomanceReady } from "../src/foundation-journey/heroine";
import { journeyOptions } from "../src/foundation-journey/view";
import { tacticalAdjustment } from "../src/foundation-journey/tactics";
import { ascensionOptions } from "../src/ascension/rules";
import { heartEvent } from "../src/social";
import { eventSpeech } from "../src/presentation/dialogue/event-speech";
import { cliffReply } from "../src/foundation-journey/tide-cliff/player";
import { invitation, rivalNews } from "../src/foundation-journey/moon/story";
import Panel from "../src/foundation-journey/FoundationPanel.vue";
import Scene from "../src/foundation-journey/tide-cliff/CliffScene.vue";

let early: State,
  back: State,
  window: State,
  trace: State,
  untrained: State,
  fight: State,
  duel: State,
  flood: State,
  done: State,
  home: State;
function play(s: State, ...actions: CliffMove[]) {
  const p = journeyPlayer(s);
  for (const action of actions) {
    expect(cliffError(p.state, action)).toBe("");
    p.send({ type: "tideCliff", action });
  }
  return p.state;
}
function reject(s: State, action: CliffMove) {
  expect(dispatch(s, { type: "tideCliff", action, id: "no" })).toBe(s);
}
beforeAll(() => {
  const p = journeyPlayer(journeyCheckpoint("male"));
  const act = (action: CliffMove) => p.send({ type: "tideCliff", action });
  p.act({ kind: "travel", destination: "ferry" });
  p.act({ kind: "journeyPurpose", purpose: "longevity" });
  early = p.state;
  act("thread");
  p.fight("well");
  p.act({ kind: "inherit", technique: "spring" });
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  p.cultivate(280);
  p.act({ kind: "travel", destination: "snow" });
  p.act({ kind: "routePrepare", route: "snow", method: "service" });
  p.act({ kind: "routeChoose", route: "snow", choice: "careful" });
  p.fight("deer");
  while (p.state.herbs < 14) p.send({ type: "supplies" });
  p.act({ kind: "routeProcess", route: "snow", method: "self" });
  p.act({ kind: "travel", destination: "home" });
  p.act({ kind: "mapPlan", plan: "public" });
  p.act({ kind: "contact", contact: "letters" });
  p.act({ kind: "depart" });
  p.cultivate(420);
  back = p.state;
  p.act({ kind: "reunion" });
  window = p.state;
  act("wait");
  p.act({ kind: "expeditionPlan" });
  p.act({ kind: "travel", destination: "frontier" });
  p.act({ kind: "report" });
  p.act({ kind: "signal" });
  p.fight("frontier");
  if (!p.state.foundationJourney.heroine.supplied) p.act({ kind: "supply" });
  p.act({ kind: "mentor" });
  trace = p.state;
  act("ledger");
  act("upper");
  act("rubbing");
  act("amendSeal");
  untrained = p.state;
  p.send({ type: "advance", activity: "meditate", months: 3 });
  fight = p.state;
  duel = p.act({ kind: "battle", battle: "sluice" });
  const q = journeyPlayer(fight);
  q.fight("sluice");
  flood = q.state;
  done = play(flood, "ebb", "rope", "he", "scroll");
  const end = journeyPlayer(done);
  end.fight("rescue");
  home = end.state;
}, 30000);
it("入井前留信物，分别后才收到贺崇两次相助的信，重逢时不抢先定情", () => {
  expect(early.secretPact.trial).toBe("none");
  expect(cliffMoves(early)).toEqual(["thread", "print"]);
  expect(play(early, "print").month).toBe(early.month);
  expect(play(early, "thread")).toEqual(play(early, "thread"));
  reject(play(early, "print"), "thread");
  expect(
    back.correspondence.letters
      .filter((l) => l.id.startsWith("tide-cliff:"))
      .map((l) => l.received),
  ).toEqual([
    back.foundationJourney.departedAt! + 1,
    back.foundationJourney.departedAt! + 3,
  ]);
  expect(cliffMoves(window)).toEqual(["wait", "race"]);
  expect(mainlineRomanceReady(window)).toBe(false);
  expect(dispatch(window, { type: "confess", id: "early" })).toBe(window);
});
it("药根可重新辨认，私印、药资和门路不能重复使用，旧档不增经历", () => {
  expect(migrateSave({ ...withoutShadows(early), version: 99 })).toEqual(withoutShadows(early));
  expect(() => migrateSave({ ...withoutShadows(duel), version: 99 })).toThrow();
  expect(migrateSave(JSON.parse(JSON.stringify(duel)))).toEqual(duel);
  const trained = {...trace, herbs:4, sense:22, spirit:{...trace.spirit, manual:"learned" as const}};
  const probe = play(trained,"probe");
  expect(probe.herbs).toBe(2);
  expect(probe.foundationJourney.cliff).toMatchObject({ledger:true,rubbing:true,spring:true});
  expect(cliffMoves(probe)).toContain("amendSeal");
  reject(probe,"probe");
  reject({...trained,herbs:1},"probe");
  reject(trace, "amendSeal");
  reject({ ...trace, status: "dead" }, "ledger");
  const a = play(trace, "ledger", "lower");
  expect(a.foundationJourney.cliff?.spring).toBeUndefined();
  expect(play(a, "upper").foundationJourney.cliff?.spring).toBe(true);
  reject({ ...a, herbs: 1 }, "pass");
  expect(play(a, "pass").herbs).toBe(a.herbs - 2);
  reject(play(a, "tamper"), "pass");
  reject(duel, "rope");
  const p = journeyPlayer(duel);
  p.act({ kind: "withdraw" });
  expect(
    p.act({ kind: "battle", battle: "sluice" }).foundationJourney.duel?.id,
  ).toBe("sluice");
  for (const patch of [
    { turns: ["he", "he"] },
    { gate: "rise", held: true },
    { turns: ["he", "rope", "scroll"] },
    { end: "returnMap" },
    { held: true },
    { rival: "fair" },
  ]) {
    const s = structuredClone(flood);
    Object.assign(s.foundationJourney.cliff!, patch);
    expect(validState(s)).toBe(false);
  }
});
it("同一个人多练三月神识可压闸。信物只省药，兼取不能倒序逃费，战后静修不补前账", () => {
  expect(untrained.sense).toBe(15);
  expect(fight.sense).toBe(18);
  expect(fight.month - untrained.month).toBe(3);
  const p = journeyPlayer(untrained);
  p.fight("sluice");
  expect(p.state.foundationJourney.cliff?.skill).toBeUndefined();
  expect(flood.foundationJourney.cliff?.skill).toBe("split");
  expect(done.herbs).toBe(flood.herbs);
  reject(p.state, "ebb");
  expect(play(p.state, "rope", "he").herbs).toBe(p.state.herbs);
  for (const order of [
    ["rope", "scroll"],
    ["scroll", "rope"],
  ] as const)
    expect(play(p.state, ...order).herbs).toBe(p.state.herbs - 3);
  const empty = play({ ...p.state, herbs: 0 }, "rope");
  reject(empty, "scroll");
  expect(cliffMoves(empty)).toContain("he");
  p.send({ type: "advance", activity: "meditate", months: 3 });
  expect(p.state.sense).toBe(18);
  reject(p.state, "ebb");
});
it("识海创伤会削弱分念。御器看装备，二阶灵器须与通达的主修相合", () => {
  const a = structuredClone(untrained);
  expect(gateSkill(a)).toBeUndefined();
  a.treasures.owned.bell = 1;
  expect(gateSkill(a)).toBeUndefined();
  a.treasures.equipped = ["bell"];
  expect(gateSkill(a)).toBe("bell");
  a.foundation = 21;
  expect(gateSkill(a)).toBeUndefined();
  a.treasures.equipped = [];
  a.journey.relics.vial = 2;
  expect(gateSkill(a)).toBe("vial");
  a.growth.training.spring = 1;
  expect(gateSkill(a)).toBeUndefined();
  const b = structuredClone(fight);
  b.spirit.trauma = 1;
  expect(gateSkill(b)).toBeUndefined();
});
it("争来的第三息可兼得传承；失手时只有两息。接应与归流试炼实际吃到出招差异", () => {
  const two = play(flood, "rise", "he", "rope");
  reject(two, "scroll");
  reject(two, "ebb");
  const p = journeyPlayer(flood);
  expect(p.act({ kind: "battle", battle: "rescue" })).toBe(flood);
  const q = journeyPlayer(done);
  q.act({ kind: "battle", battle: "rescue" });
  expect(tacticalAdjustment(q.state, "guard").note).toContain("双点归绳");
  expect(tacticalAdjustment(q.state, "discern").note).toContain("贺崇");
  const last = journeyPlayer(home);
  last.cultivate(500);
  last.act({ kind: "finish" });
  last.cultivate(599);
  last.act({ kind: "battle", battle: "culmination" });
  last.act({ kind: "move", move: "discern" });
  expect(tacticalAdjustment(last.state, "strike").note).toContain("折潮诀");
});
it("一次毁约可赔药重印、互诉心意、结契。再失信则只能同行，不能靠灵草改口", () => {
  expect(home.secretPact.aggressor).toBe("player");
  expect(cliffReply(home, "reprint")).toContain("先伸手夺简");
  expect(cliffReply(home, "reprint")).not.toContain("落款");
  const altered = structuredClone(home);
  altered.foundationJourney.cliff!.rival = "fair";
  altered.foundationJourney.cliff!.entry = "tamper";
  expect(cliffReply(altered, "reprint")).toContain("落款");
  expect(cliffReply(altered, "reprint")).not.toContain("夺简");
  expect(mainlineRomanceReady(home)).toBe(false);
  const restored = play(home, "reprint");
  expect(restored.herbs).toBe(home.herbs - 4);
  expect(mainlineRomanceReady(restored)).toBe(true);
  const p = journeyPlayer(restored);
  p.act({ kind: "travel", destination: "home" });
  p.send({ type: "confess" });
  expect(heartEvent(p.state)?.options[0]?.label).toContain("我也心悦你");
  p.send({
    type: "choose",
    instanceId: p.state.social.scene!.id,
    option: "yes",
  });
  const availableAtHome = () =>
    journeyOptions(p.state, "journey")
      .filter((o) => !o.error)
      .map((o) => o.action.kind);
  expect(availableAtHome()).toContain("propose");
  expect(availableAtHome()).not.toContain("covenant");
  p.act({ kind: "propose" });
  expect(availableAtHome()).toContain("covenant");
  p.act({ kind: "covenant" });
  expect(availableAtHome()).not.toContain("covenant");
  expect(availableAtHome()).toContain("sharedMoment");
  expect(p.state.foundationJourney.bond).toBe("covenant");
  expect(p.state.foundationJourney.last).toContain("尺绳");
  const q = journeyPlayer(play(flood, "scroll", "rope"));
  q.fight("rescue");
  expect(breaches(q.state.foundationJourney.cliff!)).toHaveLength(2);
  expect(cliffReply(q.state, "reprint")).toContain("迟了一步");
  if (q.state.herbs < 4) q.send({ type: "supplies" });
  const broken = play(q.state, "reprint");
  expect(invitation(broken)).not.toContain("腕");
  expect(mainlineRomanceReady(broken)).toBe(false);
  expect(dispatch(broken, { type: "confess", id: "too-late" })).toBe(broken);
  reject(broken, "returnMap");
  expect(mainlineRomanceReady(play(home, "silence"))).toBe(false);
});
it("失信未修复先谈水门，归流阵合后不再邀人去月潭", () => {
  expect(rivalNews(home, done).find((m) => m.kind === "invitation")?.title).toContain("水门");
  expect(invitation(home)).not.toContain("腕");
  expect(invitation(play(home, "reprint"))).toContain("腕");
  const late = structuredClone(home);
  late.foundationJourney.won.push("culmination");
  expect(rivalNews(late, done).some((m) => m.kind === "invitation")).toBe(false);
});
it("可以暂缓后再答应，也能明确选择只作同道，读档与高好感都不改口", () => {
  const start = play(home, "reprint");
  const p = journeyPlayer(start);
  p.send({ type: "confess" });
  expect(heartEvent(p.state)?.body).toContain("心上的人");
  expect(eventSpeech(p.state)?.lines[0]).toContain("手印");
  for (const line of eventSpeech(p.state)!.lines) expect(heartEvent(p.state)?.body).toContain(line);
  expect(heartEvent(p.state)?.body).not.toContain("道侣");
  p.send({
    type: "choose",
    instanceId: p.state.social.scene!.id,
    option: "later",
  });
  expect(mainlineRomanceReady(p.state)).toBe(true);
  p.send({ type: "confess" });
  expect(heartEvent(p.state)?.body).toContain("再想想");
  expect(
    heartEvent(p.state)?.options.find((o) => o.id === "friends")?.confirm,
  ).toContain("只作同道");
  const friends = p.send({
    type: "choose",
    instanceId: p.state.social.scene!.id,
    option: "friends",
  });
  expect(friends.social.answers.pledge).toBe("friends");
  expect(invitation(friends)).not.toContain("腕");
  expect(friends.log[0]?.text).not.toContain("船票");
  const saved = migrateSave(JSON.parse(JSON.stringify(friends)));
  saved.social.affection = 100;
  expect(dispatch(saved, { type: "confess", id: "again" })).toBe(saved);
  expect(
    dispatch(saved, {
      type: "foundationJourney",
      action: { kind: "propose" },
      id: "bypass",
    }),
  ).toBe(saved);
  expect(
    dispatch(saved, {
      type: "foundationJourney",
      action: { kind: "covenant" },
      id: "bypass",
    }),
  ).toBe(saved);
  expect(saved.social.bonded).toBe(false);
});
it("道心只可替代一次稳脉，不重复减紊乱", () => {
  const s = play(home, "reprint");
  s.ascension = { realm: 1, step: 1, strain: 2, history: ["引气"] };
  expect(ascensionOptions(s).find((o) => o.id === "resolve")?.strain).toBe(-2);
  const once = dispatch(s, {
    type: "ascension",
    action: "resolve",
    id: "resolve",
  });
  expect(once.ascension).toMatchObject({ step: 2, strain: 0 });
  expect(
    dispatch(once, { type: "ascension", action: "resolve", id: "again" }),
  ).toBe(once);
  expect(once.herbs).toBe(s.herbs);
});
it("鼍将的链响、出水链扣与松链各有对应的破招与失手机会", () => {
  const p = journeyPlayer(duel);
  for (const [move, cue, success, missed] of [
    ["discern", "铁链响", "循着链响", "另一股水底"],
    ["strike", "链扣翻出水面", "打偏链扣", "拔起铁锚"],
    ["guard", "铁链骤松", "卸开锚头", "越过水墙"],
  ] as const) {
    expect(foundationBattleCue(p.state)).toContain(cue);
    expect(foundationExchangeContact(p.state, move, true, 0)).toContain(success);
    const wrong = move === "guard" ? "strike" : "guard";
    expect(foundationExchangeContact(p.state, wrong, false, 1)).toContain(missed);
    p.act({kind:"move", move});
  }
});

it("鼍将能选自动或手动，救援待命时不抢读尚未写回的绳位", async () => {
  const state = shallowRef(duel),
    host = document.body.appendChild(document.createElement("div"));
  let sent: Intent | undefined;
  const app = createApp({
    render: () =>
      h(state.value.foundationJourney.duel ? Panel : Scene, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          sent = intent;
        },
      }),
  });
  app.mount(host);
  const click = async (text: string) => {
    [...host.querySelectorAll("button")]
      .find((b) => b.textContent?.includes(text))!
      .click();
    await nextTick();
  };
  try {
    await click("自动斗法");
    expect(host.textContent).toContain("开始斗法");
    await click("手动斗法");
    state.value = flood;
    await nextTick();
    await click("接苏婉宁");
    await nextTick();
    expect(document.activeElement?.textContent).toBe("再想想");
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(host.querySelector('[data-move="rope"]'));
    expect(host.textContent).not.toContain("确认 · 接苏婉宁");
    await click("接苏婉宁");
    await click("确认");
    expect(sent).toEqual({ type: "tideCliff", action: "rope" });
    expect(host.textContent).not.toContain("三个药工");
    state.value = play(flood, "rope");
    await nextTick();
    expect(host.textContent).toContain("三个药工");
  } finally {
    app.unmount();
    host.remove();
  }
});

function visit(s: State, ...moves: MoonMove[]) {
  const p = journeyPlayer(s);
  for (const action of moves) {
    expect(poolError(p.state, action)).toBe("");
    p.send({ type: "moonPool", action });
  }
  return p.state;
}
function stepOn(bank: "disc" | "flame" = "flame", delay = 0) {
  const p = journeyPlayer(visit(home, "reply", "mirror", "lamp", bank));
  if (delay) p.send({ type: "advance", activity: "meditate", months: delay });
  return p;
}
it("沉月台只在回信后计时，观物不耗月，不能跳步、重复领悟或篡改镜主", () => {
  expect(migrateSave({ ...withoutShadows(home), version: 100 })).toEqual(withoutShadows(home));
  expect(poolMoves(done)).toEqual([]);
  expect(poolMoves(home)).toEqual(["reply"]);
  expect(
    dispatch(home, { id: "skip", type: "moonPool", action: "flame" }),
  ).toBe(home);
  const wait = journeyPlayer(home);
  wait.send({ type: "advance", activity: "meditate", months: 6 });
  expect(mirrorOwner(wait.state)).toBeUndefined();
  const x = visit(home, "reply", "lamp", "mirror");
  expect(x.month).toBe(home.month);
  expect(poolMoves(x)).toContain("measure");
  expect(poolMoves({ ...x, sense: 1 })).not.toContain("measure");
  expect(visit(x, "measure").foundationJourney.moon?.measured).toBe("sense");
  expect(
    dispatch(x, { id: x.seen.at(-1)!, type: "moonPool", action: "disc" }),
  ).toBe(x);
  expect(() => migrateSave({ ...withoutShadows(x), version: 100 })).toThrow();
  for (const bad of [
    { sent: x.month + 1 },
    { bank: "deep" },
    { pulled: true },
    { lotus: true },
    { prize: "bloom" },
    { wonAt: x.month },
    { fake: true },
  ]) {
    const y = structuredClone(x);
    Object.assign(y.foundationJourney.moon!, bad);
    expect(validState(y)).toBe(false);
  }
  const p = stepOn();
  p.fight("moon");
  expect(p.state.month).toBe(home.month + 1);
  p.send({ type: "advance", activity: "meditate", months: 6 });
  expect(poolMoves(p.state)).toEqual(["dive", "edge"]);
  expect(
    p.state.correspondence.letters.some((l) => l.id === "moon-pool:late"),
  ).toBe(false);
  const edge = visit(p.state, "edge"),
    bloom = visit(p.state, "dive", "bloom");
  expect(mirrorOwner(edge)).toBe("player");
  expect(mirrorOwner(bloom)).toBe("pool");
  expect(poolMoves(edge)).toEqual([]);
  expect(
    dispatch(edge, { id: "repeat", type: "moonPool", action: "bloom" }),
  ).toBe(edge);
  const fake = structuredClone(edge);
  fake.foundationJourney.moon!.prize = "echo";
  expect(validState(fake)).toBe(false);
  expect(migrateSave(JSON.parse(JSON.stringify(edge)))).toEqual(edge);
});
it("倒月潭实石抢攻，虚石吃浪，苏婉宁的归索只救一次，撤出再战不会重置", () => {
  const p = stepOn(),
    bad = stepOn("disc");
  for (const f of [p, bad]) f.act({ kind: "battle", battle: "moon" });
  expect(foundationArtContext(p.state)).toMatchObject({
    opponent: "beast",
    terrain: "wet",
  });
  const a = foundationTurn(p.state, "discern")!,
    b = foundationTurn(bad.state, "discern")!;
  expect(a.exchange.damage - b.exchange.damage).toBe(60);
  expect(b.exchange.incoming - a.exchange.incoming).toBe(50);
  for (const move of ["discern", "strike", "discern", "discern"] as const) {
    const preview = foundationTurn(p.state, move)!;
    p.act({ kind: "move", move });
    expect(p.state.foundationJourney.duel?.hp).toBe(preview.battle.hp);
    if (p.state.foundationJourney.moon?.pulled) {
      expect(preview.exchange.note).toContain("苏婉宁");
      break;
    }
  }
  expect(p.state.foundationJourney.moon?.pulled).toBe(true);
  p.act({ kind: "withdraw" });
  const again = journeyPlayer(migrateSave(JSON.parse(JSON.stringify(p.state))));
  again.act({ kind: "battle", battle: "moon" });
  for (const move of ["discern", "strike", "discern"] as const) {
    expect(foundationTurn(again.state, move)?.exchange.note).not.toContain(
      "拽断",
    );
    again.act({ kind: "move", move });
  }
});
it("出战也计入第六月，救贺崇后可免药拓镜痕，错过仍可取莲，来信各一次", () => {
  const p = stepOn("disc", 5);
  expect(mirrorOwner(p.state)).toBe("pool");
  p.fight("moon");
  expect(mirrorOwner(p.state)).toBe("he");
  expect(
    p.state.correspondence.letters
      .filter((l) => /^moon-pool:(race|late)$/.test(l.id))
      .map((l) => l.received - home.month),
  ).toEqual([3, 6]);
  expect(poolMoves(p.state)).toEqual(["dive", "echo"]);
  expect(poolCost(p.state, "echo")).toBe(0);
  const earned = visit(p.state, "echo");
  expect(earned.herbs).toBe(p.state.herbs);
  expect(mirrorOwner(visit(p.state, "dive", "bloom"))).toBe("he");
  const alone = journeyPlayer(play(flood, "scroll", "rope"));
  alone.fight("rescue");
  while (alone.state.herbs < 7) alone.send({ type: "supplies" });
  const delayed = journeyPlayer(
    visit(alone.state, "reply", "lamp", "mirror", "flame"),
  );
  delayed.send({ type: "advance", activity: "meditate", months: 6 });
  delayed.fight("moon");
  const stranger = delayed.state;
  expect(poolCost(stranger, "echo")).toBe(3);
  expect(poolError({ ...stranger, herbs: 2 }, "echo")).toContain("尚缺");
  expect(visit({ ...stranger, herbs: 3 }, "echo").herbs).toBe(0);
});
it("沉月台所得在归流第二合实际兑现，胜后封潭仍保留所得", () => {
  const start = stepOn();
  start.fight("moon");
  for (const [prize, first, second] of [
    ["edge", "guard", "strike"],
    ["bloom", "discern", "guard"],
  ] as const) {
    const p = journeyPlayer(visit(start.state, "dive", prize));
    p.cultivate(500);
    p.act({ kind: "finish" });
    p.cultivate(599);
    p.act({ kind: "battle", battle: "culmination" });
    p.act({ kind: "move", move: first });
    const base = structuredClone(p.state);
    delete base.foundationJourney.moon!.prize;
    const a = foundationTurn(p.state, second)!,
      b = foundationTurn(base, second)!;
    if (prize === "edge")
      expect(a.exchange.damage - b.exchange.damage).toBe(90);
    else
      expect(a.exchange.incoming).toBe(Math.max(0, b.exchange.incoming - 90));
    p.act({ kind: "move", move: second });
    expect(p.state.foundationJourney.duel?.hp).toBe(a.battle.hp);
    p.act({ kind: "withdraw" });
    p.fight("culmination");
    expect(poolMoves(p.state)).toEqual([]);
    expect(p.state.foundationJourney.moon?.prize).toBe(prize);
  }
});

it("无名渡轻装、窗前月白衫、古道展图、沉月台束袖；灵虺也可切换自动斗法", async () => {
  const state = shallowRef(early),
    atPool = shallowRef(false);
  const host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () =>
      h(atPool.value ? Panel : Scene, {
        game: state.value,
        busy: false,
        onAct: (i: Intent) => {
          state.value = dispatch(state.value, {
            ...i,
            id: "click-" + state.value.seen.length,
          });
        },
      }),
  });
  try {
    app.mount(host);
    const art = () =>
      host.querySelector('img[alt="苏婉宁"]')?.getAttribute("src");
    expect(art()).toContain("shentinglan-travel");
    state.value = window;
    await nextTick();
    expect(art()).toContain("shentinglan-jade");
    expect(host.querySelector(".cliff-scene")?.getAttribute("style")).toContain(
      "wayfarer-study",
    );
    state.value = home;
    await nextTick();
    expect(art()).toContain("shentinglan-work");
    atPool.value = true;
    await nextTick();
    const click = async (label: string) => {
      const button = [...host.querySelectorAll("button")].find((b) =>
        b.textContent?.includes(label),
      );
      expect(button, label).toBeDefined();
      button!.click();
      await nextTick();
    };
    await click("沉月台");
    expect(art()).toContain("shentinglan-tide");
    expect(state.value.foundationJourney.moon).toBeUndefined();
    for (const label of [
      "回她的信",
      "细看灯穗",
      "拂净铜镜",
      "踏灯下石",
      "挑战衔月",
      "自动斗法",
    ])
      await click(label);
    expect(host.textContent).toContain("开始斗法");
  } finally {
    app.unmount();
    host.remove();
  }
});
