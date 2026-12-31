import { peerRealm } from "./peer-realm";
import { peiHere } from "./peers";
import { roadPeople } from "../presentation/volume-people";
import { suAttire } from "../presentation/su-attire";
import { foundationCompanionArt } from "../foundation-journey/companion-art";
import type { State } from "../world";

// Keep the facing with the artwork so a change of clothes cannot turn a
// speaker away from the scene. The witness at the forge faces the smith.
function figure(src: string, mirror = false) {
  return { src, mirror };
}
function sprite(key: string) {
  return `/art/peer-realms/${key}.webp`;
}
function portrait(key: string) {
  return figure(sprite(key));
}

export function suFigure(s: State) {
  const v = s.second!;
  if (s.high) {
    const { scene, duel, passage } = s.high;
    if (scene === "vow") return figure(suAttire.ceremony);
    const nascent = peerRealm(s, "苏婉宁") === "元婴";
    if (scene === "promise" && s.high.bond === "su")
      return portrait(nascent ? "su-nascent-tea" : "su-golden-tea");
    if (nascent) {
      if (duel || (passage?.wife === "su" && passage.step === 1))
        return portrait("su-nascent-ready");
      if (
        [
          "crossing",
          "otherGate",
          "fourth",
          "truthSky",
          "emerge",
          "moon",
          "mirror",
          "echo",
          "rescue",
        ].includes(scene)
      )
        return portrait("su-nascent-brush");
      return portrait("su-nascent");
    }
    if (duel || ["rescue", "fourth", "lotusDuel"].includes(scene))
      return portrait("su-golden-ready");
    return portrait("su-golden");
  }
  switch (v.scene) {
    case "ceremony":
      return { src: suAttire.ceremony, mirror: false };
    case "letter":
    case "heart":
    case "medicine":
    case "award":
      return { src: suAttire.jade, mirror: false };
    case "shoreMap":
      return peerRealm(s, "苏婉宁") === "金丹"
        ? portrait("su-golden")
        : figure(suAttire.tide);
    case "threshold":
    case "cliff":
    case "split":
    case "moon":
    case "pool":
    case "gift":
    case "ring":
      return { src: suAttire.tide, mirror: false };
    case "chart":
    case "invite":
      return {
        src: v.flags.snatch
          ? "/art/companionship/shentinglan-disagree.webp"
          : "/art/foundation-journey/shentinglan-reunion.webp",
        mirror: true,
      };
    default:
      return {
        src: foundationCompanionArt(
          s,
          v.scene === "ferry" || v.scene === "division" ? "work" : "travel",
        ),
        mirror: true,
      };
  }
}

const peopleArt: Record<string, string> = {
  ...roadPeople,
  执旗修士: "foundation-journey/frontier-mentor",
  闻岑: "foundation-journey/wen-cen-return-v1",
  顾沧遥: "conclave/gu-cangyao-v1",
  俞枭: "peer-realms/xiao-foundation-broken",
  青衣人: "sect-contest/wen-xu-v1",
  阿满: "lizhao/aman",
  韩砺舟: "review-fixes/han-lizhou",
  阮芷: "shadow-trail/ruan-zhi",
  纪闻霜: "conclave/ji-wenshuang-v1",
  叶问苓: "conclave/ye-wenling-v1",
  阙行舟: "nascent-journey/que-xingzhou",
  沈渡虚: "nascent-journey/sluice-master",
  陆迟: "characters/luchi",
  卢雁回: "scene-people/lu-yanhui-standing-v1",
  段厉: "characters/raider",
  许照岚: "scene-people/xu-zhaolan-standing-v1",
  陆怀真: "review-fixes/duty-envoy",
  继任掌门: "review-fixes/hengxuan-envoy-v1",
  温蘅: "characters/wenheng",
  季衡: "initiation/jiheng-standing",
  郁青: "characters/yuqing",
  郁晚舟: "foundation-journey/healer-sister",
  贺崇: "secret-pact/he-chong-field-v1",
  叶照: "secret-pact/ye-zhao-field-v1",
  罗砺: "peer-realms/luo-foundation",
  祝庭: "review-fixes/chengyuan-envoy-v1",
  柳知微: "scene-people/cen-ji-standing-v1",
};
const leftFacing = new Set([
  ...Object.values(roadPeople),
  peopleArt.青衣人,
  peopleArt.罗砺,
  peopleArt.祝庭,
  peopleArt.季衡,
  peopleArt.阙行舟,
  peopleArt.纪闻霜,
  peopleArt.阮芷,
  peopleArt.韩砺舟,
  peopleArt.阿满,
]);

