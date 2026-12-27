import type { State } from "../../world";
import { lives } from "../../timeline/cultivators";
import { queRemaining } from "../people-history";
import { siteProof } from "./discoveries";
import {
  challenges,
  isGuest,
  type Answer,
  type Guest,
  type WarMove,
} from "./record";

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
export const keeperMove = (k?: WarMove) =>
  k === "inviteShen" || k === "proveShen" || k === "learnShen";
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
export function invitationChoices(s: State): WarMove[] {
  const j = s.nascentJourney,
    w = j.war;
  if (
    s.social.gender !== "male" ||
    w?.fight ||
    w?.siege ||
    !j.boat.landed ||
    (w && w.opened === undefined)
  )
    return [];
  const ready = (k: Guest) =>
    !learnedAtGate(w?.invitations?.[k]?.answer) && qualifies(s, k);
  if (j.location === "ferry")
    return guests.filter((k) => k !== "inviteShen" && ready(k));
  if (j.location !== "gate" || !ready("inviteShen")) return [];
  return [
    "inviteShen",
    ...(gateProof(s).length >= 2 ? ["proveShen" as const] : []),
    "learnShen",
  ];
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
export function guestCast(s: State, k: Guest) {
  const profile = guestProfile(s, k);
  const j = s.nascentJourney;
  const voice =
    k === "inviteQue" && j.valley.outcome === "shared"
      ? "药果多留我六十年。趁这把刀还拿得动，来，赌半招。"
      : k === "inviteGu" &&
          s.conclave.victories.some(
            (v) => v.kind === "contest" && v.index === 0,
          )
        ? "会谷那一掌输了。今日我撤了水甲，再请道友赐教。"
        : profile.line;
  return { ...profile, text: profile.note, voice, su: "" };
}
export function keeperCast(s: State) {
  const echo = s.month >= lives.shen.end;
  const tried = s.month >= lives.shen.steps.at(-1)![0] * 12;
  const bank = s.nascentJourney.voyage.bank === "ridge" ? "古渡" : "药乡";
  const trace =
    s.nascentJourney.gate.response === "boat"
      ? "折断的测针还在颤。"
      : s.nascentJourney.gate.response === "bank"
        ? "失去浮标的缆绳绷得笔直。"
        : "闸盘的止痕又深了一分。";
  return {
    ...guestProfile(s, "inviteShen"),
    su: "",
    voice: echo
      ? "主人走了。那日他说，再有人来问化神，先带他听一听地下的声音。"
      : tried
        ? "我也叩过一次。只开了一线，山下十亩田就裂了口。你听，这一声落在哪里？"
        : "老夫还没敢试。上回有人强开界壁，我亲眼看着整片稻田陷了下去。你听，地下又响了。",
    text:
      (echo
        ? "沈渡虚的名下刻着卒年。印中浮出一道旧影。"
        : "守闸人翻过腰牌。沈渡虚，元婴。") +
      trace +
      "你分念望向" +
      bank +
      "，水面未降，灯焰却矮了半寸。再引一口灵气，田埂便裂开一道细纹。人界的灵气已不够你化神。",
  };
}
export function invitationTerms(s: State, k: WarMove) {
  const j = s.nascentJourney;
  const terms =
    (!j.war ? "同时启封三宗来帖，五处封山期限从本月算起。" : "") +
    (keeperMove(k)
      ? "问明灵压去处后免走两岸勘验，三法只取其一，不必掌印或争魁。"
      : "");
  if (k === "proveShen")
    return (
      gateProof(s)
        .map(
          (site) =>
            ({
              furnace: "以天炉三孔分流",
              valley: "循药谷根脉引压",
              steles: "借碑林归念定向",
            })[site],
        )
        .join("，") +
      "。叩门时定标 +3。" +
      terms
    );
  if (k === "learnShen")
    return "接印分压，记下护婴口诀。叩门时护婴 +3。" + terms;
  if (!isGuest(k)) return "";
  const profile = guestProfile(s, k);
  return (
    profile.note +
    "气势 " +
    profile.hp +
    "，限 " +
    (k === "inviteShen" ? "八" : "六") +
    " 合。败退无伤，可再约。招式耗草照付。" +
    terms
  );
}
export function invitationResult(s: State, k: Guest, answer: Answer) {
  const j = s.nascentJourney,
    w = j.war!;
  (w.invitations ??= {})[k] = { answer, at: s.month };
  if (answer === "left") return "双方收招。战帖仍在，可再约。";
  if (answer === "lost") return "气势先尽或过了约定合数。看准来势，换招再试。";
  if (k !== "inviteShen") return styles[k].win + " " + standing(s);
  j.gate.solved = true;
  const result =
    answer === "won"
      ? styles[k].win + "裂界 +3。"
      : answer === "proof"
        ? "你将余波引入空桩，石中凝出一道朝向天外的细线。定标 +3。"
        : "你托住铜印，将一缕灵压沿五指分开。婴火稳稳停在掌心。护婴 +3。";
  return (
    result +
    "两岸水位未动，活根却在脚下鼓起。你将门缝的余压收回，田埂的裂口终于止住。封闸旧案已明。"
  );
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
