// @vitest-environment happy-dom
import { withoutShadows } from "./legacy-world";
import "./rival-policy";
import { chooseThunderMove } from "../tools/nascent-thunder-policy";
import { trueBank, release } from "../src/conclave/old-debt/record";
import DebtScene from "../src/conclave/old-debt/DebtScene.vue";
import { properCause } from "../src/ties/record";
import { noticeMonth } from "../src/nascent-journey/fourth/record";
import { fateLetterId } from "../src/conclave/old-debt/fate";
import { createApp, h, shallowRef, nextTick } from "vue";
import Panel from "../src/conclave/ConclavePanel.vue";
import type { Intent } from "../src/core";
import { beforeAll, it, expect } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { conclavePlayer } from "../tools/conclave-checkpoint";
import {
  goldenCompletionPlayer,
  finishGoldenCompletion,
  goldenLateCheckpoint,
} from "../tools/golden-completion-checkpoint";
import { conclaveArtTell, conclaveRound } from "../src/conclave/rules";
import { fightWarning } from "../src/conclave/old-debt/combat";
import { thunderExchange } from "../src/nascent-soul/thunder";
import {
  oldGrudge,
  result,
  type DebtMove,
} from "../src/conclave/old-debt/record";
import { debtScene } from "../src/conclave/old-debt/story";

let court: State, first: State, late: State;
function arrive(s: State, delay = false) {
  const p = goldenCompletionPlayer(s);
  if (delay) p.send({ type: "advance", activity: "work", months: 12 });
  p.act({ kind: "route", route: delay ? "shelter" : "current" });
  p.act({ kind: "prepare" });
  p.act({ kind: "enter" });
  return p.state;
}
beforeAll(() => {
  const p = conclavePlayer();
  p.arrive();
  p.herbs(24);
  p.work(20);
  p.act({ kind: "training", style: "ward" });
  p.battle("contest");
  p.battle("contest");
  court = p.state;
  first = arrive(court);
  late = arrive(court, true);
}, 30000);
function play(s: State, ...moves: DebtMove[]) {
  const p = goldenCompletionPlayer(s);
  for (const action of moves) p.send({ type: "rivalDebt", action });
  return p.state;
}
function rejected(s: State, action: DebtMove) {
  expect(dispatch(s, { type: "rivalDebt", id: "blocked", action })).toBe(s);
}
it("旧怨来自真实毁约，传讯按原年月到达，止争或守约者没有拦路人", () => {
  expect(court.secretPact.aggressor).toBe("player");
  expect(
    late.correspondence.letters
      .filter((l) => l.id.startsWith("old-debt:"))
      .map((l) => l.received - court.outerSea.notice!),
  ).toEqual([240, 600, 624]);
  expect(debtScene(first).place).toContain("单灯");
  expect(debtScene(late).place).toContain("双灯");
  const calm = structuredClone(court);
  calm.secretPact.settled = true;
  calm.secretPact.pursuit = "closed";
  expect(arrive(calm).conclave.rival).toBeUndefined();
  expect(
    oldGrudge({
      ...court,
      secretPact: { ...court.secretPact, aggressor: "none", outcome: "yield" },
    }),
  ).toBe(false);
  const rival = {
    ...first,
    secretPact: { ...first.secretPact, aggressor: "rival" as const },
  };
  expect(debtScene(rival).say).toContain("我先动");
});
it("分潮符追错即失，半途撤回和读档保留先手，不能换阵重掷", () => {
  rejected(court, "lamp");
  rejected(first, "lift");
  rejected(first, "reverse");
  rejected(first, "pass");
  rejected({ ...first, status: "dead" }, "wake");
  rejected({ ...first, pending: {} } as State, "wake");
  const loss = play(first, "lamp");
  expect(result(loss)).toBe("lost");
  rejected(loss, "wake");
  const p = goldenCompletionPlayer(play(first, "wake"));
  expect([p.state.month, p.state.herbs, p.state.stones, p.state.seed]).toEqual([
    first.month,
    first.herbs,
    first.stones,
    first.seed,
  ]);
  p.act({ kind: "withdraw" });
  rejected(p.state, "sink");
  p.send({ type: "advance", activity: "work", months: 12 });
  p.act({ kind: "enter" });
  const win = play(p.state, "sink");
  expect(result(win)).toBe("won");
  rejected(win, "split");
  expect(result(play(late, "lamp", "lift"))).toBe("won");
  expect(result(play(first, "wake", "lift"))).toBe("lost");
});
it("外殿首合独取、分拓、失手和让行均按预演结算，次合消失", () => {
  for (const [s, delta] of [
    [play(first, "wake", "sink"), -600],
    [play(first, "wake", "split"), -300],
    [play(first, "lamp"), 600],
    [first, 600],
    [late, 900],
  ] as const) {
    const p = goldenCompletionPlayer(s);
    p.act({ kind: "fight" });
    rejected(p.state, "lamp");
    const baseline = structuredClone(p.state);
    delete baseline.conclave.rival;
    const q = conclaveRound(p.state, "strike", false)!,
      b = conclaveRound(baseline, "strike", false)!;
    expect(q.exchange.incoming - b.exchange.incoming).toBe(delta);
    expect(q.exchange.damage).toBe(b.exchange.damage);
    p.act({ kind: "move", move: "strike", useHerbs: false });
    expect(p.state.conclave.duel?.hp).toBe(q.battle.hp);
    expect(conclaveRound(p.state, "strike")?.exchange.note).not.toMatch(
      /分潮符|贺崇/,
    );
  }
});

