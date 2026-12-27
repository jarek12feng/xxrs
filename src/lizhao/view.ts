import {channelTrade} from "./combat";
import { lotusActive, lotusChoices } from "./lotus";
import { canUsePoolTactic, poolTactics } from "./pool-tactic";
import { vowRecoilText } from "../proof-chronicle/content";
import { hasFact, vowRecoil, vowRecoilQuote } from "../proof-chronicle/rules";
import { combatUnit } from "../combat";
import { formatStones } from "../economy";
import { realmPrice } from "../economy/realm";
import { reagentTerms } from "../world-revisits/projection";
import type { Pursuit } from "./state";
import { assayMoves, assayLabels } from "./assay";
import type { State } from "../world";
import { projectInteractions } from "../story-interactions";
import { lizhaoEscortFee, lizhaoQuote, type LizhaoAction } from "./rules";

export function lizhaoAllocationResult(before: State, after: State) {
  if (before.lizhao.allocation !== "none" || after.lizhao.allocation === "none") return;
  switch (after.lizhao.allocation) {
    case "share": return { text: "药工把排潮法抄在炉边，余药按出力分取。以后轮取辅药只需四月。" };
    case "private": return { text: "你带走自己封好的药，药工把邵家的订药留在架上。以后补药少付一笔代查工钱。" };
    case "seize": {
      const recoiled = !hasFact(before, "lizhaoSeize") && hasFact(after, "lizhaoSeize") && vowRecoil(before, "lizhaoSeize");
      return {
        text: `你多取一份辅药。邵荃撤了私船接应，往后补药加收${lizhaoEscortFee}。`,
        recoil: recoiled ? vowRecoilText(after.injury > before.injury) : undefined,
      };
    }
  }
}

