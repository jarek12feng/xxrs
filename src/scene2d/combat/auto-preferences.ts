import { maxSequence, type AutoRules, type AutoStrategy } from "../../combat/auto-plan";
import { combatArts } from "../../combat/arts";
import { moves } from "../../combat/types";

export const strategies: Record<AutoStrategy, string> = {
  style: "随主修", aggressive: "强攻", balanced: "稳健", cautious: "保守",
};

const key = "qingxuan.auto-combat.v2";
const previousKey = "qingxuan.auto-combat.v1";

export interface DuelPlan {
  name: string;
  strategy: AutoStrategy;
  opening: string[];
  repeatFrom: number | null;
  rules: AutoRules;
}

// Preserve known techniques even when the current character cannot use them.
function readPlan(raw?: Partial<DuelPlan> | null): DuelPlan {
  const strategy = raw?.strategy;
  const opening = Array.isArray(raw?.opening) ? raw.opening : [];
  const length = Math.min(maxSequence, opening.length || 3);
  const start = raw?.repeatFrom;
  return {
    name: typeof raw?.name === "string" ? raw.name.trim().slice(0, 12) : "",
    // Only unused slots opt in by default. Existing plans retain their original fallback.
    strategy: raw == null ? "style"
      : typeof strategy === "string" && Object.hasOwn(strategies, strategy) ? strategy : "balanced",
    repeatFrom: typeof start === "number" && Number.isInteger(start) && start >= 0 && start < length ? start : null,
    opening: Array.from({ length }, (_, i) => {
      const id = opening[i];
      return typeof id === "string" && (Object.hasOwn(moves, id) || Object.hasOwn(combatArts, id)) ? id : "";
    }),
    rules: {
      recover: raw?.rules?.recover === true,
      defend: raw?.rules?.defend === true,
      pursue: raw?.rules?.pursue === true,
    },
  };
}

function readPreference(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch { return null; }
}

export function loadPlans() {
  const saved = readPreference(key);
  const slots = Array.isArray(saved?.slots) ? saved.slots : [readPreference(previousKey)];
  const plans = Array.from({ length: 4 }, (_, index) => readPlan(slots[index]));
  const active: number = Number.isInteger(saved?.active) && plans[saved.active] ? saved.active : 0;
  return { active, slots: plans };
}

// Preferences never include permission to spend resources or start a fight.
export function rememberPlans({ active, slots }: ReturnType<typeof loadPlans>) {
  try {
    localStorage.setItem(key, JSON.stringify({ active, slots: slots.map(readPlan) }));
    return true;
  } catch { return false; }
}
