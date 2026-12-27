import { readFileSync } from "node:fs";
import { varyRecordedRows } from "../tools/foundation-route-update";
import { beforeCrossing } from "./legacy-world";
import { beforeAll, it, expect } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type State,
} from "../src/core";
import { resume } from "../src/retreat-rift/rules";
import type { Step } from "../src/retreat-rift/encounter";
import { followRoad, oldRoad, roadReward } from "../src/retreat-rift/old-roads";
import { materialStock } from "../src/economy/realm";
import { lizhaoExchange, lizhaoTell } from "../src/lizhao/combat";

const points = new Map<number, State>();
const tape = varyRecordedRows(readFileSync("docs/verification/victory-1225/play.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line)));
function at(i: number) {
  return structuredClone(points.get(i)!);
}
beforeAll(() => {
  let s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  for (const [i, { intent, id }] of tape.entries()) {
    if ([438, 443, 444, 453, 459, 574, 578].includes(i)) points.set(i, s);
    const n = dispatch(s, { ...intent, id });
    if (n === s || !validState(n)) throw new Error("命令未通过 " + i);
    s = n;
  }
  expect(s.nascentJourney.ending?.outcome).toBe("ascend");
  expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
}, 30000);
function step(s: State, step: Step | "leave" | "take") {
  const index = s.rift?.phase === "active" ? s.rift.path.length : 0;
  return dispatch(s, {
    id: "branch-" + index,
    type: "rift",
    action: { index, step },
  });
}
function steps(s: State, ...path: (Step | "leave" | "take")[]) {
  for (const k of path) {
    const next = step(s, k);
    if (next === s || !validState(next)) throw new Error(k);
    s = next;
  }
  return s;
}
it("归潮秘境破招只留临时记录，撤回不练成，旧档无凭不追授", () => {
  let s = dispatch(at(438), {
    type: "conclave",
    id: "one",
    action: { kind: "move", move: "strike" },
  });
  s = dispatch(s, {
    type: "conclave",
    id: "two",
    action: { kind: "move", move: "discern", art: "pearlReflect" },
  });
  expect(s.conclave.duel?.inscription).toBe("spiritPearl");
  expect(migrateSave(structuredClone(s))).toEqual(s);
  const forged = structuredClone(s);
  forged.conclave.duel!.inscription = "tideSeal";
  expect(validState(forged)).toBe(false);
  const out = dispatch(s, {
    type: "conclave",
    id: "withdraw",
    action: { kind: "withdraw" },
  });
  expect(out.conclave.duel).toBeFalsy();
  expect(out.victoryArts).toBeUndefined();
  const old = beforeCrossing(at(443));
  delete old.conclave.duel!.rival;
  delete old.conclave.duel!.flanks;
  const prior = migrateSave({ ...old, version: 153 });
  expect(prior.victoryArts).toBeUndefined();
  const alt = dispatch(prior, {
    type: "conclave",
    id: "plain",
    action: { kind: "move", move: "strike" },
  });
  expect(alt.conclave.depth).toBe(2);
  expect(alt.victoryArts).toBeUndefined();
  const win = at(444);
  expect(win.victoryArts).toEqual([
    { tool: "tideSeal", origin: "vault", main: "blade" },
  ]);
  expect(() => migrateSave({ ...beforeCrossing(win), version: 153 })).toThrow();
  expect(
    validState({
      ...win,
      victoryArts: win.victoryArts!.concat(win.victoryArts!),
    }),
  ).toBe(false);
});
it("离照首合藏剑印可等一合再追，换下法宝不再能用，失手会吃反震", () => {
  const s = at(459),
    plain = at(459);
  delete plain.victoryArts;
  const bare = at(459);
  bare.treasures.artifacts = [];
  expect(lizhaoExchange(bare, "guard", "sealAnchor")).toBeNull();
  const open = (p: State) =>
    dispatch(p, {
      type: "lizhao",
      id: "open",
      action: { kind: "move", move: "guard", art: "sealAnchor" },
    });
  const wait = (p: State) =>
    dispatch(p, {
      type: "lizhao",
      id: "hold",
      action: { kind: "move", move: "guard" },
    });
  const chase = (p: State) => lizhaoExchange(p, "strike", "swordRush")!;
  const held = wait(open(s));
  expect(chase(held).note).toContain("回锋穿隙");
  expect(chase(held).damage).toBeGreaterThan(chase(wait(open(plain))).damage);
  expect(chase(open(s)).incoming).toBeGreaterThan(chase(open(plain)).incoming);
  expect(chase(held).damage).toBeGreaterThan(chase(open(s)).damage);
});
it("独勘与合图各走一线，暗槽破枢的额外反震实际扣除", () => {
  let s = at(453);
  for (let i = 453; i < 459; i++) {
    const { intent, id } = tape[i];
    s = dispatch(
      s,
      i === 453
        ? {
            id,
            type: "lizhao",
            action: { kind: "route", route: "independent" },
          }
        : { ...intent, id },
    );
  }
  expect(s.lizhao.duel?.soloChannel).toBe(true);
  expect(at(459).lizhao.duel?.soloChannel).toBeUndefined();
  s = dispatch(s, {
    id: "probe",
    type: "lizhao",
    action: { kind: "move", move: "discern" },
  });
  expect(lizhaoTell(s)).toContain("暗槽");
  const raid = lizhaoExchange(s, "strike")!,
    safe = lizhaoExchange(s, "guard")!;
  expect(raid.damage).toBeGreaterThan(safe.damage);
  expect(raid.incoming).toBeGreaterThan(safe.incoming);
  const n = dispatch(s, {
    id: "raid",
    type: "lizhao",
    action: { kind: "move", move: "strike" },
  });
  expect(n.lizhao.duel!.hp).toBe(
    s.lizhao.duel!.hp - raid.incoming + raid.healing,
  );
  expect(validState(n)).toBe(true);
});
it("异象须收功才练成，撤离不记，下一重不洗掉首个合招", () => {
  const s = steps(at(574), "deeper", "guard", "pearlReflect");
  expect(resume(s)?.run.battle.inscription).toBe("spiritPearl");
  expect(steps(s, "leave").victoryArts).toEqual(s.victoryArts);
  const win = steps(s, "guard");
  expect(steps(win, "take").victoryArts?.at(-1)).toEqual({
    tool: "spiritPearl",
    main: "blade",
    origin: "rift",
  });
  expect(resume(steps(win, "deeper"))?.run.battle.inscription).toBe(
    "spiritPearl",
  );
});
it("元婴旧堤需当年共勘和同器合招，旧规则、改路和错过护根不能套取灵材", () => {
  const s = at(574),
    old = at(574),
    plain = at(574);
  if (old.rift?.phase === "active") old.rift.rules = 11;
  delete plain.victoryArts;
  expect(step(old, "levee")).toBe(old);
  expect(step(plain, "levee")).toBe(plain);
  expect(step(s, "inlet")).toBe(s);
  const start = steps(s, "levee");
  expect(resume(start)!.run.battle.hp).toBeLessThan(resume(s)!.run.battle.hp);
  const held = steps(start, "sealAnchor");
  expect(migrateSave(structuredClone(held))).toEqual(held);
  const success = steps(held, "discern", "guard");
  const lost = steps(start, "guard", "discern", "guard");
  expect(step(lost, "restore")).toBe(lost);
  expect(resume(steps(success, "restore"))?.run.layer).toBe(2);
  for (const [win, count] of [
    [success, 6],
    [lost, 1],
  ] as const) {
    const n = steps(win, "take");
    expect(materialStock(n, 3) - materialStock(s, 3)).toBe(count);
    expect([n.month, n.seed]).toEqual([s.month, s.seed]);
    expect(step(n, "take")).toBe(n);
  }
});
it("不同勘路、采药约定及夺药留下八种分岔，时限、连破与收尾各自结算", () => {
  const s = at(574);
  expect(oldRoad(s, "tideSeal")).toBe("levee");
  s.outerSea.pact = "private";
  expect(oldRoad(s, "tideSeal")).toBe("inlet");
  for (const route of ["current", "shelter"] as const) {
    s.conclave.route = route;
    expect(oldRoad(s, "spiritPearl")).toBe(
      route === "current" ? "channel" : "lee",
    );
  }
  for (const route of ["independent", "cooperate"] as const) {
    s.lizhao.route = route;
    expect(oldRoad(s, "tideBlade")).toBe(
      route === "independent" ? "quarry" : "kiln",
    );
  }
  s.lizhao.allocation = "seize";
  expect(oldRoad(s, "tideBlade")).toBe("scar");
  s.lizhao.pursuit = "settled";
  expect(oldRoad(s, "tideBlade")).toBe("receipt");
  const warm = followRoad(
    { key: "receipt", met: false },
    1,
    "guard",
    true,
    false,
  );
  expect(followRoad(warm, 2, "tideCut", true, false).met).toBe(true);
  expect(followRoad(warm, 2, "strike", true, false).met).toBe(false);
  for (const key of ["scar", "inlet"] as const) {
    expect(followRoad({ key, met: false }, 3, "strike", true, true).met).toBe(
      true,
    );
    expect(followRoad({ key, met: false }, 4, "strike", true, true).met).toBe(
      false,
    );
    expect(roadReward(key, 3).stones).toBeGreaterThan(
      roadReward(key, 2).stones,
    );
  }
  expect(
    followRoad({ key: "kiln", met: false }, 1, "tideCut", true, false).met,
  ).toBe(true);
  expect(
    followRoad({ key: "quarry", met: false }, 3, "guard", true, true).met,
  ).toBe(false);
  expect(
    followRoad({ key: "lee", met: false }, 2, "strike", true, true).met,
  ).toBe(false);
  const first = followRoad(
    { key: "channel", met: false },
    1,
    "pearlReflect",
    true,
    false,
  );
  expect(followRoad(first, 2, "strike", false, false).met).toBe(false);
  expect(followRoad(first, 2, "strike", true, false).met).toBe(true);
});

import { flank, replyTell, type Move, type CombatArt } from "../src/combat";
import { conclaveRound } from "../src/conclave/rules";

function playVault(s: State, move: Move, art?: CombatArt) {
  const n = dispatch(s, {
    id: "vault-" + s.conclave.duel!.turn,
    type: "conclave",
    action: { kind: "move", move, art },
  });
  expect(n).not.toBe(s);
  expect(validState(n)).toBe(true);
  return n;
}
function readOpening(s: State) {
  return playVault(
    playVault(
      playVault(playVault(s, "guard"), "strike"),
      "guard",
      "sealAnchor",
    ),
    "guard",
  );
}
it("照神阵枢提前合围，反击、另招与辨影都可选，变招能保住前面练的藏剑印", () => {
  const s = readOpening(at(438));
  const d = s.conclave.duel!;
  expect(flank(d, "vault")).toMatchObject({
    waiting: "strike",
    gap: "discern",
    committed: false,
  });
  expect(replyTell(d, "vault")).toContain("再用反击");
  const hit = conclaveRound(s, "strike")!;
  const turn = conclaveRound(s, "discern")!;
  expect(turn.exchange.correct).toBe(true);
  expect(turn.incoming).toBeLessThan(hit.incoming);
  expect(turn.exchange.plan).toContain("暗枢");
  expect(hit.damage).toBeGreaterThan(0);
  expect(conclaveRound(s, "strike", true, "swordRush")!.damage).toBeGreaterThan(
    hit.damage,
  );
  const loaded = migrateSave(JSON.parse(JSON.stringify(s)));
  expect(playVault(loaded, "discern")).toEqual(playVault(s, "discern"));
  const repeated = playVault(s, "strike");
  expect(flank(repeated.conclave.duel!, "vault")?.committed).toBe(true);
  const lost = playVault(playVault(repeated, "guard", "sealAnchor"), "guard");
  expect(lost.injury).toBe(s.injury + 2);
  expect(lost.victoryArts).toBeUndefined();
  const won = playVault(
    playVault(playVault(s, "discern"), "guard", "sealAnchor"),
    "strike",
    "swordRush",
  );
  expect(won.conclave.depth).toBe(2);
  expect(won.victoryArts?.at(-1)?.tool).toBe("tideSeal");
  expect([won.month, won.seed]).toEqual([s.month, s.seed]);
});
it("v154 正在交手的存档沿用原来节拍，不补合围，不接收伪造标记", () => {
  const start = beforeCrossing(at(438));
  delete start.conclave.duel!.rival;
  expect(() => migrateSave({ ...start, version: 154 })).toThrow();
  const bad = at(438);
  Object.assign(bad.conclave.duel!, { flanks: 1 });
  expect(validState(bad)).toBe(false);
  delete start.conclave.duel!.flanks;
  const old = readOpening(migrateSave({ ...start, version: 154 }));
  expect(flank(old.conclave.duel!, "vault")).toBeUndefined();
  const won = playVault(
    playVault(playVault(old, "strike"), "guard", "sealAnchor"),
    "guard",
  );
  expect(won.conclave.depth).toBe(2);
});