function thirdExchange(s: State) {
  const p = goldenCompletionPlayer(s);
  p.act({ kind: "fight" });
  p.act({ kind: "move", move: "discern", useHerbs: false });
  p.act({ kind: "move", move: "strike", useHerbs: false });
  return p;
}

it.each([
  ["anchor", "阵钉", "绷直", "guard"],
  ["light", "空手", "水底", "discern"],
] as const)("照玄 %s 的归绳到了外殿第三合，读缆与接错缆均按推演结算", (prep, memory, clue, move) => {
  const s = play(first, "wake", "sink");
  s.secretPact.preparation = prep;
  expect(validState(s)).toBe(true);
  expect(debtScene(s).say).toContain(memory);
  expect(fightWarning(s)).toContain("第三合");
  const p = thirdExchange(s);
  const restored = migrateSave(JSON.parse(JSON.stringify(p.state)));
  expect(conclaveArtTell(restored)).toContain(clue);
  const pass = structuredClone(restored);
  pass.conclave.rival!.claim = "pass";
  expect(validState(pass)).toBe(true);
  for (const m of ["strike", "guard", "discern"] as const) {
    const round = conclaveRound(restored, m, false)!;
    const plain = conclaveRound(pass, m, false)!;
    expect(round.damage - plain.damage).toBe(m === move ? 800 : 0);
    expect(round.incoming - plain.incoming).toBe(m === move ? -400 : 400);
    const fork = p.fork();
    fork.act({ kind: "move", move: m, useHerbs: false });
    expect(fork.state.conclave.duel).toMatchObject({ turn: 3, hp: round.battle.hp, enemy: round.battle.enemy });
    expect(fork.state).toMatchObject({ month: s.month, seed: s.seed, herbs: s.herbs });
    expect(conclaveArtTell(fork.state)).toContain("方才");
    expect(conclaveRound(fork.state, m, false)?.exchange.note).not.toContain("缆");
  }
  const art = conclaveRound(restored, "guard", true, "springBind")!;
  expect(art.exchange.note).toContain("缆");
  p.act({ kind: "move", move: "guard", useHerbs: true, art: "springBind" });
  expect(p.state.conclave.duel).toMatchObject({ hp: art.battle.hp, enemy: art.battle.enemy });
  expect(p.state.herbs).toBe(s.herbs - art.herbs);
});

