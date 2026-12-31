import type { State } from "../../world";
import { lives } from "../../timeline/cultivators";
import { queRemaining } from "../people-history";
import { siteProof } from "./discoveries";
import { challenges, type Answer, type Guest } from "./record";

const styles = {
  inviteJi: {
    name: "纪闻霜",
    art: "conclave/ji-wenshuang-v1",
    hp: 326,
    attack: 69,
    pattern: ["discern", "strike", "guard"],
    note: "照霜门 · 元婴。看清冰中真剑，次合抢进可多削 26。胜得截霜剑意，问闸时追击多削 12。",
    line: "请道友指一指，雪上哪一道是我的剑痕？",
    win: "纪闻霜挽了个剑花，薄冰上多了一道窄痕。「这回我看清了。该从这儿截。」你记下了截霜剑意。",
  },
  inviteGu: {
    name: "顾沧遥",
    art: "conclave/gu-cangyao-v1",
    hp: 344,
    attack: 74,
    pattern: ["guard", "strike", "discern"],
    note: "澄渊宗 · 元婴。守住回流掌，再迎空门多削 30。胜得卸潮掌法，问闸时守势减伤 14。",
    line: "我头一回碎丹，堤就塌在这儿。这一掌，劳道友替我往回送。",
    win: "两掌分开，江堤上一滴水也没有。顾沧遥握着你的手，慢慢翻过半掌。「往回送的时候，再松三分。」",
  },
  inviteQue: {
    name: "阙行舟",
    art: "nascent-journey/que-xingzhou",
    hp: 318,
    attack: 65,
    pattern: ["strike", "discern", "guard"],
    note: "散修 · 元婴。阙行舟专截重招，连用一势多受 16。胜得藏锋诀，问闸时辨影多削 14。",
    line: "你拿半招，我拿半招。谁输了，谁把藏着的那半招使完。",
    win: "「你可看清了。」阙行舟倒转刀背，刀柄里才响起第二声。你依样藏锋，桩绳应声而断。",
  },
  inviteRiser: {
    name: "古渡新魁",
    art: "hero-male/foundation-guard",
    hp: 300,
    attack: 65,
    pattern: ["guard", "discern", "strike"],
    note: "新晋元婴。对手会跟你的上一手变招。胜得覆浪步，问闸首合多削 16。",
    line: "晚辈看过古渡的旧招谱。今日斗胆，请前辈亲手改它一笔。",
    win: "新魁退下水台，脚下的浪花还在原地。你沿着他的足迹走了一回，踏出了覆浪步。",
  },
  inviteShen: {
    name: "沈渡虚",
    art: "characters/market-steward",
    hp: 445,
    attack: 74,
    pattern: ["strike", "guard", "discern", "guard", "strike", "discern"],
    note: "以力分压，八合破印。胜后悟得裂界之法，叩门时裂界 +3。",
    line: "守好你脚下那寸地。第一桩，起！",
    win: "五印齐裂，最下面一片落在你掌中。印心一道金线伸向界外。你记下了裂界之法。",
  },
} as const;
export const guests = Object.keys(challenges) as Guest[];
export const learnedAtGate = (a?: Answer) =>
  a === "proof" || a === "legacy" || a === "won";

function ascended(life: typeof lives.gu, month: number) {
  return (
    month < life.end &&
    life.steps.some(([year, realm]) => realm === 3 && month >= year * 12)
  );
}
export function qualifies(s: State, guest: Guest, month = s.month) {
  const j = s.nascentJourney;
  switch (guest) {
    case "inviteGu":
      return s.outerSea.met && ascended(lives.gu, month);
    case "inviteJi":
      return s.conclave.introduced && ascended(lives.frost, month);
    case "inviteQue":
      return (
        queRemaining(s) + s.month > month &&
        !!(
          j.furnace.turned ||
          j.people?.trail ||
          j.valley.outcome === "shared" ||
          j.people?.que
        )
      );
    case "inviteRiser":
      return month >= 350 * 12;
    case "inviteShen":
      return (
        j.gate.response !== "none" &&
        j.gate.ridgeSkiff !== "drifting" &&
        (ascended(lives.shen, month) || month >= lives.shen.end)
      );
  }
}
export function gateProof(s: State) {
  const j = s.nascentJourney;
  return (["furnace", "valley", "steles"] as const).filter((k) =>
    siteProof(j, k),
  );
}
export function guestProfile(s: State, k: Guest, at = s.month) {
  const profile = styles[k];
  const echo = k === "inviteShen" && at >= lives.shen.end;
  return {
    ...profile,
    realm: 3 as const,
    stage: 0,
    name: echo ? "界闸印灵" : profile.name,
  };
}
export function standing(s: State) {
  const wins = guests.filter(
    (k) =>
      k !== "inviteShen" &&
      s.nascentJourney.war?.invitations?.[k]?.answer === "won",
  );
  return wins.length >= 3
    ? "三家以上签押，古渡公榜题你为天下第一。"
    : "古渡问剑榜 · " + wins.length + " 胜，胜三位可登榜首。";
}
