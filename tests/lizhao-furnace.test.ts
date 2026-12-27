// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { createApp, h } from "vue";
import { beforeAll, expect, it, vi } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { lizhaoExchange, lizhaoRound, lizhaoTell, lizhaoWindow } from "../src/lizhao/combat";
import { actionReceipt } from "../src/action-feedback";
import { settlementReceipt } from "../src/scene2d/combat/battle-settlement";
import LizhaoPanel from "../src/lizhao/LizhaoPanel.vue";

const steps: State[] = [];
beforeAll(() => {
  const file = "docs/lizhao-continuation-20261113/normal-save-month2302.json";
  const player = goldenCompletionPlayer(migrateSave(JSON.parse(readFileSync(file, "utf8"))));
  player.lizhao({ kind: "enter" });
  player.lizhao({ kind: "fight" });
  steps.push(player.state);
  // An unedited, overcautious approach leaves only one exchange to break the furnace.
  for (const move of [
    "guard","guard","strike","guard","guard","discern",
    "guard","guard","discern","guard","guard","discern",
    "guard","discern","guard","strike","guard",
  ] as const) {
    player.lizhao({ kind: "move", move });
    steps.push(player.state);
  }
});

it("同在炉轮应开的一合，潮毒缠身时炉蟾追着来劲落爪，迎住它仍要纳毒", () => {
  const pressed = steps[16]!;
  const ordinary = structuredClone(pressed);
  ordinary.lizhao.duel!.toxin = 39;
  expect(lizhaoWindow(ordinary)).toMatchObject({ tide:"strike", opening:true });
  expect(lizhaoWindow(pressed)).toMatchObject({ tide:"guard", opening:false, current:"press" });
  expect(lizhaoTell(pressed)).toContain("扑向袖口");
  const saved = structuredClone(pressed);
  const guard = lizhaoRound(pressed,"guard")!;
  expect(guard.incoming).toBe(0);
  expect(guard.exchange.toxin).toBe(73);
  expect(steps[17]!.lizhao.duel).toMatchObject({ hp:guard.battle.hp, enemy:guard.battle.enemy, toxin:73 });
  expect(steps[17]!.lizhao.last).toContain("卸进池里");
  expect(lizhaoRound(pressed,"strike")!.incoming).toBeGreaterThan(guard.incoming);
  expect(pressed).toEqual(saved);
  const over = structuredClone(pressed);
  over.lizhao.duel!.toxin = 90;
  expect(dispatch(over,{ type:"lizhao", action:{ kind:"move", move:"guard" }, id:"fatal-guard" }).status).toBe("dead");
});

it("抽潮随上合动作改变，用实际排出的毒息反冲，开路、器物和洄灯旧劲不重复计算", () => {
  const draw = steps[4]!;
  expect(lizhaoWindow(draw)).toMatchObject({ current:"draw", tide:"discern", source:"counter" });
  expect(lizhaoTell(draw)).toContain("喉下的炉轮");
  expect(lizhaoTell(draw)).not.toMatch(/排毒|反击|守势/);
  const afterAttack = structuredClone(draw);
  afterAttack.lizhao.duel!.effect = "strike";
  expect(lizhaoWindow(afterAttack)?.current).toBe("press");
  const release = lizhaoExchange(draw,"discern")!;
  expect(release.toxin).toBe(36);
  expect(release.note).toContain("倒灌入炉的毒息 32，反冲劲力 3200");
  expect(lizhaoExchange(afterAttack,"discern")!.note).not.toContain("倒灌入炉");
  expect(lizhaoExchange(draw,"strike")!.note).not.toContain("倒灌入炉");
  const earlier = structuredClone(steps[3]!);
  earlier.lizhao.duel!.turn = 2;
  earlier.outerSea.lamp = { ...earlier.outerSea.lamp!, learned:true };
  expect(lizhaoExchange(earlier,"guard")!.note).not.toContain("回澜劲");
  expect(steps[6]!.lizhao.last).toContain("炉轮里传来一阵碎响");
  expect(lizhaoWindow(steps[6]!)).toMatchObject({ source:"probe", opening:true });
});

