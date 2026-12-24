import { lampLabel } from "../outer-sea/beacon/case";
import { cartPeriod } from "../arena/cart-banner";
import { pastStone, stoneLessons } from "../qi-journey/breath-stone";
import { floodRoad } from "../qi-journey/high-water";
import { raceStatus } from "../arena/race-mail";
import { friendVisitQuote, visitFriend } from "../friend-journey/visit";
import { supplyStones, supplyQuote, friendConfirmQuote, confirmFriend } from "../friend-journey";
import { answerSuAgenda, suAgendaReplyError, suAgendaStatus } from "../friend-journey/agenda";
import type { State } from "../world";
import { activityInterruption } from "../scene-activity";
import { pactQuote, runPact } from "../secret-pact/rules";
import {
  companionNews,
  goldenStoryQuote,
  runGoldenStory,
} from "../golden-story/rules";
import { messageSources } from "./sources";
import { tournamentLetterEdition, tournamentLetterStatus } from "./conclave";
import { tideLetterEdition, tideLetterStatus } from "./tide";
import { LETTER_LIMIT, type Letter } from "./state";
import {
  personalQuote,
  outgoingLetter,
  replyId,
  type WriteAction,
} from "./personal";
export type CorrespondenceAction =
  | { kind: "supplyFriend" }
  | { kind: "visitFriend" }
  | WriteAction
  | { kind: "collect" }
  | {
      kind: "read" | "follow" | "accept" | "decline" | "confirm";
      letter: string;
    };
