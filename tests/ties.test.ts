// @vitest-environment happy-dom
import { withoutOriginRoad, withoutShadows } from "./legacy-world";
import "./rival-policy";
import { socialConversation } from "../src/social-conversation";
import { reading, receipt, tieBenefit } from "../src/ties/story";
import { legacyError, skyLetterReply } from "../src/nascent-journey/ending-legacy";
import { stationGreeting, suCopy, suError } from "../src/nascent-journey/su-return";
import { ruanRound } from "../src/nascent-journey/ruan/bout";
import { suReply, response } from "../src/nascent-journey/ruan/story";
import { contactBoundary } from "../src/ties/record";
import { preview as courtPreview } from "../src/nascent-journey/hearing/view";
import { cordCost, pass } from "../src/nascent-journey/hearing/record";
import { east, canSplit } from "../src/nascent-journey/hearing/rules";
import {
  starError,
  needsEye,
  litEye,
  starExchange,
} from "../src/nascent-journey/star-recovery";
import { nascentBaseGain } from "../src/nascent-journey/growth";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import { beforeAll, it, expect, vi } from "vitest";
import { commandFilm } from "../src/presentation/cinema-events";
import { createApp, h, shallowRef, nextTick } from "vue";
import {
  validState,
  migrateSave,
  dispatch,
  type Intent,
  type State,
} from "../src/core";
import type { DebtMove } from "../src/conclave/old-debt/record";
import { rivalFate } from "../src/conclave/old-debt/fate";
import { wickTell } from "../src/conclave/old-debt/wick-story";
import { lamp, wickEffect } from "../src/conclave/old-debt/wick";
import DebtScene from "../src/conclave/old-debt/DebtScene.vue";
import { tieMoves } from "../src/ties/rules";
import {
  routeFor,
  tieTitle,
  privateEscort,
  trained,
  type TieAction,
} from "../src/ties/record";
import { personalContacts } from "../src/correspondence/personal";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { condensationCheckpoint } from "../tools/golden-core-checkpoint";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import {
  goldenLateCheckpoint,
  finishGoldenCompletion,
  goldenCompletionPlayer,
} from "../tools/golden-completion-checkpoint";
import { chooseThunderMove } from "../tools/nascent-thunder-policy";
import { nascentTrialPreview, nascentQuote } from "../src/nascent-soul/rules";
import { crossingQuote } from "../src/nascent-soul/crossing";
import { thunderExchange } from "../src/nascent-soul/thunder";
import { result, trueBank, release } from "../src/conclave/old-debt/record";
import { heartEvent, dispatchSocial, relationship, relationshipGoal } from "../src/social";
import { eventSpeech } from "../src/presentation/dialogue/event-speech";
import Scene from "../src/ties/LettersScene.vue";

// Change only the route policy. Every transition is still a public command.
vi.mock(import("../tools/golden-core-checkpoint"), async (original) => {
  const mod = await original();
  return {
    ...mod,
    condensationCheckpoint(...args) {
      const p = journeyPlayer(mod.condensationCheckpoint(...args));
      p.send({ type: "confess" });
      p.send({
        type: "choose",
        instanceId: p.state.social.scene!.id,
        option: "yes",
      });
      return p.send({ type: "ties", action: "release" });
    },
  };
});
vi.mock(import("../tools/outer-sea-checkpoint"), async (original) => {
  const mod = await original();
  return {
    ...mod,
    outerSeaCheckpoint(...args) {
      const p = journeyPlayer(mod.outerSeaCheckpoint(...args));
      return p.send({ type: "ties", action: "sendMap" });
    },
  };
});

