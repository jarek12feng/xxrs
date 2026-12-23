import type { State } from "../world";

// Two witnessed details, never a rank derived from a later duel or a title.
const methods = {
  partWater: {
    clue: "湿纸贴着嫩叶。两道水光绕过叶脉，在纸角并作一滴。渡口的断翎也是这样走水的。",
    test: "用掌心压平药纸", retry: "纸角还在滴水，掌下的叶脉却瘪了下去。翎尖停在两道水光之间。",
    use: "以翎尖分开两股水", result: "你照渡口断翎分水的走向，引着水珠从两边滚下。揭开纸，叶背一层白霜还在。",
    reply: "好手法！一滴也没把药粉带走。来，图角给你。",
  },
  freeShoots: {
    clue: "外层湿篾已经发黑，紧贴着里头的药根。拨开一线，篾背有道细缝，像极了雾林松枝的断口。",
    test: "从正面挑起整片篾", retry: "根须也跟着抬起来了。药工的竹签在你手里轻轻一弹，篾背的细缝松开少许。",
    use: "签尾抵住背缝，借回弹开篾", result: "你把药工那根竹签弯成半月，贴着背缝松手。湿篾裂开，底下四丛药根一丝未断。",
    reply: "这一手，连我都不敢下刀。图拿去，竹签也留着吧。",
  },
  nurseRoots: {
    clue: "烂叶下探出四丛白须。药碗还剩一点清汁，碗沿黏着一片裂开的种壳。",
    test: "把药汁淋在卷叶上", retry: "水珠顺着烂叶滚落。只有碰到湿土的那丝白须伸直了。",
    use: "照山祠的护根手法，拢须蘸汁", result: "你用湿土拢住根，再像药庐里点草籽那样，分四次蘸尽碗底的药汁。白须又钻进了土里。",
    reply: "都扎根了！我去给脚夫换块湿布，你把图收好。",
  },
};
export type PacketMove = keyof typeof methods;
export function packetMove(action: string): action is PacketMove {
  return Object.hasOwn(methods, action);
}
export function packetWays(s: State) {
  const r = s.adventure.road;
  if (s.realm || r.stage !== "market" || !r.commission || r.map || s.shortLoops.work) return [];
  const seen = s.qiJourney.traces;
  const available: PacketMove[] = [];
  if (seen?.includes("wakeShard") && seen.includes("scaleDew")) available.push("partWater");
  if (seen?.includes("splitCone") && seen.includes("basketPin")) available.push("freeShoots");
  if (seen?.includes("seedShell") && s.adventure.rescueChoice === "roots") available.push("nurseRoots");
  return available;
}
export function packetMethod(action: PacketMove) {
  return methods[action];
}
