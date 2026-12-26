import { cartMail } from "../arena/cart-banner";
import { stoneMail } from "../qi-journey/breath-stone";
import { floodMail } from "../qi-journey/high-water";
import { raceMail } from "../arena/race-mail";
import { ringsideRumour } from "../arena/rumours";
import {warMail} from "../nascent-journey/war/news";
import {fourthMail} from "../nascent-journey/fourth/news";
import {hearingMail} from "../nascent-journey/hearing/story";
import {tieLetters} from "../ties/story";
import { halfGateLetters } from "../nascent-journey/field-letters";
import { conclaveCalendar } from "../conclave/calendar";
import {rivalNews} from "../foundation-journey/moon/story";
import {cliffLetters} from "../foundation-journey/tide-cliff/story";
import { orderLetter } from "../lizhao/aman/story";
import {notices as ruanNotices} from "../nascent-journey/ruan/story";
import { rivalLetters } from "../conclave/old-debt/letters";
import { snowLetters } from "../conclave/shadow-trail/letters";
import { lampLetters } from "../outer-sea/beacon/letters";
import { tideMessages } from "../tide-survey/messages";
import { companionMessage, worldEventMessages } from "./events";
import { personalReplies } from "./personal";
import { canReceiveTournamentNotice, tournamentNotice } from "./conclave";
import { reunionAvailable, reunionFollowup } from "../golden-reunion";
import type { State } from "../world";
import {
  auctionNotice,
  auctionVenues,
  venueAuction,
  venueIds,
} from "../auction";
import { lotInfo } from "../auction/catalog";
import { hasPactMaterial } from "../secret-pact/revision";
import { suAgendaInvitation, suAgendaInvitationText, suAgendaLastMeet, suAgendaReplyId, suAgendaReturnText } from "../friend-journey/agenda";
import { practiceNews } from "../secret-pact/practice";
import { pactSparInvitation, pactSparUnlocked } from "../secret-pact/sparring";
import type { Letter, MessageKind } from "./state";
export type MessageDraft = Omit<
  Letter,
  "received" | "read" | "followed" | "response"
