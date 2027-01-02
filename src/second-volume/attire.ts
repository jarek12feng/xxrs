import { hasAct } from "../household/record";
import { peerRealm } from "./peer-realm";
import { peiHere } from "./peers";
import { roadPeople } from "../presentation/volume-people";
import { suAttire } from "../presentation/su-attire";
import { foundationCompanionArt } from "../foundation-journey/companion-art";
import { snowPouchAge } from "../foundation-journey/snow-reunion";
import type { State } from "../world";

// Keep the facing with the artwork so a change of clothes cannot turn a
// speaker away from the scene. The witness at the forge faces the smith.
export type FieldMotion = "unfold" | "trace";
type Figure = { src: string; mirror: boolean; motion?: FieldMotion; tending?: "pulse" | "sew" };

// Letters travel without their authors. An in-person exchange shows the
// person who took the offer, independently of the interrupted chapter.
const appointments: Record<string, string> = {
  "favor-he": "贺崇", hePass: "贺崇",
  "favor-qin": "秦照晚", borrowQin: "秦照晚", repayQin: "秦照晚",
  yieldFire: "秦照晚", reserveGem: "秦照晚", giftHorn: "秦照晚",
  "favor-su": "苏婉宁", supportSu: "苏婉宁", pairPractice: "苏婉宁", soloPractice: "苏婉宁",
  "favor-ruan": "阮芷",
};
export function appointment(action = "") {
  const lot = /^(?:share|take|yield)-(sand|bud|fire|gem)$/.exec(action)?.[1];
  const actor = lot ? lot === "gem" ? "阮芷" : lot === "bud" ? "苏婉宁" : "秦照晚"
    : appointments[action] ?? "";
  const place = lot ? "market-hall" : actor === "秦照晚" ? "forge-terrace"
    : actor === "苏婉宁" ? "ferry" : action === "openBook" ? "tingsong-empty-v1" : "roadside-pavilion";
  return { actor, place };
}
function figure(src: string, mirror = false): Figure {
  return { src, mirror };
}
export function woundedWen(golden: boolean): Figure {
  return figure(golden ? "/art/old-friends/gold-hurt.webp" : "/art/old-friends/wen-hurt.webp");
}
function reunion(key: string, mirror = false) {
  return figure("/art/reunions/" + key + ".webp", mirror);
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
  if (v.scene !== "ceremony" && peerRealm(s, "苏婉宁") === "金丹")
    return portrait(v.duel ? "su-golden-ready" : "su-golden");
  switch (v.scene) {
    case "ceremony":
      return { src: suAttire.ceremony, mirror: false };
    case "letter":
    case "heart":
    case "medicine":
    case "award":
      return { src: suAttire.jade, mirror: false };
    case "shoreMap":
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

// Keep the still portrait available for other views, even when the field
// shows a clipped atlas. Opening the action panel never decides the outcome.
function survey(s: State, inspecting: boolean): Figure {
  const v = s.second!;
  if (!s.high && !v.duel && peerRealm(s, "苏婉宁") === "筑基") {
    if (v.scene === "threshold" && v.flags.mirror)
      return reunion("su-measure", true);
    if (v.scene === "split")
      return s.foundationJourney.cliff?.turns?.includes("rope")
        ? reunion("su-calm", true)
        : reunion("su-offer");
    if ((v.scene === "chart" || v.scene === "invite") && !v.flags.snatch)
      return { ...suFigure(s), motion: inspecting ? "trace" : "unfold" };
  }
  return suFigure(s);
}

export function sceneFigure(s: State, name: string, inspecting = false): Figure | undefined {
  if (name === "苏婉宁") return survey(s, inspecting);
  const h = s.high;
  const v = s.second;
  if(v && !v.duel && !h?.duel) {
    const story=(key:string,flip=false)=>figure("/art/old-friends/"+key+".webp",flip);
    if(name==="石角")return figure("/art/scene2d/shijiao-gardener-v1.webp");
    if(name==="采药人")return figure("/art/scene2d/family-gatherer-v1.webp");
    if(name==="掌簿人")return figure("/art/characters/market-steward.webp",true);
    if(name==="陆迟" && (v.family || h?.trip?.place==="letter" || (!h && (v.scene==="father" || v.scene==="tea")))){
      const jade = peerRealm(s,name)==="筑基";
      if(v.family==="echo" || inspecting && v.family==="garden")return story(jade?"lu-jade-sword":"lu-turn");
      if(v.family==="camp" || v.family==="address" || v.family==="reply" || !v.family && (h?.trip?.place==="letter" || s.journey.maps.sea>=2))
        return story(jade?"lu-jade-letter":v.family==="camp"?"lu-pack":inspecting?"lu-send":"lu-letter");
    }
    if(name==="温蘅"){
      const gold=peerRealm(s,name)==="金丹";
      const wen=(key:string)=>story((gold?"gold-":"wen-")+key,!gold && (key==="post"||key==="needle"||key==="sew"));
      if(!h && v.scene==="westGate") return wen(v.flags.pullRope?"rope":"book");
      if(h && !h.trip){
        if(h.scene==="needle")return wen(v.flags.oldLetter?"post":"book");
        if (h.scene === "answer") return woundedWen(gold);
        if(h.scene==="ash"){
          if (hasAct(s,"visitTutor") && !hasAct(s,"farewellTutor") && s.journey.branch === "dan") {
            const sew = hasAct(s,"returnForm") || hasAct(s,"keepForm");
            if (!gold) return sew ? wen("sew") : woundedWen(false);
            const tending = sew ? "sew" : "pulse";
            return { ...wen(tending), tending };
          }
          if(v.flags.wenCup && !inspecting) return gold?wen("tea"):wen("book");
          return wen("needle");
        }
      }
    }
  }
  if (!h && v && !v.duel) {
    if (name === "季衡" && v.scene === "westGate")
      return reunion(s.foundationJourney.won.includes("snow")
        ? "ji-bow" : inspecting ? "ji-rope" : "ji-page");
    if (name === "温蘅" && v.scene === "needle" && peerRealm(s, name) === "筑基") {
      const age = snowPouchAge(s);
      if (age !== undefined) {
        const pose = inspecting ? "loop" : v.flags.record ? "stop" : "inspect";
        return reunion((age >= 240 ? "wen-" : "young-") + pose, pose === "inspect");
      }
    }
    if (name === "贺崇" && v.scene === "outer" && s.secretPact.stage !== "none" &&
        peerRealm(s, name) === "筑基") {
      if (v.flags.lend) return reunion("he-ready", true);
      if (v.flags.alone && !v.flags.wrist && !inspecting) return reunion("he-turn", true);
      return reunion("he-wrist", true);
    }
  }
  if (name === "持帖少年") {
    const reply = h?.homeward?.child, step = h?.homeward?.path?.at(-1);
    // Catch the loose map, then point out the two journeys on the stone.
    // The earlier reflection in the water belongs to the player.
    const pose = step === "boyPack:riverMap" ? "reach"
      : step === "boyGap:spring" || step === "boyTurn:spring" ? "kneel"
      : step === "boyChart:own" ? "write"
      : step === "boyFold:own" || step?.endsWith(":stamp") ? "wait"
      : reply === "leaveSpace" || reply === "writeBack" ? "write" : "wait";
    return figure("/art/nascent-journey/stay-apprentice-" + pose + ".webp", true);
  }
  if (name === "裴逐风" && h?.duel?.source === "fordPei" && peerRealm(s, name) === "金丹")
    return figure("/art/arena-peers/pei-golden-step.webp");
  // The first bout can straddle the end of Pei's dated visit. Keep the
  // costume that he entered in, including when loading mid-bout.
  if (
    name === "裴逐风" && !h && s.second &&
    (s.second.duel?.foe === "pei" || peiHere(s))
  )
    return figure(s.second.duel?.foe === "pei"
      ? "/art/arena-peers/pei-foundation-step.webp"
      : s.second.scene === "fourth"
        ? "/art/arena-peers/pei-foundation-talk.webp"
        : "/art/arena-peers/pei-foundation-idle.webp");
  // At the forge Yu Xiao stands between the player and the smith on his right.
  if (name === "俞枭" && !h && s.second?.scene === "forge") {
    const senior = peerArt(s, name);
    return figure(senior ?? "/art/" + peopleArt.俞枭 + ".webp", !!senior);
  }
  let pose: PeerPose = "talk";
  if (name === "秦照晚") {
    if (h?.scene === "surrender") return portrait("qin-surrender");
    // The old forge and cup poses predate her three distinct sets of robes.
    // Keep the same rank when she draws the saber or puts it away.
    const drawn = h
      ? h.duel ||
        h.passage ||
        ["duel", "ambush", "lightning", "otherGate"].includes(h.scene)
      : s.second?.duel || s.second?.scene === "fire";
    if (drawn) pose = "ready";
  }
  if (name === "贺崇") {
    const earlyDuel = !h && (s.second?.duel?.foe === "he" || s.second?.duel?.foe === "final");
    if (earlyDuel && peerRealm(s, name) === "筑基")
      return figure("/art/secret-pact/he-chong-combat.webp", true);
    if (
      earlyDuel || h?.duel ||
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
  return peerArtAt(peerRealm(s, name),name,pose);
}

// Recalled encounters are dressed at the recorded rank, not today's.
export function peerArtAt(realm: ReturnType<typeof peerRealm>, name:string, pose:PeerPose) {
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
