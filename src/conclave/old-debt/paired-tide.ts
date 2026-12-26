import type { State } from "../../world";
import { peiPath } from "../../arena/pei-path";

// Keep the pair that actually reached the outer hall. Leaving the vault can
// advance the calendar, but must never reinterpret a bank or a settled claim.
export function tidePartner(s: State) {
  const rival = s.conclave.rival;
  if (!rival || !s.social?.arena?.races?.bridge || !Array.isArray(s.correspondence?.letters)) return;
  const path = peiPath(s, rival.arrived);
  if (path?.stage === "golden") return path.bridge;
}

// The old arrangement of the ropes survives the man who laid them.
export function presentTidePartner(s: State) {
  const bridge = tidePartner(s);
  return bridge && peiPath(s)?.stage === "golden" ? bridge : undefined;
}

export function pairedReceipt(s: State, outcome: "won" | "shared" | "passed" | "lost" | undefined) {
  const bridge = presentTidePartner(s);
  if (!bridge) return;
  switch (outcome) {
    case "won":
      return bridge === "player"
        ? "你从空隙送出铜符，贺崇攥住的只剩一截空缆。裴逐风收起余缆，一道细痕在石槽尽头亮了起来。"
        : "你趁裴逐风让出外道，将铜符从槽里抽走。贺崇左手一抖，收回空缆，另一头已系上药船。";
    case "lost":
      if (!s.conclave.rival?.claim) return "你手里只剩一截空缆。裴逐风脚跟一沉，另一头的铜符已滑进贺崇掌心。";
      return bridge === "player"
        ? "铜符撞在封死的槽口。贺崇借浪收缆，裴逐风将绳头贴着石缝走完了后半式。"
        : "铜符撞上石壁，回浪打湿你的衣襟。裴逐风封住外沿，贺崇一把收回铜符。";
    case "passed":
      return "贺崇取走分潮符。裴逐风将外缆拨到一旁，给你让出上石阶的路。";
    case "shared":
      return "裴逐风把外缆让开。你拓下阳纹，贺崇留下阴纹，用左手写下分取数目。" +
        (s.secretPact.aggressor === "player" ? "「这回，倒肯等我写完了。」" : "「上回若肯等叶照写完，也不至于……你收好。」");
    default:
      return bridge === "player"
        ? "你扯住实缆。贺崇翻腕扣住铜环，裴逐风已踩住槽边的外缆。"
        : "你从裴逐风脚下抽出实缆。贺崇左手一扣，铜符滑进了两船之间的石槽。";
  }
}

export function pairedTrace(bridge: "player" | "peer", atCords: boolean, lamp: boolean, sink: boolean) {
  if (atCords) {
    const first = bridge === "peer" ? "裴逐风一脚踏过两缆，贺崇趁势换手。" : "贺崇将铜符沉入水，裴逐风背着手，紧盯石槽。";
    return first + (lamp ? "水纹散了，灯下的红缆吃进水里，铜屑沿缆滚落。" : "灯下红缆飘起，铜屑却在水里的细纹上逆流而行。");
  }
  const second = bridge === "player" ? "裴逐风踩住缆头，双手往上一提，贺崇反扣铜环，符身翻了个面。" : "裴逐风退开半步，贺崇独自绷住铜环。";
  return second + (sink ? "符背抵死上沿，下方空出一道窄缝。" : "铜符紧贴槽底，上沿露出一道缺口。");
}
