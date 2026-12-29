// Controlled combat snapshots only. Browser routes use unmodified new characters.
import { createPlayerGame, type State } from "../../../src/core";
import { actions } from "../../../src/first-volume/actions";
import { begin } from "../../../src/first-volume/combat";
import { exchangeOptions } from "../../../src/first-volume/exchange";
import { readiness } from "../../../src/combat/game";
const changes: Record<string, (s: State) => void> = {
  听松剑经: () => {},
  炼气中期: (s) => {
    s.qi = 120;
  },
  听松灵剑: (s) => {
    s.journey.equipped = "sword";
    s.journey.relics.sword = 1;
  },
  归元灵瓶: (s) => {
    s.journey.equipped = "vial";
    s.journey.relics.vial = 1;
  },
  镇岳钟: (s) => {
    s.treasures.equipped = ["bell"];
    s.treasures.owned.bell = 1;
  },
  熟练提高八点: (s) => {
    s.mastery += 8;
  },
  根基提高十二点: (s) => {
    s.foundation += 12;
  },
  归元息: (s) => {
    s.journey.main = "breath";
    s.journey.known = ["breath"];
    s.growth.training.breath = 1;
  },
  长春诀: (s) => {
    s.journey.main = "spring";
    s.journey.known = ["spring"];
    s.growth.training.spring = 1;
  },
};
for (const [change, apply] of Object.entries(changes)) {
  const s = createPlayerGame("周云岫", "wood", 1937, "insightful", "male");
  s.qi = 240;
  s.sense = 10;
  s.study = 4;
  s.mastery = 4;
  s.foundation = 0;
  s.injury = 0;
  s.herbs = 4;
  s.journey.main = "blade";
  s.journey.known = ["blade"];
  s.growth.training.blade = 1;
  apply(s);
  begin(actions(s), "lord");
  const { choices, automatic } = exchangeOptions(actions(s));
  const forecast = (id: string) => {
    const a = choices.find((x) => x.id === id)?.forecast;
    return a ? a.damage + "/" + a.incoming : "—";
  };
  console.log(
    [
      change,
      readiness(s, 1).hp,
      forecast("guard"),
      forecast("discern"),
      forecast("strike"),
      automatic?.name,
      choices.map((x) => x.name).join("、"),
    ].join(" | "),
  );
}
