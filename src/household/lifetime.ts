import { lives } from "../timeline/cultivators";
import type { State } from "../world";
import { hasAct } from "./record";
export const wenEnd = (s: State) =>
  lives.wen.end + (hasAct(s, "wenRoot") ? 96 : 0);
