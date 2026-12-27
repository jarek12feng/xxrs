import { readWarning } from "../combat";
import { heartAt } from "./heart";
import { lotusLeaf, lotusWard } from "../lizhao/lotus";
import { sealPlan, sealStrike } from "./seal-art";
import { staleReading } from "./thunder-phases";
import { combatUnit, isChainArt, thunderMoves } from "../combat";
import { injuryCost, mortalCombatRisk } from "../mortality";
import { crossingView, splitRescue } from "./crossing";
import { channelingChange } from "./channeling";
import { nascentPromises } from './promises';
import { covenantRenewalChoices } from "./covenant";
import { spiritReadiness } from "../spirit";
import { gameArts } from "../combat/game";
import { hasThunderShell, shellName, thunderShellBenefit } from "./thunder-shell";
import { thunderRisk, thunderArtContext, thunderRound, thunderMethodNames } from "./thunder";
import {bereaved, pilotHelp} from "../ties/record";
import type { State } from "../world";
import { projectInteractions } from "../story-interactions";
import {
  nascentActive as nascentActiveForView,
  nascentQuote,
  nascentTrialPreview,
  nascentStepPreview,
  type NascentAction,
} from "./rules";
export type NascentObject =
  "method" | "trial" | "letters" | "companion" | "furnace" | "chamber" | "gate" | "current" | "landing";
