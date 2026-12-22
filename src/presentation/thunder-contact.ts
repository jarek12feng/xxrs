import type { State } from "../world";
import { sealStrike } from "../nascent-soul/seal-art";
import { activeLifeWard, hasThunderShell } from "../nascent-soul/thunder-shell";
import { staleReading, thunderContact } from "../nascent-soul/thunder-phases";

// A ward or seal can replace the ordinary hit shown in the forecast.
export function landedThunder(before: State, after: State) {
  const b = before.nascentSoul.thunder.battle;
  const { last, lifeWard } = after.nascentSoul.thunder;
  if (!b || !last) return;
  if (hasThunderShell(before) && after.fieldPractice?.golden?.spent) return "shell";
  if (activeLifeWard(before) && lifeWard?.spentAt !== undefined) return "ward";
  if (!last.art && sealStrike(before, last.move) === "spring") return "root";
  if (last.move === "discern" && staleReading(b)) return "stale";
  return thunderContact(b, last.move);
}
