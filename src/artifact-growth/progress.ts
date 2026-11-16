import {formatStones} from "../economy";
import type { State } from "../world";
import { artifactQuote, type ArtifactAction } from "./rules";

/** Saved achievements, not the latest receipt, own the visible stage. */
export function artifactProgress(s: State) {
  const p = s.itemGrowth.golden;
  const attuneCost = formatStones(artifactQuote(s, {kind:"attune"}).stones);
  const claimCost = formatStones(artifactQuote(s, {kind:"claim", preparation:"sense"}).stones);
  const active = s.treasures.artifacts.includes("tideBlade");
  if (p.blade === "none")
    return {
      title: p.heard ? "此行所求 · 潮纹剑胚" : "旧器谱里的一道剑纹",
      text: p.heard
        ? `离照分潮石道旁的器室封着剑胚。亲自争取、温养后，它能把蓄势化为一击；这件宝物不是凝婴前置。入室需三个月、${claimCost}灵石，神识不足28可用6草护神；得胚后温养另需有效神识24、六个月与${attuneCost}灵石。`
        : "药船修士保存着未成锋刃的器谱。翻阅后再决定是否追寻，不必为读谱付出年月。",
    };
  if (p.blade === "embryo")
    return {
      title: "亲取剑胚 · 待温养",
      text: `守匣傀儡身后的剑胚已归你所有，无需再取。温养需有效神识24、六个月与${attuneCost}灵石，成器后才可出战；准备御器容量10，可自行决定保留哪些旧器。`,
    };
  return {
    title: p.proven
      ? "首次破罡 · 已亲手做到"
      : active
        ? "潮纹剑已出战 · 可以试剑"
        : "潮纹剑已成 · 尚未出战",
    text: p.proven
      ? `试剑记录已经留下${active ? "，此刻剑仍在出战" : "；剑现已收回，重新出战才生效"}。后续交锋可用蓄势增伤；解除罡衣减伤仅适用于带护罡的器室与试罡战斗。`
      : active
        ? "试罡石台已能使用手中这柄剑。须亲手触发破罡并取胜才记下成果；不另发灵石或材料。"
        : "温养没有替你换装。可在这里收回旧器、让潮纹剑出战，再赴试罡石台亲手一试。",
  };
}
export function artifactActions(s: State) {
  const p = s.itemGrowth.golden;
  const list: { label: string; action: ArtifactAction }[] = [];
  if (!p.heard)
    list.push({ label: "翻阅旧器谱 · 听闻潮纹剑胚", action: { kind: "hear" } });
  else if (p.blade === "none")
    list.push(
      {
        label: "自行定潮 · 有效神识28",
        action: { kind: "claim", preparation: "sense" },
      },
      {
        label: "备药护神 · 灵草6",
        action: { kind: "claim", preparation: "herbs" },
      },
    );
  else if (p.blade === "embryo")
    list.push({
      label: "温养潮纹剑胚 · 有效神识24",
      action: { kind: "attune" },
    });
  else if (!p.proven)
    list.push({
      label: "赴试罡石台 · 验证蓄势破罡",
      action: { kind: "prove" },
    });
  if (!p.seal)
    list.push({
      label: "布泄流三阵 · 续炼镇潮印",
      action: { kind: "cultivate", artifact: "tideSeal" },
    });
  if (!p.pearl)
    list.push({
      label: "循三重回声 · 续炼定神珠",
      action: { kind: "cultivate", artifact: "spiritPearl" },
    });
  return list.map((row) => ({ ...row, quote: artifactQuote(s, row.action) }));
}
