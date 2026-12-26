import { returnInvitation } from "./invitation";
import { qiReturnFeedback } from "./return-feedback";
import { quoteSettlement, settleResources, type ResourceSettlement } from "../economy";
import { grantTechnique } from "../techniques";
import { homeYears } from "../proof-chronicle/home-years";
import type { State } from "../world";
export type PersonAction =
  | "person:scout"
  | "person:smith"
  | "lesson:scout"
  | "lesson:smith"
  | "reward:scales-money"
  | "reward:scales-medicine"
  | "reward:core-money"
  | "reward:core-training";
export interface QiPeople {
  scout: boolean;
  smith: boolean;
  beastLesson: boolean;
  constructLesson: boolean;
  scales: boolean;
  core: boolean;
  scoutReward: "none" | "money" | "medicine";
  smithReward: "none" | "money" | "training";
}
export const freshQiPeople = (): QiPeople => ({
  scout: false,
  smith: false,
  beastLesson: false,
  constructLesson: false,
  scales: false,
  core: false,
  scoutReward: "none",
  smithReward: "none",
});
export const qiPeople = {
  scout: {
    name: "许照岚",
    role: "药谷采药修士",
    image: "/art/qi-people-beasts/xu-zhaolan.webp",
    intro:
      "她从药篓里取出一本薄册。几条进谷的路画得密密麻麻，兽爪印旁还标着年月。",
  },
  smith: {
    name: "裴铸",
    role: "山下修器匠",
    image: "/art/qi-people-beasts/pei-zhu.webp",
    intro:
      "砧边搁着几件待修的灵器。他举起一枚缺齿的旧阵枢，凑到灯下，拿细针挑去齿间的泥。",
  },
} as const;
// 与药乡改由管谱人接待同年。沿用旧铺的委托和账册，不推定两位旧人的生卒。
export function shopPassedOn(s: State) {
  return s.realm > 0 && homeYears(s).stage === "register";
}
// 只有炼气时走过药路，才有旧册可认。筑基后单独请教、交蜕不算。
export function scoutRoadYears(s: State) {
  const { people, preparations } = s.qiJourney;
  if (s.realm !== 1 || shopPassedOn(s) || !people.scout || !people.beastLesson ||
      !preparations.some(route => route.medicine === 3)) return 0;
  const foundation = s.proofChronicle?.entries.find(entry => entry.fact === "foundation");
  return foundation ? Math.floor((s.month - foundation.month) / 12) : 0;
}
export function shopKeeper(s: State, who: keyof typeof qiPeople) {
  if (who === "scout" && scoutRoadYears(s) >= 40) return "阿荇";
  if (!shopPassedOn(s)) return qiPeople[who].name;
  return who === "scout" ? "药谷领队" : "器坊掌柜";
}

