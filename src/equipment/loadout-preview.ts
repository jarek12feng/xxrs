import { activeCombatScale } from "../combat";
import type { EquipmentContext } from "./context";
import { previewEquipment, type EquipmentChange } from "./operations";
import { evaluateEquipment } from "./effects";
import { equipmentControl } from "./control";
import type { EquipmentId } from "./catalog";

/** Read-only comparison including loss or recovery of single-item focus. */
export function loadoutPreview(
  s: EquipmentContext,
  change: EquipmentChange,
): string {
  const result = loadoutComparison(s, change);
  if (result.error) return "";
  return `${result.title}（正确应对；实际结算还受境界压制、承伤下限及击倒免反击影响）：${result.turns.join("；")}。${result.sequences ? `换招对照（含基础修正，不叠加前文）：${result.sequences}。` : ""}`;
}

/** Compare against the current loadout even when two distinct actions are needed. */
export function loadoutComparison(s: EquipmentContext, change: EquipmentChange, withdraw?: EquipmentId) {
  const preview = previewEquipment(s, withdraw ? [{ kind: "withdraw", id: withdraw }, change] : [change]);
  if (preview.error) return { error: preview.error, title: "", turns: [], sequences: "", control: null };
  const unit = activeCombatScale(s);
  const delta = (n: number) => `${n >= 0 ? "+" : ""}${n * unit}`;
  const compare = (move: "strike" | "guard" | "discern", previousMove?: "guard") => {
    const context = { kind: "turn" as const, move, correct: true, previousMove };
    const before = evaluateEquipment(s, context);
    const after = evaluateEquipment(preview.next, context);
    const damage = preview.after.damage - preview.before.damage + after.damage - before.damage;
    const incoming = preview.before.armor - preview.after.armor + after.incoming - before.incoming;
    return `伤害 ${delta(damage)}、承伤 ${delta(incoming)}`;
  };
  const turns = [`反击${compare("strike")}`, `守势${compare("guard")}`, `辨影${compare("discern")}`];
  const sequences = s.realm === 1
    ? `守势后正确反击：${compare("strike", "guard")}；守势后正确辨影：${compare("discern", "guard")}`
    : ("id" in change && change.id === "tideBlade") || withdraw === "tideBlade"
      ? `守势或辨影后正确反击：${compare("strike", "guard")}`
      : "";
  const title = `${withdraw ? "替换后" : change.kind === "withdraw" ? "收回后" : "装配后"}器物基础修正差值`;
  return { error: "", title, turns, sequences, control: equipmentControl(preview.next) };
}
