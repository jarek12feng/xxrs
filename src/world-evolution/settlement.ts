import { deliverWorldCalendar } from "../correspondence/calendar";
import { settleSuAgenda } from "../friend-journey/agenda";
import { settleWorldDispatch } from "../world-dispatch";
import { settleWorldEchoes } from "../world-revisits/echoes";
import type { State } from "../world";
import { settleWorldMonth } from "./index";

/** Calendar, NPC plans, then consequences. All writes use the command's private draft. */
export function settleWorldEvolution(before: State, after: State): void {
  if (after.life !== before.life || after.status !== "alive") return;
  const events = settleWorldMonth(before, after);
  settleWorldDispatch(before, after, events);
  settleSuAgenda(before, after);
  settleWorldEchoes(before, after);
  deliverWorldCalendar(before, after, events);
}
