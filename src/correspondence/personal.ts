import { playerLetter } from "./player-letter";
import { bereaved, formalSuExchange } from "../ties/record";
import { companionContact } from "../nascent-soul/contact";
import { companionIntimacy } from "../companion-voice";
import type { State } from "../world";
import { goldenStoryQuote } from "../golden-story/rules";
import { reunionFollowup, reunionAvailable } from "../golden-reunion";
import { pactQuote } from "../secret-pact/rules";
import { LETTER_LIMIT, type Letter } from "./state";
import type { MessageDraft } from "./sources";
export type Contact = "su" | "ye";
export type PersonalTopic = "greeting" | "inquiry" | "invite" | "later";
export type WriteAction = {
  kind: "write";
  recipient: Contact;
  topic: PersonalTopic;
};
export const personalTopics: Record<PersonalTopic, string> = {
  greeting: "捎信报平安",
  inquiry: "询问近况",
  invite: "写信约见",
  later: "告知暂缓相约",
};
export function personalContacts(s: State): { id: Contact; name: string }[] {
  const out: { id: Contact; name: string }[] = [];
  if (
    s.social.gender === "male" &&
    s.social.met &&
    !bereaved(s) && s.foundationJourney.contact !== "none"
  )
    out.push({ id: "su", name: "苏婉宁" });
  if (s.correspondence.letters.some((l) => l.id === "pact:invitation"))
    out.push({ id: "ye", name: "叶照" });
  return out;
}
function chapter(s: State, who: Contact): string {
  // Only received news opens a new exchange; private journey progress must not leak.
  const learned = s.friendJourney.facts.filter(f => f.learnedAt !== null).at(-1);
  const journey = learned ? `-${learned.id}` : '';
  return who === "ye"
    ? `${s.realm}-${s.secretPact.stage}-${s.secretPact.trial}`
    : `${s.realm}-${s.foundationJourney.rescue}-${s.goldenStory.companionLetters.includes(4) ? "known" : "unknown"}-${s.goldenStory.reunion.stage}${journey}`;
}
export const personalId = (s: State, a: WriteAction) =>
  `personal:${a.recipient}:${a.topic}:${chapter(s, a.recipient)}`;
export const replyId = (id: string) => id.replace(/^personal:/, "answer:");
export function pendingPersonal(s: State, who: Contact): boolean {
  const ids = new Set(s.correspondence.letters.map((l) => l.id));
  return s.correspondence.letters.some(
    (l) => l.id.startsWith(`personal:${who}:`) && !ids.has(replyId(l.id)),
  );
}
export function personalQuote(s: State, a: WriteAction): string {
  if (!personalContacts(s).some((c) => c.id === a.recipient))
    return "尚未留下可靠的联络方式";
  if (!Object.hasOwn(personalTopics, a.topic)) return "没有这种书信";
  if (s.correspondence.letters.length >= LETTER_LIMIT - 1)
    return "旧信已满，暂不能寄出新信";
  if (pendingPersonal(s, a.recipient)) return "上一封信尚在驿路上，先候回音";
  if (s.correspondence.letters.some((l) => l.id === personalId(s, a)))
    return "这番话已经捎去，待有新的经历再叙";
  if (a.topic === "invite")
    return a.recipient === "su"
      ? goldenStoryQuote(s, { kind: "reunion", action: { kind: "invite" } })
          .error
      : pactQuote(s, "promise").error;
  if (a.topic === "later") {
    if (a.recipient === "ye") return pactQuote(s, "decline").error;
    if (s.goldenStory.reunion.stage !== "none")
      return "已有的约定仍在，暂缓书信不能取消同行";
  }
  return "";
}
export function outgoingLetter(s: State, a: WriteAction): Letter {
  const name = a.recipient === "su" ? "苏婉宁" : "叶照";
  const body = playerLetter(s, a);
  return {
    id: personalId(s, a),
    kind: "reply",
    sender: `我 → ${name}`,
    title: personalTopics[a.topic],
    body,
    received: s.month,
    read: true,
    followed: false,
    response: "none",
    destination: "relationship",
    reliability: "personal",
    expires: null,
  };
}
function canReplyByPost(s: State) {
  if (bereaved(s) || s.ties?.loss || s.foundationJourney.contact === "none") return false;
  const contact = companionContact(s);
  if (!contact.reliable) return false;
  if (s.realm === 1) return ![1, 2, 3].includes(s.foundationJourney.rescue);
  if (s.realm === 2) return reunionAvailable(s);
  // A letter sent before the breakthrough may still be on the road. Only
  // resume correspondence once the player has emerged with a current address.
  return s.realm === 3 && s.nascentSoul.emerged &&
    contact.availableForMeeting && (contact.present || contact.invitationCurrent);
}

