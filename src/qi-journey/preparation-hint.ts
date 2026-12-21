import type { State } from "../world";
import { orbitPath } from "./orbit-path";
import { preparationQuote, type PreparationRoute } from "./preparation";
import { returnInvitation } from "./invitation";
import { originPractice } from "../origin";

// Only compare costs already quoted for the chosen path. Alternatives stay optional.
export function reserveHint(s: State, route: PreparationRoute, step: "prepare" | "careful" | "bold") {
  const path = orbitPath(s);
  const invite = returnInvitation(s, route);
  const next = step === "prepare" && path?.route === route ? path : invite;
  if (!next) return "";
  const paid = preparationQuote(s, `prep:${route}:${step}`).settlement.cost;
  const resource = next.cost.herbs ? "herbs" : "stones";
  const remaining = s[resource] - (paid[resource] ?? 0);
  const amount = next.cost[resource] ?? 0;
  if (remaining < 0 || remaining >= amount) return "";
  const practice = originPractice(s);
  const alternative = step === "prepare" && practice?.route === route
    ? `也可用「${practice.name}」。`
    : resource === "herbs" ? "可先去坊市补草。" : "可回洞府劳作。";
  const unit = resource === "herbs" ? "株灵草" : "枚下品灵石";
  return `办完这步，「${next.name}」还缺 ${amount - remaining} ${unit}。${alternative}`;
}
