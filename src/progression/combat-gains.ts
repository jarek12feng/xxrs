import { foundationPower } from "../foundation-journey/power";
import type { State } from "../world";
import { schoolHint } from "./school-response";
import { equippedRelicRank } from "../equipment/context";
import { cultivationStageIndex, formatLifeMonths, realmStageLabel } from "./cultivation";
import { readiness, tacticalPreview } from "../combat/game";
import {
  executeBattleAction,
  startRealmBattle,
  type CombatEncounter,
  type Move,
} from "../combat";

export function stageGain(before: State, after: State) {
  if (after.realm > before.realm) {
    const months = after.limit - before.limit;
    return [
      ["", "筑基 · 御剑凌空", "金丹 · 分潮开路", "元婴 · 分念千里"][after.realm],
      months > 0 && "寿元 +" + formatLifeMonths(months),
    ].filter(Boolean).join(" · ");
  }
  if (before.realm !== after.realm) return "";
  const advanced = cultivationStageIndex(after) > cultivationStageIndex(before);
  const equipped = before.journey.equipped !== after.journey.equipped ||
    equippedRelicRank(before) !== equippedRelicRank(after) ||
    before.treasures.ascendant?.active !== after.treasures.ascendant?.active ||
    before.treasures.artifacts.length !== after.treasures.artifacts.length ||
    before.treasures.artifacts.some(item => !after.treasures.artifacts.includes(item));
  if (!advanced && !equipped) return "";
  const power = before.realm === 1 ? foundationPower : readiness;
  const from = power(before),
    to = power(after);
  return [
    advanced && realmStageLabel(after),
    to.damage !== from.damage && "破敌 " + from.damage + "→" + to.damage,
    to.armor !== from.armor && "护体 " + from.armor + "→" + to.armor,
    advanced && !before.realm && !cultivationStageIndex(before) && schoolHint(after),
  ].filter(Boolean).join(" · ");
}

// A single exchange against the old force, with the new body's actual power.
// No AI, drops, consumables or second progression clock in a departure scene.
export function breakRemnant(
  s: State,
  foe: Required<Pick<CombatEncounter, "realm" | "stage" | "hp" | "attack">> & { kind?: string },
  name: string,
) {
  const move: Move =
    s.journey.main === "spring"
      ? "guard"
      : s.journey.main === "breath"
        ? "discern"
        : "strike";
  const battle = startRealmBattle(s, readiness(s).hp, foe.hp, foe.realm);
  const result = executeBattleAction(
    battle,
    s.herbs,
    { resolution: "journey", turnLimit: 12 },
    () =>
      tacticalPreview(s, {
        battle,
        encounter: { ...foe, pattern: [move] },
        counterplay: foe.kind === "beast" ? { foe: "beast", realm: foe.realm } : undefined,
        move,
        effect: "",
        useHerbs: false,
        rules: "prepared",
      }),
  );
  if (!result) return "";
  const art = { guard: "你引青枝一托", discern: "你分息照破", strike: "你并指一斩" }[
    move
  ];
  return (
    name +
    (result.exchange.effects.includes("realm-guard") && !result.incoming
      ? "扑至护体灵光前，" : "再起，") +
    (result.outcome === "win" ? art + "，一合即散" : "你抬手卸开来势") +
    "（破敌 " +
    result.damage +
    "，承伤 " +
    result.incoming +
    "）。"
  );
}