> & { received?: number };
/** Read-only adapters: no random draws, rewards, knowledge unlocks or NPC growth. */
export function messageSources(s: State, before?: State): MessageDraft[] {
  const flood = floodMail(s, before);
  const out: MessageDraft[] = [
    ...flood,
    ...stoneMail(s, before, flood.length > 0),
    ...raceMail(s,before),
    ...cartMail(s,before),
    ...rivalLetters(s, before),
    ...practiceNews(s, before),
    ...ruanNotices(s,before),
    ...hearingMail(s,before),
    ...warMail(s,before),
    ...fourthMail(s,before),
    ...tieLetters(s,before),
    ...cliffLetters(s,before),
    ...rivalNews(s,before),
    ...orderLetter(s, before),
    ...snowLetters(s),
    ...lampLetters(s, before),
    ...tideMessages(s),
    ...personalReplies(s),
    ...worldEventMessages(s),
  ];
  const agenda = s.suAgenda;
  if (agenda) {
    out.push({
      id: suAgendaInvitation(agenda.edition), kind: "invitation", sender: "苏婉宁",
      title: "趁退潮同探侧廊", body: suAgendaInvitationText(agenda),
      destination: "world", reliability: "personal",
      received: agenda.invitedAt, expires: suAgendaLastMeet(agenda.edition) + 1,
    });
    if (agenda.result && s.month > agenda.result.occurredAt)
      out.push({
        id: suAgendaReplyId(agenda.edition), kind: "reply", sender: "苏婉宁",
        title: "侧廊测记已交古渡", body: suAgendaReturnText(agenda),
        destination: "world", reliability: "personal", received: agenda.result.occurredAt + 1, expires: null,
      });
  }
  const add = (
    id: string,
    kind: MessageKind,
    sender: string,
    title: string,
    body: string,
    destination: Letter["destination"] = "world",
    reliability: Letter["reliability"] = "personal",
    expires: number | null = null,
  ) =>
    out.push({
      id,
      kind,
      sender,
      title,
      body,
      destination,
      reliability,
      expires,
    });
  if (s.realm === 3 && s.nascentSoul?.ability === "done" && s.nascentJourney) {
    for (const l of halfGateLetters(s.nascentJourney)) add(l.id, "news", l.sender, l.title, l.body, "story");
    if (!s.nascentJourney.boat.landed && s.outerSea.location === "home")
      add("nascent:quay-news", "news", "古渡船工", "旧测杆边的动静",
        "你在潮隙定界时立下的测杆还在。近日杆底缆绳带着盐霜浮起，潮明明在退，天上却有舟影。你若从听松回来，到旧杆旁看一看。", "story");
    if (s.nascentJourney.boat.landed) {
      add("nascent:valley-order", "news", "断潮山采药人", "当年的药单少写了一座山",
        "上次交药，朱笔记的是七峰。今年送药走了两趟，只数出六座。山阴旧渠还湿着，渠头的根尖却干了。你若从古渡向断潮山飞，烦替我看一眼高处的水究竟往哪里走。", "story");
      add("nascent:stele-bearing", "news", "古渡更夫", "水里比岸上多一行碑影",
        "换更时江面浮出一行星光，我以为是对岸举灯，熄了手里的灯，那一行还在。顺着旧界闸去，或能从碑脚辨出哪道影子属于这边。", "story");
      add("nascent:blade-letter", "request", "衡璇院", "请留残刃炉痕",
        "那艘旧舟的刃上可有铸痕？若你肯验它，只消将刃提起半寸，听一听回声。若不愿动刃，旧船签押上也常留有启航炉印。", "story");
      add("nascent:lamp-letter", "request", "澄渊宗", "此岸的灯不宜久熄",
        "那日潮声先到，旧测杆上的灯才灭了半息。若要试刃，请留意彼岸的舟；待灯都亮了，再让船工起篙。若此去只问旧舟上的人，也请替我们看看归者的姓名。", "story");
    }
  }
  for (const venue of venueIds) {
    const saved = venueAuction(s, venue);
    // Receipt of a real catalogue establishes this venue's correspondence route.
    if (!saved && !(venue === "golden" && s.treasures.goldenKnown)) continue;
    const notice = auctionNotice(s, venue),
      def = auctionVenues[venue];
    if (!notice.announced || notice.closes <= s.month) continue;
    const catalogue =
      saved?.number === notice.number
        ? `本届目录列有${saved.lots.map((l) => lotInfo(l.item).name).join("、")}。`
        : "新届拍品须到当地查看目录。";
    add(
      `auction:${venue}:${notice.number}`,
      "notice",
      def.name,
      `第${notice.number}届会讯`,
      `${def.place}第${notice.opens}月开场，第${notice.closes}月截止入场。${catalogue}请自备灵石并预留路程；错过可候下届。`,
      "world",
      "public",
      notice.closes,
    );
  }
  const q = s.foundationJourney,
    p = s.secretPact;
  if (
    s.realm === 1 &&
    (q.location === "ferry" || hasPactMaterial(s)) &&
    ["none", "declined"].includes(p.stage)
  )
    add(
      "pact:invitation",
      "invitation",
      "叶照",
      "照玄探府之约",
      "照玄旧府罡风未歇，贺崇为补脉法而来，我想看看府内阵纹。你若愿同行，咱们先说定：散财平分，独一份的传承，当面商议。你须修至筑基中期，再从药庄、雪线或古道取妥一路主材，方能抵住那里的罡风。不必赶日子，准备好了再来。",
    );
  if (p.stage === "promised")
    add(
      "pact:accepted",
      "reply",
      "叶照",
      "照玄旧约已记下",
      "同行之约记下了。待你修为稳固、取材妥当，到照玄府外的石阶会合。若身上有伤，务必养好了再来；有别的事耽搁，捎句话便是。",
    );
  if (p.trial === "complete")
    add(
      "pact:completed",
      "news",
      "照玄同行记录",
      "照玄一行已有结果",
      `你已经走出照玄险阵。${p.manual ? "已受照玄护脉法。筑基交锋中，先用守势化劲，下一合接凝神辨影即可用出。" : "此行未得独占传承，撤离险阵的经历仍在。"}分宝与旧怨以当时的决定为准。`,
      "world",
      "public",
    );
  if (s.realm === 1 && p.site !== "zhaoxuan" && pactSparUnlocked(p) && !p.sparred)
    add("pact:spar", "news", "贺崇", "到断碑驿试剑", pactSparInvitation, "relationship");
  if (s.realm === 2 && s.social.met && q.contact !== "none") {
    const message = companionMessage(s);
    if (message) out.push(message);
  }
  if (
    s.realm === 2 &&
    reunionAvailable(s) &&
    s.goldenStory.reunion.stage === "none"
  )
    add(
      "reunion:invitation",
      "invitation",
      "苏婉宁",
      "古渡侧堤之约",
      "古渡侧堤下，竟有一条逆着潮水走的灵脉。我想再去探一回。你若得闲，托驿使捎句话来，我们约在那里见面。不急着赶路——这些年你练成了什么新本事，我可等着瞧。",
      "story",
    );
  if (s.goldenStory.reunion.stage === "departed")
    add(
      "reunion:followup",
      "reply",
      "苏婉宁",
      "分别后留下的短笺",
      reunionFollowup(s),
      "story",
    );
  if (s.realm === 2 && s.outerSea.notice !== null) {
    const at = s.outerSea.notice + 600;
    add(
      `conclave:notice:${at}`,
      "notice",
      "外海道友",
      "诸宗会期",
      `诸宗之会定在第${at}月。赴会的信留在古渡，路上所需的时日请早作打算。错过正会仍可补试，不必为赶会勉强涉险。`,
      "story",
      "public",
    );
    if (
      s.outerSea.reminded &&
      s.conclave.location === "away" &&
      s.conclave.wins === 0
    )
      add(
        `conclave:due:${at}`,
        "notice",
        "古渡驿使",
        "会谷来信已至",
        "五十年之约已至，道友的会谷来信留在古渡。你可安排赴会，也可先完成手边的修行。",
        "story",
      );
  }
  if (canReceiveTournamentNotice(s)) {
    const event = conclaveCalendar(s).upcoming;
    if (event && s.month >= event.announceAt && s.month < event.registerBefore) out.push(tournamentNotice(event));
  }
  const t = s.sectContest;
  if (t.stage !== "unheard")
    add(
      `contest:${t.edition}`,
      "notice",
      "青岳宗内比执事",
      "内比会讯",
      `本届内比定于第${t.starts}月开始。有意比试者，请到山门报备、整顿行装。不愿登台者，自便。`,
      "story",
      "public",
    );
  if (s.social.arena.wins > 0) {
    const chatter = ringsideRumour(s);
    add(
      `arena:qi:${s.social.arena.wins}`,
      "rumor",
      "听松擂台看客",
      chatter.title,
      chatter.body,
      "arena",
      "hearsay",
    );
  }
  if (q.rescue > 0 && q.rescue < 4)
    add(
      "rescue:request",
      "request",
      "古道路站",
      "古道接应的消息",
      "古道险势阻住了归途，路站已接到求援。请先到路站问明内侧消息，带足补给，再作接应。切勿带伤贸然闯阵。",
      "story",
    );
  if (q.rescue === 4)
    add(
      "rescue:resolved",
      "reply",
      "古道路站",
      "接应已有回音",
      "内外接应已成，受困者已沿归路撤出。先前的求援信若还在路上，请见信的道友知悉，无须再为此奔走。",
      "story",
    );
  return out;
}
