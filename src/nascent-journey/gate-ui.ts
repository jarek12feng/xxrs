import { gateScene, ridgeSkiffRecord, ridgeSkiffTell } from "./gate";
import type { NascentJourney } from "./state";
import type { NascentJourneyMove } from "./rules";

/** The quay leads to the actual site, even if the player never pursued its earlier optional story. */
export function gateRoad(j: NascentJourney): { label: string; moves: NascentJourneyMove[] } | null {
  const g = j.gate, w = j.works;
  if (!g.opened) return null;
  if (g.response === "brake" && !g.backup) return {label:"循碑影寻副刻", moves:["flySteles"]};
  if (g.response !== "none" && !g.solved && !g.veinRead)
    return j.voyage.bank === "ridge" ? {label:"断潮山支流",moves:["flyValley"]} : {label:"药乡支流",moves:["visitOrchard"]};
  if (w.paid && w.plan === "lamp") return {label:"药乡灯脉工地",moves:["visitOrchard"]};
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
  if (j.location === "ferry") return g.solved && !w.complete ? "三家在石埠留下灯脉、双闸、远标三份工图。到料棚可看本次小试所需的钱与工期。" : pressure.near;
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
  if (!g.solved) return "古渡、接舟岸和一条支汊留下不同水痕。带上守闸旧录与现场读数，到闸前查清灵压去向。";
  return j.growth.cultivation >= 1800 ? "元婴后期已进入归一准备，工程的小试记录仍在。" : "";

}
