import type { NascentJourney } from "./state";
import { firstLampEnd } from "./works-rules";

export type ProjectAnchor = "near" | "far" | "mirror";
export const projectGlareLabel = "直追门心的强光";

export function projectAnchor(j:NascentJourney):ProjectAnchor | undefined {
  if (j.works.plan === "lamp") return firstLampEnd(j);
  if (j.works.plan === "beacon") return "mirror";
}

export function hasKeepers(j:NascentJourney) {
  return j.pilgrimage.first && j.pilgrimage.second;
}

export function anchorSigns(mark:ProjectAnchor) {
  if (mark === "mirror") return "碑阴那道半寸错刻落在星盘左边。门石这面的字全是反的。遮住主星，两颗暗星分在针尖左右，只有右边那颗还映着炉灰。";
  const dry = mark === "near" ? "近渠" : "远渠";
  const wet = mark === "near" ? "远渠" : "近渠";
  return wet+"的灯花还在爆响，"+dry+"已露出一寸白根。两股界流从脚边分开，末畦的水线尚未爬过碑脚。";
}

export function anchorAction(mark:ProjectAnchor, reverse:boolean) {
  if (mark === "mirror") return reverse ? "从图背向右拨半寸" : "依原图向左拨半寸";
  return reverse ? "引第一股水入近渠" : "引第一股水入远渠";
}

export function projectAnchorMisstep(mark: ProjectAnchor, choice: "anchorReverse" | "anchorWait" | "anchorGlare") {
  if(mark==="mirror") return choice==="anchorGlare"
    ? "门心的强光随你转头滑开。针尖刺破一层星影，底下只有冰凉的图纸。"
    : "你照着原图往左拨，门石上的背刻却是反的。针尖进了没有炉灰的那颗星，纸上的亮点顿时散了。";
  if(choice==="anchorGlare") return "门心的灯影一晃就碎。你追光松了标，近远两渠都还没有接上根须。";
  const wet=mark==="near" ? "远渠" : "近渠";
  const dry=mark==="near" ? "近渠" : "远渠";
  return `头一股水顺${wet}走了，灯花下只添了一层水。${dry}先露出来的白根仍干着，标尖落在根旁的干泥里。`;
}

export function rescueDetails(mark:ProjectAnchor) {
  return mark === "mirror"
    ? {label:"把归图原页钉在门背",detail:"守图人从石龛取出归图。原页留下能帮你定住天门，此后独行客得等她领路。"}
    : {label:"请两岸开苗圃的蓄水口",detail:"梨园和药庄各守一块分水板。放掉苗圃这茬水可以托回你的根标，末田的老药能保住，育的新苗要重种。"};
}

export function projectRescued(j:NascentJourney) {
  const mark=j.ending.snapshot?.projectAnchor, round=j.ending.rounds[2];
  if (!mark || !round || round.operation!==75) return false;
  const correct=mark==="far" ? "anchorWait" : "anchorReverse";
  return round.choice!==correct;
}

function beaconAfterword(j: NascentJourney) {
  if (!projectRescued(j))
    return "守图人把原图摊开。独行客从袖里抽出一张纸：「我自己拓。多走几趟，往后也好替人领路。」第二日，他带着自己拓的图过了闸。";
  if (j.ending.outcome === "ascend" && j.ending.legacy.gift === "star")
    return "原图还钉在天门。守图人依信匣里的双标补了一张：「让你久等了，新图晾干了。」独行客接过图：「我自己去一趟，回来还放这儿。」次日，他凭新图过了闸。";
  return "石龛里空着原图的位置。守图人走到廊下：「等久了吧？里头风小些。」独行客收起空纸：「我只认得来时的路。劳道友领我一段。」她一程程领他过闸。";
}

export function projectAfterword(j:NascentJourney) {
  const e=j.ending, mark=e.snapshot?.projectAnchor;
  if (!mark || !e.legacy.witnessed) return "";

  if (!hasKeepers(j)) return "";
  if (mark === "mirror" && (e.outcome === "teach" || e.outcome === "ascend")) return beaconAfterword(j);
  if (e.outcome==="teach") {
    if (projectRescued(j)) return "末田的老药活了下来，干掉的那床幼苗却要来春再种。";
    return "药农在卷边拓下两片叶子，一片出自末田，一片出自今春的苗床。";
  }
  if (e.outcome!=="ascend") return "";
  if (!projectRescued(j)) return "回札里夹了一片新叶。末田的老药和这一茬幼苗都喝到了水。";
  return e.legacy.gift==="root" ? "末田的老药保住了，苗床那一茬已经干死。药农把寄来的根须分栽进空床，在木牌上另记了播期。" : "末田的老药保住了。值水人随信捎来一张田图，苗床那一格仍空着，等来春再种。";
}
