import { vaultPrize } from "../sect-return/reward";
import { activeCombatScale } from "../combat";
import type { State } from "../world";
import { readiness } from "../combat/game";
import {
  previewEquipment,
  evaluateEquipment,
  equipmentControl,
  type EquipmentChange,
  type EquipmentId,
} from "../equipment";

/** Read-only comparison including loss or recovery of single-item focus. */
export function loadoutPreview(s: State, change: EquipmentChange): string {
  const result = loadoutComparison(s, change);
  if (result.error) return "";
  return `${result.title}（正确应对；实际结算还受境界压制、承伤下限及击倒免反击影响）：${result.turns.join("；")}。${result.sequences ? `换招对照（含基础修正，不叠加前文）：${result.sequences}。` : ""}${result.reforge}`;
}

/** Compare against the current loadout even when two distinct actions are needed. */
export function loadoutComparison(s: State, change: EquipmentChange, withdraw?: EquipmentId) {
  const preview = previewEquipment(s, withdraw ? [{ kind: "withdraw", id: withdraw }, change] : [change]);
  if (preview.error) return { error: preview.error, title: "", reforge: "", turns: [], sequences: "", control: null };
  const unit = activeCombatScale(s);
  // Apply realm multipliers to the whole character before rounding, exactly as in battle.
  const from = readiness(s, 1);
  const to = readiness(preview.next, 1);
  const delta = (n: number) => `${n >= 0 ? "+" : ""}${n * unit}`;
  const compare = (move: "strike" | "guard" | "discern", previousMove?: "guard") => {
    const context = { kind: "turn" as const, move, correct: true, previousMove };
    const before = evaluateEquipment(s, context);
    const after = evaluateEquipment(preview.next, context);
    const damage = to.damage - from.damage + after.damage - before.damage;
    const incoming = from.armor - to.armor + after.incoming - before.incoming;
    return `伤害 ${delta(damage)}、承伤 ${delta(incoming)}`;
  };
  const turns = [`反击${compare("strike")}`, `守势${compare("guard")}`, `辨影${compare("discern")}`];
  const sequences =
    s.realm === 1
      ? `守势后正确反击：${compare("strike", "guard")}；守势后正确辨影：${compare("discern", "guard")}`
      : ("id" in change && change.id === "tideBlade") || withdraw === "tideBlade"
        ? `守势或辨影后正确反击：${compare("strike", "guard")}`
        : "";
  const title = `${withdraw ? "替换后" : change.kind === "withdraw" ? "收回后" : "装配后"}器物基础修正差值`;
  const prize = vaultPrize(s);
  const reforge = prize?.tool &&
    s.treasures.artifacts.includes(prize.tool) !== preview.next.treasures.artifacts.includes(prize.tool)
    ? prize.name + (preview.next.treasures.artifacts.includes(prize.tool) ? "随宝出战" : "随宝收回") +
      "，第二合换招破势的加成另计。"
    : "";
  return { error: "", title, reforge, turns, sequences, control: equipmentControl(preview.next) };
}