let love: State, single: State, embark: State, ready: State, trial: State;
function act(s: State, ...moves: TieAction[]) {
  const p = journeyPlayer(s);
  for (const action of moves) {
    const before = p.state;
    p.send({ type: "ties", action });
    expect(p.state).not.toBe(before);
  }
  return p.state;
}
function reject(s: State, action: TieAction) {
  expect(dispatch(s, { type: "ties", action, id: "denied" })).toBe(s);
}
beforeAll(async () => {
  const raw = await vi.importActual<
    typeof import("../tools/golden-core-checkpoint")
  >("../tools/golden-core-checkpoint");
  const p = journeyPlayer(raw.condensationCheckpoint());
  p.send({ type: "confess" });
  p.send({
    type: "choose",
    instanceId: p.state.social.scene!.id,
    option: "yes",
  });
  p.act({ kind: "propose" });
  love = p.state;
  single = condensationCheckpoint();
  const sea = await vi.importActual<
    typeof import("../tools/outer-sea-checkpoint")
  >("../tools/outer-sea-checkpoint");
  embark = sea.outerSeaCheckpoint();
  const c = finishGoldenCompletion(goldenLateCheckpoint()).checkpoints;
  ready = c["nascent-ready"]!;
  trial = c["completion-trial"]!;
}, 30000);
it("早年暂缓结契，重议婚事后各处称谓跟随议礼、落款与合席", () => {
  const s = structuredClone(act(love, "wait"));
  s.realm = 2;
  s.nascentSoul.ceremony = "discussed";
  expect(relationship(s)).toContain("议礼");
  expect(socialConversation(s).join("")).toContain("哪件事没说定");
  expect(reading(s)).toContain("商量过");
  s.nascentSoul.ceremony = "witnessed";
  expect(relationship(s)).toContain("待合席");
  expect(socialConversation(s).join("")).toContain("饭菜");
  expect(reading(s)).not.toContain("夫君");
  s.nascentSoul.ceremony = "married";
  s.foundationJourney.bond = "covenant";
  expect(relationship(s)).toBe("道侣");
  expect(socialConversation(s).join("")).toContain("夫君");
  expect(reading(s)).toContain("夫君");
});
it("约书可暂缓后结契，相许独行和归还约书均不再结契，保留曾经定情", () => {
  expect(love.foundationJourney.bond).toBe("promised");
  expect(reading(love)).toContain("另一行");
  expect(relationship(love)).toContain("待落款");
  expect(receipt(single, "release")).not.toContain("腕绳");
  expect(socialConversation(act(love, "apart")).join("")).toContain("各自去修行");
  expect(tieMoves(love)).toEqual(["wait", "apart", "release"]);
  const wait = journeyPlayer(act(love, "wait"));
  expect(socialConversation(wait.state).join("")).toContain("收好");
  expect(relationshipGoal(wait.state)).toContain("收好");
  wait.send({ type: "advance", activity: "meditate", months: 12 });
  wait.act({ kind: "covenant" });
  expect(wait.state.foundationJourney.bond).toBe("covenant");
  expect(relationship(wait.state)).toBe("道侣");
  expect(reading(wait.state)).toContain("夫君");
  expect(tieBenefit(wait.state)).toContain("六印");
  const after = structuredClone(wait.state);
  after.nascentSoul.trialWon = true;
  expect(tieBenefit(after)).toBe("");
  expect(reading(after)).not.toContain("禁室");
  reject(wait.state, "release");
  for (const choice of ["apart", "release"] as const) {
    const s = act(love, choice);
    expect(s.social.bonded).toBe(choice === "apart");
    expect(s.social.answers.pledge).toBe("yes");
    expect(s.foundationJourney.bond).toBe("none");
    expect(
      dispatch(s, {
        id: "promise",
        type: "foundationJourney",
        action: { kind: "propose" },
      }),
    ).toBe(s);
    expect(dispatch(s, { id: "retry", type: "confess" })).toBe(s);
    reject(s, "wait");
    expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  }
  expect(single.social.bonded).toBe(false);
  expect(trained(single)).toBe(false);
  reject(act(love, "apart"), "listen");
});
it("独修问心失败不授法，成功后首合破印会耗心神，不刷收益", () => {
  const missed = act({ ...single, herbs: 5 }, "listen", "follow");
  expect(trained(missed)).toBe(false);
  const won = act(missed, "listen", "steady");
  expect(trained(won)).toBe(true);
  reject(won, "listen");
  const s = structuredClone(trial);
  s.ties!.focus = "learned";
  const before = s.nascentSoul.trial!;
  expect(validState(s)).toBe(true);
  expect(nascentTrialPreview(s, "break")).toMatchObject({
    seals: 1,
    bodyLoss: 0,
    mindLoss: 3,
  });
  const p = goldenCompletionPlayer(s);
  p.nascent({ kind: "trialMove", move: "break" });
  expect(p.state.nascentSoul.trial).toMatchObject({
    seals: 1,
    body: before.body,
    mind: before.mind - 3,
  });
  expect(nascentTrialPreview(p.state, "break")?.gift).toBe("");
});
it("护体与守神只在各自的轮次兑现，相许不等于结契", () => {
  const pair = structuredClone(trial);
  pair.social.bonded = true;
  delete pair.ties;
  pair.foundationJourney.bond = "covenant";
  expect(nascentTrialPreview(pair, "body")).toMatchObject({
    seals: 1,
    bodyLoss: 0,
  });
  pair.foundationJourney.bond = "none";
  pair.ties = { choice: "apart", decided: pair.month };
  expect(nascentTrialPreview(pair, "body")?.seals).toBe(0);
  pair.nascentSoul.trial!.turn = 1;
  expect(nascentTrialPreview(pair, "mind")).toMatchObject({
    recover: 3,
    seals:
      (nascentTrialPreview({ ...pair, ties: undefined }, "mind")?.seals ?? 0) +
      1,
  });
  pair.nascentSoul.trial!.turn = 2;
  expect(nascentTrialPreview(pair, "mind")?.recover).toBe(1);
});
it("苏按既往署名和接船条件作决定，跨月、读档不重发，不能指定她的伴侣", () => {
  expect(embark.ties?.voyage?.route).toBeUndefined();
  expect(dispatch(embark, { type: "background", id: "at-sea" })).toBe(embark);
  const hidden = structuredClone(embark);
  hidden.foundationJourney.heroine.map = "detour";
  expect(routeFor(hidden, hidden.ties!.voyage!)).toBe("school");
  expect(
    embark.correspondence.letters.filter((l) => l.id === "ties:shore"),
  ).toHaveLength(1);
  for (const [start, route] of [
    [embark, "crew"],
    [outerSeaCheckpoint(), "married"],
    [act(embark, "sendBoat"), "married"],
  ] as const) {
    const p = journeyPlayer(start);
    p.send({ type: "advance", activity: "work", months: 12 });
    expect(p.state.ties?.voyage?.route).toBe(route);
    expect(
      p.state.correspondence.letters
        .filter((l) => l.id === "ties:return")
        .map((l) => l.received),
    ).toEqual([start.ties!.voyage!.start + 3]);
    if (route === "married") {
      const friends = journeyPlayer(p.state);
      friends.send({ type: "outing", outing: "walk" });
      friends.send({
        type: "choose",
        instanceId: friends.state.social.scene!.id,
        option: "stay",
      });
      friends.send({ type: "outing", outing: "night" });
      const scene = heartEvent(friends.state)!;
      expect(scene.body).toContain("贺崇");
      expect(eventSpeech(friends.state)?.lines.join("")).toContain("空阶");
      expect(scene.options[0]!.label).toContain("副图");
      friends.send({
        type: "choose",
        instanceId: friends.state.social.scene!.id,
        option: "promise",
      });
      expect(friends.state.social.bonded).toBe(false);
      expect(validState(friends.state)).toBe(true);
    }
    reject(p.state, "sendBoat");
    reject(p.state, "sendMap");
  }
  expect(embark.herbs - act(embark, "sendBoat").herbs).toBe(3);
  reject({ ...embark, herbs: 2 }, "sendBoat");
  reject({ ...embark, status: "dead" }, "sendMap");
  reject({ ...embark, pending: {} as State["pending"] }, "sendBoat");
});
it("雷前各自作答，因果在渡劫成功时落定，死讯与查证分开，证词不能改写死因", () => {
  expect(ready.ties?.voyage?.route).toBe("married");
  for (const [choice, cause] of [
    ["contest", "pact"],
    ["defend", "defend"],
    ["betray", "betray"],
    ["mercy", undefined],
    ["witness", undefined],
    ["ignore", "storm"],
  ] as const) {
    const base = structuredClone(ready);
    // The default late-game checkpoint passes the mark. Compare the signed variant in isolation.
    if (choice === "contest") {
      base.conclave.rival!.bank = trueBank(base);
      base.conclave.rival!.claim = release(base);
      expect(result(base)).toBe("won");
      expect(validState(base)).toBe(true);
    }
    const p = goldenCompletionPlayer(base);
    if (choice !== "ignore")
      p.send({
        type: "rivalDebt",
        action:
          choice === "contest" || choice === "witness" ? choice : "refuse",
      });
    if (choice === "mercy" || choice === "betray") {
      reject(p.state, "betray");
      p.send({ type: "ties", action: "challenge" });
    }
    if (choice === "mercy" || choice === "betray" || choice === "defend")
      p.send({ type: "ties", action: choice });
    p.nascent({ kind: "begin" });
    for (const move of ["channel", "observe", "unite"] as const)
      p.nascent({ kind: "step", move });
    expect(p.state.ties?.loss).toBeUndefined();
    if (choice === "defend")
      expect(thunderExchange(p.state, "guard")?.note).toContain("越界");
    reject(p.state, "deliver");
    p.until(
      () => !p.state.nascentSoul.thunder.battle,
      () =>
        p.nascent({ kind: "thunderMove", move: chooseThunderMove(p.state) }),
      "渡劫",
      36,
    );
    p.nascent({ kind: "emerge" });
    expect(p.state.realm).toBe(3);
    expect(p.state.ties?.loss?.cause).toBe(cause);
    if (!cause) {
      reject(p.state, "deliver");
      continue;
    }
    expect(p.state.ties?.loss?.heard).toBeUndefined();
    reject(p.state, "escort");
    reject(p.state, "testify");
    const known = act(p.state, "deliver");
    expect(personalContacts(known).some((c) => c.id === "su")).toBe(false);
    expect(nascentQuote(known, { kind: "contact" }).error).toBeTruthy();
    expect(dispatch(known, { type: "background", id: "private" })).toBe(known);
    const checked = act(known, choice === "defend" ? "testify" : "record");
    expect(checked.ties?.loss?.cause).toBe(cause);
    reject(checked, "testify");
    if (cause === "betray") {
      reject(checked, "escort");
      expect(tieTitle(act(checked, "returnSeal"))).toContain("公议");
    } else {
      const crew = act(checked, "escort");
      expect(privateEscort(crew)).toBe(choice === "defend");
      expect(crew.herbs).toBe(checked.herbs - 2);
      reject(crew, "escort");
      const q = goldenCompletionPlayer(crew);
      q.nascent({ kind: "celebrate", choice: "simple", office: "declined" });
      q.nascent({ kind: "survey" });
      q.nascent({ kind: "crossing", move: "wide" });
      expect(crossingQuote(q.state, "advance").months).toBe(1);
    }
    const courier = p.fork();
    courier.nascent({
      kind: "celebrate",
      choice: "simple",
      office: "declined",
    });
    expect(courier.state.ties?.loss?.heard).toBe(
      courier.state.ties!.loss!.at + 7,
    );
    reject(courier.state, "deliver");
  }
}, 30000);
it("v101 原样迁移，不接受跨版本私带、提前婚约、伪造死讯或互斥关系", () => {
  expect(migrateSave({ ...withoutShadows(love), version: 101 })).toEqual(withoutShadows(love));
  expect(() => migrateSave({ ...withoutShadows(single), version: 101 })).toThrow();
  for (const extra of [
    { choice: "apart" },
    { decided: single.month + 1 },
    { voyage: { start: 1, route: "married" } },
    { clash: "betray" },
    { loss: { at: 1, cause: "storm" } },
    { focus: "fake" },
    { fake: true },
  ])
    expect(validState({ ...single, ties: { ...single.ties, ...extra } })).toBe(
      false,
    );
  const a = act(embark, "sendMap");
  expect(relationshipGoal(a)).toContain("原图已托驿使");
  reject(a, "sendBoat");
  expect(
    dispatch(a, { type: "ties", action: "listen", id: a.seen.at(-1)! }),
  ).toBe(a);
});
it("旧信二次确认可取消，未确认不写档，确认后才能独修", async () => {
  const state = shallowRef(love),
    host = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    render: () =>
      h(Scene, {
        game: state.value,
        busy: false,
        onAct: (i: Intent) => {
          state.value = dispatch(state.value, { ...i, id: "letter-choice" });
        },
      }),
  });
  app.mount(host);
  const click = async (label: string) => {
    const b = [...host.querySelectorAll("button")].find((a) =>
      a.textContent?.includes(label),
    );
    expect(b).toBeDefined();
    b!.click();
    await nextTick();
    await nextTick();
  };
  try {
    await click("归还约书");
    expect(document.activeElement?.textContent).toContain("再想一想");
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    await nextTick();
    expect(document.activeElement).toBe(host.querySelector('[data-reply="release"]'));
    expect(state.value).toBe(love);
    await click("归还约书");
    await click("再想一想");
    expect(state.value).toBe(love);
    await click("归还约书");
    await click("确认 · 归还");
    expect(state.value.social.bonded).toBe(false);
    expect(host.textContent).toContain("独坐听潮");
  } finally {
    app.unmount();
    host.remove();
  }
});

