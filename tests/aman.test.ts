// @vitest-environment happy-dom
import { withoutShadows } from "./legacy-world";
import "./rival-policy";
import { beforeAll, it, expect, vi } from "vitest";
import { createApp, nextTick } from "vue";
import PilotScene from "../src/lizhao/aman/PilotScene.vue";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import {
  goldenLateCheckpoint,
  goldenCompletionPlayer,
  finishGoldenCompletion,
} from "../tools/golden-completion-checkpoint";
import { lizhaoRound } from "../src/lizhao/combat";
import { lizhaoQuote } from "../src/lizhao/rules";
import { availableLines, type Line } from "../src/lizhao/aman/pilot";
import { thunderExchange } from "../src/nascent-soul/thunder";
import { debtScene } from "../src/conclave/old-debt/story";
let stone: State, shore: State;
beforeAll(() => {
  const { checkpoints } = finishGoldenCompletion(goldenLateCheckpoint());
  stone = checkpoints["lizhao-outer"]!;
  shore = checkpoints["nascent-ready"]!;
  expect(stone.conclave.rival?.claim).toBe("pass");
}, 30000);
function history(choice?: "carve" | "send" | "join" | "cut") {
  const s = structuredClone(stone);
  if (choice) {
    const r = s.conclave.rival!;
    if (choice === "join" || choice === "cut") {
      r.bank = "wake";
      r.claim = choice === "join" ? "split" : "sink";
    }
    Object.assign(
      s.conclave.bell!,
      { learned: s.conclave.bell!.entered, choice },
      choice === "carve" || choice === "send"
        ? { trace: true, skiff: true, tide: true, listen: true }
        : {},
    );
  }
  expect(validState(s)).toBe(true);
  return s;
}
it("阿满的药签与系缆消耗独立于台词，翻签和听旧事不下达系缆命令", async () => {
  const game = history("send");
  const send = vi.fn();
  async function click(host: HTMLElement, label: string) {
    const button = [...host.querySelectorAll("button")].find(b => (b.getAttribute("aria-label") ?? b.textContent)?.includes(label));
    expect(button, label).toBeDefined();
    button!.click();
    await nextTick();
  }
  const host = document.createElement("div");
  const app = createApp(PilotScene, { game, busy: false, onSend: send });
  try {
    app.mount(host);
    await click(host, "问起红缆");
    expect(host.querySelector(".speech-content")?.textContent).toContain("第四条船");
    await click(host, "翻看湿药签");
    expect(host.querySelector(".conversation-dock .conversation-name")?.textContent).toContain("阿满");
    expect(host.querySelector(".speech-content")?.textContent).not.toContain("灵草");
    await click(host, "收起对白");
    expect(host.querySelector(".conversation-dock .conversation-actions")?.textContent).toContain("灵草 2");
    expect(send).not.toHaveBeenCalled();
  } finally {
    app.unmount();
  }
});

