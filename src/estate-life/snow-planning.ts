import type { State } from "../world";
import { growthQuote } from "../foundation-journey/growth";
import { inheritedFieldcraft } from "../foundation-journey/fieldcraft";

const methods = {
  supplies: {
    name: "自备护寒",
    use: "消耗护脉丹与辅草；若以长春诀回气，另留战中用草。",
  },
  relic: {
    name: "灵器隔寒",
    use: "须已装配二阶灵器；用器光隔寒，省下护寒药物。",
  },
  training: {
    name: "行功御寒",
    use: "须已装配通达主修；花六个月适应寒流，省下护寒药物。",
  },
  service: {
    name: "租阵备行",
    use: "花灵石请当地修士备阵，无需特定主修或灵器。",
  },
} as const;

/** Destination estimate only: keep the player's real location and inventory untouched. */
export function snowPreparationPlan(s: State) {
  const destination =
    s.foundationJourney.location === "snow"
      ? s
      : {
          ...s,
          foundationJourney: {
            ...s.foundationJourney,
            location: "snow" as const,
          },
        };
  return {
    learned: inheritedFieldcraft(s),
    methods: (Object.keys(methods) as (keyof typeof methods)[]).map(
      (method) => ({
        method,
        ...methods[method],
        quote: growthQuote(destination, {
          kind: "routePrepare",
          route: "snow",
          method,
        }),
      }),
    ),
  };
}