function light(s: State, ...moves: DebtMove[]) {
  const p = goldenCompletionPlayer(s);
  for (const action of moves) p.send({ type: "rivalDebt", action });
  return p.state;
}
function denyLamp(s: State, action: DebtMove) {
  expect(dispatch(s, { type: "rivalDebt", action, id: "denied-wick" })).toBe(s);
}
it("北台手令分清倒影，误收后读档仍需续灯，功法和镜主决定可用手段", () => {
  expect(
    ready.correspondence.letters.filter((l) => l.id === "old-debt:fourth"),
  ).toHaveLength(1);
  expect(migrateSave({ ...withoutShadows(ready), version: 102 })).toEqual(withoutShadows(ready));
  denyLamp(ready, "teach");
  denyLamp(ready, "petition");
  denyLamp(embark, "edict");
  denyLamp({ ...ready, status: "dead" }, "edict");
  denyLamp({ ...ready, pending: {} as State["pending"] }, "edict");
  const first = light(ready, "edict");
  denyLamp(first, "edict");
  denyLamp(first, "retain");
  denyLamp({ ...first, sense: 1 }, "paired");
  expect(lamp(first)).toBe("inner");
  const miss = migrateSave(JSON.parse(JSON.stringify(light(first, "outer"))));
  expect(miss.conclave.rival?.wick?.scorched).toBe(true);
  denyLamp(miss, "outer");
  denyLamp({ ...miss, herbs: 0 }, "inner");
  const solved = light(miss, "inner");
  expect(solved.herbs).toBe(ready.herbs - 1);
  denyLamp(solved, "paired");
  denyLamp({ ...solved, herbs: 1 }, "teach");
  const copy = light(solved, "teach");
  expect(copy.herbs).toBe(ready.herbs - 3);
  expect(copy.month).toBe(ready.month);
  expect(
    copy.correspondence.letters.filter((l) => l.id === "old-debt:wick"),
  ).toHaveLength(1);
  expect(() => migrateSave({ ...withoutShadows(copy), version: 102 })).toThrow();
  denyLamp(copy, "teach");
  denyLamp(copy, "petition");
  const mirror = structuredClone(first);
  mirror.foundationJourney.moon = {
    sent: mirror.month - 1200,
    mirror: true,
    lamp: true,
    bank: "flame",
    wonAt: mirror.month - 1194,
  };
  mirror.foundationJourney.won.push("moon");
  expect(lamp(mirror)).toBe("outer");
  expect(light(mirror, "outer").conclave.rival!.wick!.solved).toBe("outer");
  for (const patch of [
    { solved: "outer" },
    { opened: ready.month + 1 },
    { decided: ready.month - 1 },
    { choice: "petition" },
    { choice: "skip" },
    { bogus: true },
  ]) {
    const s = structuredClone(copy);
    Object.assign(s.conclave.rival!.wick!, patch);
    expect(validState(s)).toBe(false);
  }
});
it("合拓能救下北台，不能挡住玩家的追击。上堂撤桩与签生死帖互斥", () => {
  const solve = light(ready, "edict", "inner");
  for (const [choice, fate, cause] of [
    ["retain", "雷台上的青玉盘", "storm"],
    ["teach", "第四盏灯", undefined],
    ["petition", "撤下来的北台令", undefined],
    ["betray", "空手下台", "betray"],
  ] as const) {
    let s = light(solve, choice === "betray" ? "teach" : choice);
    if (choice === "petition") {
      expect(s.conclave.rival?.answer).toBe("petition");
      denyLamp(s, "witness");
      denyLamp(s, "contest");
      denyLamp(s, "refuse");
      reject(s, "challenge");
    } else s = light(s, "refuse");
    if (choice === "betray") s = act(s, "challenge", "betray");
    denyLamp(s, "edict");
    const p = goldenCompletionPlayer(s);
    p.nascent({ kind: "begin" });
    for (const move of ["channel", "observe", "unite"] as const)
      p.nascent({ kind: "step", move });
    const tick = () =>
      p.nascent({ kind: "thunderMove", move: chooseThunderMove(p.state) });
    expect(wickEffect(p.state, "guard")).toEqual([]);
    p.until(
      () => p.state.nascentSoul.thunder.battle?.wave === 1,
      tick,
      "第二重",
      12,
    );
    const move =
      choice === "retain"
        ? "guard"
        : choice === "petition"
          ? "strike"
          : "discern";
    const plain = structuredClone(p.state);
    delete plain.conclave.rival!.wick;
    expect(
      thunderExchange(p.state, move, false)!.damage -
        thunderExchange(plain, move, false)!.damage,
    ).toBe(choice === "retain" ? 800 : choice === "petition" ? 500 : 600);
    expect(rivalFate(p.state)).toBeUndefined();
    if (choice === "petition") {
      expect(wickTell(p.state)).toContain("虚影反噬");
      const direct = structuredClone(p.state);
      const b = direct.nascentSoul.thunder.battle!;
      b.turn = 1;
      b.effect = "strike";
      expect(wickEffect(direct, "strike")).toEqual([]);
      p.nascent({ kind: "thunderMove", move: "discern" });
      expect(wickTell(p.state)).toContain("白痕");
      const control = structuredClone(p.state);
      delete control.conclave.rival!.wick;
      const counter = thunderExchange(p.state, "strike", false)!;
      expect(counter.damage - thunderExchange(control, "strike", false)!.damage).toBe(500);
      expect(counter.note).not.toContain("虚影噬神");
      expect(wickEffect(p.state, "guard")).toEqual([]);
      const legacy = structuredClone(p.state);
      legacy.nascentSoul.thunder.battle!.ruleset = 2;
      expect(wickEffect(legacy, "strike")).toEqual([]);
      p.nascent({ kind: "thunderMove", move: "strike" });
    } else tick();
    expect(wickEffect(p.state, move)).toEqual([]);
    p.until(() => !p.state.nascentSoul.thunder.battle, tick, "渡劫", 30);
    expect(rivalFate(p.state)?.title).toBe(fate);
    expect(p.state.ties?.loss?.cause).toBe(cause);
    expect(migrateSave(JSON.parse(JSON.stringify(p.state)))).toEqual(p.state);
  }
}, 30000);
it("对照独取符纹的存档，合拓后再立生死帖，贺崇只在正式天劫第二重首合拆招", () => {
  const solo = structuredClone(ready);
  solo.conclave.rival!.bank = trueBank(solo);
  solo.conclave.rival!.claim = release(solo);
  const p = goldenCompletionPlayer(
    light(solo, "edict", "paired", "teach", "contest"),
  );
  p.nascent({ kind: "begin" });
  for (const move of ["channel", "observe", "unite"] as const)
    p.nascent({ kind: "step", move });
  const tick = () =>
    p.nascent({ kind: "thunderMove", move: chooseThunderMove(p.state) });
  p.until(
    () => p.state.nascentSoul.thunder.battle?.wave === 1,
    tick,
    "二重",
    12,
  );
  const plain = structuredClone(p.state);
  delete plain.conclave.rival!.wick;
  const extra = (move: "strike" | "discern") =>
    thunderExchange(p.state, move, false)!.incoming -
    thunderExchange(plain, move, false)!.incoming;
  expect(extra("strike")).toBe(300);
  expect(extra("discern")).toBe(0);
  const practice = structuredClone(p.state);
  practice.nascentSoul.thunder.battle!.kind = "practice";
  expect(wickEffect(practice, "strike")).toEqual([]);
  p.until(() => !p.state.nascentSoul.thunder.battle, tick, "终雷", 30);
  expect(rivalFate(p.state)?.body).toContain("回灯式");
  expect(p.state.ties?.loss?.cause).toBe("pact");
});
it("玩家可先看代价、取消后独留，或放下宗令照常入关", async () => {
  const state = shallowRef(ready),
    host = document.createElement("div");
  let seq = 0;
  const app = createApp({
    render: () =>
      h(DebtScene, {
        game: state.value,
        busy: false,
        onAct: (i: Intent) => {
          state.value = dispatch(state.value, { ...i, id: "wick-ui-" + ++seq });
        },
      }),
  });
  app.mount(host);
  const click = async (label: string) => {
    const b = [...host.querySelectorAll("button")].find((a) =>
      a.textContent?.includes(label),
    );
    expect(b).toBeDefined();
    b!.click();
    await nextTick();
  };
  try {
    await click("第四盏灯");
    await click("翻开压");
    await click("收内灯");
    const s = state.value;
    await click("让阮芷");
    expect(host.textContent).toContain("放弃外桩");
    await click("再想一想");
    expect(state.value).toBe(s);
    await click("独留回灯谱");
    await click("确认 · 独留");
    await click("再谈照玄");
    expect(state.value.conclave.rival?.wick?.choice).toBe("retain");
    expect(state.value.conclave.rival?.answer).toBeUndefined();
  } finally {
    app.unmount();
  }
});