it("争符失手仍要应对回缆，分拓和直接让行不添追击", () => {
  for (const s of [play(first, "lamp"), play(late, "lamp", "sink")])
    expect(conclaveArtTell(thirdExchange(s).state)).toContain("贺崇");
  for (const s of [first, play(late, "lamp", "split"), play(first, "wake")]) {
    const p = thirdExchange(s);
    expect(conclaveArtTell(p.state)).toBe("");
    expect(conclaveRound(p.state, "strike")!.exchange.note).not.toContain("缆");
  }
});
it("v96 不伪造争符经历，非法时间、动作、跨版本夹带与提前止争拒绝", () => {
  expect(migrateSave({ ...withoutShadows(court), version: 96 })).toEqual(withoutShadows(court));
  expect(() => migrateSave({ ...withoutShadows(first), version: 96 })).toThrow();
  for (const bad of [
    { arrived: first.month + 1 },
    { claim: "split" },
    { answer: "witness", answered: first.month },
    { bank: "other" },
    { claim: "lift", bank: "lamp" },
  ]) {
    const s = structuredClone(first);
    Object.assign(s.conclave.rival!, bad);
    expect(validState(s)).toBe(false);
  }
});
it("未结契时无传谱或约战入口，越界截雷须确认，已签帖的旧档保留原约", async () => {
  const base = finishGoldenCompletion(goldenLateCheckpoint()).checkpoints[
    "nascent-ready"
  ]!;
  const solo = structuredClone(base);
  solo.conclave.rival!.bank = trueBank(solo);
  solo.conclave.rival!.claim = release(solo);
  const lamp = play(solo, "edict", "inner");
  rejected(lamp, "teach");
  const s = shallowRef(solo),
    host = document.createElement("div");
  const app = createApp({
    render: () =>
      h(DebtScene, {
        game: s.value,
        busy: false,
        onAct: (intent: Intent) => {
          s.value = dispatch(s.value, { ...intent, id: "confirm-north" });
        },
      }),
  });
  app.mount(host);
  const click = async (text: string) => {
    const btn = [...host.querySelectorAll("button")].find((b) =>
      b.textContent?.includes(text),
    );
    expect(btn).toBeTruthy();
    btn!.click();
    await nextTick();
  };
  try {
    expect(host.textContent).not.toMatch(/合修|和解|生死帖/);
    await click("引雷槽");
    expect(s.value.conclave.rival!.answer).toBeUndefined();
    expect(host.textContent).toContain("越界的雷痕");
    await click("收起阳符");
    expect(s.value.conclave.rival!.answer).toBeUndefined();
    await click("引雷槽");
    await click("取他性命");
    expect(s.value.conclave.rival!.answer).toBe("intercept");
    expect(validState(s.value)).toBe(true);
    const old = structuredClone(solo);
    old.conclave.rival!.answered = old.month;
    old.conclave.rival!.answer = "contest";
    const migrated = migrateSave({ ...withoutShadows(old), version: 106 });
    expect(properCause(migrated)).toBe("pact");
    expect(debtScene(migrated).trace).toContain("生死帖");
    old.conclave.rival!.answer = "witness";
    old.secretPact.settled = true;
    old.secretPact.pursuit = "closed";
    const former = migrateSave({ ...withoutShadows(old), version: 106 });
    expect(former.conclave.rival!.answer).toBe("witness");
    expect(debtScene(former).trace).not.toContain("苏婉宁");
  } finally {
    app.unmount();
  }
}, 30000);

