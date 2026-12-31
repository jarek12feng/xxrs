import { loadouts, runBalance } from "../tools/thunder-balance-audit";
import { startThunder } from "../src/nascent-soul/thunder";
import { goldenFighter } from "./realm-fixtures";

export function balanceFixture(main: "blade" | "spring" | "breath", gear: keyof typeof loadouts,
    method: "continuity" | "stillness", herbs = 16) {
  const s = goldenFighter();
  s.qiJourney.preparations[0]!.wander = 3;
  s.qiJourney.preparations[1]!.medicine = 3;
  s.qiJourney.gates = 2;
  s.sense = 30;
  s.herbs = herbs;
  s.outerSea.cultivation = 1200;
  s.growth.training[main] = s.growth.training.blade;
  s.journey.main = main;
  if (!s.journey.known.includes(main)) s.journey.known.push(main);
  s.treasures.artifacts = [...loadouts[gear]];
  s.treasures.equipped = [];
  s.journey.equipped = gear === "sword" ? "vial" : null;
  s.nascentSoul.thunder.method = method;
  startThunder(s, "tribulation", 6);
  return s;
}

export function balanceMatrix() {
  return (["blade", "spring", "breath"] as const).flatMap(main =>
    (["sword", "ward"] as const).flatMap(gear =>
      (["continuity", "stillness"] as const).flatMap(method =>
        (["forecast", "guard", "signal"] as const).map(policy => ({
          main, gear, method, policy,
          ...runBalance(balanceFixture(main, gear, method), policy)
        })))));
}
