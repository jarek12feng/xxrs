import {
  journeyCheckpoint,
  journeyPlayer,
} from "./foundation-journey-checkpoint";
/** Earned through public commands. No player save is read or written. */
export function estateSnowDepartureCheckpoint(learned = true) {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "travel", destination: "ferry" });
  p.fight("well");
  p.act({ kind: "inherit", technique: "spring" });
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  p.cultivate(280);
  p.act({ kind: "travel", destination: "estate" });
  if (learned) {
    for (const action of [
      "escort",
      "ridge",
      "ridge",
      "canal",
      "herbs",
      "learn",
    ] as const)
      p.send({ type: "estateLife", action });
  }
  while (p.state.stones < 80)
    p.send({ type: "advance", activity: "work", months: 6 });
  while (p.state.herbs < 16) p.send({ type: "supplies" });
  return p.state;
}
export function estateSnowCheckpoint(learned = true) {
  const p = journeyPlayer(estateSnowDepartureCheckpoint(learned));
  p.act({ kind: "travel", destination: "snow" });
  p.act({ kind: "routePrepare", route: "snow", method: "service" });
  p.act({ kind: "routeChoose", route: "snow", choice: "careful" });
  p.fight("deer");
  while (p.state.herbs < 12) p.send({ type: "supplies" });
  return p.state;
}