it("雷前立界只助守势，持符自引只助辨影，未得符不可自引，独渡无援", () => {
  const s = finishGoldenCompletion(goldenLateCheckpoint()).checkpoints[
    "nascent-ready"
  ]!;
  expect(result(s)).toBe("passed");
  rejected(s, "reverse");
  expect(
    s.correspondence.letters.filter((l) => l.id === "old-debt:shore"),
  ).toHaveLength(1);
  const mark = structuredClone(s);
  mark.conclave.rival!.bank = "wake";
  mark.conclave.rival!.claim = "split";
  const start = (s: State) => {
    const p = goldenCompletionPlayer(s);
    p.nascent({ kind: "begin" });
    for (const move of ["channel", "observe", "unite"] as const)
      p.nascent({ kind: "step", move });
    return p;
  };
  const plain = start(s).state;
  for (const answer of ["witness", "reverse", "refuse"] as const) {
    const chosen = play(answer === "reverse" ? mark : s, answer);
    expect(chosen.secretPact.settled).toBe(false);
    expect(chosen.conclave.rival?.answer).toBe(
      answer === "witness" ? "boundary" : answer,
    );
    if (answer === "witness") {
      expect(oldGrudge(chosen)).toBe(true);
      expect(debtScene(chosen).trace).toContain("界钉");
    }
    rejected(chosen, "refuse");
    const p = start(chosen);
    rejected(p.state, "witness");
    for (const move of ["guard", "discern", "strike"] as const) {
      const base = thunderExchange(plain, move, false)!,
        now = thunderExchange(p.state, move, false)!;
      const active =
        (answer === "witness" && move === "guard") ||
        (answer === "reverse" && move === "discern");
      expect(now.damage - base.damage).toBe(active ? 500 : 0);
      expect(now.incoming).toBe(base.incoming);
      if (active) expect(now.note).toContain("削雷 +500。");
    }
    const move = answer === "reverse" ? "discern" : "guard";
    const quote = thunderExchange(p.state, move, false)!;
    p.nascent({ kind: "thunderMove", move, useHerbs: false });
    expect(p.state.nascentSoul.thunder.last).toMatchObject({
      incoming: quote.incoming,
      damage: quote.damage,
    });
    expect(thunderExchange(p.state, move, false)?.note).not.toMatch(
      /外桩|旧槽/,
    );
  }
}, 30000);

it("外殿可点贺崇查缆，收下符纹后返回守珠傀儡，独取报价保留", async () => {
  const s = shallowRef(first),
    host = document.createElement("div");
  let seq = 0;
  const app = createApp({
    render: () =>
      h(Panel, {
        game: s.value,
        busy: false,
        onAct: (intent: Intent) => {
          s.value = dispatch(s.value, { ...intent, id: "rival-ui-" + ++seq });
          expect(validState(s.value)).toBe(true);
        },
      }),
  });
  app.mount(host);
  const click = async (selector: string) => {
    const b = host.querySelector<HTMLButtonElement>(selector);
    expect(b).toBeTruthy();
    b!.click();
    await nextTick();
  };
  try {
    await click("[data-hotspot=old-debt]");
    await click("button.wake");
    await click("button.sink");
    expect(result(s.value)).toBe("won");
    expect(host.querySelector(".debt .voice")?.textContent).toContain("空手");
    expect(host.querySelector(".debt svg.loose")).not.toBeNull();
    await click(".debt .leave");
    await click("[data-hotspot=arena]");
    expect(host.textContent).toContain("守珠傀儡首合承伤最多减 600");
    expect(host.textContent).toContain("第三合贺崇会从侧岸抛缆");
    expect(host.querySelector("[data-hotspot=old-debt]")).toBeNull();
    const p = thirdExchange(s.value);
    s.value = p.state;
    await nextTick();
    expect(host.querySelector('.bank img[alt="贺崇"]')).not.toBeNull();
    expect(host.querySelector('.bank .cast.loose')).not.toBeNull();
    p.act({kind:"move",move:"discern",useHerbs:false});
    s.value = p.state;
    await nextTick();
    expect(host.querySelector(".bank")).toBeNull();
  } finally {
    app.unmount();
  }
});

