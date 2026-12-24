import type { State } from "../world";
import { yuCartMemory } from "../expedition/cart-history";
import { homeMemory } from "../proof-chronicle/home-years";
import { firstRosterEnds } from "./first-roster";
import { yuArchive } from "./cultivators";

// A rubbing or a ledger can outlive its author. Describe the object only.
export function keepsake(s: State, person: string) {
  if (person === "郁青" && yuArchive(s)) {
    const cart = yuCartMemory(s);
    if (cart) return { label: "对照药车旧图", image: "route-map", text: "把青嶂那页旧图覆上尺背的拓样。"+cart.mark };
  }
  if (person === "陆迟" && s.story.choice === "gift" && s.story.luchi === "foundation")
    return { label: "翻开青石分丹簿", image: "medicine-tag",
      text: "领丹人的名字挤在一格里。上头是你的，划了一道细线。底下补的「迟」字，末笔一直伸到了格外。" };
  if (person === "季衡" && s.month >= firstRosterEnds && s.qiJourney.narrative.initiation.practice === "passed")
    return { label: "比一比绳阵桩图", image: "route-map",
      text: "沿着当年送空篓的绳路比过去，第一根桩旁空着一块。新添的两只脚印，一只朝山上，一只朝山下。" };
  if (person === "阿禾") {
    const entry = s.proofChronicle?.entries.find(e => e.fact === "returnHome" || e.fact === "leaveHome");
    const memory = entry && homeMemory(s,entry);
    if (memory) return { label: "看当年的船票", image: "medicine-tag", text: memory.sentence + memory.detail };
  }
}
