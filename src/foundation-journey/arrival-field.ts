import type { State } from "../world";
import { canReadBackflow } from "./frontier-anchor";

export const frontierStoneArea = { x: 65, y: 81, width: 16, height: 9 };

const fieldEntrances = {
  estate: {
    id: "estate-waterline", label: "育苗渠口", x: 68, y: 67,
    goal: "育苗闸还在走水，下面几垄却已经发白。走近渠口，看看水往哪边走了。",
  },
  snow: {
    id: "snow-windline", label: "坡口引绳", x: 22, y: 64,
    goal: "西坡绕得远，风口近在眼前。先到坡口试一试引绳，再决定怎样走。",
  },
  frontier: {
    id: "frontier-anchor", label: "岸边回流石", x: frontierStoneArea.x, y: frontierStoneArea.y,
    goal: "石槽里的水朝高处翻。站在岸上试清回流，便知道怎样接近踏罡彪守着的阵髓。",
  },
} as const;

export function arrivalField(s: State) {
  const q = s.foundationJourney;
  if (s.realm !== 1 || q.ferry < 4 || q.duel || s.secretPact.site !== "away") return;
  const site = q.location;
  // A later visit can still reveal the current without replacing the main journey goal.
  if (site === "frontier" && canReadBackflow(s) && (q.growth.refined || q.rescue > 0))
    return { site, ...fieldEntrances.frontier, goal: "" };
  if (q.growth.refined) return;
  if (
    (site === "estate" && q.sides.estate.step === 0) ||
    (site === "snow" && q.sides.snow.step === 0 && !q.growth.routes.snow.choice) ||
    (site === "frontier" && q.rescue === 0 && !q.growth.routes.frontier.prepared)
  ) return { site, ...fieldEntrances[site] };
}
