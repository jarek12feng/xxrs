import { beforeChart } from "./before-atlas";
import { beforeAll, describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { SAVE_VERSION } from "../src/save-version";
import { run } from "../docs/verification/high-1229/play";
import { counter } from "../docs/verification/counter";
import { highView } from "../src/high-realms/rules";
import { remember, transfer } from "../src/economy/holdings";
import { grantTechnique } from "../src/techniques";
import {
  blindResponse,
  companionHint,
  companionTurn,
  type Forge,
  type ArtContext,
} from "../src/combat";
import { resonate } from "../src/equipment/resonance";
import { autoDecision, type CombatAdjustment, type Move } from "../src/combat";
import { vesselEcho, vesselTurn } from "../src/combat";

const at: Record<string, State> = {};
beforeAll(() => {
  run("blade", 56231, "friend", (s) => {
    const v = s.high!;
    at[v.scene + (v.duel ? "-duel" : "")] ??= s;
  });
});
function act(s: State, ...ids: string[]) {
  for (const action of ids) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, {
      type: "volume",
      action,
      id: "build-" + step,
      step,
    });
    if (next === s || !validState(next))
      throw Error(
        [
          s.high?.scene,
          action,
          highView(s).list.find((a) => a.id === action)?.blocked,
        ].join("/"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)))!;
  }
  return s;
}
it("换修封存本门层次、碑中印证和失传秘法。换回不重付极品，旧档只认原门", () => {
  const s = structuredClone(at.one!);
  grantTechnique(s, "spring");
  transfer(s, 10000, 130);
  const old = act(s, "supremeSale");
  old.estate!.art = 4;
  old.estate!.supreme--;
  remember(old, "mastered");
  const loaded = migrateSave({ ...beforeChart(old), version: 183 })!;
  const released = migrateSave({ ...beforeChart(old), version: 185 })!;
  expect(released.version).toBe(SAVE_VERSION);
  expect(released.estate).toEqual(loaded.estate);
  expect(old.estate!.proofs).toBeUndefined();
  expect(() => migrateSave({ ...beforeChart(old), version: 186 })).toThrow();
  expect(loaded.estate!.proofs).toEqual(["blade"]);
  expect(loaded.estate!.archived).toBeUndefined();
  const switched = act(loaded, "main-spring");
  expect(switched.estate!.art).toBe(0);
  expect(switched.estate!.archived).toEqual({ blade: 4 });
  expect(switched.estate!.supreme).toBe(0);
  const next = act(switched, "studyArt");
  expect(next.estate!.art).toBe(1);
  const back = act(next, "main-blade");
  expect(back.estate!.art).toBe(4);
  expect(back.estate!.archived).toEqual({ spring: 1 });
  expect(act(back, "main-spring").estate!.art).toBe(1);
  expect(migrateSave({ ...beforeChart(back), version: 184 })!.estate).toEqual(back.estate);
  const dup = structuredClone(back);
  dup.estate!.archived!.blade = 1;
  expect(validState(dup)).toBe(false);
  expect(() => migrateSave({ ...beforeChart(switched), version: 183 })).toThrow();
  const lore = structuredClone(old);
  lore.estate!.art = 3;
  remember(lore, "tradeLore");
  const again = act(migrateSave({ ...beforeChart(lore), version: 183 })!, "main-spring");
  expect(again.estate!.loreSchool).toBe("blade");
  expect(again.estate!.proofs).not.toContain("spring");
  const publicSave = act(
    migrateSave({ ...beforeChart(lore), version: 185 })!,
    "main-spring",
  );
  expect(publicSave.estate).toEqual(again.estate);
  const preview = migrateSave({ ...beforeChart(again), version: 185 })!;
  expect(preview.estate).toEqual(again.estate);
  expect(migrateSave(preview)!.estate).toEqual(again.estate);
  const bad = structuredClone(again);
  delete bad.estate!.proofs;
  expect(() => migrateSave({ ...beforeChart(bad), version: 185 })).toThrow();
});
it("铸宝入囊、换契、战中读档与收招，预览不扣蓄势", () => {
  const s = structuredClone(at.one!);
  transfer(s, 15000);
  const paid = act(s, "forge-case", "forge-banner");
  expect(paid.stones).toBe(s.stones - 4200);
  expect(paid.estate!.forge?.active).toBe("case");
  const swapped = act(paid, "pact-banner", "pact-case");
  expect(highView(swapped).list.some((a) => a.id === "forge-case")).toBe(false);
  const duel = act(swapped, "huntHorn");
  const before = structuredClone(duel);
  highView(duel);
  highView(duel);
  expect(duel).toEqual(before);
  const one = act(duel, "strike");
  expect(one.estate!.forge!.charge).toBe(1);
  expect(act(one, "guard").qiJourney.volume!.last).toContain("剑匣齐发");
  expect(act(one, "withdraw").estate!.forge!.charge).toBe(0);
  const fake = structuredClone(one);
  fake.estate!.forge!.charge = 3;
  expect(validState(fake)).toBe(false);
  fake.estate!.forge!.charge = 0;
  fake.treasures.rare = { found: ["lamp"], bonded: "lamp", misses: 0 };
  expect(validState(fake)).toBe(false);
});
it("同一头猎角妖兽、同一掷数，剑匣先让力再放剑，沉江鼓守后留响", () => {
  const s = structuredClone(at.one!);
  transfer(s, 15000);
  const paid = act(s, "forge-case", "forge-drum", "forge-banner");
  const start = (contract?: string) =>
    act(contract ? act(paid, "pact-" + contract) : paid, "huntHorn");
  const bare = start("case"),
    sword = start(),
    drum = start("drum"),
    banner = start("banner");
  for (const other of [sword, drum, banner]) {
    expect(other.seed).toBe(bare.seed);
    expect(other.high!.duel).toEqual(bare.high!.duel);
  }
  const swing = act(sword, "strike"),
    normal = act(bare, "strike");
  expect(swing.high!.duel!.enemy).toBeGreaterThan(normal.high!.duel!.enemy);
  expect(act(swing, "guard").high!.duel!.enemy).toBeLessThan(
    act(normal, "guard").high!.duel!.enemy,
  );
  const beat = act(drum, "guard");
  expect(beat.estate!.forge!.charge).toBe(1);
  expect(beat.high!.duel!.hp).toBeGreaterThanOrEqual(
    act(bare, "guard").high!.duel!.hp,
  );
  for (const initial of [bare, sword, drum, banner]) {
    let s = initial;
    for (let j = 0; j < 12 && s.high!.duel; j++) s = act(s, counter(highView(s).list));
    expect(s.high!.duel).toBeNull();
    expect(s.estate!.forge!.charge).toBe(0);
  }
});
describe("灵契法宝", () => {
  for (const active of ["case", "drum", "banner"] as const)
    it(active + " 按实际顺序蓄力，释放后不重复兑现", () => {
      const f: Forge = { owned: [active], active, charge: 0 },
        log: CombatAdjustment[] = [];
      const play = (move: Move, correct = true) => {
        f.charge = companionTurn(
          f,
          move,
          correct,
          { hp: 30, maxHp: 100, effect: "" },
          log,
        );
      };
      if (active === "case") {
        play("strike");
        play("strike");
        play("guard");
        play("guard");
        expect(log.at(-1)).toMatchObject({ damage: 36, note: "剑匣齐发" });
        expect(log).toHaveLength(3);
      } else if (active === "drum") {
        play("guard");
        play("guard");
        play("strike", false);
        expect(log.at(-1)).toMatchObject({ incoming: 10 });
        play("guard");
        play("guard");
        play("strike");
        expect(log.at(-1)).toMatchObject({ incoming: -24 });
      } else {
        play("discern");
        play("guard");
        play("discern");
        play("guard");
        expect(log.at(-1)).toMatchObject({ preserve: true, recovery: 12 });
        expect(log).toHaveLength(2);
      }
    });
});
it("返魂幡须辨影破招才引魂，三成临界与暗招决策一致", () => {
  const f: Forge = { owned: ["banner"], active: "banner", charge: 0 };
  const d = {
    hp: 3100,
    maxHp: 10000,
    enemy: 9000,
    turn: 2,
    effect: "discern" as const,
  };
  const c: ArtContext = {
    main: "blade",
    mainActive: true,
    tools: [],
    previous: "discern",
    herbs: 0,
    opponent: "beast",
    tell: "guard",
  };
  const log: CombatAdjustment[] = [];
  expect(companionTurn(f, "discern", false, d, log)).toBe(0);
  expect(log).toHaveLength(0);
  f.charge = companionTurn(f, "discern", true, d, log);
  expect(log).toMatchObject([{ incoming: 4 }]);
  expect(companionTurn(f, "guard", true, d, log)).toBe(1);
  expect(log).toHaveLength(1);
  expect(blindResponse(c, f, d)).toBeUndefined();
  expect(companionHint(f, d)).toContain("三成");
  d.hp = 3000;
  expect(companionHint(f, d)).toContain("可燃幡");
  for (const tell of ["guard", "discern", "strike"] as const) {
    expect(blindResponse({ ...c, tell }, f, d)).toBe("guard");
  }
  f.charge = companionTurn(f, "guard", false, d, log);
  expect(log.at(-1)).toMatchObject({ preserve: true, recovery: 12 });
  expect(companionTurn(f, "guard", true, d, log)).toBe(2);
  expect(log).toHaveLength(2);
});
it("沉江鼓一响须紧接破招，隔合留响，鼓满不盲攻", () => {
  const f: Forge = { owned: ["drum"], active: "drum", charge: 1 };
  const d = {
    hp: 70,
    maxHp: 100,
    enemy: 85,
    turn: 2,
    effect: "guard" as const,
  };
  const log: CombatAdjustment[] = [];
  expect(companionTurn(f, "strike", false, d, log)).toBe(1);
  expect(
    companionTurn(f, "strike", true, { ...d, effect: "discern" }, log),
  ).toBe(1);
  expect(log).toHaveLength(0);
  expect(companionTurn(f, "strike", true, d, log)).toBe(0);
  expect(log.at(-1)).toMatchObject({ damage: 10, incoming: -8 });
  const c: ArtContext = {
    main: "blade",
    mainActive: true,
    tools: [],
    previous: "guard",
    herbs: 0,
    opponent: "beast",
    tell: "strike",
  };
  f.charge = 2;
  expect(blindResponse(c, f, d)).toBe("discern");
  expect(blindResponse(c, f, { ...d, hp: 30 })).toBe("guard");
});
it("剑匣抢攻破招少损剑力，满匣仍须转势放剑", () => {
  const f: Forge = { owned: ["case"], active: "case", charge: 0 };
  const d = { hp: 45, maxHp: 100, effect: "strike" as const };
  const log: CombatAdjustment[] = [];
  f.charge = companionTurn(f, "strike", false, d, log);
  f.charge = companionTurn(f, "strike", true, d, log);
  expect(companionTurn(f, "strike", true, d, log)).toBe(2);
  expect(companionTurn(f, "discern", false, d, log)).toBe(0);
  expect(log.map((x) => x.phase === "exchange" && x.damage)).toEqual([
    -6, -2, 36,
  ]);
});
it("御器余势跟随实际法宝招，基础应对不能冒领", () => {
  const echo = (cadence: string) =>
    vesselEcho({
      cadence,
      tools: ["tideBlade", "spiritPearl", "tideSeal"],
    });
  expect(echo("guard.strike")).toBeUndefined();
  expect(echo("pearlReflect.guard")).toBeUndefined();
  expect(echo("pearlReflect")).toBe("pearl");
  expect(vesselTurn(echo("tideCut"), "strike", true)?.incoming).toBe(8);
  expect(vesselTurn(echo("tideCut"), "guard", true)?.incoming).toBe(-10);
  expect(vesselTurn(echo("sealAnchor"), "discern", true)?.damage).toBe(18);
});
for (const main of ["blade", "spring", "breath"] as const)
  it(main + " 各阶蓄势、释放与停用", () => {
    const s = structuredClone(at["north-duel"]!),
      a = s.estate!,
      h = a.history!,
      d = s.high!.duel!;
    s.journey.main = main;
    s.outerSea.method = "continue";
    s.conclave.method = "inherit";
    const play = (move: Move, rank: number) => {
      a.art = rank;
      const effects: CombatAdjustment[] = [];
      Object.assign(h, resonate(s, move, move, effects));
      d.effect = move;
      d.turn++;
      return effects.map((e) => e.note);
    };
    d.hp = Math.floor(d.maxHp! / 2);
    if (main === "blade") {
      play("strike", 1);
      expect(h.pulse).toBe(1);
      play("guard", 1);
      expect(play("strike", 2)).toContain("截雷一剑");
      h.pulse = 2;
      expect(play("strike", 3)).toContain("一剑分光");
      expect(h.pulse).toBe(1);
      h.pulse = 3;
      expect(play("strike", 4)).toContain("万剑归一");
      expect(h.pulse).toBe(0);
    } else if (main === "spring") {
      expect(play("guard", 1)).toContain("枯木逢春");
      play("discern", 2);
      expect(play("guard", 2)).toContain("生息相连");
      expect(play("strike", 3)).toContain("逆转生机");
      expect(play("guard", 4)).not.toContain("一念长春");
      h.instinct = false;
      expect(play("guard", 4)).toContain("一念长春");
    } else {
      play("strike", 1);
      expect(play("guard", 1)).toContain("两仪换位");
      s.treasures.artifacts = [];
      expect(play("discern", 2)).toContain("分神借器");
      expect(play("guard", 3)).toContain("阵中有阵");
      play("discern", 3);
      expect(play("strike", 4)).toContain("万法归元");
    }
    s.outerSea.method = "clear";
    const n = h.pulse;
    play("strike", 4);
    expect(h.pulse).toBe(n);
  });
