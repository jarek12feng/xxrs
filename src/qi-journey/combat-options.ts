import { combatArts, moves, type Move } from "../combat";
import { movePurpose } from "../player-guidance";
import type { State } from "../world";
import { artOptions, exchangeForecast } from "../scene2d/combat/art-options";
import type { CombatOption } from "../scene2d/combat/CombatBar.vue";
import { qiBattleForecast, springActionRisk } from "./battle-forecast";
import { inFirstSpringExpedition, qiArts, qiError } from "./rules";

export function qiCombatOptions(game: State, busy = false): CombatOption[] {
  const firstSpring = inFirstSpringExpedition(game);
  const basic = Object.entries(moves).map(([id, label]) => {
    const forecast = qiBattleForecast(game, id as Move);
    return {
      id, label, disabled: busy || !!qiError(game, id as Move), forecast: forecast ?? undefined,
      detail: `${id === 'guard' ? '护住身前，迎住来势时能减少承伤。' : movePurpose[id]} 耗草 ${forecast?.herbs ?? 0}`,
      preview: forecast ? exchangeForecast(forecast) : '',
      ...(firstSpring ? springActionRisk(forecast) : {}),
    };
  });
  const risks = new Map<string, ReturnType<typeof springActionRisk>>();
  const arts = artOptions(qiArts(game), id => {
    const forecast = qiBattleForecast(game, combatArts[id].move, id);
    if (firstSpring) risks.set(id, springActionRisk(forecast));
    return forecast;
  });
  return [...basic, ...arts.map(option => {
    const risk = risks.get(option.id);
    if (firstSpring && game.qiJourney.node === 3 && option.id === 'qiWave' &&
        game.qiJourney.duel?.turn === 0 && game.qiJourney.duel.effect === "guard" && !option.disabled)
      return { ...option, category: undefined, ...risk, detail: risk?.detail ?? "回水蓄势已成，气刃可发。" };
    if (option.disabled || !risk?.detail) return option;
    return { ...option, warning: risk.warning, brief: risk.detail };
  })];
}
