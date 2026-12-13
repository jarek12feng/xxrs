import type { State } from "../core";
import { previewEquipment } from "../equipment";
import { activeCombatScale, tacticalEffects } from "../combat";
import { combatArtHerbs, combatArts, mainCombatArt } from "../combat/arts";
import { tacticalPreview } from "../combat/game";
import type { Move } from "../expedition/content";
import { techniqueCombatProfile } from "../techniques";

const binding = mainCombatArt.spring;
const lessons = {
  spring: {
    opening: "剑锋横扫脚踝。守势能借草回气，须先扛住这一击。",
    retry: "剑锋擦过脚踝。长春诀要在守势中才能借草回气。",
    response: "你沉下重心，架住了剑锋。",
    escort: `护送时，${combatArts[binding].name}耗草 ${combatArtHerbs(binding)}，卸力但不回气。`,
  },
  blade: {
    opening: "阵影一剑扫空，胸前门户大开。此时反击，剑经可助你抢攻。",
    retry: "阵影已收剑护胸。再看它扫空的一刻，反击可趁隙抢攻。",
    response: "你抢进半步，剑尖先抵它胸前。",
    escort: `护送时可用${combatArts[mainCombatArt.blade].name}抢攻，连用会被截腕。`,
  },
  breath: {
    opening: "剑锋扫出两道残影，只有一处扬起尘土。辨影可看清落脚处。",
    retry: "剑影一晃，真身已绕到侧面。归元息可借辨影卸力。",
    response: "你循着尘土辨出真身，卸去剑势。",
    escort: `护送时先用守势蓄息，下一合可发${combatArts[mainCombatArt.breath].name}。`,
  },
};

export function practiceLesson(game: State) {
  const { main, mainActive } = techniqueCombatProfile(game);
  if (!mainActive || (main !== "spring" && main !== "blade" && main !== "breath")) return null;
  return {
    ...lessons[main],
    move: combatArts[mainCombatArt[main]].move,
    needsHerb: main === "spring" && game.herbs < tacticalEffects.spring.herbs,
  };
}

/** Pure practice projection. Hypothetical herbs never reach the command or save. */
export function practiceComparison(game: State, move: Move) {
  const unit = activeCombatScale(game);
  // Hold the same opening for all three responses, including the untrained baseline.
  const lesson = practiceLesson(game);
  const context = {
    move,
    encounter: { hp: 100, attack: 12, pattern: [lesson?.move ?? "guard"] as const },
    battle: { hp: 16 * unit, enemy: 100 * unit, turn: 0, combatScale: unit, enemyScale: unit },
    effect: "",
    arrayCore: false,
  };
  const basic = tacticalPreview(
    { ...game, journey: { ...game.journey, main: null } },
    context,
  );
  const actual = tacticalPreview(game, context);
  const needsHerb = lesson?.needsHerb ?? false;
  const supplied = needsHerb && move === "guard"
    ? tacticalPreview({ ...game, herbs: tacticalEffects.spring.herbs }, context)
    : null;
  const withoutSword = move === "strike" && game.journey.equipped === "sword"
    ? tacticalPreview({ ...game, journey: { ...game.journey, equipped: null } }, context)
    : null;
  const firstSword = move === "strike" && game.journey.main === "blade" && !game.realm && !game.journey.relics.sword
    ? previewEquipment(game, [{kind: "acquire", id: "sword"}, {kind: "equip", id: "sword"}])
    : null;
  const withFirstSword = firstSword && !firstSword.error ? tacticalPreview(firstSword.next, context) : null;
  return { basic, actual, needsHerb, supplied, withoutSword, withFirstSword };
}