it("随功法优先可赢的合招，不为蓄势赌命，暗招不读伤害", () => {
  const context = {
    activeSchool: "blade",
    main: "blade",
    commitToEnd: true,
    playerMax: 100,
    enemyMax: 100,
    enemy: 20,
    rules: { recover: false, defend: false, pursue: false },
  } as const;
  const forecast = {
    damage: 20,
    incoming: 0,
    healing: 0,
    herbs: 0,
    outcome: "win" as const,
  };
  const hit = { id: "strike", forecast },
    learn = { id: "tideCut", forecast, learns: true };
  expect(
    autoDecision([hit, learn], 60, "style", 0, undefined, context)?.id,
  ).toBe("tideCut");
  expect(
    autoDecision(
      [hit, { ...learn, forecast: { ...forecast, herbs: 1 } }],
      60,
      "style",
      0,
      undefined,
      context,
    )?.id,
  ).toBe("strike");
  const blind = [
    { ...hit, concealed: true },
    { ...learn, concealed: true },
  ];
  const first = autoDecision(blind, 60, "style", 0, undefined, context);
  blind[0]!.forecast = { ...forecast, incoming: 99 };
  expect(autoDecision(blind, 60, "style", 0, undefined, context)).toEqual(
    first,
  );
});

it("可承受时为下一式留招，低气势和立即可赢时不贪蓄势", () => {
  const situation = {
    activeSchool: "blade",
    main: "blade",
    playerMax: 100,
    enemy: 95,
    enemyMax: 100,
    rules: { recover: false, defend: false, pursue: false },
  } as const;
  const forecast = {
    incoming: 2,
    healing: 0,
    damage: 15,
    herbs: 0,
    outcome: "ongoing" as const,
  };
  const normal = { id: "strike", forecast };
  const store = {
    id: "guard",
    forecast: { ...forecast, damage: 12 },
    setup: { reason: "可接舍身截浪", value: 0.065 },
  };
  const pick = (hp: number) =>
    autoDecision([normal, store], hp, "style", 0, undefined, situation);
  expect(pick(100)).toMatchObject({ id: "guard", reason: "可接舍身截浪" });
  expect(pick(4)?.id).toBe("strike");
  expect(
    autoDecision(
      [normal, { ...store, forecast: { ...forecast, incoming: 100 } }],
      100,
      "style",
      0,
      undefined,
      situation,
    )?.id,
  ).toBe("strike");
  expect(
    autoDecision(
      [{ ...normal, forecast: { ...forecast, outcome: "win" } }, store],
      100,
      "style",
      0,
      undefined,
      situation,
    )?.id,
  ).toBe("strike");
});
it("灵契独占，收起后无余力，第一合前不能从存档补出两剑", () => {
  const s = structuredClone(at.one!);
  transfer(s, 10000);
  s.treasures.rare = { found: ["bell"], bonded: "bell", misses: 0 };
  const q = act(s, "forge-case");
  expect(q.estate!.forge!.active).toBeNull();
  const c = act(q, "pact-case");
  expect(c.treasures.rare!.bonded).toBeNull();
  const r = act(c, "bond-bell");
  expect(r.estate!.forge!.active).toBeNull();
  const opened = act(c, "huntHorn");
  opened.estate!.forge!.charge = 2;
  expect(validState(opened)).toBe(false);
});