function dock(
  choice: "alive" | "defend" | "betray" | "pact" | "storm",
  teach = true,
  legacy = false,
) {
  const base = structuredClone(ready);
  base.conclave.rival!.bank = trueBank(base);
  base.conclave.rival!.claim = release(base);
  const p = goldenCompletionPlayer(
    light(
      base,
      "edict",
      "paired",
      teach ? "teach" : "retain",
      choice === "pact"
        ? "contest"
        : choice === "alive"
          ? "witness"
          : choice === "storm"
            ? "reverse"
            : "refuse",
    ),
  );
  if (choice === "betray") p.send({ type: "ties", action: "challenge" });
  if (choice === "betray" || choice === "defend")
    p.send({ type: "ties", action: choice });
  p.nascent({ kind: "begin" });
  for (const move of ["channel", "observe", "unite"] as const)
    p.nascent({ kind: "step", move });
  p.until(
    () => !p.state.nascentSoul.thunder.battle,
    () => p.nascent({ kind: "thunderMove", move: chooseThunderMove(p.state) }),
    "渡劫",
    36,
  );
  p.nascent({ kind: "emerge" });
  if (choice !== "alive") {
    expect(p.state.ties?.loss?.cause).toBe(choice);
    for (const action of [
      "deliver",
      choice === "defend" ? "testify" : "record",
      choice === "betray" ? "returnSeal" : "escort",
    ] as const)
      p.send({ type: "ties", action });
  }
  p.nascent({ kind: "celebrate", choice: "simple", office: "declined" });
  p.nascent({ kind: "survey" });
  p.nascent({ kind: "shelter" });
  p.nascent({ kind: "cross" });
  p.nascent({ kind: "crossing", move: "shore" });
  // 以护渡最后一程为旧档切点。v106 尚无三宗战局，第四舟邀信仍由实际靠岸事件寄出。
  let arrival = p;
  if (legacy) {
    const old = structuredClone(p.state);
    delete old.nascentJourney.war;
    arrival = goldenCompletionPlayer(migrateSave({ ...withoutShadows(old), version: 106 }));
  }
  arrival.nascent({ kind: "cross" });
  deniedAtDock(arrival.state, "ruanBout");
  expect(
    arrival.state.correspondence.letters.some((l) => l.id === "ruan:invite"),
  ).toBe(choice !== "alive");
  return trip(arrival.state, "visitFerry");
}
function trip(start: State, ...moves: NascentJourneyMove[]) {
  const p = goldenCompletionPlayer(start);
  for (const kind of moves)
    p.send({ type: "nascentJourney", action: { kind } });
  return p.state;
}
function deniedAtDock(s: State, ...moves: NascentJourneyMove[]) {
  for (const kind of moves)
    expect(
      dispatch(s, {
        type: "nascentJourney",
        action: { kind },
        id: "ruan-deny",
      }),
    ).toBe(s);
}
it("回灯式传到阮芷手中。问剑读档、停手重约、结盟护索和独修分开结算", () => {
  const start = dock("pact", true, true);
  expect(migrateSave({ ...withoutShadows(start), version: 103 })).toEqual(withoutShadows(start));
  deniedAtDock(start, "ruanSolo", "ruanAlly", "ruanAdmit");
  const open = trip(start, "ruanBout");
  expect(() => migrateSave({ ...withoutShadows(open), version: 103 })).toThrow();
  const forged = structuredClone(open);
  forged.nascentJourney.ruan!.duel!.hp--;
  expect(validState(forged)).toBe(false);
  const second = trip(open, "ruanGuard");
  expect(second.nascentJourney.ruan?.duel?.rival).toMatchObject({history:"g",pools:{focus:1}});
  expect(second.nascentJourney.note).toContain("灯下藏锋");
  deniedAtDock(second, "returnHome", "examineBlade", "ruanTrace", "ruanPart");
  const other = trip(dock("pact", false), "ruanBout", "ruanGuard");
  const counter = ruanRound(second, "strike")!,
    plain = ruanRound(other, "strike")!;
  expect(counter.damage).toBeLessThan(plain.damage);
  expect(counter.incoming).toBeGreaterThan(plain.incoming);
  const seen = trip(second, "ruanDiscern");
  expect(seen.nascentJourney.ruan?.trace).toBe("sword");
  const stopped = trip(seen, "ruanStop");
  deniedAtDock(stopped, "ruanSolo");
  expect(trip(stopped, "ruanBout").nascentJourney.ruan?.duel?.turn).toBe(0);
  const win = trip(seen, "ruanStrike", "ruanGuard");
  expect(win.nascentJourney.ruan?.bout).toBe("won");
  expect(win.herbs).toBe(start.herbs);
  const ally = trip(win, "ruanAlly"),
    solo = trip(win, "ruanSolo");
  expect(suReply(ally)).toContain("我没有");
  expect(contactBoundary(ally)).toContain("谢绝私信");
  expect(response(ally)).toContain("师娘");
  expect(stationGreeting(ally)).toContain("她愿替你守桥");
  expect(trip(ally, "inspectSuStation").nascentJourney.note).toContain("公簿");
  deniedAtDock(ally, "ruanSolo", "ruanAlly", "ruanPart", "ruanBout");
  expect(nascentBaseGain(ally, 0) - nascentBaseGain(start, 0)).toBeCloseTo(
    0.04,
  );
  expect(nascentBaseGain(solo, 0) - nascentBaseGain(start, 0)).toBeCloseTo(
    0.06,
  );
  expect(nascentBaseGain(ally, 600)).toEqual(nascentBaseGain(start, 600));
  const bridge = (s: State) =>
    trip(s, "examineBlade", "sheathBlade", "flyFurnace", "enterStar");
  const a = bridge(ally),
    b = bridge(solo),
    f = a.nascentJourney.starRecovery!.fight!;
  const swing = { move: "strike" } as const;
  expect(starExchange(a, { ...f, mode: "spar" }, swing).support).toBe(0);
  expect(starExchange(a, { ...f, turn: 3 }, swing).support).toBe(0);
  const after = (s: State) => {
    const p = goldenCompletionPlayer(s);
    p.send({ type: "nascentJourney", action: { kind: "starTurn", ...swing } });
    return p.state.nascentJourney.starRecovery!.fight!.hp;
  };
  expect(after(a) - after(b)).toBe(6);
}, 30000);
it("撤印追雷只能认案或离去，证词与原簿节省不同，存活的贺崇不会招来讨债", () => {
  const alive = dock("alive");
  deniedAtDock(alive, "ruanTrace", "ruanBout", "ruanPart");
  const pursued = dock("betray");
  const traced = trip(pursued, "ruanTrace");
  expect(traced.herbs).toBe(pursued.herbs - 1);
  deniedAtDock(traced, "ruanAlly", "ruanTrace");
  const admit = trip(traced, "ruanAdmit");
  expect(suReply(admit)).toContain("私信");
  expect(contactBoundary(admit)).toContain("呈书未撤");
  expect(stationGreeting(admit)).toContain("供词");
  expect(trip(admit, "inspectSuStation").nascentJourney.note).not.toContain(
    "图往这里寄",
  );
  expect(nascentBaseGain(admit, 0)).toBe(nascentBaseGain(pursued, 0));
  const forged = structuredClone(admit);
  forged.nascentJourney.ruan!.end = "ally";
  expect(validState(forged)).toBe(false);
  const defend = dock("defend");
  const testimony = trip(defend, "ruanTrace");
  expect(testimony.herbs).toBe(defend.herbs - 2);
  expect(response(testimony)).toContain("尺尾");
  expect(trip(testimony, "ruanAlly").nascentJourney.ruan?.end).toBe("ally");
  const storm = trip(dock("storm", false), "ruanTrace");
  expect(response(storm)).toContain("弟子印");
  deniedAtDock(trip(storm, "ruanPart"), "ruanBout", "ruanAlly");
}, 30000);

