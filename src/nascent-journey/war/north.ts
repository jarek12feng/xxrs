import type { State } from "../../world";
import { married, properCause } from "../../ties/record";
import { hasMirror } from "../../conclave/old-debt/mirror";
import { result } from "../../conclave/old-debt/record";
import { rivalFate } from "../../conclave/old-debt/fate";
import { closeFeud } from "./rules";
import { FEUD_MONTHS, pendingHe, type War } from "./record";

export function beginWar(s: State) {
  const w: War = { origin: "thunder", at: s.month, claims: {}, losses: {} };
  s.nascentJourney.war = w;
  w.north = northState(s, w);
  if (!w.north) delete w.north;
}
export function northState(s: State, w: War): War["north"] {
  if (
    w.origin !== "thunder" ||
    s.secretPact.trial !== "complete" ||
    properCause(s)
  )
    return;
  const fate = rivalFate(s);
  if (!fate || !("ascendedBy" in fate)) return;
  const mark = result(s);
  if (married(s)) return "same";
  const years = w.at - (s.outerSea.notice ?? w.at);
  const delay =
    (mark === "won" ? 150 : 0) + (s.conclave.bell?.choice === "cut" ? 140 : 0);
  const lead =
    (hasMirror(s) ? 240 : 0) +
    (mark === "lost" || mark === "passed" ? 120 : 0) +
    (s.secretPact.outcome === "yield" ? 80 : 0);
  const ahead = years + lead - delay - 2280;
  return ahead > 120 ? "first" : ahead < -120 ? "late" : "same";
}
export function settleWar(before: State, s: State) {
  if (s.life !== before.life || s.realm !== 3 || s.status !== "alive") return;
  const w = s.nascentJourney.war;
  if (
    !w ||
    s.nascentSoul.ability !== "done" ||
    s.nascentJourney.ending.snapshot
  )
    return;
  if (w.opened === undefined) w.opened = s.month;
  if (pendingHe(w) && !w.fight && s.month >= w.opened + FEUD_MONTHS) {
    closeFeud(w, w.opened + FEUD_MONTHS, "exile");
  }
}