export function sceneFigure(s: State, name: string) {
  if (name === "苏婉宁") return suFigure(s);
  const h = s.high;
  // The first bout can straddle the end of Pei's dated visit. Keep the
  // costume that he entered in, including when loading mid-bout.
  if (
    name === "裴逐风" && !h && s.second &&
    (s.second.duel?.foe === "pei" || peiHere(s))
  )
    return figure("/art/arena-peers/pei-foundation-idle.webp");
  // At the forge Yu Xiao stands between the player and the smith on his right.
  if (name === "俞枭" && !h && s.second?.scene === "forge") {
    const senior = peerArt(s, name);
    return figure(senior ?? "/art/" + peopleArt.俞枭 + ".webp", !!senior);
  }
  let pose: PeerPose = "talk";
  if (name === "秦照晚") {
    if (h?.scene === "surrender") return portrait("qin-surrender");
    const drawn = h
      ? h.duel ||
        h.passage ||
        ["duel", "ambush", "lightning", "otherGate"].includes(h.scene)
      : s.second?.duel || s.second?.scene === "fire";
    if (drawn) pose = "ready";
  }
  if (name === "贺崇") {
    if (!h && (s.second?.duel?.foe === "he" || s.second?.duel?.foe === "final"))
      return figure("/art/secret-pact/he-chong-combat.webp", true);
    if (
      h?.duel ||
      (h?.scene === "oldCourt" &&
        h.marks.includes("taughtLamp") &&
        peerRealm(s, name) === "元婴")
    )
      pose = "ready";
  }
  if (name === "阮芷" && (h?.duel || h?.scene === "reckoning")) pose = "ready";
  const art = peerArt(s, name, pose);
  if (art) return figure(art);
  const key = peopleArt[name];
  if (key) return figure("/art/" + key + ".webp", !leftFacing.has(key));
}

function armed(who: "qin" | "he" | "ruan", nascent: boolean, drawn: boolean) {
  return sprite(
    who + (nascent ? "-nascent" : "-golden") + (drawn ? "-ready" : ""),
  );
}

export type PeerPose = "talk" | "ready" | "tea" | "brush";
export function peerArt(s: State, name: string, pose: PeerPose = "talk") {
  const realm = peerRealm(s, name);
  const nascent = realm === "元婴";
  const senior = nascent || realm === "金丹";
  switch (name) {
    case "苏婉宁":
      if (!senior) return;
      return sprite(
        "su-" +
          (nascent ? "nascent" : "golden") +
          (pose === "talk" || (!nascent && pose === "brush") ? "" : "-" + pose),
      );
    case "秦照晚":
      return senior
        ? armed("qin", nascent, pose === "ready")
        : sprite(pose === "ready" ? "qin-foundation-ready" : "qin-foundation");
    case "贺崇":
    case "阮芷":
      if (!senior) return;
      return armed(
        name === "贺崇" ? "he" : "ruan",
        nascent,
        pose === "ready",
      );
    case "顾沧遥":
      if (realm === "金丹") return sprite("gu-golden");
      if (nascent) return sprite("gu-nascent");
      break;
    case "叶问苓":
      if (realm === "金丹") return sprite("ye-golden");
      break;
    case "纪闻霜":
      if (nascent) return sprite("ji-nascent");
      break;
    case "沈渡虚":
      if (nascent) return sprite("shen-nascent");
      break;
    case "阙行舟":
      if (nascent) return sprite("que-nascent");
      break;
    case "温蘅":
      if (realm === "金丹") return sprite("wen-golden");
      break;
    case "俞枭":
      if (realm === "金丹") return sprite("xiao-golden");
      break;
    case "陆迟":
      if (realm === "筑基") return sprite("lu-foundation");
      break;
    case "郁青":
      if (realm === "筑基") return sprite("yu-foundation");
      break;
    case "郁晚舟":
      if (realm === "筑基") return sprite("wan-foundation");
      break;
  }
}