const toVault = (s: State) =>
  trip(s, "examineBlade", "sheathBlade", "flyFurnace");
function carryCost(start: State) {
  const p = goldenCompletionPlayer(trip(start, "enterStar"));
  for (const move of [
    "discern",
    "strike",
    "guard",
    "discern",
    "strike",
    "guard",
  ] as const) {
    const fight = p.state.nascentJourney.starRecovery!.fight!;
    p.send({
      type: "nascentJourney",
      action: {
        kind: "starTurn",
        move,
        ...(needsEye(fight) ? { target: litEye(fight) } : {}),
      },
    });
  }
  const before = p.state.nascentJourney.starRecovery!.fight!;
  expect(before.step).toBe(6);
  const limit = structuredClone(p.state.nascentJourney);
  limit.starRecovery!.fight!.stability = cordCost(limit);
  expect(starError(limit, "starSide")).toBeTruthy();
  limit.starRecovery!.fight!.stability++;
  expect(starError(limit, "starSide")).toBe("");
  const after = trip(p.state, "starSide").nascentJourney.starRecovery!.fight!;
  return before.stability - after.stability;
}
it("公议须有真实旧案，独证、两份证物与阮芷合署会改变准入，旧档不补判", () => {
  const s = dock("pact", true, true);
  deniedAtDock(s, "callRuan", "callSu", "issueRuling");
  const part = trip(s, "ruanPart");
  expect(migrateSave({ ...withoutShadows(part), version: 104 })).toEqual(withoutShadows(part));
  const open = trip(part, "callRuan");
  expect(() => migrateSave({ ...withoutShadows(open), version: 104 })).toThrow();
  deniedAtDock(open, "callRuan", "offerRemedy", "drawEast");
  const limited = trip(open, "issueRuling");
  expect(pass(limited.nascentJourney.hearing)).toBe("outer");
  deniedAtDock(limited, "callSu", "sealProof", "issueRuling", "workRemedy");
  const clear = trip(open, "callSu", "issueRuling");
  expect(clear.nascentJourney.hearing).toMatchObject({
    su: "record",
    decision: "cleared",
  });
  expect(privateEscort(clear)).toBe(false);
  expect(stationGreeting(clear)).toContain("分开走");
  expect(
    clear.correspondence.letters.filter((l) => l.id === "hearing:order"),
  ).toHaveLength(1);
  const copy = trip(open, "sealProof", "issueRuling");
  expect(copy.herbs).toBe(open.herbs - 2);
  expect(copy.nascentJourney.hearing?.decision).toBe("cleared");
  const sworn = trip(s, "ruanTrace", "ruanAlly", "callRuan", "issueRuling");
  expect(sworn.nascentJourney.hearing?.decision).toBe("cleared");
  const forged = structuredClone(limited);
  forged.nascentJourney.hearing!.decision = "cleared";
  expect(validState(forged)).toBe(false);
  const estate = trip(
    dock("defend"),
    "ruanPart",
    "callRuan",
    "callSu",
    "issueRuling",
  );
  expect(estate.nascentJourney.hearing?.su).toBe("testify");
  expect(privateEscort(estate)).toBe(true);
  const storm = trip(dock("storm", false), "ruanTrace", "ruanPart", "callRuan");
  expect(trip(storm, "sealProof", "issueRuling").herbs).toBe(storm.herbs);
}, 30000);
it("追雷封名与署名认责均不免案。赔药或补索只能恢复外库，不恢复私交", () => {
  const s = dock("betray");
  for (const admit of [true, false]) {
    const hearing = trip(
      s,
      "ruanTrace",
      admit ? "ruanAdmit" : "ruanPart",
      "callRuan",
      "callSu",
    );
    deniedAtDock(hearing, "sealProof");
    expect(courtPreview(hearing, "issueRuling")).toContain(
      admit ? "交灵草 2 株，或补索 1 个月" : "交灵草 4 株，或补索 2 个月",
    );
    const ruled = trip(hearing, "issueRuling");
    expect(ruled.nascentJourney.hearing?.decision).toBe(
      admit ? "penitent" : "barred",
    );
    expect(pass(ruled.nascentJourney.hearing)).toBeUndefined();
    const sealed = toVault(ruled);
    deniedAtDock(sealed, "drawEast", "drawWest", "pickHerbs", "workRemedy");
    expect(
      trip(sealed, "enterStar").nascentJourney.starRecovery?.fight,
    ).toBeDefined();
    const medicine = trip(ruled, "offerRemedy"),
      labor = trip(ruled, "workRemedy");
    expect(ruled.herbs - medicine.herbs).toBe(admit ? 2 : 4);
    expect(labor.month - ruled.month).toBe(admit ? 1 : 2);
    for (const paid of [medicine, labor]) {
      expect(pass(paid.nascentJourney.hearing)).toBe("outer");
      expect(contactBoundary(paid)).toContain("欠账已清");
      expect(stationGreeting(paid)).toContain("船债已经销了");
      expect(privateEscort(paid)).toBe(false);
      deniedAtDock(paid, "workRemedy", "offerRemedy", "issueRuling");
    }
    const forged = structuredClone(labor);
    forged.nascentJourney.hearing!.repaired = ruled.month;
    expect(validState(forged)).toBe(false);
  }
}, 30000);
it("密库逆潮能以药或时间恢复。双引看分念诀与神识或定神珠，副索降低真实侧盘消耗", () => {
  const open = trip(dock("pact"), "ruanPart", "callRuan");
  const outer = toVault(trip(open, "issueRuling"));
  const inner = toVault(trip(open, "callSu", "issueRuling"));
  const warm = east(inner.nascentJourney.hearing!) ? "drawEast" : "drawWest";
  const cold = warm === "drawEast" ? "drawWest" : "drawEast";
  const frost = trip(inner, cold);
  deniedAtDock(frost, warm, "weaveCord", "splitCurrent");
  const proof = trip(frost, "thawProof");
  expect(proof.herbs).toBe(inner.herbs);
  expect(proof.month).toBe(inner.month);
  expect(proof.nascentJourney.hearing?.lock).toBe("open");
  deniedAtDock(proof, "thawProof");
  deniedAtDock(trip(outer, warm), "thawProof");
  const thaw = trip(frost, "thawHerb", warm);
  expect(thaw.herbs).toBe(inner.herbs - 1);
  expect(trip(frost, "thawTime", warm).month).toBe(inner.month + 1);
  const half = trip(outer, cold);
  deniedAtDock(half, "splitCurrent");
  expect(trip(half, "pickHerbs").herbs).toBe(half.herbs + 2);
  expect(canSplit(thaw)).toBe(true);
  const weak = structuredClone(thaw);
  weak.sense = 31;
  weak.treasures.artifacts = [];
  expect(canSplit(weak)).toBe(false);
  weak.treasures.artifacts = ["spiritPearl"];
  expect(canSplit(weak)).toBe(true);
  const both = trip(thaw, "splitCurrent");
  expect(both.herbs).toBe(thaw.herbs + 4);
  deniedAtDock(both, "splitCurrent", "pickHerbs", "weaveCord", warm);
  expect(carryCost(trip(thaw, "pickHerbs"))).toBe(32);
  expect(carryCost(trip(half, "weaveCord"))).toBe(24);
  expect(carryCost(both)).toBe(16);
  const invalid = structuredClone(half);
  Object.assign(invalid.nascentJourney.hearing!, {
    prize: "both",
    taken: half.month,
  });
  expect(validState(invalid)).toBe(false);
}, 30000);