/** The courier follows game time, never wall time; replies grant no knowledge or rewards. */
export function personalReplies(s: State): MessageDraft[] {
  const ids = new Set(s.correspondence.letters.map((l) => l.id));
  return s.correspondence.letters
    .filter(
      (l) =>
        l.id.startsWith("personal:") &&
        !ids.has(replyId(l.id)) &&
        s.month >= l.received + 1,
    )
    .map((l) => {
      const [, who, topic = ""] = l.id.split(":");
      const su = who === "su";
      const reachable = su
        ? canReplyByPost(s)
        : s.realm === 1 &&
          ["none", "declined", "promised"].includes(s.secretPact.stage);
      const body = !reachable
        ? "驿使回执：信已留在旧联络处，未能确认本人收信。此行未见着人，也没打听到近讯。若有回音，再为你捎来。"
        : su ? suReply(s, topic) : yeReply(s, topic);
      return {
        id: replyId(l.id),
        kind: "reply",
        sender: reachable ? (su ? "苏婉宁" : "叶照") : "药路驿使",
        title: `回音：${l.title}`,
        body,
        destination: topic === "invite" ? "story" : "relationship",
        reliability: "personal",
        expires: null,
      };
    });
}

function yeReply(s: State, topic: string) {
  if (topic === "later") return "好，名册上我先空一行。你哪天愿意去了，再亲笔补上。";
  if (topic === "invite") return "我把你的名字添上了。咱们在古道外缘会合，早到的等一等，不限日子。";
  const promised = s.secretPact.stage === "promised";
  if (topic === "inquiry") return promised
    ? "我在逐根试阵钉。到了古道，劳你再验一遍，咱们当面分好各自守哪一处。"
    : "我正抄照玄府的阵图。你若想先过过目，我可以连同分宝的约定一道寄来。";
  return promised
    ? "平安就好。照玄府的罡风还没歇，护身药可别省。咱们照约在古道外缘见。"
    : "多谢报平安。同行的事不急，我还没在同探帖上落你的名字。";
}

function suReply(s: State, topic: string) {
  const close = companionIntimacy(s);
  const stage = s.goldenStory.reunion.stage;
  // A reply can arrive after both parties have already reached the dike.
  if (topic === "invite" && stage !== "none" && stage !== "invited") {
    if (stage === "departed") return "你的约帖绕了一圈才到。侧堤的事已经办完，往后有新水线，我再托渡房给你捎图。";
    return "咱们倒比驿船快。信刚送到侧堤，送信人问我约的那位道友来了没有。我指了指岸上两行脚印。";
  }
  if (formalSuExchange(s)) {
    if (topic === "invite") return "约帖收到了。请道友到古渡侧堤，循尺绳上的记号来。我带图过去。";
    if (topic === "later" && s.realm === 1) return "知道了。我随药队走，量过的几段会留在山下。";
    if (topic === "later") return "知道了。我照原定的船期走，若改了水道，渡房自会留图。";
    if (topic === "inquiry") return s.realm === 1
      ? "劳道友挂念。山路上改过的几处，我都留了副图，托药队带去。"
      : "劳道友挂念。险滩的图要核过才好交给船家。等落了印，请到渡房取一份。";
    return s.realm === 1
      ? "信收到了。道友平安便好。药队在山口换了路标，再走这条路，认准新记号。"
      : "信收到了。你一路平安就好。往后若有水路的消息，托渡房转交便是。";
  }
  if (s.realm === 3 && (topic === "greeting" || topic === "inquiry")) {
    if (topic === "inquiry") return close === "spouse"
      ? "夫君，今早我带徒弟们去量水。回来一看，他们竟把我当年标错的一处也找出来了。等你回来，我指给你看。"
      : close === "beloved"
        ? "方才在渡口听见有人喊你的名字，我竟回头找了好一阵。河上的风还是那么大，过几日我再去量水。"
        : "你问我近来忙什么？我把旧图翻出来了。河道换了好几回，有些地方连船家都认不出了。";
    if (close === "ordinary") return "好，不叫前辈。你也别光写平安两个字呀。那道雷落下来时，你可看清了云上的光景？";
  }
  if (topic === "inquiry") return suInquiry(s);
  if (topic === "invite") return "好呀，古渡见！你到了找那根尺绳，认准咱们的旧记号，我在侧堤等你。";
  if (topic === "later") return "那就等你忙完再约吧。趁这工夫，我正好去补图上空着的那一角。";
  if (close === "spouse") return "夫君，平安两个字我看见啦。可你就不能再多写两行么？哪怕说说路上吃了什么也好呀。";
  if (close === "beloved") return "拆信前我还想，知道你平安就够了。可读到落款，又把纸翻了个面……下回多写几句，好不好？";
  if (s.realm === 2 && s.goldenStory.reunion.metAt !== null)
    return "平安就好。侧堤上那道水痕还在，退潮时我拿它校了两回尺。";
  return s.realm === 2
    ? "听说你结丹了，我还惦记一件事。从云上往下看，那条河究竟拐了几道弯？下回画给我瞧瞧吧。"
    : "平安就好！你这一路可碰见过哪张旧图画错了？替我记下来，回头咱俩去瞧瞧。";
}

