import type { State } from "../world";
import { firstRosterEnds } from "../timeline/first-roster";

export const snowHandedOver = (s: Pick<State, "month">) =>
  s.month >= firstRosterEnds;

export function snowPouchAge(s: State) {
  const sewn = s.proofChronicle?.entries.find(
    (entry) => entry.fact === "pouch",
  );
  if (!sewn || sewn.month > s.month) return;
  return s.month - sewn.month;
}

export function snowHands(s: State) {
  return snowHandedOver(s)
    ? {
        healer: "掌药人",
        watch: "守门弟子",
        healerArt: "/art/scene-people/lizhao-apothecary-v1.webp",
        watchArt: "/art/foundation-journey/frontier-boatman.webp",
      }
    : {
        healer: "温蘅",
        watch: "季衡",
        healerArt: "/art/characters/wenheng.webp",
        watchArt: "/art/initiation/jiheng-standing.webp",
      };
}

// The date belongs to the repair. It is not necessarily the last time the two met.
export function snowStitch(s: State) {
  const months = snowPouchAge(s);
  if (months === undefined) return;
  const wasLongAgo = months >= 20 * 12;
  if (snowHandedOver(s))
    return {
      mark: "掌药人从旧针匣里拣出一截褪色的青线，挨着你的囊口比了比。",
      tight: "越拽越紧。掌药人把手缩回袖里，试着只用两根指头去挑。",
      loose: "囊口松开，露出绣歪的「禾」字。掌药人把多出的那一弯描进值簿。",
      stop: "且慢。山上戴着厚手套，捏不住这么细的线。",
      reply: "难怪照着温蘅的针样缝总差一点儿。原来少了这一针！下批药囊就照这个缝。",
    };
  const apprentices =
    wasLongAgo &&
    s.qiJourney.commissions.includes("herbs") &&
    s.adventure.rescueChoice === "roots";
  return {
    mark: wasLongAgo
      ? "温蘅凑近去看「禾」字，白发从耳后滑下来。她用小指勾了勾你囊口的青线。"
      : "温蘅捻了捻自己补过的那道青线，又把药囊托近了些。",
    tight: "结越收越死。温蘅抬手拦住你，囊口只余一截短线。",
    loose: "温蘅挑起线弯，摊开另一只手。你轻轻拍了拍囊底，半点药末也没落下。",
    stop: "别使劲！那年有个孩子，手冻得捏不住线，急得拿牙咬。",
    reply: apprentices
      ? "你送来的四株草，我分给了两个小药童。如今教人留这一弯的，倒是他们了。"
      : wasLongAgo
        ? "还真不漏。瞧，我补的这几针，比我眼神经用。"
        : "这回不漏了。绳上也得留这么一弯，戴着手套才好抓。",
  };
}

export type SnowPull = "tight" | "loose";

export function snowHealerArt(s: State, pull?: SnowPull) {
  const age = snowPouchAge(s);
  if (age === undefined || snowHandedOver(s)) return snowHands(s).healerArt;
  const pose =
    pull === "tight" ? "stop" : pull === "loose" ? "loop" : "inspect";
  return `/art/reunions/${age >= 240 ? "wen" : "young"}-${pose}.webp`;
}

export function snowClosureArt(s: State, outcome: string, done: boolean) {
  if (outcome === "protect") return snowHealerArt(s, "loose");
  if (snowHandedOver(s)) return snowHands(s).watchArt;
  return done
    ? "/art/reunions/ji-bow.webp"
    : outcome === "public"
      ? "/art/reunions/ji-page.webp"
      : "/art/reunions/ji-rope.webp";
}

export const laterGate = {
  entrance:
    "碑上「全队撤回」四个字落满了雪。守门弟子带来两卷封存的门令，掌药人正照温蘅留下的原页清点伤者。",
  investigate:
    "主门令上有季衡的印，韩肃另发的西门令却夹在挪售阵石的凭单里。掌药人展开温蘅亲笔补录的诊页。「少报的几个人，都记在这儿。」",
  trial: "主门旧闸已经弯了，西门槽里却还留着断绳。守门弟子把绳头递到你手边。",
  tested:
    "引绳还承得住一个人的分量。掌药人一一念出旧页上的名字，守门弟子照着季衡留下的主门令，找到了那夜未查的西门。",
  public:
    "你和当值弟子立起新碑。韩肃另发封门令，季衡未查西门，温蘅低报伤亡，一笔笔照原件刻下。药队取走了拓本。",
  protect:
    "掌药人递给你一张夹在诊页里的旧笺。温蘅写道「我自己的名字照写，别把人家的住处抄出去。」你们封存原页，隐去住址，将副页交给见证人。",
  repair:
    "你和守门弟子架起新留引。新绳压在旧槽上，分毫不差。药队把两封令和温蘅亲笔补录的旧页分送两处堂口。",
};

export function laterDecision(s: State, outcome: string) {
  if (!snowHandedOver(s)) return;
  if (outcome === "protect" || outcome === "public" || outcome === "repair")
    return laterGate[outcome];
}

export function snowReply(s: State, outcome: string) {
  const { healer, watch } = snowHands(s);
  const later = snowHandedOver(s);
  if (outcome === "protect") {
    if (snowPouchAge(s) !== undefined)
      return {
        speaker: healer,
        before: later
          ? "温蘅留的针样我描过了。陪我去一趟避风石吧，照你囊口那样，多留一弯给人抓。"
          : "你囊口那一弯，戴着手套都能挑起来。陪我到避风石那边试试？这回得留得更长些。",
        after: later
          ? "刚才有人背着药，隔着手套就抓住了。那根青线我留着，给下一班的人认。"
          : "刚才有人背着药，一把就捞着了。我补了这么多年药囊，头一回见这道针脚用在山上。",
      };
    if (later)
      return {
        speaker: healer,
        before: "我收了根旧绳。陪我到避风石后头试试吧。",
        after: "我在石头那边也摸得到动静。下回换班，教他们也来试一遍。",
      };
  }
  if (!later) return;
  return outcome === "public"
    ? {
        speaker: watch,
        before:
          "新碑上刻着两道令。我正要领孩子们去看看那两道闸。肯来带一段么？",
        after: "这回他们记住了。站在主门上，看不全西门的路。",
      }
    : {
        speaker: watch,
        before: "新绳架起来了。劳你在风口接一把，让我师弟自己放绳。",
        after: "我师弟自己顶开了冻闸。轮到他守夜了。",
      };
}