import { relation as fourthRelation } from "../src/nascent-journey/fourth/consequence";
import {
  heRound,
  challenger as elder,
} from "../src/nascent-journey/fourth/bout";
import { canHoldBoth } from "../src/nascent-journey/fourth/options";
import { scene as fourthScene } from "../src/nascent-journey/fourth/story";
import { afterword } from "../src/nascent-journey/fourth/news";

function legacyFourthDock() {
  return dock("alive", true, true);
}
it("第四舟只认结婴旧信，旧档不补写，旧情可祝福、直言或不答，离岸后不反悔", () => {
  const start = legacyFourthDock();
  expect(
    start.correspondence.letters.some((l) => l.id === "fourth:invite"),
  ).toBe(true);
  expect(migrateSave({ ...withoutShadows(start), version: 105 })).toEqual(withoutShadows(start));
  deniedAtDock(dock("pact"), "signTogether", "openLetter", "raceAlone");
  deniedAtDock(start, "confideLove", "blessPair", "startContest", "ruanBout");
  const letter = trip(start, "openLetter");
  expect(letter.nascentJourney.fourth?.tie).toBe("former");
  expect(fourthScene(letter).su).toContain("我还想等你");
  expect(() => migrateSave({ ...withoutShadows(letter), version: 105 })).toThrow();
  const bless = trip(letter, "blessPair"),
    regret = trip(letter, "confideLove");
  deniedAtDock(bless, "confideLove", "signTogether", "openLetter");
  expect(fourthScene(regret).su).toContain("贺崇的船");
  const leave = (s: State) =>
    trip(s, "flyFurnace", "holdBoat", "giveWay", "copyTogether");
  const a = leave(bless),
    b = leave(regret),
    c = leave(letter);
  expect(b.herbs).toBe(a.herbs);
  expect(b.stones).toBe(a.stones - 16000);
  expect(c.stones).toBe(b.stones);
  expect(elder(b).hp - elder(a).hp).toBe(18);
  expect(afterword(b.nascentJourney.fourth!)).toContain("裂杯");
  expect(afterword(c.nascentJourney.fourth!)).toContain("没说话");
  expect(tieTitle(b)).toContain("道侣");
  const invalid = structuredClone(a);
  invalid.nascentJourney.fourth!.invitation = "oath";
  expect(validState(invalid)).toBe(false);
});
it("争简受潮心与所传回灯式影响，守约可免战，独占或失约会收回私航", () => {
  const start = legacyFourthDock();
  const word = trip(start, "openLetter", "flyFurnace");
  const oath = trip(start, "signTogether", "flyFurnace");
  const weak = structuredClone(oath);
  weak.sense = 32;
  expect(canHoldBoth(weak)).toBe(false);
  weak.nascentJourney.fourth!.invitation = "word";
  expect(canHoldBoth(weak)).toBe(true);
  weak.treasures.artifacts = [];
  expect(canHoldBoth(weak)).toBe(false);
  const both = trip(oath, "saveBoth", "copyTogether");
  expect(both.herbs).toBe(oath.herbs);
  expect(fourthRelation(both.nascentJourney.fourth!)).toBe("ally");
  const seize = trip(oath, "takeHeart"),
    hold = trip(word, "holdBoat");
  expect(elder(hold).hp - elder(seize).hp).toBe(52);
  expect(privateEscort(seize)).toBe(false);
  expect(cordCost(seize.nascentJourney)).toBe(40);
  expect(cordCost(hold.nascentJourney)).toBe(32);
  deniedAtDock(seize, "copyTogether", "saveBoth", "takeOriginal");
  const apart = trip(seize, "giveWay", "separate");
  expect(privateEscort(apart)).toBe(false);
  expect(contactBoundary(apart)).toContain("公岸");
  expect(stationGreeting(apart)).toContain("别上船");
  expect(fourthRelation(apart.nascentJourney.fourth!)).toBe("enemy");
  const first = trip(hold, "startContest", "heGuard");
  expect(first.nascentJourney.fourth?.duel?.rival).toMatchObject({history:"g",pools:{focus:1}});
  expect(first.nascentJourney.note).toContain("踏舟催潮");
  expect(migrateSave(JSON.parse(JSON.stringify(first)))).toEqual(first);
  deniedAtDock(
    first,
    "giveWay",
    "startContest",
    "enterStar",
    "takeOriginal",
    "returnFerry",
  );
  const wrong = heRound(first, "strike")!,
    right = heRound(first, "discern")!;
  expect(right.damage).toBeGreaterThan(wrong.damage);
  expect(right.incoming).toBeLessThan(wrong.incoming);
  const win = trip(first, "heRead", "heStrike", "heGuard", "heRead");
  expect(win.nascentJourney.fourth!.result).toBe("won");
  const keep = trip(win, "takeOriginal"),
    share = trip(win, "copyTogether");
  expect(fourthRelation(keep.nascentJourney.fourth!)).toBe("rival");
  expect(privateEscort(keep)).toBe(true);
  expect(nascentBaseGain(keep, 0) - nascentBaseGain(start, 0)).toBeCloseTo(
    0.08,
  );
  expect(nascentBaseGain(share, 0) - nascentBaseGain(start, 0)).toBeCloseTo(
    0.04,
  );
  expect(nascentBaseGain(keep, 1200)).toBe(nascentBaseGain(start, 1200));
  const yielded = trip(first, "heStop");
  deniedAtDock(yielded, "takeOriginal", "startContest", "heStrike");
  expect(trip(yielded, "copyTogether").stones).toBe(first.stones - 16000);
  deniedAtDock({...yielded,stones:15999}, "copyTogether");
  let lost = trip(hold, "startContest");
  for (let n = 0; n < 6 && lost.nascentJourney.fourth?.duel; n++)
    lost = trip(lost, "heStrike");
  expect(lost.nascentJourney.fourth!.result).toBe("lost");
  deniedAtDock(lost, "startContest", "takeOriginal");
  const invalid = structuredClone(lost);
  invalid.nascentJourney.fourth!.end = "keep";
  invalid.nascentJourney.fourth!.decided = lost.month;
  expect(validState(invalid)).toBe(false);
});