/** Use delivered news only. A boatman's sighting cannot confirm her return. */
function suInquiry(s: State): string {
  const known = s.friendJourney.facts.filter(f => f.learnedAt !== null).at(-1);
  if (known) {
    switch (known.id) {
      case "preparing": return "我在翻侧堤的旧图。浅滩最窄的地方，三张图竟画了三种宽窄，非得亲自量一回才行。";
      case "traveling":
      case "returned": return "你问的那段浅滩，我还欠你一张准图。船上传话，一人一个说法，等我亲笔把水深写给你吧。";
      case "resting":
        if (s.friendJourney.carried === "lamp") return "灯下的莲纹已经拓全了。我把原拓放在图夹里，等你来取。";
        if (s.friendJourney.carried === "seal") return "镇渊印压住的那道横流，底下竟有条暗槽。你来看图时我指给你看。";
        return s.friendJourney.suppliedAt !== null
        ? "你寄的灵草派上用场啦。浅滩的图也保住了，等墨干透，我再抄一份给船家。"
        : "胳膊擦破了点皮，卷图时还有些疼。倒是那两页纸，晒干了也看不清了，真叫人心疼。";
      case "complete": return s.friendJourney.carried || s.friendJourney.suppliedAt !== null
        ? "我把浅滩图抄好啦。下回见面，你来扮一回掌舵的，看我画得够不够明白？"
        : "手臂早好啦。石桩外头我仍空着，等再有机会，我要亲手把那一格补满。";
    }
  }
  const r = s.goldenStory.reunion;
  if (r.stage === "departed") return reunionFollowup(s);
  if (r.stage === "invited")
    return "古渡的约定我记着。手头的事办妥再来，到了寻尺绳上的旧记号，别认错了。";
  if (["met", "planned", "anchored", "resolved", "shared"].includes(r.stage))
    return "侧堤那几处水尺，还是照说好的来。纸上说不清潮势，等到堤边，我指给你看。";
  if (s.goldenStory.companionLetters.includes(4))
    return "结丹后，我又惦记起侧堤下的潮隙。从前看不清的水下灵脉，如今总算能试着探一探。你若有意，我们约在古渡见面？";
  if (s.foundationJourney.rescue === 4 && s.foundationJourney.target === "companion" && s.foundationJourney.whereabouts === "rescued")
    return "古道那回，你在外头接应，我才敢往回走。那几个回讯的记号，可别忘了。近来我也该静下心修行，待有进境，再写信给你。";
  if (s.foundationJourney.whereabouts === "away")
    return "我还循先前说的路走，信照旧处寄便好。你安心修行，别惦记着赶来。下回见面，我可要听听你都去了哪里。";
  return "信收到了。旧图上还有几处我拿不准，想再走一遍。你呢，近来修行可顺遂？";
}
