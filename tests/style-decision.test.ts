import { describe, expect, it } from "vitest";
import { combatArtSetupError } from "../src/combat/arts";
import { blindResponse, preparation } from "../src/combat/build-plan";
import { autoDecision, availableStyle, chooseAutoMove, type AutoChoice } from "../src/combat/auto-plan";

function move(id: string, damage: number, incoming: number, herbs = 0, healing = 0) {
  return { id, forecast: { damage, incoming, healing, herbs } };
}

const situation = {
  playerMax: 100, enemyMax: 100, enemy: 80,
  rules: { recover: false, defend: false, pursue: false },
};
const locked = { id: "qiWave", disabled: true, detail: combatArtSetupError("qiWave", "") };
const strikes = [move("strike", 17, 8), move("discern", 18, 3), move("swordRush", 28, 14)];

function decide(main: string | null, options: readonly AutoChoice[], previous = "", hp = 80, herbs = 2) {
  return autoDecision(options, hp, "style", herbs, "", { ...situation, main, previous });
}

describe("自动斗法随主修逐合变招", () => {
  it("余劲已明示，满鼓也先散余劲，暗招本身不影响选择", () => {
    for (const tell of ["strike", "guard", "discern"] as const) {
      const context = { main: "blade", mainActive: true, tools: [], previous: "strike",
        tell, herbs: 0, opponent: "array" } as const;
      const f = { owned: ["drum" as const], active: "drum" as const, charge: 2 };
      const d = { turn: 5, hp: 24, maxHp: 109, enemy: 259 };
      expect(blindResponse(context, f, d, "strike")).toBe("swordRush");
      expect(blindResponse({ ...context, mainActive:false }, f, d, "strike")).toBe("strike");
      expect(blindResponse(context, f, d, "discern")).toBe("discern");
      expect(blindResponse(context, f, d)).toBe("guard");
    }
  });
  it("气势危急或鼓满反震时，不能把两种后手都算作必能兑现", () => {
    const context = { main: "blade", mainActive: true, tools: [], previous: "discern",
      tell: "guard", herbs: 0, opponent: "array" } as const;
    const next = { reason:"蓄剑断岳", value:0.095 };
    const score = (hp:number, charge:number) => preparation(context,
      { turn: 3, hp, maxHp: 100, enemy: 80 }, "guard",
      { active:"drum", owned:["drum"], charge }, charge+1, 0, 0, next)?.value;
    expect(score(60,0)).toBeGreaterThan(next.value);
    expect(score(30,0)).toBe(next.value);
    expect(score(60,1)).toBe(next.value);
  });
  it("按出招后的灵力决定下合能否接法宝和主修招", () => {
    function plan(playerMana: number, cadence: string) {
      const pools = { playerMana, mana: 3, focus: 0, uses: 1 };
      return preparation(
        { main: "blade", mainActive: true, tools: ["tideBlade"], practiced: ["tideBlade"],
          previous: "guard", opponent: "human", tell: "discern", herbs: 0,
          dueling: { ...pools, playerMana: 3 - playerMana } },
        { turn: 2, hp: 50, enemy: 75, cadence, flow: "primed", rival: { pools, history: "" } },
        "discern", undefined, 0, 0, 0,
      );
    }
    for (const cadence of ["discern", "tideCut.discern"]) {
      expect(plan(1, cadence)).toBeUndefined();
      expect(plan(2, cadence)?.reason).toContain("可接");
    }
  });
  it("听松连追的承伤跨过半势时不会突然更愿意冒险", () => {
    for (const incoming of [40, 41]) {
      expect(decide("blade", [move("discern", 15, 0), move("swordRush", 50, incoming)], "strike", 80)?.id).toBe("discern");
    }
  });

  it("守中时仍优先安全收招，暗招不读取胜负", () => {
    const options = [
      move("guard", 10, 0),
      { id:"strike", forecast: { damage: 11, incoming: 5, healing: 0, herbs: 0, outcome:"win" as const } },
    ];
    const context = { ...situation, enemy:11, commitToEnd:true, main:"breath" };
    expect(autoDecision(options, 80, "style", 0, "", context)?.id).toBe("strike");
    expect(autoDecision(options.map(o=>({...o,concealed:true})), 80, "style", 0, "", context)?.id).toBe("guard");
  });
  it("主修识别允许临时缺草或缺前置，不能误认未装配", () => {
    expect(availableStyle("breath", [locked])).toBe("breath");
    expect(availableStyle("spring", [{ id: "springBind", disabled: true, detail: "需要灵草 1" }])).toBe("spring");
    expect(availableStyle("blade", strikes)).toBe("blade");
    expect(availableStyle("breath", [{ ...locked, detail: "尚未装配相应功法或出战器物" }])).toBeUndefined();
    expect(availableStyle("blade", [move("strike", 32, 1)])).toBeUndefined();
  });

  it("辨后把握剑势，连追受制或气势不足便收剑，有无伤截击机会仍可追击", () => {
    expect(decide("blade", strikes, "discern")).toEqual({ id: "swordRush", reason: "乘隙追剑" });
    expect(decide("blade", strikes, "strike")?.id).toBe("discern");
    expect(decide("blade", strikes, "discern", 19)?.id).toBe("discern");
    expect(decide("blade", [...strikes.slice(0, 2), move("swordRush", 29, 0)], "strike")?.id).toBe("swordRush");
    expect(decide("blade", [...strikes, move("tideCut", 32, 8)], "guard")?.id).toBe("tideCut");
  });

  it("越境时按敌我各自气势尺度权衡，双方数值分别放大不改变战术", () => {
    for (const [player, enemy] of [[1, 1], [1, 10], [1000, 100]]) {
      const options = strikes.map(({ id, forecast: f }) => move(id, f.damage * enemy, f.incoming * player));
      const context = { ...situation, main: "blade", enemy: 80 * enemy, playerMax: 100 * player, enemyMax: 100 * enemy };
      expect(chooseAutoMove(options, 80 * player, "style", 0, "", { ...context, previous: "discern" })).toBe("swordRush");
      expect(chooseAutoMove(options, 80 * player, "style", 0, "", { ...context, previous: "strike" })).toBe("discern");
    }
  });

  it("长春受损回气，守后转攻，满势省草，无草仍可应敌", () => {
    const options = [move("springBind", 9, 2, 1), move("guard", 13, 4, 1, 7), move("discern", 21, 4)];
    expect(decide("spring", options, "discern", 58)).toEqual({ id: "guard", reason: "回春续势" });
    expect(decide("spring", options, "guard", 58)?.id).toBe("discern");
    expect(decide("spring", options, "", 100)?.id).toBe("discern");
    expect(decide("spring", options, "", 45, 0)?.id).toBe("discern");
    expect(decide("spring", [options[0], move("guard", 13, 21, 1, 7), move("strike", 18, 20)], "", 45)?.id)
      .toBe("springBind");
  });

  it("归元只为真正可蓄的气刃守势，遇到明显的破阵机会直接辨势", () => {
    const options = [move("guard", 13, 4), move("discern", 18, 4)];
    expect(decide("breath", [...options, locked], "strike")).toEqual({ id: "guard", reason: "蓄息" });
    expect(decide("breath", [options[0], move("discern", 35, 1), locked])?.id).toBe("discern");
    expect(decide("breath", [move("guard", 13, 27), options[1], locked])?.id).toBe("discern");
    expect(decide("breath", [...options, move("qiWave", 31, 7)], "guard")?.id).toBe("qiWave");
    expect(decide("breath", [...options, move("qiWave", 19, 18)], "guard")?.id).toBe("discern");
    expect(decide("breath", [...options, { ...locked, detail: "尚未装配相应功法或出战器物" }])?.id).toBe("discern");
  });

  it("筑基遇重击满势先守，剑与归元都不为回满当合的小伤用瓶", () => {
    const context = { ...situation, heavy: true, playerMax: 560, enemy: 1750, enemyMax: 1750 };
    const options = [move("guard", 230, 80), move("vialStream", 80, 40, 1, 40)];
    for (const main of ["blade", "breath"]) {
      const art = main === "blade" ? move("swordRush", 200, 280) : locked;
      expect(chooseAutoMove([...options, art], 560, "style", 2, "", { ...context, main })).toBe("guard");
    }
  });

  it("守后气刃明显强于反击可承受时放刃，气势危险时改招", () => {
    const context = { ...situation, previous: "guard", main: "breath", playerMax: 560, enemy: 1520, enemyMax: 1750 };
    const options = [move("strike", 340, 130), move("qiWave", 420, 190), move("discern", 260, 170)];
    expect(chooseAutoMove(options, 480, "style", 0, "", context)).toBe("qiWave");
    expect(chooseAutoMove(options, 200, "style", 0, "", context)).toBe("strike");
  });

  it("先用安全省草的取胜招式收尾，预警、禁用、败退、承伤致命都不能入选", () => {
    const win = { ...move("strike", 8, 3).forecast, outcome: "win" as const };
    const unsafe = [
      { id: "discern", forecast: win, warning: "危险" },
      { id: "bellWard", forecast: win, disabled: true },
      { id: "guard", forecast: { ...win, outcome: "loss" as const } },
      move("vialStream", 90, 20, 1, 10),
    ];
    expect(decide("blade", unsafe, "", 20)).toBeUndefined();
    expect(decide("blade", [...unsafe, move("swordRush", 22, 2),
      { id: "springBind", forecast: { ...win, herbs: 1 } }, { id: "strike", forecast: win }], "", 20)?.id).toBe("strike");
  });

  it("保留预设、回气、守重击、追击顺序及预算，不覆盖其他策略", () => {
    const options = [...strikes, move("guard", 9, 2), move("vialStream", 5, 3, 1, 10)];
    const context = { ...situation, main: "blade", previous: "strike", heavy: true, enemy: 30,
      rules: { recover: true, defend: true, pursue: true } };
    expect(chooseAutoMove(options, 30, "style", 1, "strike", context)).toBe("strike");
    expect(chooseAutoMove(options, 30, "style", 1, "", context)).toBe("vialStream");
    expect(chooseAutoMove(options, 30, "style", 0, "vialStream", context)).toBe("guard");
    expect(chooseAutoMove(options, 30, "style", 0, "", { ...context, heavy: false })).toBe("swordRush");
    expect(autoDecision(strikes, 80, "balanced", 0, "", { ...situation, main: "blade", previous: "discern" }))
      .toEqual({ id: "discern" });
  });

  it("主修未生效、未知或无相应主动招式按稳健选招，不改输入", () => {
    const options = Object.freeze([move("guard", 10, 4), move("discern", 18, 4), move("strike", 22, 6)]);
    const before = structuredClone(options);
    for (const main of [null, "unknown", "blade", "spring", "breath"]) {
      expect(decide(main, options, "strike")).toEqual({ id: "strike" });
    }
    expect(options).toEqual(before);
  });
});
