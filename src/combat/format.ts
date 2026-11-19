/**
 * Combat prose is authored in realm-0 base units ("伤害 +4"). Settled damage is
 * multiplied by the active combat unit, so every player-facing description must
 * use the same unit or the preview contradicts the result it explains.
 *
 * Unsigned healing caps must be quoted explicitly from their effect parameter.
 * Only use this for text whose numbers are combat bonuses; resource amounts
 * such as 灵石 +8 or 灵草 4 are not scaled by combat units.
 */
export function combatText(text: string, unit: number) {
  if (!Number.isSafeInteger(unit) || unit <= 0)
    throw new RangeError("Combat unit must be a positive integer");
  if (unit === 1) return text;
  return text.replace(
    /([+−-])\s*(\d+)(?![\d%])/g,
    (_all, sign: string, amount: string) => `${sign}${Number(amount) * unit}`,
  );
}
