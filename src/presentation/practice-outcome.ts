import type { ActionReceipt } from '../action-feedback';
import type { Activity } from '../core';

export interface PracticeOutcome {
  activity: Activity;
  months: number;
  changes: ActionReceipt['changes'];
  retreat?: ActionReceipt['retreat'];
  automatic: boolean;
}
/** Successful, persisted receipts only. This projection never settles resources. */
export function practiceOutcome(activity:Activity, receipt:ActionReceipt|null, previous:PracticeOutcome|null, automatic:boolean):PracticeOutcome|null {
  if (!receipt || receipt.milestone || receipt.advancement || receipt.scene || receipt.person ||
      (receipt.ritual && receipt.ritual!=='retreat') || (receipt.spotlight && receipt.ritual!=='retreat' && !receipt.retreat)) return null;
  const prior=automatic && previous?.automatic && previous.activity===activity ? previous : null;
  const changes=new Map(prior?.changes.map(change=>[change.label,{...change}]));
  for(const change of receipt.changes) changes.set(change.label,{...change,before:changes.get(change.label)?.before??change.before});
  return {activity, automatic, months:(prior?.months??0)+receipt.months,
    changes:[...changes.values()],retreat:receipt.retreat};
}
export const practiceOutcomeNames:Record<Activity,string>={cultivate:'修行',meditate:'凝神',study:'研读',work:'劳作',gather:'采药',train:'历练',rest:'养伤'};
