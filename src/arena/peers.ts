import { cartPeriod } from "./cart-banner";
import { peiPath, raceOwner } from "./pei-path";
import { rematchForm, type RematchForm } from "./peer-rematch";
import { peerDates, withinPeerYears } from "./peer-dates";
export { withinPeerYears } from "./peer-dates";
import type { State } from "../world";
import { flagStep } from "./escort-flag";

export type Peer = "gongyan" | "peizhufeng";
type Reply = "hold" | "cross" | "wait";

interface Lesson {
  greeting: string;
  tell: string;
  answer: Reply;
  met: string;
  missed: string;
  parting: string;
}

export function returningPeers(s: State) {
  if (s.social.arena.duel || s.status !== "alive" || !withinPeerYears(s))
    return [];
  const { gong, pei } = peerDates(s);
  const peers: { id: Peer; name: string; seasoned: boolean; rematch?: RematchForm }[] = [];
  if (gong !== undefined && s.month - gong >= 6)
    peers.push({
      id: "gongyan",
      name: "巩砚",
      seasoned: s.month - gong >= 36,
      rematch: rematchForm(s, "gongyan", gong),
    });
  if (
    pei !== undefined &&
    s.month - pei >= 12 &&
    (peiPath(s)?.stage ?? "qi") === "qi"
  )
    peers.push({
      id: "peizhufeng",
      name: "裴逐风",
      seasoned: s.month - pei >= 36,
      rematch: rematchForm(s, "peizhufeng", pei),
    });
  return peers;
}

export type ReturningPeer = ReturnType<typeof returningPeers>[number];
export const replies = {
  hold: "沉肩站定",
  cross: "抢过外线",
  wait: "稍等半步",
} as const;

export function peerLesson(s: State, peer: ReturningPeer): Lesson {
  const step = flagStep(s);
  if (peer.id === "gongyan") {
    const period = cartPeriod(s);
    if (period)
      return {
        greeting: period === "passed" ? "旗交了。如今我两手空空，倒能腾出一只手来让你了。来！" : "老三催我交旗，早晚两趟，净拉着我练下坡。你瞧，我如今还得拿肩膀扛么？",
        tell: "巩砚侧身留出半边路，背在身后的手却悄悄扣住了腰带。正面一只手，五指松开。",
        answer: "cross",
        met: "你从空处抢过，巩砚搭向你腰带的手捞了个空。「比老三溜得还快！」",
        missed: "那只手绕过来，一提一带。你在原地转了半圈，正对上巩砚的笑脸。",
        parting: period === "passed" ? "听，新车队回来了。往常这个点，我才刚下坡。" : "嘘，别告诉老三。明儿他还得跟我练。",
      };
    if (peer.seasoned)
      return {
        greeting:
          "如今我带了三个新脚夫。教他们拦下坡的空车，倒叫我练出个笨法子。来，你当一回那辆车。",
        tell: "巩砚肩头纹丝不动，后脚却把石粉蹭出一道弧，掌心朝外虚托。",
        answer: "wait",
        met: "你迟了半步。巩砚双掌托空，顺势转了半圈，笑出声来。「好一辆自己会停的车！」",
        missed:
          "掌根一搭，脚下的圆弧便合拢了。你回过神来，已经站在辙外。「车越重，我越省劲。」",
        parting: "今日轮到老三赶头车。我去后坡候着，听听他会不会收缰。",
      };
    return {
      greeting:
        step === "brace"
          ? "头旗输给你，我去了车尾。倒好，成天替后车挡滚石，肩头这一下比从前快多了。"
          : step === "wheel"
            ? "我扛旗过了石坡，你又从辙外赢了我半步。这阵子我把车辙画宽了，来试试？"
            : "台上输给你，回去我就把车辙往里挪了一寸。跟车走了几趟，脚跟总算敢离地了。",
      tell: "他两手虚张，像在等你来推。话音未落，后脚跟已经抬起，碎石朝后蹦了一粒。",
      answer: "hold",
      met: "两肩一撞，你脚下的石粉没散。「还是你站得稳。换辆轻车，这一撞就推回道上了。」",
      missed:
        "你脚底一松，巩砚的肩已抵到跟前。他伸手拉住你。「车可不等人站稳了才滚。」",
      parting: "下趟得带把扫帚。回来一抖绑腿，能抖下半条石坡。",
    };
  }
  const bridge = raceOwner(s, "bridge");
  if (peer.seasoned)
    return {
      greeting:
        bridge === "peer"
          ? "那半张拓片叫风吹翻了。我照着背面走了几步，你瞧，剑穗往哪边偏？"
          : bridge === "player"
            ? "桥底那道痕，我潜下去看过了。你有全拓，替我看看这一步可走对了？"
            : "山口的风，连着吹倒了我三回。后来我索性跟着风转。你还认得我那两道影子么？",
      tell: "裴逐风往辙外一晃。两道衣影同时折返，贴地那截剑穗却还在往前疾走。",
      answer: "hold",
      met: "你没有追影。剑鞘轻轻点在你横起的手臂上。「就差一寸。连山风都险些叫我骗过去了。」",
      missed: "你刚要挪步，剑鞘已经抵在衣襟前。「衣袖跟风走，剑可未必。」",
      parting: "明日我还去山口。那第三阵风，至今没借成。",
    };
  return {
    greeting:
      step === "brace"
        ? "还记得那面头旗么？我盯着你的脚，看漏了自己的。巩砚拿石粉撒了我一靴子。"
        : step === "wheel"
          ? "上回我拿剑封你的外辙。回去跟巩砚拆招，一连七日，他都叫我先把剑收了。"
          : "输给你那天，巩砚陪我练到天黑。两个人走一条线，我总算能把脚印藏进他的了。",
    tell: "两道衣影挤进中路，石粉里叠着一行深印。外侧那道白线，从头到尾没动过。",
    answer: "cross",
    met: "你从白线外侧绕到他身后。裴逐风低头一看，笑了。「只顾着藏脚印，把路让给你了。」",
    missed:
      "你还在看那行脚印，裴逐风已从中路贴了过来。「两道影子，这回可都是真的。」",
    parting: "巩砚说押车能练下盘。明早那班车，我也去挤个位置。",
  };
}
