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

export function rescueDetails(mark:ProjectAnchor) {
  return mark === "mirror"
    ? {label:"把归图原页钉在门背",detail:"测路人捧起石龛里的原图。钉住它，你能过门，下一名独行客却得等人领路。"}
    : {label:"请两岸开苗圃的蓄水口",detail:"梨园和药庄各守一块分水板。放掉苗圃这茬水可以托回你的根标，末田的老药能保住，育的新苗要重种。"};
}

export function projectRescued(j:NascentJourney) {
  const mark=j.ending.snapshot?.projectAnchor, round=j.ending.rounds[2];
  if (!mark || !round || round.operation!==75) return false;
  const correct=mark==="far" ? "anchorWait" : "anchorReverse";
  return round.choice!==correct;
}

export function projectAfterword(j:NascentJourney) {
  const e=j.ending, mark=e.snapshot?.projectAnchor;
  if (!mark || !e.legacy.witnessed) return "";

  if (!hasKeepers(j)) return "";
  if (e.outcome==="teach") {
    if (projectRescued(j)) return mark==="mirror" ? "那页原图还钉在门背，守图人得领着独行客过闸。" : "末田的老药活了下来，干掉的那床幼苗却要来春再种。";
    return mark==="mirror" ? "守图人把原图摊在石龛里，来借图的人仍能自行过闸。" : "药农在卷边拓下两片叶子，一片出自末田，一片出自今春的苗床。";
  }
  if (e.outcome!=="ascend") return "";
  if (mark==="mirror") {
    if (!projectRescued(j)) return "测路人把归图放回石龛。第二天，一名独行客带着自己拓的图过了闸。";
    return e.legacy.gift==="star" ? "原图仍钉在天门。守图人照回匣里的双标重拓一张，独行客等到新图晾干，终于能自己过闸。" : "石龛里空着原图的位置。测路人收起信，把等在门外的独行客一程程领回去。";
  }
  if (!projectRescued(j)) return "回札里夹了一片新叶。末田的老药和这一茬幼苗都喝到了水。";
  return e.legacy.gift==="root" ? "末田的老药保住了，苗床那一茬已经干死。药农把寄来的根须分栽进空床，在木牌上另记了播期。" : "末田的老药保住了。值水人随信捎来一张田图，苗床那一格仍空着，等来春再种。";
}