export function dutyOptions(office: State["nascentSoul"]["office"]) {
  if (office === "accepted") return { declined: "交还镇界符", accepted: "续守界锚" };
  if (office === "declined") return { declined: "仍不受聘", accepted: "应邀镇界" };
  return { declined: "婉谢邀约", accepted: "应邀镇界" };
}
export function nascentInteractions(s: State) {
  const n = s.nascentSoul;
  const rows: {
    label: string;
    action: NascentAction;
    object: NascentObject;
    warning?: string;
    hint?: string;
    linked?: boolean;
    forecast?: NonNullable<ReturnType<typeof thunderRound>>;
  }[] = [];
  const add = (object: NascentObject, label: string, action: NascentAction, warning?: string) =>
    rows.push({ object, label, action, warning });
  const battle = n.thunder.battle;
  if (battle) {
    const basic = (["guard", "strike", "discern"] as const).map(move => ({
      move, name: thunderMoves[move] + (sealStrike(s, move) ? "·应印" : ""), id: undefined, hint: undefined, error: "",
    }));
    for (const { move, name, id, hint, error } of [...basic, ...gameArts(thunderArtContext(s))]) {
      const round = error ? undefined : thunderRound(s, move, true, id) ?? undefined;
      const warning = round?.exchange.lifeWard ? `寿契将燃尽，保命退关（${injuryCost(s.injury, 3)}），不能结婴`
        : round && battle.kind === "tribulation" ? mortalCombatRisk(round, {
        timeout: `末合雷势未散，将带伤退关（${injuryCost(s.injury, 3)}）`,
      }) : '';
      const shell = round?.exchange.shell;
      rows.push({
        object: "chamber",
        linked: !!id && name.includes(" · "),
        label: (id && isChainArt(id) ? "接招·" : "") + name.replaceAll(" · ", "·") + (move==="discern" && staleReading(battle) ? "·旧痕减效" : "") + (shell ? "·碎蜕 · " + shellName(s) : round?.exchange.lifeWard ? "·燃契" : "") + (round?.herbs ? " · 耗灵草" + round.herbs : ""),
        action: { kind: "thunderMove", move, useHerbs: true, ...(id ? { art: id } : {}) },
        hint: shell ? [hint, thunderShellBenefit(s)].filter(Boolean).join(" ") : hint,
        warning: warning || (sealStrike(s,move) ? "" : readWarning(battle,move,id)), forecast: round,
      });
    }
    add(
      "chamber",
      battle.kind === "tribulation"
        ? `散功退劫 · 不耗年月，${injuryCost(s.injury, 2)}。已服的化婴丹不返还，圆满修为、续篇与试雷成果保留。`
        : "退出试雷 · 可调整准备后重试",
      { kind: "withdraw" },
    );
  } else if (n.trial) {
    const plan = sealPlan(s);
    if (plan?.ready) add("trial", plan.label + " · 收尽余印。" + plan.tell, {kind:"bindSeal"});
    for (const [move, label] of [
      ["body", "护体回元"],
      ["mind", "守神调息"],
      ["break", "破开禁纹"],
    ] as const) {
      const { powerCost, recover,gift } = nascentTrialPreview(s, move)!;
      const cost = recover ? `运转需丹元 ${powerCost}，回元 ${recover}` : `耗丹元 ${powerCost}`;
      add(
        "trial",
        `${label} · ${cost}${gift?" · "+gift:""}${n.trial.power < powerCost ? "，丹元不足，强行催动将受反震" : ""}`,
        { kind: "trialMove", move },
      );
    }
    add("trial", "撤出禁室", { kind: "withdraw" });
  } else if (n.attempt) {
    const heart = heartAt(s);
    if (heart) {
      const p = nascentStepPreview(s, heart.move)!;
      add("chamber", heart.label + " · " + channelingChange(p), {kind:"step", move:heart.move},
        p.loss >= n.attempt.stability ? p.warning + "稳定将耗尽，叩关中止，丹药已耗，伤势 +3。" : p.warning);
    }
    for (const [move, label] of [
      ["release", "直释丹元"],
      ["channel", "循脉导出"],
      ["anchor", "锚定识海"],
      ["observe", "照察灵流"],
      ["unite", "身神合一"],
      ["circulate", "周流相合"],
    ] as const) {
      const p = nascentStepPreview(s, move)!;
      if (!p.allowed) continue;
      add(
        "chamber",
        `${label} · ${channelingChange(p)}`,
        { kind: "step", move },
        p.warning,
      );
    }
    add("chamber", "中止叩关 · 丹药不返还，伤势2", { kind: "withdraw" });
  } else if (s.realm === 3) {
    if (!n.emerged) add("gate", "稳固半年，出关报平安", { kind: "emerge" });
    else if (["none", "deferred"].includes(n.celebration)) {
      for (const [choice, label] of [
        ["simple", "行简礼"],
        ["formal", "正式观礼"],
        ["deferred", "暂缓大典"],
      ] as const)
        for (const office of ["declined", "accepted"] as const)
          if (!(choice === "deferred" && n.celebration === "deferred")) add("gate", `${label}，${dutyOptions(n.office)[office]}`, {
            kind: "celebrate",
            choice,
            office,
          });
    }
    if (n.emerged && n.celebration !== "none" && n.ability === "none")
      add("gate", s.social.gender==="male" && n.office==="declined" ? "独赴古渡潮隙，寻天外星光" : "赴古渡潮隙，探明潮隙乱流", { kind: "survey" });
    else if (["surveyed", "sheltered"].includes(n.ability)) {
      const v=crossingView(s);
      const passage = v.passage;
      if (passage?.ready) {
        for (const line of passage.lines)
          add(passage.object, line.label, { kind: "crossing", move: "advance", line: line.id });
      }
      const rescue = splitRescue(s);
      add("current", "元婴镇主潮 · 显出水下阵纹", {kind:"crossing",move:"main"});
      add("current", "镇潮印固定潮头 · 腾出神识探彼岸", {kind:"crossing",move:"seal"});
      add("landing", "神识转向侧岸 · 分开虚实两岸", {kind:"crossing",move:"shore"});
      for(const object of ["current","landing","gate"] as const){
        if (rescue) {
          add(object, "一念救人，一念断银丝", {kind:"crossing", move:"thread"});
          add(object, "一念救人，一念碎残印", {kind:"crossing", move:"cleave"});
        }
        add(object, pilotHelp(s)?pilotHelp(s)+" · 分念同镇每段一月":"分念同镇 · 每段两月", {kind:"crossing",move:"wide"});
        add(object, v.position==='near' && v.fixed && v.focus==='shore' ? "印随念转 · 界锚直入彼岸" :
          v.position==='near' ? "祭出界锚 · 穿透主潮至回水湾" : "锁定真岸 · 界锚贯通两岸", {kind:"crossing",move:"advance"});
        add(object, "收回神识 · 界锚留在原处", {kind:"crossing",move:"release"});
      }
    }
  } else {
    if (!n.thunder.discovered)
      add("method", "携归潮与离照所得，核对元婴续篇", {
        kind: "discoverMethod",
      });
    for (const method of ["continuity", "stillness"] as const)
      if (n.thunder.method !== method)
        add(
          "method",
          `研习${thunderMethodNames[method]} · ${method === "continuity" ? `接续原主修，破雷+${8 * combatUnit(s.realm)}` : `守神护体，护体+${6 * combatUnit(s.realm)}`}${n.thunder.practiced ? "；换法后须重新试雷" : ""}`,
          { kind: "studyMethod", method },
        );
    if (!n.thunder.practiced) {
      if (s.injury && s.conclave.stage === 3 && n.thunder.method !== "none")
        add("method", "免费静养一月 · 伤势减1", { kind: "recover" });
      add("method", "登近岸试雷台 · 用当前续篇与出战法宝验法，无需化婴丹", {
        kind: "practiceThunder",
      });
    }
    if (!n.trialWon)
      add("trial", "开启禁室综合考验 · 六轮破六印", { kind: "trial" });
    if (n.trialWon && s.conclave.stage === 2)
      add("trial", "融汇丹元，突破金丹圆满", { kind: "complete" });
    if (s.conclave.stage === 3) {
      for (const [topic, choice, label] of [
        ["duty", "handover", "交接已受托的账册与职责"],
        ["duty", "decline", "说明暂不任新职，交还已领事项"],
        ["home", "letter", "循药路寄出家书"],
        ["home", "remember", "重读家书，写下没说完的话"],
        ["promise", "entrust", "托付仍未完成的联络与线索"],
        ["promise", "carry", "记下旧约，出关后继续承担"],
        ["companion", "explain", "写信说一声要入长关"],
        ["companion", "solitary", "独自立愿，留下急讯办法"],
      ] as const)
        if (nascentPromises(s)[topic]) add("letters", label, { kind: "commit", topic, choice });

    }
    if (!n.marrowClaimed)
      add("furnace", "将归潮灵髓转入丹匣", { kind: "claimMarrow" });
    else add("furnace", "循归潮药床轮采约定补主药", { kind: "renewMarrow" });
    if (!n.reviewed)
      add("furnace", "复核离照药理 · 行功稳定加1，每炉少耗凝露灵草2", {
        kind: "review",
      });
    add("furnace", "自炼化婴丹 · 稳火确定成丹", {
      kind: "brew",
      method: "self",
      fire: "steady",
    });
    add("furnace", "委托化婴丹 · 确定成丹", {
      kind: "brew",
      method: "commission",
      fire: "steady",
    });
    for (const [choice, label] of [
      ["independent", "依离照阵理修复古渡旧静室"],
      ["shared", "以实测成果换用合作灵地"],
    ] as const)
      if (n.land !== choice) add("chamber", label, { kind: "land", choice });
    for (const [choice, label] of [
      ["array", `布设外护阵 · 渡劫护体加${3 * combatUnit(s.realm)}`],
      ["friends", `约定轮值护持 · 渡劫气势加${18 * combatUnit(s.realm)}`],
    ] as const)
      if (n.protection !== choice)
        add("chamber", label, { kind: "protection", choice });
    for (const [choice, label] of [
      [
        "balanced",
        `均衡身神 · 丹元7 / 心神${7 + spiritReadiness(s).breakthroughBonus}`,
      ],
      ["flow", `侧重丹元 · 丹元9 / 心神${5 + spiritReadiness(s).breakthroughBonus}`],
      [
        "spirit",
        `侧重心神 · 丹元5 / 心神${Math.min(12, 9 + spiritReadiness(s).breakthroughBonus)}`,
      ],
    ] as const)
      if (n.strategy !== choice)
        add("chamber", label, { kind: "strategy", choice });
    if (s.injury) add("chamber", "免费静养一月 · 伤势减1", { kind: "recover" });
    add(
      "chamber",
      `服一枚化婴丹 · ${lotusWard(s) ? "还神莲露护丹，稳定 +" + lotusWard(s) + "。" : ""}${lotusLeaf(s) ? "初雷首合守势可引雷。" : ""}全程30月，预计${Math.floor((s.age + 30) / 12)}岁${(s.age + 30) % 12}月迎劫，${thunderRisk(s)}，可逐合散功退劫`,
      { kind: "begin" },
    );
    if (!n.thunder.lifeWard && !nascentQuote(s, { kind: "begin" }).error)
      add("chamber", "以寿元立保命契 · 服丹前可舍六十年寿元，正式天劫气势耗尽时保命退关一次。" +
        (hasThunderShell(s) ? "避雷蜕先用。" : ""), { kind: "lifeWard", confirm: true });
  }
  if (!nascentActiveForView(s) && s.conclave.stage === 3) {
    if (s.social.met && !bereaved(s)) add("companion", "循近期来信约见 · 半年、灵石6", { kind: "contact" });
      const bonded = s.foundationJourney.bond === "covenant";
      const lover = s.social.bonded || s.foundationJourney.bond === "promised";
      if (s.ties?.choice!=="apart"&&(["none", "deferred"].includes(n.ceremony) || (n.ceremony === "solitary" && (lover || bonded)))) {
        if (bonded)
          for (const row of covenantRenewalChoices(s)) add("companion", row.label, row.action);
        else if (lover)
          add("companion", n.ceremony === "deferred" ? "再点院中灯，续议结契" : "商议结契", {
            kind: "ceremony",
            choice: "discuss",
          });
        else
          add("companion", "先安心叩关", {
            kind: "ceremony",
            choice: "solitary",
          });
        if ((lover || bonded) && n.ceremony === "none") add("companion", "先各自修行，暂缓仪式", {
          kind: "ceremony",
          choice: "defer",
        });
      }
      if (n.ceremony === "discussed") {
        add("companion", "请愿意到场的道友见证", {
          kind: "ceremony",
          choice: "witness",
        });
        add("companion", "暂缓行礼", { kind: "ceremony", choice: "defer" });
      }
      if (n.ceremony === "witnessed")
        add("companion", "礼后共餐，收好契约与旧图", {
          kind: "ceremony",
          choice: "meal",
        });
  }
  return rows.map((row) => ({
    ...row,
    ...projectInteractions(s, [row], nascentQuote)[0]!,
  }));
}
export const nascentHotspots = [
  { id: "method", label: "元婴玉简与试雷台", x: 30, y: 32 },
  { id: "trial", label: "试丹禁室", x: 29, y: 48 },
  { id: "letters", label: "行前约书", x: 29, y: 73 },
  { id: "companion", label: "故人来信与约见", x: 44, y: 66 },
  { id: "furnace", label: "丹炉与药匣", x: 65, y: 64 },
  { id: "chamber", label: "灵地与护持", x: 77, y: 43 },
  { id: "gate", label: "出关石门", x: 50, y: 33 },
];
