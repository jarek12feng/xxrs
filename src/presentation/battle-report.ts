import type { ActionReceipt } from "../action-feedback";

/** Keep a visible finishing exchange on stage; the player can open its saved report. */
export function showBattleBeforeReport(receipt: ActionReceipt | null, alive: boolean, stage: ParentNode | null, beforeTurn = false) {
  if (!alive || !stage || document.hidden || !receipt?.battle || receipt.milestone ||
      receipt.advancement || receipt.escortDelivery || receipt.valleyHarvest) return false;
  const field = stage.querySelector<HTMLElement>(
    beforeTurn ? '.combat-field, .battle-stage' : '.combat-field:not([data-phase="ready"]), .battle-stage[data-arrival="win"], .battle-stage[data-arrival="loss"], .arena-outcome[data-result]',
  );
  return !!field && !field.closest('[hidden], [inert]') && (field.checkVisibility?.() ?? true);
}
