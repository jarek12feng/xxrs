import { foundationPower } from "../foundation-journey/power";
import type { State } from "../world";
import { cultivationStageIndex, realmStageLabel } from "./cultivation";
import { readiness, tacticalPreview } from "../combat/game";
import {
  executeBattleAction,
  startRealmBattle,
  type CombatEncounter,
  type Move,
} from "../combat";

export function stageGain(before: State, after: State) {
  if (
    before.realm !== after.realm ||
    cultivationStageIndex(after) <= cultivationStageIndex(before)
  )
    return "";
  const power = before.realm === 1 ? foundationPower : readiness;
  const from = power(before),
    to = power(after);
  return (
    realmStageLabel(after) +
    " · 破敌 " +
    from.damage +
    "→" +
    to.damage +
    (to.armor > from.armor ? " · 护体 " + from.armor + "→" + to.armor : "")
  );
}

// A single exchange against the old force, with the new body's actual power.
// No AI, drops, consumables or second progression clock in a departure scene.
export function breakRemnant(
  s: State,
  foe: Required<Pick<CombatEncounter, "realm" | "stage" | "hp" | "attack">>,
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
        move,
        effect: "",
        useHerbs: false,
        rules: "prepared",
      }),
  );
  if (!result) return "";
  const art = { guard: "一枝托住", discern: "分息照破", strike: "并指斩开" }[
    move
  ];
  return (
    name +
    "再起，" +
    (result.outcome === "win" ? art + "，一合即散" : "你抬手卸开来势") +
    "（破敌 " +
    result.damage +
    "，承伤 " +
    result.incoming +
    "）。"
  );
}
