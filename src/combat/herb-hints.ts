// Describe the use of the herb independently of the opponent's hidden move.
// Only the actual forecast may promise a quantity of restored health.
const purposes: Record<string, string> = {
  herb: "守势调息",
  springBind: "催藤牵制",
  springBloom: "催芽反击",
  pulseNeedle: "药香引针",
  vialStream: "引药护脉",
  wellRoot: "续接断脉",
};

export function herbCost(id: string, count: number) {
  if (!count) return "";
  return ["耗草 " + count + " 株", purposes[id]].filter(Boolean).join(" · ");
}

export function herbPreference(allowed = false) {
  return allowed
    ? {
        text: "自动斗法 · 可用灵草",
        hint: "改为留草炼丹。仍可手动施展耗草术法。",
        receipt: "灵草留作炼丹，自动斗法时不再取用。",
      }
    : {
        text: "自动斗法 · 留存灵草",
        hint: "普通出招不耗草。改为允许取用，施术可能用尽炼丹的灵草。",
        receipt: "已允许自动斗法时取用灵草施术。",
      };
}