it("同探的潮心接住北桥前三合，苏婉宁护错盘，完整归来后只投递一次", () => {
  const base = trip(legacyFourthDock(), "signTogether", "flyFurnace");
  function cross(s: State, expected: number, miss: number) {
    const p = goldenCompletionPlayer(trip(s, "enterStar"));
    const fight = () => p.state.nascentJourney.starRecovery!.fight!;
    const f = fight(),
      swing = { move: "strike" } as const;
    expect(starExchange(p.state, f, swing).support).toBe(expected);
    expect(starExchange(p.state, { ...f, turn: 3 }, swing).support).toBe(0);
    expect(starExchange(p.state, { ...f, mode: "spar" }, swing).support).toBe(
      0,
    );
    for (const [i, move] of (
      [
        "discern",
        "strike",
        "guard",
        "discern",
        "discern",
        "strike",
        "guard",
        "discern",
        "strike",
        "guard",
      ] as const
    ).entries()) {
      if (i === 7 && miss === 16) {
        const cost = cordCost(p.state.nascentJourney),
          stability = fight().stability;
        p.send({ type: "nascentJourney", action: { kind: "starSide" } });
        expect(fight().stability).toBe(stability - cost);
        expect(p.state.nascentJourney.note).toContain("绕礁");
      }
      const now = fight(),
        target = litEye(now),
        before = now.stability;
      p.send({
        type: "nascentJourney",
        action: {
          kind: "starTurn",
          move,
          ...(needsEye(now)
            ? { target: i !== 3 ? target : target === "near" ? "far" : "near" }
            : {}),
        },
      });
      if (i === 3) expect(before - fight().stability).toBe(miss);
    }
    expect(p.state.nascentJourney.fourth!.returned).toBe(p.state.month);
    expect(
      p.state.correspondence.letters.filter((l) => l.id === "fourth:reply"),
    ).toHaveLength(1);
    return p.state;
  }
  const first = cross(trip(base, "holdBoat", "copyTogether"), 9, 6);
  const read = {
    type: "correspondence",
    id: "fourth-read",
    action: { kind: "read", letter: "fourth:reply" },
  } as const;
  const seen = dispatch(first, read);
  expect(
    seen.correspondence.letters.find((l) => l.id === "fourth:reply")?.read,
  ).toBe(true);
  expect(seen.month).toBe(first.month);
  const saved = dispatch(seen, {
    ...read,
    id: "fourth-watch",
    action: { ...read.action, kind: "follow" },
  });
  expect(
    saved.correspondence.letters.find((l) => l.id === "fourth:reply")?.followed,
  ).toBe(true);
  const busy = trip(first, "enterStar");
  expect(dispatch(busy, read)).toBe(busy);
  const duel = trip(base, "holdBoat", "startContest");
  expect(
    dispatch(duel, {
      ...read,
      action: { ...read.action, letter: "fourth:invite" },
    }),
  ).toBe(duel);
  cross(first, 9, 6);
  cross(trip(base, "saveBoth", "copyTogether"), 6, 6);
  cross(trip(base, "takeHeart", "giveWay", "separate"), 0, 16);
});

