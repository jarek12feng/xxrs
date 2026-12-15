import {awardNascentInsight} from "./growth";
import type { NascentJourney } from "./state";

type Furnace = NascentJourney["furnace"];

export function furnaceReading(f: Furnace) {
  return f.fixed
    ? "靠岩壁的铜唇上，一滴铜液拖出了长长的亮尾。帆影那头只剩一层黑壳。"
    : "铜液沿低处的铜唇聚成一滴，底下映着白帆。靠岩壁的一沿已经发乌。";
}

export function probeFurnace(f: Furnace) {
  f.reading = true;
  f.seam = f.fixed ? "mountain" : "sea";
}

export function wedgeFurnace(f: Furnace) {
  const recovering = f.dispersed;
  f.fixed = true;
  f.dispersed = false;
  if (f.reading) probeFurnace(f);
  const footing = recovering
    ? "你把返识绳绕过楔头，花一月将散念牵回。桥身稳住了，刚才还在滴铜的那一沿却已经冷了。"
    : "楔石吃住炉重，桥索不再颤。炉盘抬起半寸，盘后一滴熔铜滚过了另一道槽。";
  return f.reading ? footing + furnaceReading(f) : footing;
}

export function turnFurnace(f: Furnace, side: "sea" | "mountain", quePresent=true) {
  const rushed = !f.reading;
  if (rushed) probeFurnace(f); // The turn sends the spirit behind the moving plate.
  if (side !== f.seam) {
    f.dispersed = true;
    return "外盘撞在冷硬的铜唇上，一星余火也没接住。逆风把盘背的神念扯散，返识绳猛地绷紧。"
      + (f.fixed ? "楔石仍撑着桥。" : "桥头的楔石就在绳边。");
  }
  f.turned = true;
  return (rushed ? "你直接转盘，神念随外盘探到背面，恰好接住下坠的熔铜。" : "本体把外盘送到亮痕下，盘背的神念看着那滴铜液穿过三层炉孔。")
    + (f.fixed ? "楔石稳稳托住桥身。" : "炉火已经相接，脚下桥索却还在抽紧。")
    + (quePresent ? "阙行舟将半张炉图压在石上，转身等你过去。" : "半张旧炉图压在石上。图角那枚药瓶只剩封蜡。");
}

export function furnaceOutcome(f: Furnace) {
  if (f.outcome === "none") return "";
  const trace = f.outcome === "shared" ? "两道余火已经分炉。半幅炉图上留着并流的刻线，悬桥仍通。"
    : f.outcome === "rubbing" ? "盘底熔纹已拓成引锋符拓。外桥仍通，刻纹台还在对面。"
      : f.bridgeBroken ? "残刃已淬出斩纹。外侧炉桥坠入云海，刻纹台断了通路，折返古渡多绕一月。"
        : "残刃已淬出斩纹。楔石仍托住外桥，可以过桥换纹。";
  return trace + (f.recalled ? "天炉亲证已收入行卷。" : "神念还在盘背，待循绳收回。");
}

export function recallFurnace(j:NascentJourney) {
  const f=j.furnace;
  if(f.recalled || f.outcome==="none")return "";
  f.recalled = true;
  const previous = j.growth.cultivation;
  awardNascentInsight(j.growth,180);
  if (previous === 2400) return "你循返识绳带回了云外炉纹。婴元已圆满，这份新实证收入行录。";
  const gain = j.growth.cultivation - previous;
  return "炉下的神念循返识绳收回，你能亲自复演刚才的熔纹。云外天炉首次实证，参悟180。"
    + (gain < 180 ? `本次入修为${gain}，余下${180 - gain}存作待炼心得。` : "180已入元婴修为。")
    + (j.growth.cultivation < 600 ? "可回古渡静室修行至599，收功晋阶。" : "试航时遇上回流，可把两地学来的本事合在一处用。");
}