it("独取者可越界追雷，其余情形按失手、分拓、独取、立界分别引出决战或雷劫", () => {
  const base = finishGoldenCompletion(goldenLateCheckpoint()).checkpoints[
    "nascent-ready"
  ]!;
  rejected(base, "contest");
  const solo = structuredClone(base);
  solo.conclave.rival!.bank = trueBank(solo);
  solo.conclave.rival!.claim = release(solo);
  expect(validState(solo)).toBe(true);
  const shared = structuredClone(solo);
  shared.conclave.rival!.claim = "split";
  rejected(shared, "contest");
  for (const [s, action, title] of [
    [solo, "contest", "界钉下的焦帆"],
    [base, "witness", "北台来帖"],
    [base, "refuse", "雷台上的青玉盘"],
    [shared, "refuse", "北台来帖"],
  ] as const) {
    const chosen = play(s, action);
    expect(chosen.conclave.rival?.answer).toBe(
      action === "contest"
        ? "intercept"
        : action === "witness"
          ? "boundary"
          : action,
    );
    if (action !== "refuse")
      expect(() => migrateSave({ ...withoutShadows(chosen), version: 106 })).toThrow();
    if (action === "contest")
      expect(() => migrateSave({ ...withoutShadows(chosen), version: 99 })).toThrow();
    const p = goldenCompletionPlayer(chosen);
    p.nascent({ kind: "begin" });
    for (const move of ["channel", "observe", "unite"] as const)
      p.nascent({ kind: "step", move });
    if (action === "contest" || action === "witness") {
      const mirror = structuredClone(p.state);
      mirror.foundationJourney.moon = {
        sent: mirror.month - 1200,
        mirror: true,
        lamp: true,
        bank: "flame",
        wonAt: mirror.month - 1194,
      };
      mirror.foundationJourney.won.push("moon");
      expect(validState(mirror)).toBe(true);
      const delta = (
        move: "guard" | "strike" | "discern",
        field: "damage" | "incoming",
      ) =>
        thunderExchange(mirror, move, false)![field] -
        thunderExchange(p.state, move, false)![field];
      if (action === "contest") {
        expect(delta("strike", "incoming")).toBe(200);
        expect(delta("discern", "incoming")).toBe(0);
      } else expect(delta("guard", "damage")).toBe(200);
    }
    if (action === "contest") {
      expect(thunderExchange(p.state, "strike", false)?.note).toContain("贺崇");
      expect(thunderExchange(p.state, "discern", false)?.note).toContain(
        "辨出回流",
      );
    }
    expect(
      p.state.correspondence.letters.some((l) => l.id === fateLetterId),
    ).toBe(false);
    p.until(
      () => !p.state.nascentSoul.thunder.battle,
      () =>
        p.nascent({ kind: "thunderMove", move: chooseThunderMove(p.state) }),
      "thunder",
      36,
    );
    expect(p.state.realm).toBe(3);
    p.nascent({ kind: "emerge" });
    const letters = migrateSave(
      JSON.parse(JSON.stringify(p.state)),
    ).correspondence.letters.filter((l) => l.id === fateLetterId);
    expect(letters.map((l) => l.title)).toEqual([title]);
    expect(noticeMonth(p.state)).toBeUndefined();
    expect(!!p.state.nascentJourney.war?.north).toBe(title === "北台来帖");
    if (action === "contest") {
      expect(properCause(p.state)).toBe("betray");
      expect(letters[0]!.body).toContain("交还北台印");
      expect(letters[0]!.body).not.toContain("生死帖");
    }
  }
}, 30000);

it("沉月台镜主改变守珠傀儡第二合，分拓借余光，对影式能将追击折回", () => {
  for (const shared of [true, false]) {
    const p = goldenCompletionPlayer(
      play(first, "wake", shared ? "split" : "sink"),
    );
    p.act({ kind: "fight" });
    p.act({ kind: "move", move: "guard", useHerbs: false });
    const s = structuredClone(p.state);
    const round = (move: "strike" | "guard" | "discern") =>
      conclaveRound(s, move, false)!.exchange;
    const attack = round("strike"),
      read = round("discern"),
      defend = round("guard");
    const m = (s.foundationJourney.moon = {
      sent: s.month - 750,
      lamp: true,
      mirror: true,
      bank: "flame",
      wonAt: s.month - 744,
      lotus: true,
      prize: "bloom",
    } as NonNullable<State["foundationJourney"]["moon"]>);
    s.foundationJourney.won.push("moon");
    expect(validState(s)).toBe(true);
    expect(round("strike").incoming - attack.incoming).toBe(
      shared ? -400 : 400,
    );
    expect(round("guard").incoming).toBe(
      shared ? Math.max(0, defend.incoming - 400) : defend.incoming,
    );
    m.prize = "echo";
    expect(round("discern").damage - read.damage).toBe(shared ? 0 : 400);
    if (!shared) expect(round("discern").incoming).toBe(read.incoming);
    m.wonAt = m.sent + 1;
    m.prize = "edge";
    expect(round("strike").damage - attack.damage).toBe(400);
    expect(round("strike").incoming).toBe(attack.incoming);
  }
});