function lineAction(line: Line) {
  return {
    type: "lizhao",
    action: { kind: "pilot", line },
    id: "take-line",
  } as const;
}
it("旧档不虚构牵缆，低版本夹带和越线的来历拒收", () => {
  const s = history("carve");
  expect(migrateSave({ ...withoutShadows(s), version: 98 })).toEqual(withoutShadows(s));
  const linked = dispatch(s, lineAction("crew"));
  expect(linked.lizhao.pilot).toBe("crew");
  expect(() => migrateSave({ ...withoutShadows(linked), version: 98 })).toThrow();
  for (const pilot of ["knot", "herb", "other", null, undefined]) {
    expect(validState({ ...s, lizhao: { ...s.lizhao, pilot } })).toBe(false);
  }
  expect(
    validState({
      ...linked,
      lizhao: { ...linked.lizhao, outerCleared: false },
    }),
  ).toBe(false);
  const calm = structuredClone(linked);
  delete calm.conclave.rival;
  delete calm.conclave.bell;
  expect(validState(calm)).toBe(false);
  expect(availableLines(history("join"))).toEqual(["crew", "knot"]);
  expect(availableLines(history("cut"))).toEqual(["herb"]);
  expect(availableLines(history("send"))).toEqual(["knot", "herb"]);
});
it("选择、读档、撤退不能重复绑缆或扣草，事件中和错误地点不可借缆", () => {
  const s = history(),
    action = lineAction("herb");
  for (const other of [
    { ...s, herbs: 1 },
    { ...s, pending: {} },
    { ...s, status: "dead" },
    { ...s, status: "ascended" },
    { ...s, lizhao: { ...s.lizhao, location: "harbor" } },
  ] as State[])
    expect(dispatch(other, action)).toBe(other);
  expect(dispatch(s, lineAction("crew"))).toBe(s);
  const linked = dispatch(s, action);
  expect([linked.herbs, linked.seed, linked.month, linked.stones]).toEqual([
    s.herbs - 2,
    s.seed,
    s.month,
    s.stones,
  ]);
  expect(dispatch(s, action)).toEqual(linked);
  const p = goldenCompletionPlayer(
    migrateSave(JSON.parse(JSON.stringify(linked))),
  );
  expect(dispatch(p.state, { ...action, id: "repeat" })).toBe(p.state);
  p.lizhao({ kind: "deeper" });
  p.lizhao({ kind: "fight" });
  p.lizhao({ kind: "withdraw" });
  p.lizhao({ kind: "enter" });
  expect(p.state.lizhao.pilot).toBe("herb");
  expect(lizhaoQuote(p.state, action.action).error).toBeTruthy();
});
it.each([
  ["carve", "crew", 20, 0],
  ["send", "knot", 0, 600],
  ["join", "crew", 20, 0],
  ["cut", "herb", 12, 0],
] as const)(
  "药池 %s 按招序触发一次，实结算与预演一致",
  (choice, line, drain, damage) => {
    const p = goldenCompletionPlayer(history(choice));
    p.lizhao({ kind: "pilot", line });
    p.lizhao({ kind: "deeper" });
    p.lizhao({ kind: "fight" });
    let count = 0;
    for (const move of [
      "guard",
      "strike",
      "discern",
      "strike",
      "strike",
      "discern",
      "strike",
      "strike",
    ] as const) {
      const s = p.state,
        d = s.lizhao.duel!;
      const plain = structuredClone(s);
      delete plain.lizhao.pilot;
      const r = lizhaoRound(s, move)!,
        base = lizhaoRound(plain, move)!;
      const active = d.turn === (damage ? 1 : 4);
      if (active) {
        count++;
        expect(r.exchange.contact).toContain("阿满");
        const wrong = structuredClone(s);
        wrong.lizhao.duel!.effect = "discern";
        expect(lizhaoRound(wrong, move)!.exchange.contact).not.toContain(
          "阿满",
        );
        expect(lizhaoRound(s, "guard")!.exchange.contact).not.toContain("阿满");
      }
      expect(r.exchange.damage - base.exchange.damage).toBe(
        active ? damage : 0,
      );
      expect(base.exchange.toxin - r.exchange.toxin).toBe(active ? drain : 0);
      p.lizhao({ kind: "move", move });
      if (p.state.lizhao.duel)
        expect([p.state.lizhao.duel.toxin, p.state.lizhao.duel.enemy]).toEqual([
          r.exchange.toxin,
          r.battle.enemy,
        ]);
    }
    expect(count).toBe(1);
    expect(p.state.lizhao.cleared).toBe(true);
    p.lizhao({ kind: "chamber" });
    p.lizhao({ kind: "verify" });
    p.lizhao({ kind: "assay", move: "drain" });
    p.lizhao({ kind: "assay", move: "bind" });
    for (const allocation of ["share", "private", "seize"] as const) {
      const q = goldenCompletionPlayer(p.state);
      q.lizhao({ kind: "allocate", allocation });
      const took = allocation === "seize";
      expect(q.state.lizhao.reagent).toBe(took ? 3 : 2);
      expect(q.state.lizhao.pursuit).toBe(took ? "rumor" : "none");
      q.lizhao({ kind: "return" });
      expect(
        q.state.correspondence.letters
          .filter((l) => l.id === "old-debt:aman")
          .map((l) => l.title),
      ).toEqual([took ? "空药匣" : "收条背面"]);
    }
  },
);
it("留药后立界才可双环，首合任一招最多削雷500，不改独渡或扣药的原有结果", () => {
  for (const [allocation, answer] of [
    ["private", "witness"],
    ["share", "witness"],
    ["seize", "witness"],
    ["share", "refuse"],
  ] as const) {
    const s = structuredClone(shore);
    s.lizhao.pilot = "herb";
    s.lizhao.allocation = allocation;
    if (allocation === "seize") s.lizhao.pursuit = "bypassed";
    expect(validState(s)).toBe(true);
    expect(debtScene(s).trace).toContain(
      allocation === "seize" ? "纸船" : "第二枚铜环",
    );
    const p = goldenCompletionPlayer(s);
    p.send({ type: "rivalDebt", action: answer });
    p.nascent({ kind: "begin" });
    for (const move of ["channel", "observe", "unite"] as const)
      p.nascent({ kind: "step", move });
    const control = structuredClone(p.state);
    control.conclave.rival!.answer = "refuse";
    for (const move of ["guard", "discern", "strike"] as const) {
      const gain =
        thunderExchange(p.state, move, false)!.damage -
        thunderExchange(control, move, false)!.damage;
      expect(gain).toBe(
        answer === "witness" &&
          (move === "guard" || (move === "discern" && allocation !== "seize"))
          ? 500
          : 0,
      );
    }
    p.nascent({ kind: "thunderMove", move: "discern", useHerbs: false });
    expect(thunderExchange(p.state, "discern")!.note).not.toContain("第二环");
  }
});
it("护潮符追击时，实战与预演的满毒陨落边界一致", () => {
  for (const [line, expected] of [
    [undefined, 101],
    ["herb", 89],
    ["crew", 81],
  ] as const) {
    const p = goldenCompletionPlayer(
      history(line === "herb" ? "cut" : "carve"),
    );
    p.lizhao({ kind: "return" });
    p.lizhao({ kind: "prepare", preparation: "ward" });
    p.lizhao({ kind: "enter" });
    if (line) p.lizhao({ kind: "pilot", line });
    p.lizhao({ kind: "fight" });
    for (const move of ["guard", "strike", "guard", "strike"] as const)
      p.lizhao({ kind: "move", move });
    const forecast = lizhaoRound(p.state, "strike")!.exchange;
    expect(forecast.toxin).toBe(expected);
    p.lizhao({ kind: "move", move: "strike" });
    expect(p.state.status).toBe(line ? "alive" : "dead");
    if (line) expect(p.state.lizhao.duel?.toxin).toBe(expected);
  }
});
