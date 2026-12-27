import { withoutShadows } from "./legacy-world";
import { expect, it, beforeAll } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { conclavePlayer, chooseConclaveMove } from "../tools/conclave-checkpoint";
import { goldenLateCheckpoint, goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { conclaveRound } from "../src/conclave/rules";
import { snowExchange } from "../src/conclave/shadow-trail/combat";
import { greeting, snowLines } from "../src/conclave/shadow-trail/story";
import { snowLetters } from "../src/conclave/shadow-trail/letters";
import { snowError, type SnowAction } from "../src/conclave/shadow-trail/rules";
import { atMedicineBoat, type Imprint } from "../src/conclave/shadow-trail/record";
import { lizhaoRound } from "../src/lizhao/combat";

let base: State;
function court(main: "spring" | "blade" | "breath") {
  const p = conclavePlayer(main);
  p.arrive();
  return p.state;
}
beforeAll(() => {
  base = court("spring");
}, 30000);

function walk(s: State, ...actions: SnowAction[]) {
  const p = goldenCompletionPlayer(s);
  for (const action of actions) p.send({ type: "snowCase", action });
  return p.state;
}
function learn(s: State, art: Imprint) {
  return walk(s, "open", "cloth", "prints", "room", art);
}
function reject(s: State, action: SnowAction) {
  expect(dispatch(s, { id: "snow-invalid", type: "snowCase", action })).toBe(s);
}

it("逆着脚印追错可回头，两种查验顺序等效，选定一式后旧档、重复及异地命令不能补另一式", () => {
  const gate = walk(base, "open", "prints", "cloth");
  expect(snowError(gate, "gate")).toContain("浅");
  reject(gate, "gate");
  reject(gate, "trail");
  reject(base, "room");
  reject({ ...base, status: "dead" }, "open");
  reject({ ...base, conclave: { ...base.conclave, location: "away" } }, "open");
  reject({ ...base, pending: { id: "wait" } } as unknown as State, "open");
  const learned = walk(gate, "room", "pulse");
  expect(learned.conclave.snowCase).toEqual(learn(base, "pulse").conclave.snowCase);
  for (const a of ["trail", "open", "cloth", "pulse", "sign"] as const) reject(learned, a);
  expect([learned.month, learned.seed, learned.herbs, learned.stones, learned.secretPact]).toEqual([
    base.month,
    base.seed,
    base.herbs,
    base.stones,
    base.secretPact,
  ]);
  expect(migrateSave({ ...withoutShadows(base), version: 95 })).toEqual(withoutShadows(base));
  expect(() => migrateSave({ ...withoutShadows(learned), version: 95 })).toThrow();
  const r = learned.conclave.snowCase!;
  for (const snowCase of [
    { ...r, learned: base.month + 1 },
    { ...r, art: "both" },
    { ...r, cloth: false },
    { opened: base.month, art: "pulse", learned: base.month },
    { ...r, answer: "sign", answered: base.month },
  ]) {
    expect(validState({ ...base, conclave: { ...base.conclave, snowCase } })).toBe(false);
  }
});
it.each([
  ["player",true,"止争约"],["player",false,"你先伸的手"],
  ["rival",true,"他先毁的约"],["rival",false,"先动的手"],
] as const)("阮芷首次会面表明师承，旧约由 %s 先毁，止争 %s", (aggressor,settled,words) => {
  const s = { ...base, secretPact:{ ...base.secretPact,aggressor,settled } };
  expect(greeting(s)).toContain("贺崇");
  expect(greeting(s)).toContain(words);
});
it.each([["trail","sign"],["trail","silent"],["pulse","sign"],["pulse","silent"]] as const)(
  "方砚旧案 %s、%s 在赔罪当月与次月再见时分别回应", (art,answer) => {
    const s = learn(base,art);
    const lines = () => snowLines(s,true).flat().join("");
    s.month += 12;
    expect(lines()).not.toContain("相隔");
    s.month += 12;
    expect(lines()).toContain("相隔2年");
    expect(lines()).not.toMatch(/接过一双|肯来听我念/);
    Object.assign(s.conclave.snowCase!,{answer,answered:s.month});
    expect(lines()).toContain(answer === "sign" ? "我也誊进船簿" : "我一个人的名字");
    s.month++;
    expect(lines()).toContain(answer === "sign" ? "跟我出船" : "旧鞋");
    expect(snowLetters(s).at(-1)?.body).toContain(answer === "sign" ? "同我出一趟船" : "旧鞋");
  },
);
it("阮芷记得照玄旧约，玩家先毁约需在作证时一并面对旧事", () => {
  const p = base.secretPact;
  const prior = (mods: Partial<State["secretPact"]>) => ({ ...base, secretPact: { ...p, ...mods } });
  expect(greeting(prior({ outcome: "yield", sparred: true }))).toContain("三招");
  expect(greeting(prior({ aggressor: "rival", settled: false }))).toContain("先动");
  expect(greeting(prior({ aggressor: "player", settled: true }))).toContain("止争");
  expect(greeting(prior({ aggressor: "none", promisedMonth: null, outcome: "none" }))).toContain("贺崇门下");
  const s = learn(prior({}), "trail");
  s.secretPact.aggressor = "player";
  s.month += 300;
  expect(snowLines(s, true).flat().join("")).toContain("先伸手夺简");
  s.conclave.snowCase!.answer = "sign";
  s.conclave.snowCase!.answered = s.month - 1;
  expect(snowLetters(s).at(-1)?.body).toContain("当众认");
});
it.each(["trail", "pulse"] as const)(
  "%s 一年后药船传信，到港回应后次月才有结果",
  (art) => {
    const p = goldenCompletionPlayer(goldenLateCheckpoint());
    p.act({ kind: "visit" });
    const study = learn(p.state, art);
    const q = goldenCompletionPlayer(study);
    q.act({ kind: "leave" });
    q.lizhao({ kind: "visit" });
    expect(atMedicineBoat(q.state)).toBe(false);
    reject(q.state, "sign");
    q.lizhao({ kind: "leave" });
    expect(q.state.correspondence.letters.find((l) => l.id === "snow-case:boat")?.received).toBe(study.month + 12);
    q.lizhao({ kind: "visit" });
    expect(atMedicineBoat(q.state)).toBe(true);
    const answered = walk(q.state, art === "trail" ? "sign" : "silent");
    expect(snowLetters(answered)).toHaveLength(1);
    reject(answered, "silent");
    const end = goldenCompletionPlayer(answered);
    end.lizhao({ kind: "leave" });
    const reply = end.state.correspondence.letters.filter((l) => l.id === "snow-case:reply");
    expect(reply).toHaveLength(1);
    expect(reply[0]?.received).toBe(answered.month + 1);
    expect(reply[0]?.body).toContain(art === "trail" ? "同我出一趟船" : "没有靠岸");
  },
  30000,
);
it.each(["spring", "blade", "breath"] as const)(
  "%s 同一来招对照两种起手，预演与命令结算一致",
  (main) => {
    const start = main === "spring" ? base : court(main);
    for (const art of ["trail", "pulse"] as const) {
      const p = goldenCompletionPlayer(learn(start, art));
      p.act({ kind: "contest" });
      reject(p.state, "open");
      p.act({ kind: "move", move: art === "trail" ? "discern" : "guard", useHerbs: false });
      const s = p.state,
        plain = structuredClone(s);
      delete plain.conclave.snowCase;
      const move = art === "trail" ? "strike" : "discern";
      const prev = conclaveRound(plain, move, false)!,
        now = conclaveRound(s, move, false)!;
      expect(now.exchange.damage - prev.exchange.damage).toBe(art === "trail" ? 500 : 0);
      expect(now.exchange.healing - prev.exchange.healing).toBe(art === "pulse" ? 500 : 0);
      expect(now.exchange.incoming).toBe(prev.exchange.incoming);
      expect(now.herbs).toBe(prev.herbs);
      p.act({ kind: "move", move, useHerbs: false });
      expect(p.state.conclave.duel).toMatchObject({
        hp: now.battle.hp,
        enemy: now.battle.enemy,
        turn: now.battle.turn,
        effect: move,
      });
      expect(conclaveRound(p.state, move)?.exchange.note).not.toMatch(/踏雪寻踪|续脉残篇/);
      const finish = (seed: State) => {
        const branch = goldenCompletionPlayer(seed);
        branch.act({ kind: "move", move, useHerbs: false });
        let n = 2;
        while (branch.state.conclave.duel && n++ < 18)
          branch.act({ kind: "move", move: chooseConclaveMove(branch.state) });
        return [branch.state.conclave.wins, n];
      };
      const a = finish(plain),
        b = finish(s);
      expect(b[0]).toBe(1);
      expect(b[1]).toBeLessThanOrEqual(a[1]!);
    }
  },
  30000,
);
it("长春诀在正式大比的两种险胜招序，固定同一招序拿掉所学便少撑一合", () => {
  const moves = {
    trail: ["discern", "strike", "guard", "strike", "guard", "strike"],
    pulse: ["guard", "discern", "strike", "guard", "guard", "guard", "strike"],
  } as const;
  for (const art of ["trail", "pulse"] as const) {
    const fight = (s: State) => {
      const p = goldenCompletionPlayer(s);
      p.act({ kind: "tournament" });
      let turns = 0;
      for (const move of moves[art]) {
        if (!p.state.conclave.duel) break;
        p.act({ kind: "move", move, useHerbs: false });
        turns++;
      }
      expect(p.state.conclave.duel).toBeFalsy();
      return [p.state.conclave.tournament.wins, turns];
    };
    expect(fight(base)).toEqual([0, moves[art].length - 1]);
    expect(fight(learn(base, art))).toEqual([1, moves[art].length]);
  }
});
it("续脉不能复活、不超上限、末合击倒不回气，未应对成功或错过回合都不奖励", () => {
  const d = { hp: 9900, maxHp: 10000, combatScale: 100, enemy: 24000, effect: "guard", turn: 1 };
  const q = { correct: true, damage: 4000, incoming: 300, healing: 100, herbs: 1, note: "" };
  expect(snowExchange("pulse", d, "discern", q)).toMatchObject({ healing: 400, herbs: 1 });
  for (const x of [
    { ...d, hp: 300 },
    { ...d, enemy: 4000 },
    { ...d, turn: 2 },
    { ...d, effect: "strike" },
  ])
    expect(snowExchange("pulse", x, "strike", q)).toBe(q);
  expect(snowExchange("trail", { ...d, effect: "discern" }, "strike", { ...q, correct: false }).damage).toBe(4000);
  expect(snowExchange("trail", { ...d, effect: "discern", enemy: 4150 }, "strike", q).damage).toBe(4150);
});
it("伏潮湾换位可借步追身，离照外阵不叠加人族招式", () => {
  const s = structuredClone(learn(base, "trail"));
  const duel = {
    kind: "han",
    hp: 9000,
    maxHp: 10000,
    enemy: 40000,
    turn: 1,
    effect: "discern",
    toxin: 0,
    combatScale: 100,
    enemyScale: 100,
  } as const;
  s.lizhao.duel = { ...duel };
  expect(lizhaoRound(s, "strike")?.exchange.note).toContain("踏雪寻踪");
  s.lizhao.duel.kind = "outer";
  expect(lizhaoRound(s, "strike")?.exchange.note).not.toContain("踏雪寻踪");
});