export function isPersonAction(a: string): a is PersonAction {
  return [
    "person:scout",
    "person:smith",
    "lesson:scout",
    "lesson:smith",
    "reward:scales-money",
    "reward:scales-medicine",
    "reward:core-money",
    "reward:core-training",
  ].includes(a);
}
function personRequirementError(s: State, a: PersonAction) {
  const p = s.qiJourney.people;
  if (s.adventure.step !== "done" || (!s.realm && s.qi < 120))
    return "先完成寻人历练，修至炼气中期";
  if (a === "person:scout") return p.scout ? "已经相识" : "";
  if (a === "person:smith")
    return p.smith
      ? "已经相识"
      : s.qiJourney.gates < 1
        ? "先淬脉入后期，再来谈内府"
        : "";
  const scout = a === "lesson:scout" || a.startsWith("reward:scales");
  if (scout && !p.scout) return `先与${shopKeeper(s, "scout")}交谈`;
  if (!scout && !p.smith) return `先与${shopKeeper(s, "smith")}交谈`;
  if (a === "lesson:scout")
    return p.beastLesson
      ? "识兽护身已经学会"
      : s.herbs < 3
        ? "帮她备好护身药：灵草 3"
        : "";
  if (a === "lesson:smith")
    return p.constructLesson
      ? "辨枢手法已经学会"
      : s.study < 2
        ? "先研读到心得 2"
        : s.stones < 10
          ? "试阵耗材需要灵石 10"
          : "";
  if (scout) {
    if (p.scoutReward !== "none") return "这份蟒蜕已经交付";
    if (!p.scales) return "击退护泉青鳞蟒后，带回泉边的完整旧蜕";
  } else {
    if (p.smithReward !== "none") return "这枚阵枢已经交付";
    if (s.qiJourney.sealUse === "seal:stones") return "失灵阵枢已在借岁阵中碎裂";
    if (!p.core) return "击败凝元守台傀儡，带回失去灵力的阵枢";
  }
  if (a === "reward:core-training") {
    if (s.realm !== 1) return "筑基后再来研修；可先保留阵枢";
    if (s.growth.training.guard >= 2) return "护身诀已经通达，可选择换取灵石";
  }
  return "";
}
export function personQuote(s: State, a: PersonAction) {
  const settlement: ResourceSettlement = { cost: {}, reward: {} };
  if (a === "lesson:scout") settlement.cost.herbs = 3;
  if (a === "lesson:smith") settlement.cost.stones = 10;
  if (a === "reward:scales-money") settlement.reward.stones = 24;
  if (a === "reward:core-money") settlement.reward.stones = 32;
  if (a === "reward:scales-medicine") settlement.reward = { healing: 2, herbs: 4 };
  return { months: 1, settlement, error: personRequirementError(s, a) || quoteSettlement(s, settlement.cost, settlement.reward).error };
}
export const personError = (s: State, a: PersonAction) => personQuote(s, a).error;
// Caller validates shared locks and advances time before any settlement.
export function settlePerson(s: State, a: PersonAction, started = s) {
  const quote = personQuote(s, a);
  if (quote.error || settleResources(s, quote.settlement.cost, quote.settlement.reward).error) return false;
  const q = s.qiJourney,
    p = q.people;
  const scout = shopKeeper(started, "scout"), smith = shopKeeper(started, "smith");
  if (a === "person:scout") {
    p.scout = true;
    q.last = scout + "把篓挪进檐下，翻给你看册中临泉的一页。獾印和蟒走过的水痕记在两边。";
  }
  if (a === "person:smith") {
    p.smith = true;
    q.last = smith + "将旧盘架起来，用钳尖拨了半圈。外圈三处一同亮起，底下却只响了一声。";
  }
  if (a === "lesson:scout") {
    p.beastLesson = true;
    const gesture = p.scoutReward !== "none"
      ? scout === qiPeople.scout.name
        ? "她抬起手臂，拿你交给她的蟒蜕比了比护袖的位置。"
        : "她翻开旧册，指给你看护袖上鳞片的朝向。"
      : p.scales ? "她在你带回的蟒蜕上点了点，教你顺着鳞片卸力。"
      : !q.gates && !q.essence ? "她记得泉边还留着一整片旧蟒蜕。" : "";
    q.last = scout + "陪你沿兽径练了一个月。" + gesture + "学会识兽护身，药谷交锋中正确守势承伤再减 2。";
  }
  if (a === "lesson:smith") {
    p.constructLesson = true;
    q.last =
      `你花灵石 10，跟${smith}拆了又装，直到能从回光认出阵枢。内府交锋中，正确辨影承伤再减 2。`;
  }
  if (a === "reward:scales-money") {
    p.scales = false;
    p.scoutReward = "money";
    q.last =
      scout + "付给你灵石 24。她把自用的旧袖摊在蟒蜕上，试了试长短。";
  }
  if (a === "reward:scales-medicine") {
    p.scales = false;
    p.scoutReward = "medicine";
    q.last =
      scout + "把回春散 2、灵草 4 分开包好，收下了蟒蜕。";
  }
  if (a === "reward:core-money") {
    p.core = false;
    p.smithReward = "money";
    q.last = smith + "付清灵石 32，把旧阵枢翻过来，用松油慢慢浸开齿间的砂。";
  }
  if (a === "reward:core-training") {
    p.core = false;
    p.smithReward = "training";
    grantTechnique(s, "guard");
    s.growth.training.guard = 2;
    q.last =
      smith + "与你拆解阵枢，将古傀卸力之法化入护身诀。护身诀已通达。";
  }
  return true;
}
function personSpeechTurns(s: State, who: keyof typeof qiPeople): string[] {
  const p = s.qiJourney.people;
  if (who === "scout" && shopKeeper(s, who) === "阿荇") {
    if (p.scales) return ["您把蜕摊开些。鳞片齐整，正好给下谷的孩子们缝护袖。照旧价，您要药还是灵石？"];
    if (p.scoutReward === "medicine") return ["双结是药，单结是草。师父教的这个法子，我如今也教给徒弟们了。"];
    if (p.scoutReward === "money") return ["我照着旧册里的样子裁了护袖。您瞧，鳞片得这么叠才不挂藤。"];
    return ["师父那页兽迹旁，我又添了几笔。您瞧，水痕一直通到下游。"];
  }
  if (shopPassedOn(s)) {
    if (who === "scout") {
      if (!p.scout) return ["前辈，泉谷的路如今由我来领。头一回见您，要翻兽迹册么？"];
      if (p.scoutReward !== "none") return [p.scoutReward === "medicine"
        ? "前辈，簿上记着您换过两包回春散。双结是药，单结是草，许师傅的法子还管用。"
        : "您换灵石那张蜕，护袖的样子还留在旧册上。您瞧，鳞片是这样叠的。"];
      if (p.scales) return ["前辈带的是泉边的整张旧蜕？旧簿上的价钱照算。您要灵石，还是要药？"];
      return ["许师傅画的那页兽迹都磨薄了。您看，水痕底下那几行小字，是阿荇前辈添的。"];
    }
    if (!p.smith) return ["前辈，裴师傅传下来的器坊，如今由我照管。您要试哪件器物？"];
    if (s.qiJourney.sealUse === "seal:stones") return ["阵枢碎在借岁阵里了？裴师傅留下的图样还在，您若想看，我替您取来。"];
    if (p.smithReward !== "none") return [p.smithReward === "training"
      ? "您拆过的那枚阵枢，卸力的走向还画在册上。学徒们正临着这张图练呢。"
      : "旧账上写着，您交来一枚阵枢，付清三十二块灵石。后面几页全是它的拆图。"];
    if (p.core) return [s.realm === 1 && s.growth.training.guard < 2
      ? "前辈，把阵枢搁在这儿。旧账上的约定还算数，您看是折灵石，还是拆开来瞧瞧？"
      : "前辈，这枚阵枢收得齐整。您若肯割爱，我照旧价付三十二块灵石。"];
    return ["这枚旧盘传到我手里，已经换了三回齿。您听，还是只响一声。"];
  }
  const invitation = returnInvitation(s, who === "scout" ? "medicine" : "wander");
  if (p[who] && invitation) return [invitation.speech];
  if (who === "scout") {
    if (!p.scout) return [s.realm ? "前辈，您往檐下站站，别蹭湿了衣裳。我叫许照岚，刚从泉谷回来。" : "呀，别蹭湿了衣裳！我刚从泉谷回来，篓底还滴着水呢。我叫许照岚。"];
    if (p.scoutReward !== "none")
      return [p.scoutReward === "medicine"
        ? "摸摸你那两包东西。双结就是药，单结是草。万一天黑了，省得你趴在篓边翻半天。"
        : "你带回的蜕够裁两双护袖。谷里攀石好用，我也给自己留一双。"];
    if (p.scales)
      return ["是泉边那张旧蜕。你竟带了整张回来！来，摊开看看。这一边最软，做护袖正好。"];
    if (!s.realm && s.qiJourney.preparations[1]?.medicine === 3)
      return ["这药篓都湿透了，根上那团泥倒还在。来，你给我比划比划，青蟒回头时，你把手藏哪儿了？"];
    if (s.recognition.deeds.some(d => d.tier === 2))
      return ["听说你如今也带人走远路了。我头一回领人下谷，出谷才发觉自己一路攥着篓绳。"];
    if (s.realm === 1)
      return ["筑基了？恭喜呀。你还肯来这儿坐，我正想同人说说泉口那两条岔水。"];
    if (s.recognition.deeds.some(d => d.tier === 0))
      return ["有人夸你领队走得稳。我听着也高兴。带别人走山路，跟自己一个人过，心里总是两样。"];
    if (p.beastLesson) return ["还记得咱们贴水走那一段？泉边有片旧蜕。要是青蟒还守着，就别为这点东西去追它。"];
    return ["你看这页。獾一低背，我就知道它要扑。这印子是我蹲了半天才拓来的，墨都叫泉水洇开了。"];
  }
  if (!p.smith) return [s.realm ? "前辈稍候，砧边还有铜屑，容我扫扫。您找裴铸？我就是。" : "停，砧边还有铜屑，扎脚。找人修器？在下裴铸。"];
  if (s.qiJourney.sealUse === "seal:stones") return ["断齿都烧白了……你拿它转过借岁阵？罢了，碎齿留我看看。"];
  if (p.smithReward === "training")
    return ["上回拆到最后一枚齿，我手都伸出去了。嘿，你倒先学会卸力了。"];
  if (p.smithReward === "money")
    return ["嘿，刮掉泥才瞧清，里头竟还有一圈好纹，值！往后器物松了就拿来，别自个儿瞎敲。"];
  if (p.core)
    return [s.realm === 1 && s.growth.training.guard < 2
      ? "带回来了？你如今按得住枢里的劲了。你要看它怎么卸力，我给你扶住这一头。"
      : "亏你把它整个带回来了。我拆过好几枚碎的，正想看看齐整的时候是怎么咬住的。"];
  if (s.recognition.deeds.some(d => d.tier === 2))
    return ["带一队人出山，得费多少钉子啊。你们用的搭扣松不松？拿来我瞧瞧。"];
  if (!s.realm && s.qiJourney.preparations[1]?.wander === 3)
    return ["铜卫那只胳膊又垂下来了。下回我试新傀儡，你来挑毛病，成不成？"];
  if (s.realm === 1)
    return ["哟，筑基了！我这手上全是油，劳你自己斟茶。给我也满上，咱俩碰一盏。"];
  if (s.recognition.deeds.some(d => d.tier === 0))
    return ["有人说山口那趟是你带的队。来，让我看看你拿的器。这一路它可曾给你添过麻烦？"];
  return [p.constructLesson
    ? "上回看回光的法子还记得么？有的傀一动，先亮的反是那处假枢。"
    : "靠近些。这盘子亮了三处，底下只有一处在牵齿。我头一回修它，也拆错过。"];
}
export function personReply(s: State, who: keyof typeof qiPeople) {
  return s.qiJourney.people[who] || shopPassedOn(s)
    ? personSpeechTurns(s, who).map(line => `“${line}”`).join("")
    : qiPeople[who].intro;
}
export function oldFriendAt(s: State, who: keyof typeof qiPeople, x: number) {
  const speaker = shopKeeper(s, who);
  const returned = qiReturnFeedback(s);
  const speechTurns = returned?.speaker === speaker ? returned.speechTurns : personSpeechTurns(s, who);
  return { id:who, label:speaker, speaker, speechTurns, kind:"person" as const, x, y:65, foot:{x,y:88},
    actor:speaker === "阿荇" ? "/art/nascent-journey/stay-apprentice-write.webp"
      : shopPassedOn(s) ? who === "scout" ? "/art/nascent-journey/stay-apprentice-wait.webp" : "/art/foundation-journey/ferry-guard.webp"
      : who === "scout" ? "/art/scene-people/xu-zhaolan-standing-v1.webp" : "/art/scene-people/pei-zhu-standing-v1.webp" };
}
/** The shared scene greets the player with the consequences of completed exchanges. */
export function peopleSceneReply(s: State) {
  const returned=qiReturnFeedback(s);
  if(returned)return {speaker:returned.speaker,speechTurns:returned.speechTurns};
  const p = s.qiJourney.people;
  const speakers: ("scout" | "smith")[] = [];
  if (p.smithReward !== "none") speakers.push("smith");
  if (p.scoutReward !== "none") speakers.push("scout");
  if (!speakers.length) return {speaker: shopKeeper(s, "scout"), speechTurns: personSpeechTurns(s, "scout")};
  return {
    speaker: speakers.map(who => shopKeeper(s, who)).join("与"),
    speechTurns: speakers.map(who => (speakers.length > 1 ? `${shopKeeper(s, who)}：` : "") + personReply(s, who)),
  };
}
export function validQiPeople(p: QiPeople) {
  return (
    !!p &&
    [
      "scout",
      "smith",
      "beastLesson",
      "constructLesson",
      "scales",
      "core",
    ].every((k) => typeof p[k as keyof QiPeople] === "boolean") &&
    ["none", "money", "medicine"].includes(p.scoutReward) &&
    ["none", "money", "training"].includes(p.smithReward) &&
    (!p.beastLesson || p.scout) &&
    (!(p.scoutReward !== "none") || (p.scout && !p.scales)) &&
    (!(p.smithReward !== "none") || (p.smith && !p.core))
  );
}
