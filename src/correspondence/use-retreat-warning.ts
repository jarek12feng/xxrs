import { shallowRef, watch, type Ref } from "vue";
import type { State, Intent } from "../world";
import { retreatRisks, type RetreatRisk } from "./retreat-risks";

interface Warning {
  risks: RetreatRisk[];
  months: number;
  continueAction: () => void;
}

/** Accepting a deadline applies only to the current automatic run. New letters
 * received on a later tick still get checked before the last usable month ends. */
export function useRetreatWarning(dialog: Ref<string>) {
  const warning = shallowRef<Warning>();
  const accepted = new Set<string>();
  watch(dialog, (next) => {
    if (next !== "expiry") warning.value = undefined;
  });
  function ask(
    s: State,
    months: number,
    automatic: boolean,
    proceed: () => void,
    intent?: Intent,
  ) {
    if (!months || dialog.value) return false;
    const risks = retreatRisks(s, months, intent).filter(
      (r) => !automatic || !accepted.has(r.id),
    );
    if (!risks.length) return false;
    warning.value = {
      months,
      risks,
      continueAction() {
        if (dialog.value !== "expiry") return;
        dialog.value = "";
        if (automatic) for (const risk of risks) accepted.add(risk.id);
        proceed();
      },
    };
    dialog.value = "expiry";
    return true;
  }
  return { warning, ask, reset: () => accepted.clear() };
}
