// @vitest-environment happy-dom
import { withoutShadows } from "./legacy-world";
import "./rival-policy";
import { createApp, h, shallowRef, nextTick } from "vue";
import { it, expect, beforeAll } from "vitest";
import {
  dispatch,
  migrateSave,
  validState,
  type State,
  type Intent,
} from "../src/core";
import Panel from "../src/conclave/ConclavePanel.vue";
import {
  chooseConclaveMove,
  conclavePlayer,
} from "../tools/conclave-checkpoint";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { conclaveRound } from "../src/conclave/rules";
import { lizhaoRound } from "../src/lizhao/combat";
import { debtScene } from "../src/conclave/old-debt/story";
import type { DebtMove } from "../src/conclave/old-debt/record";
import { bellLetter } from "../src/conclave/old-debt/bell-story";

let outer: State, lost: State, won: State, shared: State;
function play(s: State, ...moves: DebtMove[]) {
  const p = goldenCompletionPlayer(s);
  for (const action of moves) p.send({ type: "rivalDebt", action });
  return p.state;
}
function reject(s: State, action: DebtMove) {
  expect(dispatch(s, { type: "rivalDebt", id: "not-here", action })).toBe(s);
}
function enter(...actions: DebtMove[]) {
  const p = goldenCompletionPlayer(play(outer, ...actions));
  p.act({ kind: "fight" });
  p.until(
    () => !p.state.conclave.duel,
    () => p.act({ kind: "move", move: chooseConclaveMove(p.state) }),
    "ward",
    18,
  );
  p.work(30);
  p.herbs(12);
  p.act({ kind: "prepare" });
  p.act({ kind: "attune" });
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
  p.act({ kind: "route", route: "current" });
  p.act({ kind: "prepare" });
  p.act({ kind: "enter" });
  outer = p.state;
  lost = enter("lamp");
  shared = enter("wake", "split");
  won = enter("wake", "sink");
}, 30000);
it("外殿不能参悟，整符、半拓、空龛不可串线，径直开战也会错过真诀", () => {
  reject(outer, "cut");
  reject(outer, "trace");
  for (const s of [lost, enter()]) {
    reject(s, "cut");
    reject(s, "join");
    reject(s, "listen");
    reject(s, "carve");
    expect(play(s, "trace").conclave.bell?.trace).toBe(true);
  }
  for (const [s, move] of [
    [won, "cut"],
    [shared, "join"],
  ] as const) {
    reject(s, move === "cut" ? "join" : "cut");
    reject(s, "trace");
    const done = play(s, move);
    reject(done, move);
    expect(done.conclave.bell?.choice).toBe(move);
    if(move==="join") expect(done.conclave.last).toContain("截流步");
  }
});
it("旧档不补传承，失手后的伪造真诀、未见船的回声、越序立碑与未来时间均拒收", () => {
  const s = structuredClone(lost);
  delete s.conclave.bell;
  expect(migrateSave({ ...withoutShadows(s), version: 97 })).toEqual(withoutShadows(s));
  expect(() => migrateSave({ ...withoutShadows(lost), version: 97 })).toThrow();
  for (const patch of [
    { choice: "cut", learned: s.month },
    { trace: true, listen: true },
    { trace: true, choice: "carve", learned: s.month },
    { trace: false },
    { entered: s.month + 1 },
    { learned: s.month },
  ]) {
    const copy = structuredClone(lost);
    Object.assign(copy.conclave.bell!, patch);
    expect(validState(copy)).toBe(false);
  }
});
it.each(["carve", "send"] as const)(
  "失手追船后 %s 不花月、不重领，次月收到不同回信，雷台留痕",
  (choice) => {
    const half = play(lost, "trace", "tide");
    reject(half, "listen");
    reject(half, "tide");
    const p = goldenCompletionPlayer(play(half, "skiff", "listen", choice));
    const s = p.state;
    expect([s.month, s.seed, s.stones, s.herbs]).toEqual([
      lost.month,
      lost.seed,
      lost.stones,
      lost.herbs,
    ]);
    reject(s, "send");
    reject(s, "carve");
    reject(s, "cut");
    expect(bellLetter(s)).toHaveLength(0);
    p.act({ kind: "withdraw" });
    p.send({ type: "advance", activity: "work", months: 6 });
    const letters = p.state.correspondence.letters.filter(
      (l) => l.id === "old-debt:bell",
    );
    expect(letters).toHaveLength(1);
    expect(letters[0]).toMatchObject({
      received: s.month + 1,
      title: choice === "carve" ? "第四条船" : "娘的灯",
    });
    p.act({ kind: "enter" });
    expect(p.state.conclave.bell).toEqual(s.conclave.bell);
    const preview = structuredClone(s);
    preview.conclave.location = "away";
    preview.nascentSoul.thunder.discovered = true;
    expect(debtScene(preview).trace).toContain(
      choice === "carve" ? "碑拓" : "绳结",
    );
  },
);
it("照神阵与离照外阵各仅一次，真诀不兼得回响；不追查可守势挡掉截潮劲", () => {
  for (const [base, moves, damage] of [
    [won, ["cut"], 800],
    [shared, ["join"], 500],
    [lost, ["trace", "skiff", "tide", "listen", "send"], 400],
  ] as const) {
    const p = goldenCompletionPlayer(play(base, ...moves));
    p.act({ kind: "fight" });
    reject(p.state, "trace");
    for (const move of ["strike", "discern"] as const)
      p.act({ kind: "move", move });
    const move = damage === 800 ? "strike" : "guard";
    const plain = structuredClone(p.state);
    delete plain.conclave.bell;
    const q = conclaveRound(p.state, move, false)!,
      control = conclaveRound(plain, move, false)!;
    expect(q.exchange.damage - control.exchange.damage).toBe(damage);
    expect(q.exchange.note).toContain("伤害 +" + damage + "。");
    if (damage === 400) {
      const he = structuredClone(p.state);
      he.conclave.bell = lost.conclave.bell;
      expect(
        conclaveRound(he, "strike")!.exchange.incoming -
          conclaveRound(plain, "strike")!.exchange.incoming,
      ).toBe(500);
      expect(conclaveRound(he, "guard")!.exchange.incoming).toBe(
        conclaveRound(plain, "guard")!.exchange.incoming,
      );
    }
    p.act({ kind: "move", move, useHerbs: false });
    expect(p.state.conclave.duel?.enemy).toBe(q.battle.enemy);
    expect(conclaveRound(p.state, move)?.exchange.note).not.toContain(
      "借阵枢回声",
    );
    const l = structuredClone(p.state);
    l.conclave.duel = null;
    l.lizhao.duel = {
      kind: "outer",
      hp: 9500,
      maxHp: 9600,
      enemy: 36000,
      turn: damage === 800 ? 1 : 2,
      effect: damage === 800 ? "discern" : "guard",
      toxin: 0,
      combatScale: 100,
      enemyScale: 100,
    };
    const prior = structuredClone(l);
    delete prior.conclave.bell;
    for (const kind of ["outer", "inner", "han"] as const) {
      l.lizhao.duel.kind = prior.lizhao.duel!.kind = kind;
      expect(
        lizhaoRound(l, "strike")!.exchange.damage -
          lizhaoRound(prior, "strike")!.exchange.damage,
      ).toBe(kind === "outer" ? damage : 0);
    }
  }
});
it("洞府现场追错方向、听错水位均可重试，两个线索都要亲查", async () => {
  const state = shallowRef(lost),
    host = document.createElement("div");
  let i = 0;
  const app = createApp({
    render: () =>
      h(Panel, {
        game: state.value,
        busy: false,
        onAct: (intent: Intent) => {
          const next = dispatch(state.value, {
            ...intent,
            id: "bell-ui-" + ++i,
          });
          expect(validState(next)).toBe(true);
          state.value = next;
        },
      }),
  });
  app.mount(host);
  const click = async (...labels: string[]) => {
    for (const label of labels) {
      const b = [...host.querySelectorAll("button")].find(
        (el) =>
          el.textContent?.includes(label) ||
          el.getAttribute("aria-label")?.includes(label),
      );
      expect(b, label).toBeTruthy();
      b!.click();
      await nextTick();
    }
  };
  try {
    await click(
      "传法石龛",
      "继续",
      "继续",
      "追出山门",
      "再看一眼",
      "循红绳",
      "翻看船舷",
    );
    expect(host.textContent).not.toContain("水中钟影");
    await click(
      "察看石阶",
      "水中钟影",
      "等水漫过",
      "再看一眼",
      "水中钟影",
      "等水退到",
    );
    expect(state.value.conclave.bell?.listen).toBe(true);
    await click("继续", "继续", "继续", "继续", "继续", "把槐娘刻上", "继续");
    expect(host.textContent).toContain("真诀仍归贺崇");
  } finally {
    app.unmount();
  }
});