export function lizhaoOptions(s: State) {
  const l = s.lizhao,
    rows: { label: string; action: LizhaoAction; object: string }[] = [];
  const add = (object: string, label: string, action: LizhaoAction) =>
    rows.push({ object, label, action });
  if (l.duel) return [];
  for (const { move, label } of lotusChoices(s))
    add(move === "replace" ? "supplies" : "lotus", label, { kind: "lotus", move });
  if (l.location === "away") add("path", "循海路赴离照", { kind: "visit" });
  if (l.location === "harbor") {
    if (l.route === "none") {
      add("friends", `与药船修士合作探路 · 行装省 ${formatStones(realmPrice(6,2))}，气势 +${16*combatUnit(s.realm)}、伤害 +${3 * combatUnit(s.realm)}`, {
        kind: "route",
        route: "cooperate",
      });
      add("friends", `独立勘探 · 自筹行装，两阵首合辨影，次合可用基础反击穿槽，${channelTrade(combatUnit(s.realm)).text}`, {
        kind: "route",
        route: "independent",
      });
    } else if (!l.cleared) {
      if (l.preparation !== "ward")
        add("supplies", `准备护潮符 · 每合承伤 −${8 * combatUnit(s.realm)}`, {
          kind: "prepare",
          preparation: "ward",
        });
      if (l.preparation !== "purify")
        add("supplies", "准备净药囊 · 每合积毒 −10", {
          kind: "prepare",
          preparation: "purify",
        });
      add("path", l.outerCleared ? "直抵内层 · 取药交锋有陨落风险" : "踏上分潮石道", {
        kind: "enter",
      });
    }
    if (s.injury || l.recovery)
      add("supplies", !l.recovery ? "药船养伤 · 调息三月，伤势最多减轻2" : l.harborReturn === "timeout" ? "调息复养 · 伤势 −2，丹元耗损修复" : l.harborReturn === "poison" ? "治伤排毒 · 伤势 −2，残毒清除" : "药船调息 · 伤势最多减轻2", { kind: "recover" });
    if (l.cleared) {
      add("path", "前往旧丹室", { kind: "chamber" });
      if (l.recipeVerified)
        add("supplies", "轮取一份定性辅药", { kind: "resupply" });
    }
    if (l.pursuit === "rumor")
      add("friends", "听药船管事带来的航线消息", { kind: "rumor" });
    if (l.pursuit === "warned") {
      add("friends", `雇伴同行 · 应战承伤 −${6 * combatUnit(s.realm)}`, {
        kind: "respond",
        response: "company",
      });
      add("friends", `先赴浅礁设伏 · 前两合伤害 +${14 * combatUnit(s.realm)}`, {
        kind: "respond",
        response: "ambush",
      });
      add("friends", "绕北侧旧航道 · 结束此次追索", { kind: "bypass" });
    }
    add("exit", "返回外海古渡", { kind: "leave" });
  }
  if (l.location === "outer") {
    add("path", l.outerCleared ? "深入药池 · 内层有陨落风险，可先回港整备" : "应对分潮禁阵", {
      kind: l.outerCleared ? "deeper" : "fight",
    });
    add("exit", "沿石道回港", { kind: "return" });
  }
  if (l.location === "inner") {
    const passing = lotusActive(l.lotus) ? " · 离池即放弃还神莲，不损失辅药" : "";
    add("path", l.recipeVerified ? "前往旧丹室分药" + passing : l.cleared ? "进入旧丹室" + passing : "应对吞毒炉蟾、亲自取药 · 气势耗尽或积毒100会陨落", {
      kind: l.cleared ? "chamber" : "fight",
    });
    const tactic = s.journey.main;
    if (canUsePoolTactic(s, tactic)) {
      const { name, hint } = poolTactics[tactic];
      add("path", name + " · " + hint + "撤离不退灵石。", { kind: "fight", tactic });
    }
    add("exit", "沿石道回港" + passing, { kind: "return" });
  }
  if (l.location === "chamber") {
    if (!l.recipeVerified) {
      if(l.assay.phase==="idle")add("furnace", "备普通灵草试炉 · 不动封存辅药", {kind:"verify"});
      else {
        for (const move of assayMoves) add("furnace", assayLabels[move], {kind:"assay",move});
      }
    }
    add("exit", "带着药瓶回港", { kind: "return" });
  }
  if (
    ["harbor", "chamber"].includes(l.location) &&
    l.recipeVerified &&
    l.allocation === "none"
  ) {
    add("friends", "公开排潮记录 · 余药按出力分取，轮取缩至四月", {
      kind: "allocate",
      allocation: "share",
    });
    add("friends", "只带自己的药份 · 余药留给订户，省代查工钱", {
      kind: "allocate",
      allocation: "private",
    });
    const recoil = vowRecoilQuote(s, 'lizhaoSeize');
    add("friends", `扣下邵荃订药${l.pilot ? "（贺崇）" : ""} · 辅药 +1，招来追索；补药加收${lizhaoEscortFee}${recoil ? ` · ${recoil}` : ""}`, {
      kind: "allocate",
      allocation: "seize",
    });
  }
  if (l.location === "bay") {
    const publicRate = (pursuit: Pursuit) => `${formatStones(realmPrice(reagentTerms(s, pursuit).stones, 2))}灵石`;
    if (l.pursuit === "confront")
      add("opponent", "应战韩砺舟 · 辨清外礁可带药脱身，取雇契须击败他。气势耗尽会陨落，可主动撤回整备", { kind: "fight" });
    add("opponent", `赔偿原订户，解除雇契 · 追索止。补药 ${publicRate("settled")}`, { kind: "negotiate" });
    if (l.pursuit === "defeated") {
      add("opponent", `带雇契归港作证 · 港口撤去韩砺舟的护送资格。补药 ${publicRate("exposed")}`, { kind: "expose" });
      add("opponent", `命他断约，放他离去 · 韩不再追。补药 ${publicRate("repelled")}`, { kind: "spare" });
      add("opponent", `杀死韩砺舟 · 私人接应断绝。补药 ${publicRate("killed")}`, {
        kind: "kill",
      });
    }
    const retreatLabel = l.pursuit === "defeated"
      ? "暂不处置，放他脱身回港 · 若再取雇契，须重新赴约并战胜韩砺舟"
      : "循退路回港，暂缓应对";
    add("exit", retreatLabel, { kind: "withdraw" });
  }
  return projectInteractions(s, rows, lizhaoQuote).map((row, i) => ({
    ...row,
    object: rows[i]!.object,
  }));
}
