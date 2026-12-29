import { peerRealm } from "./peer-realm";
import { suAttire } from "../presentation/su-attire";
import { foundationCompanionArt } from "../foundation-journey/companion-art";
import type { State } from "../world";

// All new cutouts face left, towards the player. Keep the facing with the
// artwork so a change of clothes cannot turn a speaker away from the scene.
function figure(src: string, mirror = false) {
  return { src, mirror };
}
function portrait(key: string) {
  return figure(`/art/peer-realms/${key}.webp`);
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
  闻岑: "foundation-journey/wen-cen-return-v1",
  顾沧遥: "conclave/gu-cangyao-v1",
  俞枭: "characters/raider",
  青衣人: "scene-people/cen-ji-standing-v1",
  阿满: "lizhao/aman",
  韩砺舟: "review-fixes/han-lizhou",
  阮芷: "shadow-trail/ruan-zhi",
  纪闻霜: "conclave/ji-wenshuang-v1",
  叶问苓: "conclave/ye-wenling-v1",
  阙行舟: "nascent-journey/que-xingzhou",
  沈渡虚: "nascent-journey/sluice-master",
  陆迟: "characters/luchi",
  巩砚: "characters/gongyan",
  卢雁回: "scene-people/lu-yanhui-standing-v1",
  段厉: "characters/raider",
  许照岚: "scene-people/xu-zhaolan-standing-v1",
  温蘅: "characters/wenheng",
  季衡: "initiation/jiheng-standing",
  郁青: "characters/yuqing",
  郁晚舟: "foundation-journey/healer-sister",
  贺崇: "secret-pact/he-chong-field-v1",
  叶照: "secret-pact/ye-zhao-field-v1",
  裴逐风: "characters/peizhufeng",
  罗砺: "foundation-journey/rank-luoli",
  祝庭: "foundation-journey/ferry-guard",
  严策: "foundation-journey/ferry-guard",
  柳知微: "scene-people/lizhao-apothecary-v1",
};

export function sceneFigure(s: State, name: string) {
  if (name === "苏婉宁") return suFigure(s);
  const h = s.high;
  const realm = peerRealm(s, name);
  const nascent = realm === "元婴";
  switch (name) {
    case "秦照晚": {
      if (h?.scene === "surrender") return portrait("qin-surrender");
      const drawn = h
        ? !!h.duel ||
          !!h.passage ||
          ["duel", "ambush", "lightning", "otherGate"].includes(h.scene)
        : !!s.second?.duel || s.second?.scene === "fire";
      if (realm === "筑基")
        return figure(
          drawn ? "/art/qin-zhaowan/saber.png" : "/art/qin-zhaowan/forge.png",
        );
      return armed("qin", nascent, drawn);
    }
    case "贺崇":
      if (h) {
        const relight =
          h.scene === "oldCourt" && nascent && h.marks.includes("taughtLamp");
        return armed("he", nascent, !!h.duel || relight);
      }
      if (s.second?.duel?.foe === "he" || s.second?.duel?.foe === "final")
        return figure("/art/secret-pact/he-chong-combat.webp", true);
      break;
    case "阮芷":
      if (h) return armed("ruan", nascent, !!h.duel || h.scene === "reckoning");
      break;
    case "顾沧遥":
      if (realm === "金丹") return portrait("gu-golden");
      if (nascent) return portrait("gu-nascent");
      break;
    case "叶问苓":
      if (realm === "金丹") return portrait("ye-golden");
      break;
    case "纪闻霜":
      if (nascent) return portrait("ji-nascent");
      break;
    case "沈渡虚":
      if (nascent) return portrait("shen-nascent");
      break;
    case "阙行舟":
      if (nascent) return portrait("que-nascent");
      break;
    case "温蘅":
      if (realm === "金丹") return portrait("wen-golden");
      break;
    case "俞枭":
      if (realm === "金丹") return portrait("xiao-golden");
      break;
    case "陆迟":
      if (realm === "筑基") return portrait("lu-foundation");
      break;
    case "郁青":
      if (realm === "筑基") return portrait("yu-foundation");
      break;
    case "郁晚舟":
      if (realm === "筑基") return portrait("wan-foundation");
      break;
  }
  if (peopleArt[name])
    return figure(
      "/art/" + peopleArt[name] + ".webp",
      !["季衡", "阙行舟", "纪闻霜", "阮芷", "韩砺舟", "阿满"].includes(name),
    );
}

function armed(who: "qin" | "he" | "ruan", nascent: boolean, drawn: boolean) {
  return portrait(
    who + (nascent ? "-nascent" : "-golden") + (drawn ? "-ready" : ""),
  );
}
