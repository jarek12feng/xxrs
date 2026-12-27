import type { Intent, State } from "../world";
import { conclaveCalendar } from "./calendar";

export const assemblyArrival = "你随古渡来船抵达会谷。三宗旗帜分列石台，顾沧遥从同行来客中认出你，领你去看归潮秘境的残图。";

// The last leg may be interrupted or may cross the closing date. Only the
// committed landing can replace the ordinary ferry presentation.
export function firstAssembly(before: State, after: State, intent: Intent) {
  if (intent.type !== "conclave" || intent.action.kind !== "visit" ||
      before.conclave.location !== "away" || after.conclave.location !== "court" ||
      before.conclave.introduced || before.life !== after.life ||
      after.status !== "alive" || after.social.gender !== "male") return false;
  const { current } = conclaveCalendar(after);
  // A visitor can turn back before meeting the guests. The existing arrival
  // record covers that short window without adding a movie flag to saves.
  return !!current && after.month < current.closeAt &&
    !before.log.some(entry => entry.kind === "major" && entry.text === assemblyArrival);
}
