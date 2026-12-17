import { describe, expect, it } from "vitest";
import { chooseAutoMove, openingProblem, type AutoChoice } from "../src/combat/auto-plan";
import { combatArtError, type ArtContext } from "../src/combat/arts";

function option(id: string, damage: number, incoming: number, herbs = 0, healing = 0): AutoChoice {
  return { id, forecast: { damage, incoming, herbs, healing } };
}

describe("自动斗法按本合可见预估选择招式", () => {
  const options = Object.freeze([
    option("strike", 30, 22),
    option("discern", 23, 8),
    option("guard", 10, 1),
  ]);

  it("同一组招式可分别偏向伤敌、净收益和保留气势", () => {
    expect(chooseAutoMove(options, 40, "aggressive", 0)).toBe("strike");
    expect(chooseAutoMove(options, 40, "balanced", 0)).toBe("discern");
    expect(chooseAutoMove(options, 40, "cautious", 0)).toBe("guard");
  });

  it("优先按预设出招，禁用或缺失时才按当前策略选取", () => {
    const choices = [...options, { ...option("qiWave", 50, 0), disabled: true }];
    expect(chooseAutoMove(choices, 40, "aggressive", 0, "guard")).toBe("guard");
    expect(chooseAutoMove(choices, 40, "aggressive", 0, "qiWave")).toBe("strike");
    expect(chooseAutoMove(choices, 40, "aggressive", 0, "tideCut")).toBe("strike");
  });

  it("按本合报价约束基础招式与主动招式的耗草，预设也受限", () => {
    const choices = [option("guard", 30, 0, 2), option("springBind", 22, 1, 1), option("strike", 8, 3)];
    expect(chooseAutoMove(choices, 40, "aggressive", 2, "guard")).toBe("guard");
    expect(chooseAutoMove(choices, 40, "aggressive", 1, "guard")).toBe("springBind");
    expect(chooseAutoMove(choices, 40, "aggressive", 0, "springBind")).toBe("strike");
  });

  it("先判断承伤能否存活，再计入回气", () => {
    const choices = [option("vialStream", 30, 10, 1, 15), option("guard", 8, 1)];
    for (const style of ["aggressive", "balanced", "cautious"] as const) {
      expect(chooseAutoMove(choices, 10, style, 1)).toBe("guard");
      expect(chooseAutoMove(choices, 11, style, 1)).toBe("vialStream");
    }
  });

  it("相同效果先选省草的招式，再保持选项原顺序", () => {
    const choices = [option("vialStream", 10, 0, 1), option("strike", 10, 0), option("guard", 10, 0)];
    expect(chooseAutoMove(choices, 40, "balanced", 1)).toBe("strike");
  });

  it("抢攻伤敌相同时避免多受伤，无安全选择时交回玩家", () => {
    const choices = [option("strike", 10, 8), option("discern", 10, 4)];
    expect(chooseAutoMove(choices, 9, "aggressive", 0)).toBe("discern");
    expect(chooseAutoMove(choices, 4, "aggressive", 0)).toBeUndefined();
  });

  it("无可靠报价、无可用招式或已经落败时停止", () => {
    const choices = [{ id: "leave" }, option("guard", 1, 1, 1), { ...option("strike", 1, 1), disabled: true }];
    expect(chooseAutoMove(choices, 40, "balanced", 0, "leave")).toBeUndefined();
    expect(chooseAutoMove([], 40, "balanced", 0)).toBeUndefined();
    expect(chooseAutoMove(options, 0, "balanced", 0, "guard")).toBeUndefined();
  });

  it("临场报价里的剧情行动不能代选，接招不会被旧序列强行指定", () => {
    const actions = [option("valley:harvest", 90, 0), option("withdraw", 80, 0),
      option("releaseEdge", 10, 9), option("discern", 18, 2)];
    for (const planned of ["", "withdraw", "releaseEdge"])
      expect(chooseAutoMove(actions, 40, "balanced", 0, planned)).toBe("discern");
  });
});

describe("起手式沿用手动招式的前置条件", () => {
  it("主动招式按其基础动作衔接下一合，起手也能承接上一合", () => {
    expect(openingProblem(["bellWard", "qiWave", "tideCut"], "")).toBe("");
    expect(openingProblem(["qiWave", "strike", "vialStream"], "guard")).toBe("");
    expect(openingProblem(["qiWave"], "")).toMatch(/第1合.*守势/);
  });

  it("只提示最早不成立的一合，并与手动操作给出相同原因", () => {
    const context: ArtContext = {
      main: null, mainActive: false, tools: ["vial"], previous: "guard",
      herbs: 0, opponent: "beast", tell: "strike",
    };
    const issue = openingProblem(["springBind", "vialStream", "tideCut"], "");
    expect(issue).toContain("第2合");
    expect(issue).toContain(combatArtError(context, "vialStream"));
    expect(openingProblem(["guard", "qiWave", "mirrorRay"], "")).toMatch(/第3合.*辨势/);
  });

  it("交给策略的空位不猜测实际动作，后续确定的衔接仍校验", () => {
    expect(openingProblem(["", "qiWave", "tideCut"], "strike")).toBe("");
    expect(openingProblem(["", "qiWave", "mirrorRay"], "")).toMatch(/第3合.*辨势/);
    expect(openingProblem(["toString"], "")).toMatch(/第1合.*未知招式/);
  });
});

describe("临场应变只使用公开的本合信息", () => {
  const options = [
    option("discern", 14, 1), option("swordRush", 24, 20),
    option("bellWard", 8, 0), option("vialStream", 4, 5, 1, 8),
  ];
  const context = {
    rules: { recover: true, defend: true, pursue: true },
    playerMax: 100, enemy: 30, enemyMax: 100, heavy: true,
  };

  it("预设优先，其余按回气、守势、追击依次触发，耗草不足就继续判断", () => {
    expect(chooseAutoMove(options, 30, "balanced", 1, "discern", context)).toBe("discern");
    expect(chooseAutoMove(options, 30, "balanced", 1, "", context)).toBe("vialStream");
    expect(chooseAutoMove(options, 30, "balanced", 0, "", context)).toBe("bellWard");
    expect(chooseAutoMove(options, 31, "balanced", 0, "", { ...context, heavy: false })).toBe("swordRush");
    expect(chooseAutoMove(options, 31, "balanced", 0, "", { ...context, heavy: false, enemy: 31 })).toBe("discern");
  });

  it("关闭条件不改变原策略，禁用、致命及预估败退招式不能因条件而选中", () => {
    const rules = { recover: false, defend: false, pursue: false };
    expect(chooseAutoMove(options, 30, "balanced", 1, "", { ...context, rules })).toBe("discern");
    const unusable = [
      { ...option("guard", 8, 0), disabled: true },
      option("vialStream", 4, 30, 1, 8),
      { id: "swordRush", forecast: { damage: 45, incoming: 1, healing: 0, herbs: 0, outcome: "loss" as const } },
      option("discern", 10, 1),
    ];
    expect(chooseAutoMove(unusable, 30, "balanced", 1, "", context)).toBe("discern");
  });
});