it("同样托舟取心，先占头潮能争先，许诺分简却独占才撕帖", () => {
  const start = legacyFourthDock();
  const race = trip(
    start,
    "raceAlone",
    "flyFurnace",
    "saveBoth",
    "startContest",
  );
  const oath = trip(
    start,
    "signTogether",
    "flyFurnace",
    "saveBoth",
    "startContest",
  );
  const strike = (s: State) => heRound(s, "strike")!.damage;
  expect(strike(race) - strike(oath)).toBe(16);
  const finish = (s: State) => {
    let current = s;
    for (const move of [
      "heGuard",
      "heRead",
      "heStrike",
      "heGuard",
      "heRead",
      "heStrike",
    ] as const) {
      if (!current.nascentJourney.fourth?.duel) break;
      current = trip(current, move);
    }
    expect(current.nascentJourney.fourth?.result).toBe("won");
    return trip(current, "takeOriginal");
  };
  const open = finish(race),
    betrayal = finish(oath);
  expect(privateEscort(open)).toBe(true);
  expect(privateEscort(betrayal)).toBe(false);
  expect(cordCost(betrayal.nascentJourney)).toBe(40);
  expect(fourthScene(betrayal).su).toContain("托起船");
  expect(fourthScene(betrayal).su).not.toContain("喊了三声");
  const cheat = structuredClone(race);
  cheat.nascentJourney.fourth!.duel!.enemy++;
  expect(validState(cheat)).toBe(false);
  const empty = structuredClone(start);
  empty.correspondence.letters = empty.correspondence.letters.filter(
    (l) => l.id !== "old-debt:farewell",
  );
  deniedAtDock(empty, "raceAlone", "openLetter", "signTogether");
});

it("贺崇与苏婉宁结契后，古渡撤阵容公船护航，借阵则退牌，退隐仍保有道侣名分", () => {
  const s = dock("alive");
  expect(s.nascentJourney.war?.origin).toBe("thunder");
  expect(s.correspondence.letters.some(l => l.id === "fourth:invite")).toBe(false);
  deniedAtDock(s, "openLetter", "signTogether", "raceAlone", "challengeHe");
  expect(socialConversation(s).join("")).toContain("撤了");
  const gone = trip(s, "banishHe");
  expect(socialConversation(gone).join("")).toContain("船走远了");
  const night = structuredClone(gone);
  night.social.scene = {kind:"night", id:"night"};
  expect(heartEvent(night)?.body).not.toContain("贺崇把灯芯");
  expect(tieTitle(gone)).toContain("道侣");
  expect(reading(gone)).toContain("新住址");
  const lost = trip(s, "honorHe", "warRetreat");
  expect(tieTitle(lost)).toContain("道侣");
  expect(reading(lost)).toContain("封关");
  for (const a of ["honorHe", "ambushHe"] as const) {
    let r = trip(s, a);
    expect(commandFilm(s, r, { type: "nascentJourney", action: { kind: a } }))
      .toEqual({ kind: "north", tideArray: a === "ambushHe" });
    for (const m of ["warGuard", "warRead", "warStrike", "warGuard", "warRead", "warStrike"] as const) {
      if (!r.nascentJourney.war?.fight) break;
      r = trip(r, m);
    }
    const fair = a === "honorHe";
    expect(r.nascentJourney.war?.feud).toBe(fair ? "honor" : "ambush");
    expect(r.nascentJourney.note).toContain(fair ? "空盘" : "潮阵先动");
    expect(r.ties?.loss).toBeUndefined();
    expect(tieTitle(r)).toContain(fair ? "丧夫" : "绝交");
    expect(socialConversation(r)).toEqual([]);
    // 仅核对擂台结算是否越过人物在场限制，古渡现场不能直接开擂。
    const duel = structuredClone(r);
    duel.social.arena.duel = {opponent:0, turn:0, hp:20, maxHp:20, enemyHp:23, log:[]};
    const withdrawn = dispatchSocial(duel, {type:"arenaWithdraw", id:"aside"}, state => state);
    expect(withdrawn.social.arena.duel).toBeNull();
    expect(withdrawn.log.slice(0, 2).map(l => l.text).join("")).not.toContain("苏婉宁递来热茶");
    expect(reading(r)).toContain(fair ? "契环" : "阵钉");
    expect(contactBoundary(r)).toContain(fair ? "撤阵" : "退回");
    expect(privateEscort(r)).toBe(false);
    expect(personalContacts(r).some(c => c.id === "su")).toBe(false);
    expect(stationGreeting(r)).toContain(fair ? "簿上落名" : "第三声");
    const station = trip(migrateSave(JSON.parse(JSON.stringify(r))), "inspectSuStation");
    expect(station.nascentJourney.note).toContain("公簿");
    expect(skyLetterReply(station)).toContain(fair ? "苏婉宁" : "渡工的章");
    if (fair) expect(suCopy(station, "escortSuPilot")[0]).toContain("公簿");
    else expect(suError(station, "escortSuPilot")).toContain("谢绝");

    // 单独投影交班已成的终局，核对能否落款，不将这一段算作通关。
    const desk = structuredClone(station);
    const j = desk.nascentJourney;
    j.growth.cultivation = 2400;
    j.location = "home";
    j.pilgrimage.monument = true;
    j.works.plan = "locks";
    j.ending.legacy.pilot = "returned";
    j.ending.legacy.chart!.handoff = "ready";
    expect(legacyError(desk, "agreeSuTogether")).toContain("公图");
    expect(legacyError(desk, "agreeSuLater")).toContain("公图");
    expect(legacyError(desk, "agreeSuMap")).toBe("");
  }
});

it("贺崇与阮芷问剑读回同一前招，联动仅在招式和出手相符时生效", () => {
  const start = legacyFourthDock();
  for (const [base,first,second] of [
    [trip(start,"openLetter","flyFurnace","holdBoat","startContest"),"heGuard","heStrike"],
    [trip(dock("pact",true,true),"ruanBout"),"ruanGuard","ruanStrike"],
  ] as const) {
    const s=structuredClone(base);
    s.journey.main="blade";
    if(!s.journey.known.includes("blade"))s.journey.known.push("blade");
    s.journey.equipped="vial";
    s.journey.relics.vial=1;
    s.qiJourney.traces=["wakeShard"];
    const after=trip(s,first);
    expect(()=>migrateSave({...withoutOriginRoad(after),version:118})).toThrow();
    const reloaded=migrateSave(JSON.parse(JSON.stringify(after)));
    const intent={type:"nascentJourney",action:{kind:second,art:"swordRush"},id:"return-blade"} as const;
    const next=dispatch(reloaded,intent);
    expect(next.nascentJourney.note).toContain("回澜剑");
    expect(next).toEqual(dispatch(after,intent));
    expect(validState(next)).toBe(true);
    expect(dispatch(after,{...intent,action:{kind:first,art:"swordRush"}})).toBe(after);
  }
});