it("完全卸力时长春守势不虚耗灵草，也不额外回气", () => {
  const s = structuredClone(steps[16]!);
  s.journey.main = "spring";
  s.growth.training.spring = 1;
  s.herbs = 5;
  const guarded = lizhaoRound(s,"guard")!;
  expect(guarded).toMatchObject({incoming:0, healing:0, herbs:0, remainingHerbs:5});
  expect(guarded.battle.hp).toBe(s.lizhao.duel!.hp);
  s.lizhao.duel!.toxin = 39;
  expect(lizhaoRound(s,"guard")!.herbs).toBe(1);
});

it("末合守会超时，强攻会毒满，倒灌可反胜，刷新后同招同果，奖励只结算一次", () => {
  const last = steps[17]!;
  const reloaded = migrateSave(JSON.parse(JSON.stringify(last)));
  expect(last.lizhao.duel).toMatchObject({ turn:17, toxin:73, enemy:3900 });
  expect(lizhaoTell(reloaded)).toBe(lizhaoTell(last));
  const resolve = (move:"guard"|"strike"|"discern") => {
    const cmd = { type:"lizhao", action:{ kind:"move", move }, id:"last-turn" } as const;
    const result = dispatch(last,cmd);
    if (move === "discern") {
      const receipt = actionReceipt(last, result, cmd)!;
      const settled = settlementReceipt("story", receipt, last, result, true);
      expect(settled.changes.filter(c => c.label === "定性辅药")).toEqual([
        { label:"定性辅药", before:0, after:2, good:true },
      ]);
    }
    expect(dispatch(reloaded,cmd)).toEqual(result);
    expect(dispatch(result,cmd)).toBe(result);
    expect(validState(result)).toBe(true);
    expect([result.month,result.seed,result.herbs,result.stones]).toEqual([last.month,last.seed,last.herbs,last.stones]);
    return result;
  };
  expect(resolve("guard").lizhao).toMatchObject({ harborReturn:"timeout", reagent:0, cleared:false });
  expect(resolve("strike")).toMatchObject({ status:"dead", lizhao:{ reagent:0, cleared:false } });
  const finish = lizhaoRound(reloaded,"discern")!;
  expect(finish).toMatchObject({ damage:3900, incoming:0, outcome:"win", exchange:{ toxin:41 } });
  expect(resolve("discern")).toMatchObject({ status:"alive", lizhao:{ reagent:2, cleared:true, last:expect.stringContaining("炉轮迸裂") } });
  const exit = dispatch(last,{type:"lizhao",action:{kind:"withdraw"},id:"retreat"});
  expect(exit.lizhao).toMatchObject({location:"harbor", outerCleared:true, cleared:false, reagent:0});
  expect(exit.injury).toBe(last.injury);
});

it("炉轮与黑沫在场景中随来势变化，保留陨落、伤退警示和主动撤回", () => {
  for (const [index,mode] of [[16,"press"],[17,"draw"]] as const) {
    const game = steps[index]!;
    const onAct = vi.fn();
    const host = document.createElement("div");
    const app = createApp({render:()=>h(LizhaoPanel,{game,busy:false,onAct})});
    app.mount(host);
    try {
      expect(host.querySelector("[data-current]")?.getAttribute("data-current")).toBe(mode);
      expect(!!host.querySelector("[data-boss-tell=venom]")).toBe(mode==="press");
      expect(host.querySelector(".combat-bar")?.textContent).toContain("毒满或气势耗尽即陨落");
      expect(host.querySelector<HTMLButtonElement>(".combat-retreat")?.disabled).toBe(false);
      if(index===17) {
        expect(host.querySelector("[data-combat-command=strike]")?.textContent).toContain("积毒达到 100");
        expect(host.querySelector("[data-combat-command=guard]")?.textContent).toContain("十八合未决");
        expect(host.querySelector("[data-combat-command=discern] .lethal-warning")).toBeNull();
        expect(host.querySelector(".combat-reference")?.textContent).not.toContain("伤害 3900");
      }
      expect(onAct).not.toHaveBeenCalled();
    } finally { app.unmount(); }
  }
});
