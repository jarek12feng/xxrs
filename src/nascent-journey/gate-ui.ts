import { gateScene, ridgeSkiffRecord, ridgeSkiffTell } from "./gate";
import { worksTerms } from "./works-state";
import type { NascentJourney } from "./state";
import type { NascentJourneyMove } from "./rules";

/** The quay leads to the actual site, even if the player never pursued its earlier optional story. */
export function gateRoad(j: NascentJourney): { label: string; moves: NascentJourneyMove[]; visitCopy?: [string, string] } | null {
  const g = j.gate, w = j.works;
  if (!g.opened) return null;
  if (g.response === "brake" && !g.backup) return {
    label: "循碑影寻副刻", moves: ["flySteles"],
    visitCopy: ["赴碑林补拓副刻", "按封闸簿中的编号去找外碑，补回石叶遮住的末行。"],
  };
  if (g.response !== "none" && !g.solved && !g.veinRead)
    return j.voyage.bank === "ridge"
      ? { label: "断潮山支流", moves: ["flyValley"],
          visitCopy: ["赴断潮山测根泉", "沿支流到药谷，从活根下取得半开闸后的压痕。"] }
      : { label: "药乡支流", moves: ["visitOrchard"],
          visitCopy: ["赴旧梨园测根井", "沿药乡支流进梨园，在老梨树下比对开闸前后的根井压痕。"] };
  if (w.plan !== "none" && w.installed < worksTerms(w.plan).months) return null;
  if (w.paid && w.plan === "lamp") return {
    label: "药乡灯脉工地", moves: ["visitOrchard"],
    visitCopy: w.complete
      ? ["回梨园灯脉工地", "看看先前接好的两道支脉。"]
      : ["赴梨园试接细脉灯", "到旧梨园的引脉总阀试水，辨明两盏细脉灯的失水次序。"],
  };
  if (w.paid && w.plan === "beacon") return {label:"回星墟标阵",moves:["flyFurnace"]};
  return null;
}

export function gateFieldDescription(j: NascentJourney): string {
  const {gate:g,works:w} = j;
  const pressure = gateScene(j);
  if (j.location === "gate") {
    if (!g.opened) return "古渡潮尺和接舟岸的水签都在手里。青铜闸盘下，近岸渡灯与山那边的灯带还在同时燃着。";
    if (g.ridgeSkiff === "drifting") return ridgeSkiffTell(j);
    if (g.response === "none") return "闸轮刚越过半齿。两岸的灯起了变化，门下小舟正横转，第三条窄水汊里掀起了白浪。";
    if (g.solved) return "两岸的水签压在旧图边。最细的那条支脉正承受门缝转出去的灵压，图上三处能着手改造。";
    return ridgeSkiffRecord(j)+"闸侧旧录里有前人留的枯水线。沿三条水路亲自查过，才能分清灭灯处和真正受压处。";
  }
  if (!g.opened) return "";
  if (j.location === "ferry") return g.solved && !w.complete ? "石埠上摆着灯脉、双闸、远标三张样图。到料棚问问试做要花多少钱、多少时日。" : pressure.near;
  if (j.location === "trialBank") return pressure.far+ridgeSkiffRecord(j);
  if (g.response === "brake" && !g.backup && j.location === "steles") return "外碑下沿留着封闸前另刻的一行旧水线，正好补足主录上被磨掉的一处。";
  if (j.location === (j.voyage.bank === "ridge" ? "valley" : "orchard")) return pressure.vein;
  return "";
}

export function gateGoal(j:NascentJourney) {
  const g = j.gate;
  if (j.growth.cultivation < 1200 || !j.voyage.returned) return "";
  if (!g.opened) return "古渡试航石埠望得见旧界闸。带上两岸水签，可试着将天门绞开半扇。";
  if (g.ridgeSkiff === "drifting") return ridgeSkiffTell(j);
  if (g.response === "none") return "半闸已开。门下有船、堤岸有灯，闸轮也仍在你手边。";
  if (!g.solved) return "古渡、接舟岸和支汊的水痕各不相同。带上守闸旧录，到旧界闸比对三处水痕，查清灵压落在何处。";
  return j.growth.cultivation >= 1800 ? "你已迈出归一的第一步。古渡还留着上回试过的样图。" : "";

}
