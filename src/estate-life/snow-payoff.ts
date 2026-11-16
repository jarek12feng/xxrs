import type { State } from "../world";
import { combatText } from "../combat/format";
import { combatUnit } from "../combat/scale";
import { growthQuote } from "../foundation-journey/growth";
import { journeyActionError } from "../foundation-journey/progression";
import { packingMaterialSaving } from "./benefits";
/** Only saved outcomes establish a reward; this view never grants or processes it. */
export function snowPayoffView(s: State) {
  const q = s.foundationJourney;
  const route = q.growth.routes.snow;
  const won = q.won.includes("deer");
  return {
    milestone: route.processed
      ? {
          title: "寒髓已入灵元",
          text: combatText(
            "这份寒髓晶已用于凝练。修至筑基后期，前往古道外缘与接应时，凝练灵元可抵住前两合冲击，承伤−3；无须重取材料。",
            combatUnit(s.realm),
          ),
        }
      : won
        ? {
            title: "亲取寒髓晶 · 尚待处理",
            text: `成果已经留下，不必再战霜角鹿。${q.location === "snow" ? "此处" : "回雪线后"}可自行、请当地修士或借师门丹房处理，三种办法都能凝练灵元。`,
          }
        : {
            title: "此行所求 · 寒髓晶",
            text: "逼退霜角鹿后取得寒髓晶，处理后用于凝练中期灵元。药庄、雪线、古道取材择一路即可。",
          },
    processing:
      won && !route.processed && q.location === "snow"
        ? (["self", "service", "sect"] as const).map((method) => {
            const action = {
              kind: "routeProcess" as const,
              route: "snow" as const,
              method,
            };
            return {
              action,
              quote: growthQuote(s, action),
              error: journeyActionError(s, action),
            };
          })
        : [],
    packing: s.estateLife.packing,
    packingSaving: packingMaterialSaving(s.estateLife),
    processed: route.processed,
  };
}