/** Called only on a private command draft, once after settlement, never in render. */
export function deliverMessages(s: State, before?: State): boolean {
  if (s.status !== "alive") return false;
  const letters = s.correspondence.letters;
  const ids = new Set(letters.map((l) => l.id));
  let changed = false;
  for (const source of messageSources(s, before)) {
    if (ids.has(source.id) || letters.length >= LETTER_LIMIT) continue;
    // Monthly notices may already have arrived inside a long retreat.
    // Merge backdated mail into this command's deliveries only, preserving old saves' order.
    let at = letters.length;
    if (before && source.received !== undefined && (source.id.startsWith("stone:") || source.id.startsWith("flood:") || source.id.startsWith("race:") || source.id.startsWith("he-chong:practice:") || source.id.startsWith("war:")||source.id.startsWith("ties:")||source.id.startsWith("moon-pool:") || source.id.startsWith("tide-cliff:") || source.id.startsWith("old-debt:") || source.id.startsWith("return-lamp:") || source.id.startsWith("snow-case:"))) {
      while (at > before.correspondence.letters.length && letters[at - 1]!.received > source.received) at--;
    }
    letters.splice(at, 0, {
      ...source,
      received: source.received ?? s.month,
      read: false,
      followed: false,
      response: "none",
    });
    ids.add(source.id);
    changed = true;
  }
  return changed;
}
export function messageStatus(s: State, l: Letter): string {
  if (l.id.startsWith("stone:")) {
    const q = s.qiJourney;
    if (q.breathStone) return stoneLessons[q.breathStone.action].label;
    if (pastStone(s)) return "听息石旧信";
    return l.expires && l.expires > s.month ? "山下药车 · 余" + (l.expires-s.month) + "月" : "巩砚已取石 · 药车旁留有泥样";
  }
  if (l.id.startsWith("flood:")) {
    const road = floodRoad(s);
    if (road === "span") return "两崖已通索";
    if (road === "bank") return "柳岸已通车";
    if (road === "ridge") return "药队已凿通山路";
    if (!road || s.realm) return "山下旧信";
    if (l.expires) return "听松山下 · 余" + (l.expires - s.month) + "月";
  }
  if (l.id.startsWith("race:cart:")) {
    if (cartPeriod(s) === "passed") return "听松擂台 · 旧车旗已换了掌旗人";
    if (s.social.arena.cartLesson) return "已教过老三 · 旧车旗";
    return "听松擂台 · 巩砚在车旁等你";
  }
  if (l.id.startsWith("race:")) {
    const resolved = raceStatus(s,l.id);
    if (resolved) return resolved;
    if (l.expires && l.expires > s.month && s.realm <= 1) return "听松擂台 · 余"+(l.expires-s.month)+"月";
  }
  if(l.id.startsWith("war:")){
    const w=s.nascentJourney.war;
    return w?.siege?"天门旧信":w?.side?"三宗争渡 · 五地界图":"元婴行旅 · 古渡归舟";
  }
  if(l.id.startsWith("fourth:")){
    const f=s.nascentJourney.fourth;
    return !f?"元婴行旅 · 古渡归舟":!f.end?"云外铸天炉 · 第四舟":f.returned===undefined?"回星墟 · 等待归航":"第四舟旧信";
  }
  if(l.id.startsWith("hearing:")){
    const h=s.nascentJourney.hearing;
    return h?.prize?"鸣潮库已闭":!h?.decision||(!h.served&&["barred","penitent"].includes(h.decision))?"元婴行旅 · 古渡归舟":"云外铸天炉 · 鸣潮密库";
  }
  if(l.id.startsWith("ruan:"))return s.nascentJourney.ruan?.end?"问剑旧信":"元婴行旅 · 古渡归舟";
  if(l.id.startsWith("ties:"))return "人物关系 · 两封旧信";
  if(l.id.startsWith("moon-pool:"))return s.realm!==1||s.foundationJourney.won.includes("culmination")||s.foundationJourney.moon?.prize?"沉月台旧信":s.foundationJourney.rescue<4?"澄渊宗消息":"云外古道 · 沉月台";
  if (l.id.startsWith("tide-cliff:")) return s.realm!==1 || s.foundationJourney.cliff?.end ? "苏婉宁旧信" : s.foundationJourney.heroine.expedition && s.foundationJourney.rescue<4 ? "云外古道" : "听松行前居";
  if (l.id.startsWith("old-debt:")) return s.conclave.rival?.answer || s.realm!==2 ? "照玄旧信" : s.conclave.depth ? "古渡 · 雷前之约" : "归潮外殿";
  if (l.id.startsWith("snow-case:")) return s.conclave.snowCase?.answer || s.realm!==2 ? "雪院旧信" : "离照港 · 药船";
  if (l.id.startsWith("return-lamp:")) return s.outerSea.lamp?.verdict === "public" ? "渡册已改"
    : s.outerSea.lamp?.verdict === "family" ? "原件交还闻家" : s.realm === 2 ? "外海古渡 · " + lampLabel(s) : "古渡旧信";
  if (l.id.startsWith("su-agenda:")) return suAgendaStatus(s) || "旧信留存";
  const tournament = tournamentLetterEdition(s, l.id);
  if (tournament) return tournamentLetterStatus(s, tournament);
  const tide = tideLetterEdition(l.id);
  if (tide) return tideLetterStatus(s, tide);
  if (l.id.startsWith("conclave:") && s.realm !== 2)
    return "此为金丹诸宗会旧信，当前境界不具备参赛资格";
  if(l.id.startsWith("friend:su:")) {
    const f=s.friendJourney.facts.find(f=>`friend:su:${f.id}`===l.id);
    return f?.confirmedAt!=null ? `第${f.confirmedAt}月已核验` : l.reliability==='hearsay'?'沿途转述，等本人回信':'可核验本人来信';
  }
  if (l.id.startsWith("tide:"))
    return l.id.endsWith(":result") ||
      Number(l.id.split(":")[1]) === s.tideSurvey.edition
      ? "本次已有行旅结果"
      : l.expires !== null && s.month >= l.expires
        ? "本次已涨潮，可候下次"
        : "先到古渡核对潮期与行装";
  if (l.id.startsWith("personal:"))
    return s.correspondence.letters.some((reply) => reply.id === replyId(l.id))
      ? "已有回执"
      : "已寄出，候回音";
  if (l.id.startsWith("sea:ruins"))
    return s.outerSea.cleared === 2
      ? "此行已完成，旧信留存"
      : "仍有后续，可查看去路与准备";
  if (l.id.startsWith("auction:") && l.id.endsWith(":result"))
    return "本届已散场，成交已交割";
  if (l.id.startsWith("auction:")) {
    const [, venue, number] = l.id.split(":");
    const saved =
      s.treasures.auction?.venue === venue
        ? s.treasures.auction
        : s.treasures.auctionArchive[venue as "market" | "foundation"];
    if (saved?.number === Number(number) && saved.closed) return "本届已散场";
  }
  if (l.expires !== null && s.month >= l.expires)
    return "已过入场日期，可候下届";
  if (l.id === "pact:spar")
    return s.secretPact.sparred ? "已在断碑驿拆过三招"
      : s.realm === 1 ? "路过断碑驿可赴约，无固定期限" : "旧信留作见闻";
  if (l.id.startsWith("pact:")) {
    if (s.secretPact.trial === "complete") return "此行已完成";
    if (s.secretPact.stage === "resolved") return "分宝已定，仍须走出险阵";
    if (["inside", "betrayed"].includes(s.secretPact.stage))
      return "已赴约，历练尚未结束";
    if (s.secretPact.stage === "promised") return "已约同行，无固定期限";
    if (s.secretPact.stage === "declined") return "已暂谢绝，日后仍可商议";
    if (s.realm !== 1) return "此阶段不能赴此约";
  }
  if (l.id === "reunion:invitation" && s.realm !== 2 && s.goldenStory.reunion.stage === "none")
    return "古渡侧堤旧约，已过相约之时";
  if (l.id === "reunion:invitation")
    return s.goldenStory.reunion.stage === "none"
      ? "可回信相约，现场仍须亲自前往"
      : s.goldenStory.reunion.stage === "departed"
        ? "同行已完成，各赴前程"
        : "已约古渡，未完测读可续做";
  if (l.id === "rescue:request")
    return s.foundationJourney.rescue === 4
      ? "接应已完成"
      : "循古道已探之处继续接应";
  if (
    l.id.startsWith("companion:") &&
    s.goldenStory.companionLetters.includes(Number(l.id.split(":")[1]))
  )
    return "已核验并记入人物经历";
  if (
    l.id.startsWith("contest:") &&
    ["finished", "deferred"].includes(s.sectContest.stage)
  )
    return "本届已有安排，以山门现况为准";
  if (l.id.startsWith("conclave:") && s.conclave.wins > 0) {
    if (s.conclave.depth === 2) return "归潮两层已探明 · 此为当年入境来信";
    if (s.conclave.wins >= 2) return "入境胜绩已足，可赴归潮秘境";
    return "入境考核已胜一场，可回会谷续试";
  }
  return l.response === "none"
    ? "已送达"
    : l.response === "declined"
      ? "已婉拒"
      : l.response === "confirmed"
        ? "已核验"
        : "已答应";
}
export function correspondenceQuote(s: State, a: CorrespondenceAction): string {
  const browsing = a.kind === "read" || a.kind === "follow";
  const j = s.nascentJourney;
  const error = activityInterruption(s, {
    allowWhileMoored: browsing,
    allowNascentJourney: browsing && !j.travel && !j.starRecovery?.fight &&
      !j.people?.duel && !j.ruan?.duel && !j.war?.fight && !j.fourth?.duel && !j.ending.snapshot,
  });
  if (error) return error;
  if (
    s.ascension ||
    s.nascentSoul.attempt ||
    s.itemGrowth.trial ||
    s.spirit.trial
  )
    return "先完成眼前行功";
  if (a.kind === "collect") return "";
  if (a.kind === "visitFriend") return friendVisitQuote(s);
  if (a.kind === "supplyFriend") return supplyQuote(s);
  if (a.kind === "write") return personalQuote(s, a);
  const l = s.correspondence.letters.find((l) => l.id === a.letter);
  if (!l) return "尚未收到这封信";
  if (a.kind === "read") return l.read ? "这封信已经读过" : "";
  if (a.kind === "follow") return "";
  if (!l.read) return "先展开读信，再作回应";
  if (a.kind === "accept" || a.kind === "decline") {
    if (l.id.startsWith("su-agenda:")) return suAgendaReplyError(s, l.id);
    if (l.id === "reunion:invitation" && a.kind === "accept")
      return goldenStoryQuote(s, {
        kind: "reunion",
        action: { kind: "invite" },
      }).error;
    if (l.id !== "pact:invitation") return "这封信无需答复同行";
    return pactQuote(s, a.kind === "accept" ? "promise" : "decline").error;
  }
  if (a.kind === "confirm") {
    if(l.id.startsWith("friend:su:")) return friendConfirmQuote(s,l.id);
    const news = companionNews(s);
    if (!news || l.id !== `companion:${news.id}`)
      return "这是一封旧信，近况请以新的来信为准";
    return goldenStoryQuote(s, { kind: "companion" }).error;
  }
  return "未知传讯操作";
}
export function runCorrespondence(
  input: State,
  a: CorrespondenceAction,
  id: string,
): State {
  if (input.seen.includes(id) || correspondenceQuote(input, a)) return input;
  let s: State;
  if(a.kind === "visitFriend") {s=structuredClone(input);visitFriend(s);s.seen=[...s.seen,id].slice(-100);return s;}
  if(a.kind === "supplyFriend") {
    s=structuredClone(input);s.herbs-=2;s.stones-=supplyStones(s);s.friendJourney.suppliedAt=s.month;
    s.seen=[...s.seen,id].slice(-100);return s;
  }
  if (a.kind === "write") {
    const letter = outgoingLetter(input, a);
    if (a.topic === "invite")
      s =
        a.recipient === "su"
          ? runGoldenStory(
              input,
              { kind: "reunion", action: { kind: "invite" } },
              id,
              (n) => n,
            )
          : runPact(input, "promise", id, (n) => n);
    else if (a.topic === "later" && a.recipient === "ye")
      s = runPact(input, "decline", id, (n) => n);
    else s = structuredClone(input);
    if (s === input) return input;
    s.correspondence.letters.push(letter);
    if (!s.seen.includes(id)) s.seen = [...s.seen, id].slice(-100);
    return s;
  }
  if ((a.kind === "accept" || a.kind === "decline") && a.letter.startsWith("su-agenda:")) {
    s = structuredClone(input);
    answerSuAgenda(s, a.kind === "accept" ? "accepted" : "declined");
  } else if (a.kind === "accept" && a.letter === "reunion:invitation") {
    s = runGoldenStory(
      input,
      { kind: "reunion", action: { kind: "invite" } },
      id,
      (n) => n,
    );
  } else if (a.kind === "accept" || a.kind === "decline") {
    s = runPact(
      input,
      a.kind === "accept" ? "promise" : "decline",
      id,
      (n) => n,
    );
  } else if (a.kind === "confirm") {
    if(a.letter.startsWith("friend:su:")){s=structuredClone(input);confirmFriend(s,a.letter);}
    else s = runGoldenStory(input, { kind: "companion" }, id, (n) => n);
  } else s = structuredClone(input);
  if (s === input) return input;
  if (a.kind === "collect") {
    if (!deliverMessages(s)) return input;
  } else {
    const l = s.correspondence.letters.find((l) => l.id === a.letter)!;
    if (a.kind === "read") l.read = true;
    else if (a.kind === "follow") l.followed = !l.followed;
    else
      l.response =
        a.kind === "accept"
          ? "accepted"
          : a.kind === "decline"
            ? "declined"
            : "confirmed";
  }
  if (!s.seen.includes(id)) s.seen = [...s.seen, id].slice(-100);
  return s;
}
