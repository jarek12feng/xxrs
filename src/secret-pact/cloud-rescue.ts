import { heChongArt, injuredWrist } from "./practice";
import { quoteSettlement } from "../economy";
import { mirrorOwner } from "../foundation-journey/moon/record";
import type { State } from "../world";
import type { SecretPact } from "./state";
import { pactSupplies, promisedSupplies } from "./values";

export type CloudHelp = "case" | "wind";

function greeting(p: SecretPact) {
  if (p.settled)
    return p.aggressor === "player"
      ? "别再提照玄了，我认那张止争约。你到底帮不帮我送药？"
      : "照玄先动手的是我。止争的字我认。今日能搭把手么？";
  if (p.aggressor === "player")
    return p.manual
      ? "你抢了玉简还不够，连崖底救命的药也要跟我争？"
      : "照玄那回你先抢，后来又收了手。这回你怎么出手？";
  if (p.aggressor === "rival")
    return p.manual
      ? "你从我剑下夺回了玉简，这笔账我记着。先把药送过去。"
      : "要讨玉简，等我上来再打。崖底还有人等着这箱药！";
  if (p.outcome === "yield")
    return p.sparred
      ? "断碑驿那记回锋，还认得么？这次得接住一整箱药。"
      : "照玄那天我说过，等这只手能提药箱……你瞧，真碰上了。";
  if (p.outcome === "exchange")
    return "在照玄咱俩还算合得来。今儿你挑，护药箱还是挡风？";
  return "你那天没取简，自己先走了。今天若肯停一步，搭把手。";
}

export function cloudRescue(s: State) {
  const p = s.secretPact;
  // The far bank, the northern tribulation and all later fates lie beyond this single crossing.
  if (
    s.status !== "alive" ||
    s.realm !== 2 ||
    s.goldenCore.farShore ||
    s.goldenStory.direction === "none" ||
    p.trial !== "complete" ||
    p.site !== "away" ||
    s.foundationJourney.location !== "home" ||
    s.outerSea.location !== "home" ||
    s.conclave.location !== "away" ||
    s.conclave.rival ||
    s.pending ||
    s.social.scene
  )
    return;
  const savedArm = s.foundationJourney.cliff?.turns?.includes("he");
  const mirror = mirrorOwner(s) === "he";
  const art = heChongArt(s);
  const lifting =
    !mirror &&
    (art
      ? art === "cord"
      : (savedArm ?? (p.outcome === "yield" || p.outcome === "retreated")));
  const sign = mirror
    ? "贺崇翻转沉月台的镜心，横风被镜光截成两股。吊索仍一寸寸往下滑。"
    : art === "wind"
      ? (injuredWrist(s) ? "贺崇换左手翻过剑背。" : "贺崇右腕一翻。") +
        "回风扣将横风分向两侧，吊索上的红结还在下滑。"
      : art === "cord"
        ? "贺崇左手使出悬鞘式，绞住了吊索。药箱不再下坠，却被横风推向岩角。"
        : lifting
          ? (savedArm
              ? "断潮崖上你托过的那条右臂，如今单手就能绞紧吊索。"
              : "他右腕一翻，松垂的吊索绷得笔直。") +
            "药箱不再往下坠，却被横风一下一下推向岩角。"
          : (savedArm === false
              ? "断潮崖上裂开的旧伤还裹着布。"
              : "他收起右腕，用左手在崖上拍下一掌。") +
            "横风撞上掌印，碎成白雾。吊索上的红结还在往下溜。";
  return {
    person: {
      id: "he-chong",
      kind: "person" as const,
      speaker: "贺崇",
      label: "贺崇",
      actor: !mirror && art === "wind" ? "/art/secret-pact/he-chong-combat.webp"
        : !mirror && art === "cord" ? "/art/reunions/he-ready.webp"
        : "/art/secret-pact/he-chong-field-v1.webp",
      x: 65,
      y: 73,
      foot: { x: 65, y: 87 },
      speech: greeting(p),
    },
    sign,
    lifting,
  };
}

export function cloudAid(s: State, move: CloudHelp) {
  if (move !== "case" && move !== "wind") return;
  const scene = cloudRescue(s);
  if (!scene) return;
  const steps = scene.lifting === (move === "wind");
  const supplies =
    steps &&
    !s.secretPact.supplies &&
    promisedSupplies(s.secretPact) &&
    !quoteSettlement(s, {}, pactSupplies).error;
  const response = steps
    ? (scene.lifting
        ? "你把横风压回岩隙，贺崇提起药箱。"
        : "你托起药箱，贺崇撑开一道风隙。") + "白雾里露出直通泊点的石阶。"
    : (scene.lifting
        ? "两股力都落在吊索上，横风把药箱掀出了崖口。"
        : "两道灵光同时截住横风，药箱却坠了下去。") +
      "贺崇纵身捞住箱耳，脚下的窄阶已没入云里。";
  const receipt =
    response +
    (steps
      ? "你与贺崇沿阶送药，把归山近道记在图上。"
      : "你们用丹元护住药箱，飞过云壁。") +
    (supplies ? deliveredSupplies : "");
  return { steps, response, supplies, receipt };
}

export const deliveredSupplies =
  "贺崇把两包回春散递过来。「照玄答应给你的，收好。」";
