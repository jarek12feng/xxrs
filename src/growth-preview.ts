import { previewEquipment } from "./equipment";
import {
  breakthroughSuccess,
  relics,
  techniques,
  type State,
  type Technique,
  type Relic,
} from "./world";
import { growthComparison } from "./growth-feedback";
import { combatGrowth, type CombatGrowth } from "./feedback/combat-growth";
import { techniqueCosts } from "./techniques";
import { planOrder } from "./workshop/recipes";
import { tempers, type Temper } from "./workshop/state";
import { formatLifeMonths } from "./progression";
export type GrowthPreviewRequest =
  | { kind: "relic"; id: Relic }
  | { kind: "refine"; id: Relic }
  | { kind: "temper"; id: Relic; temper: Temper }
  | { kind: "technique" | "training"; id: Technique }
  | { kind: "healing" | "rest" | "break" };
interface GrowthPreview {
  title: string;
  note: string;
  lines: string[];
  sample?: CombatGrowth;
  requiresEquip?: boolean;
}
export function growthPreview(s: State, request: GrowthPreviewRequest): GrowthPreview {
  let next = s;
  let trial = false, requiresEquip = false;
  let title = "",
    note = "";
  if (request.kind === "refine" || request.kind === "temper") {
    const id = request.id;
    if (request.kind === "refine") {
      title = `${s.journey.relics[id] ? "精炼" : "取得"}${relics[id].name}后`;
      if (s.journey.relics[id] >= 2)
        return { title, note: "已精炼至二阶。", lines: [] };
      const preview = previewEquipment(s, [
        { kind: s.journey.relics[id] ? "refine" : "acquire", id },
        ...(s.journey.equipped !== id ? [{ kind: "equip" as const, id }] : []),
      ]);
      if (preview.error) return { title, note: preview.error, lines: [] };
      // A first acquisition may be bought or crafted with different herb costs.
      if (s.journey.relics[id]) {
        const { herbs } = planOrder(s, { product: id, method: "craft" });
        next = { ...preview.next, herbs: Math.max(0, s.herbs - herbs) };
        trial = true;
      } else next = preview.next;
    } else {
      title = `${relics[id].name}刻纹后`;
      if (!Object.hasOwn(tempers[id], request.temper))
        return { title, note: "此器无法使用该器纹。", lines: [] };
      const preview = previewEquipment(s, [
        ...(s.workshop.temper[id] !== request.temper
          ? [{ kind: "temper" as const, id, temper: request.temper }]
          : []),
        ...(s.journey.equipped !== id ? [{ kind: "equip" as const, id }] : []),
      ]);
      if (preview.error) return { title, note: preview.error, lines: [] };
      next = preview.next;
      trial = true;
    }
    requiresEquip = s.journey.equipped !== id;
    note = `此处只比较成品，费用与工期另见估价。${s.journey.equipped === id ? "此器已装备，完成后生效。" : "此器未装备；以下所比的是完成后再带在身上的效果，未经你选定，不会自行替换。"}`;
  } else if (request.kind === "relic") {
    const id = request.id;
    title = `换上${relics[id].name}`;
    note =
      s.journey.equipped === id
        ? "当前已装备。"
        : `当前：${s.journey.equipped ? relics[s.journey.equipped].name : "未装备"}。入袋不生效，装配后才替换当前灵器。`;
    const preview = previewEquipment(
      s,
      s.journey.equipped === id ? [] : [{ kind: "equip", id }],
    );
    if (preview.error) return { title, note: preview.error, lines: [] };
    next = preview.next;
  } else if (request.kind === "technique" || request.kind === "training") {
    const id = request.id,
      slot = techniques[id].slot;
    const equipped = s.journey[slot] === id;
    title = `${request.kind === "training" ? "研修" : "装配"}${techniques[id].name}`;
    if (request.kind === "training") {
      if (s.growth.training[id] >= 2)
        return { title, note: "已通达本篇。", lines: [] };
      const { stones, herbs } = techniqueCosts.train;
      trial = true;
      requiresEquip = !equipped;
      next = {
        ...s,
        herbs: Math.max(0, s.herbs - herbs),
        growth: {
          ...s.growth,
          training: { ...s.growth.training, [id]: s.growth.training[id] + 1 },
        },
      };
      note = `消耗灵石 ${stones}、灵草 ${herbs}。` + (equipped
        ? "研修后立即生效。"
        : "此功法尚未装配，以下比较研修后再装配的效果。");
    } else {
      note = equipped
        ? "当前已装配。"
        : `${s.journey.known.includes(id) ? "已习得，尚未装配。" : "求教只习得功法，仍须装配才生效。"}将替换${s.journey[slot] ? techniques[s.journey[slot]!].name : "空置功法位"}。`;
    }
    next = { ...next, journey: { ...next.journey, [slot]: id } };
  } else if (request.kind === "break") {
    title = "筑基成功后";
    trial = true;
    next = { ...s, ...breakthroughSuccess(s) };
    note = `寿元上限 ${formatLifeMonths(s.limit)} → ${formatLifeMonths(next.limit)}；已损寿元不会补回。炼气修为转化为境界，开放功法通达与二阶灵器；仍须自行研修、精炼。`;
  } else {
    const healed = Math.min(s.injury, request.kind === "rest" ? 1 : 2);
    title = request.kind === "rest" ? "静养一月后" : "服回春散后";
    note = `伤势 ${s.injury} → ${s.injury - healed}；${request.kind === "rest" ? "不耗灵石，耗时一月；这里只比较疗伤效果，剧情可能打断行动。" : "消耗回春散 1，不推进月份。"}不恢复正在交锋中的气势。`;
    next = { ...s, injury: s.injury - healed };
  }
  const lines = growthComparison(s, next);
  return trial ? { title, note, lines, sample: combatGrowth(s, next), requiresEquip } : { title, note, lines };
}
