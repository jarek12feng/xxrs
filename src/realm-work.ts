// Paid array work is performed at the current residence. No journey or new office is implied.
const arrays = [
  { name: "疏引地脉", task: "灵田的引水阵淤住了。循阵盘引开地下暗流，让泉水浸透末畦。", beats: ["探清灵田下的滞流", "引筑基灵元贯通水阵", "清泉越过石渠，浸透末畦"] },
  { name: "丹元镇潮", task: "舟师送来护航阵盘。用丹元压住逆潮，给船队留出航道。", beats: ["浪头已高过前船桅顶", "铺开丹元压住潮头", "船灯依次穿过回流"] },
  { name: "镇守界隙", task: "守阵人传来裂隙方位。以元婴神识探清薄处，稳住护界阵。", beats: ["循阵纹探入界隙", "婴元沿裂口结成屏障", "两界之间的罡风止住了"] },
] as const;
export const arrayWork = (realm = 0) => arrays[realm - 1];
export const workName = (realm: number) => arrayWork(realm)?.name ?? "劳作";
