import type { State } from "../world";
import { married, properCause } from "./record";

export function northernFate(s: State) {
  if (!married(s)) return;
  const cause = properCause(s);
  if (cause === "pact") return; // The signed life-and-death pact retains its own outcome.
  if (cause === "defend")
    return {
      title: "断桩上的两道痕",
      line: "北台先引雷过界，你以护阵反震，贺崇身亡。",
      body: "我是阮芷。师父先转动外桩。你那道护光起时，他的雷纹已经越过界绳。我去扶他，他的手已经凉了。值夜的两人都在，原簿还在我这里。",
    };
  if (cause === "betray")
    return {
      title: "空手下台",
      line: "贺崇已撤印，你仍引雷追过界绳，取了他的性命。",
      body: "师父下台时双手都是空的。你越界的那道雷，打穿了他背后的船帆。我已在公簿上署名。那片帆和撤印的时记，我都会带回宗里。",
    };
  if (
    s.conclave.rival?.answer === "witness" ||
    s.conclave.bell?.choice === "join" ||
    s.ties?.clash === "mercy"
  )
    return {
      ascendedBy: "pair" as const,
      title: "双舟过潮",
      line: "苏婉宁在北台换了三回缆，接贺崇结婴归来。",
      body: "第三道雷偏向北岸，师娘把两条船的缆绳接成了环。师父循着环上的潮痕收势。我上船时，两个人正为谁去补那两面破帆掷铜钱。",
    };
  // Without reconciliation the shared boat can still give him a way off the platform.
  if (s.ties?.voyage?.gift === "sendBoat")
    return {
      title: "那条旧船",
      line: "贺崇退劫，苏婉宁用当年那条船接他归岸。",
      body: "师父撑到第二道雷，手便抖了。师娘把船靠在桩下，船头还留着你当年的刻记。这一回他自己松了手。两人回去教孩子量水了。",
    };
}
