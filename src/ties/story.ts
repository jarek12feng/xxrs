import { oathBroken, suGrief, suAbsentAtDuel } from "../nascent-journey/war/record";
import { companionPresent, suNewsPastLimit } from "../friend-journey/presence";
import { rivalFate } from "../conclave/old-debt/fate";
import type { State } from "../world";
import type { MessageDraft } from "../correspondence/sources";
import {
  contactBoundary,
  soloCrew,
  earlyTide,
  ended,
  former,
  married,
  trained,
  type TieAction,
  type Cause,
} from "./record";

export const actions: Record<TieAction, [string, string]> = {
  wait: [
    "留着约书，等我回来",
    "先收好约书。无论闭关多久，出关后都能再议婚事。",
  ],
  apart: [
    "两心相许，各修其道",
    "仍是彼此心上人，今生不再结契。",
  ],
  release: [
    "归还约书，就此作别",
    "往后只作同道，今生不再相恋或结契。她也可以另结良缘。",
  ],
  sendMap: [
    "送去署名的原图",
    "她的名字会留在图上。若旧日约好通信，药队也能循图接应。与送船只能选一次。",
  ],
  sendBoat: [
    "备药，借出第二条船",
    "送船后不能再交图。若她与贺崇结契，这条船还能在雷台下接人。",
  ],
  listen: [
    "独坐听潮",
    "试把两道潮声分开。神识满 18 无需药引。",
  ],
  steady: ["按住前浪，等回声落下", ""],
  follow: ["随第二声迈出石阶", ""],
  withdrawMind: ["收息离开", ""],
  challenge: [
    "把旧账摊在两宗面前",
    "两宗会收走贺崇的外桩印。到时仍可放他离开。",
  ],
  defend: [
    "守住界绳，立反震阵",
    "他已经引雷越界。正式天劫首合护体可多削雷 400，失守多承伤 400。过劫时反震将取他性命。阮芷可以作证。也可直接离开，不立此阵。",
  ],
  mercy: [
    "收起阳符，放他下台",
    "两宗各撤一桩，今后不能再追击。他仍有机会结婴。",
  ],
  betray: [
    "越界追击，强引北台劫雷",
    "他已交印。首重首合削雷与承伤各加 500。你若渡劫成功，他将死于你手。两宗会查验撤印时刻，苏婉宁也会知道。",
  ],
  deliver: [
    "把腰牌亲自交给她",
    "她将立即得知死讯。若不去，驿使会在结婴后第七个月送到。",
  ],
  record: ["交出雷台原簿", "她将亲自核对时刻与印记。"],
  testify: ["请阮芷当面作证", "她会听完目击者的证词。"],
  escort: [
    "把药送到伤船上",
    "若尚未定界，掌尺人会为你标出潮眼，分念同镇每段只需一月。她不会恢复私人来往。",
  ],
  returnSeal: [
    "交还旧印，从此分舟",
    "留给她独自处理此事。此后不再接手这一程护送。",
  ],
};
const evidence: Record<Cause, string> = {
  pact: "两枚指印都在生死帖上。她看了很久。「他签过。我认得这个字。」她把他的名字折进纸里。「我也在契上签过一次。」",
  defend:
    "第一道灼痕在你这边。贺崇先越了绳。她拿尺量过两遍，放下尺。「你的护阵没有过界。今天我只能听到这里。」",
  betray:
    "撤印在先，追雷在后。她亲手把两行时刻圈起来。「请两宗开堂。我作苦主。」",
  storm:
    "第三重雷落时，两台的缆早已分开。她把最后一页贴在膝上。「那天若多一条船……算了。让我坐一会儿。」",
};
function firstPort(s: State) {
  const chart = earlyTide(s)
    ? "旧图上还有婉宁的落款。贺崇当着执事的面，把那一角裁下来，贴在新图上。"
    : "执事把图卷走了。婉宁拦在舷边，要他们拿出当年那张原图。";
  return (
    chart +
    "涨潮了。她解下领船的绶带，蹚回浅滩。最后一个药工没上船，她也不肯走。"
  );
}
export function voyageText(s: State) {
  const v = s.ties?.voyage;
  switch (v?.route) {
    case "married":
      return (
        (v.gift === "sendMap"
          ? "你寄来的原图后头，药队添了十一个名字。"
          : "船靠岸时，贺崇把最后一个药工背了下来。") +
        "他说澄渊宗只认领船人的印。我说，那就别交图。他当真带着我的名字，回去敲了三天门。昨日我们结契了。图上两个名字，往后谁也不许抹。"
      );
    case "school":
      return "宗里送来一张新图，我没接。我把铜尺带走了。浅滩边新起了间学舍，第一张图，学生们一人写一笔。";
    case "crew":
      return s.secretPact.aggressor === "rival" &&
        !s.foundationJourney.cliff?.turns?.includes("he")
        ? "贺崇把我的名字留在了图上。我也翻过照玄的旧约，见过他先伸手的那一页。我把契环还给他了。往后若再同船，交图时我得请个人来作证。"
        : "贺崇把我的名字留在了图上。回程少了一条接人的船，我在礁上等到天亮。我把那两只契环都退给他了。往后我们只同船勘路。";
    default:
      if (v && s.month > v.start) return "陶泊从岸边捎来口信。" + firstPort(s);
      return "澄渊宗邀我领一趟船。贺崇递来一张空图，署名那一栏偏只留了一个位置。药工们还在滩上等第二条船。三个月后我给你回信。";
  }
}
export function inquiry(s: State) {
  const l = s.ties?.loss;
  if (!l) return "";
  if (l.heard === undefined)
    return "阮芷送来贺崇的腰牌。苏婉宁还在下游收缆。驿使在你结婴后的第七个月才会到。";
  if (!l.proof)
    return (
      (former(s)
        ? "她认出腰牌上那条旧绳，把手缩回袖里。"
        : "她将腰牌包进旧图。") +
      "「别先告诉我他是怎么死的。把簿子拿来，或者请那晚守台的人来。」"
    );
  if(l.cause==="betray" && s.nascentJourney.hearing?.decision) {
    const h=s.nascentJourney.hearing;
    return (h.su?"裁书下压着苏婉宁递进来的那一页。":"裁书上留着阮芷的手印。")+
      (h.served?"伤船一栏盖了销讫印。撤印与追雷的两行字，墨迹还清楚。":"澄渊宗收了渡牌，渡工的药单夹在裁书里。");
  }
  const fact =
    (l.proof === "record"
      ? "她摊开公簿。"
      : "阮芷在她对面坐下，从第一声雷讲起。") + evidence[l.cause];
  if (!l.deed) return fact;
  if (l.deed === "returnSeal")
    return (
      fact +
      (l.cause === "betray"
        ? " 她把旧印收进证物匣。两宗的执事接过了呈书。"
        : " 她收下旧印。船离开石阶，没再靠回来。")
    );
  return (
    fact +
    (l.cause === "defend"
      ? " 她留下药箱，又托你把水尺送到公船上。「只这一程。」"
      : l.cause === "storm"
        ? " 她给伤员留了两个位子，独自回到船尾守灯。"
        : " 她收了跳板。「药箱给我。你乘下一条船吧。」")
  );
}
export function receipt(s: State, a: TieAction): string {
  switch (a) {
    case "wait":
      return "苏婉宁把约书卷进竹筒。「出关再谈。纸发黄了，咱们就换一张。」";
    case "apart":
      return "她把约书收进匣底，拿来两支笔。「我也舍不得你。往后各走一程，回来交换路图。」";
    case "release":
      return "她把你的那半张约书还给你。「我说过我心悦你。到今天，我也还这样想。」" +
        (s.foundationJourney.cliff?.token === "thread"
          ? "她解下腕绳，在桌边放好。"
          : s.foundationJourney.cliff?.token === "print"
            ? "她擦净小印上的朱砂，把印收进匣中。"
            : "她把自己的那半张纸折了两回，收进袖里。");
    case "sendMap":
      return "驿使带走原图，图角一行小字还没干。勘潮人，苏婉宁。";
    case "sendBoat":
      return "你把药箱搬上第二条船。船家收了三株药草，解缆入潮。";
    case "listen":
      return (
        "石阶上多出两道脚步声。" +
        (earlyTide(s)
          ? "头一道踩出水花，第二道却从石壁里传来。"
          : "第一声还在空谷里打转，第二声已经踩弯脚边的草。")
      );
    case "steady":
    case "follow":
      return trained(s)
        ? "你独自走完余下的湿阶，掌中尚有一线热息。悟得定潮心。"
        : "脚底一凉，你又站在第一阶。潮声里有一道是空响。";
    case "withdrawMind":
      return "你收起石阶边的灯。";
    case "challenge":
      return "阮芷当众记下时刻。贺崇解下印，摊开空着的两只手。「旧拓在我怀里。你还要么？」";
    case "mercy":
      return "你收起阳符。两边的执事各退三步。苏婉宁向你拱手。";
    case "defend":
      return "你沿界绳立起护阵。阮芷在簿上画下第一道越界的雷痕。";
    case "betray":
      return "印已收走，你仍把阳符朝北台转了半圈。阮芷抬起头，看着你的手。";
    default:
      return inquiry(s);
  }
}
export function reading(s: State) {
  const t = s.ties;
  if (t?.loss) return inquiry(s);
  if (married(s) && suAbsentAtDuel(s)) return "旧信里夹着两人的船契。翻到末页，仍是当年那两行落款。";
  if (suGrief(s)) return oathBroken(s)
    ? "她把一枚烧黑的阵钉压在你寄回的旧图上。「我求你撤阵的时候，他就站在我身后。他听见你的答话了。」图和护航牌一道退了回来。"
    : "她将两只契环穿在同一根绳上。「你撤了阵。我在岸上看得清楚。」她捏着绳头，试了几次才系好。「船上的事，照旧上公簿。别再给我写信了。」";
  const feud=s.nascentJourney?.war?.feud;
  if (married(s) && feud==="exile")
    return "末班船契烧尽了。苏婉宁在海图背面写了个新住址。下面一行小字，「潮枯以前，药船仍由我领。」";
  if (married(s) && feud==="defeated")
    return "贺崇封关那天，苏婉宁把两人的门牌挂在洞府前。药船靠岸，仍有一盏灯从山上下来。";
  if (soloCrew(s))
    return "换班时，渡工把原来两人共用的勘尺交给苏婉宁。她提笔在领舟一栏签下自己的名字。";
  if(s.nascentJourney?.fourth&&contactBoundary(s))return contactBoundary(s);
  if (s.social.bonded && !companionPresent(s)) {
    if (suNewsPastLimit(s))
      return (s.foundationJourney.bond === "covenant"
        ? "你把道契摊平，沿着两个人的名字慢慢抚过。"
        : t?.choice === "apart" ? "当年交换的两张路图还在，纸边已磨起了毛。"
        : "你把那张旧约书展开，又顺着折痕收好。") +
        "驿簿换了许多本，仍查不到苏婉宁的近信。";
    return s.nascentJourney?.ending.legacy.pilot === "sailed"
      ? "当年一同勘过的那张图还在，最后一道墨线通向海上。苏婉宁已经随船远去。"
      : "案上放着你们往来的旧信。苏婉宁眼下不在，等她回来再当面谈吧。";
  }
  if (suNewsPastLimit(s) && !t?.voyage && ended(s))
    return t?.choice === "release"
      ? "退回的那半张约书仍压在匣底。驿簿上再没添过苏婉宁的近信。"
      : "信封里还夹着当年的勘路图。你翻遍了驿簿，也没找到苏婉宁的近信。";
  if (s.realm === 3 && married(s) && companionPresent(s))
    return (
      (rivalFate(s)?.line ?? "") + " 苏婉宁递来一张新图，两处泊位都写上了名字。"
    );
  if (t?.clash) return receipt(s, t.clash);
  if (married(s) && s.conclave.rival?.answer === "refuse" && s.realm === 2)
    return "贺崇忽把外桩推过界绳，第一道雷痕落在你的石阶上。阮芷按住公簿。你可请两宗收印，也能直接退离，照常渡劫。";
  if (t?.focus === "listen") return receipt(s, "listen");
  if (t?.voyage) {
    const date = t.voyage.route
      ? "第" + (t.voyage.start + 3) + "月 · 苏婉宁回信　"
      : "";
    return date + voyageText(s);
  }
  if (s.foundationJourney.bond === "covenant")
    return s.nascentSoul.trialWon
      ? "苏婉宁在旧图背面添了两道折痕。「夫君，你的行囊还装得下么？这回我把来回的路都画在一张纸上了。」"
      : "她把约书叠好，与你一人收起一份。「夫君，你进禁室那天，我在门外替你守着。」";
  if (s.nascentSoul.ceremony === "witnessed") return "约书上并排落着你们两人的名字。苏婉宁拉住你的袖口。「走吧，饭快凉了。」";
  if (s.nascentSoul.ceremony === "discussed") return "苏婉宁把约书摊在灯下。「咱们商量过的几件事，都记在这儿了。你再看看？」";
  if (t?.choice === "apart") return "苏婉宁把两张新图并在一处。「这回你走得远些。快跟我讲讲，山那头是什么样子？」";
  if (t?.choice === "release") return "匣底还压着退回的那半张约书。新送来的公图上，苏婉宁只在勘路一栏落了款。";
  if (t?.choice === "wait" || s.nascentSoul.ceremony === "deferred")
    return "旧约还收在竹筒里。苏婉宁把它搁在案边。「今日咱们是续约，还是先喝杯茶？」";
  if (ended(s))
    return "苏婉宁合起两张路图。「我还要去海上看看。你的那程路，也好好走。」";
  if (s.foundationJourney.bond === "promised") return "纸上已落了苏婉宁的名字。她把笔递给你。「另一行我给你留着。你想好了再写。」";
  if (s.social.bonded)
    return "她把一张空白的约书放在桌上。「我想过许多次，一起走到最后。可真到了这里，我还是想听你自己说。」";
  return "桌上搁着两封未封口的信。窗边的尺绳上，仍留着两个人量过的刻痕。";
}
export function tieBenefit(s: State, action?: TieAction) {
  if (s.nascentSoul.trialWon) return "";
  if (action === "apart" || (!action && s.ties?.choice === "apart"))
    return "金丹六印次轮守神可多破一印，多回丹元 2。";
  if (action === "release") return "日后可独坐听潮，悟得定潮心。";
  if (!action && s.foundationJourney.bond === "covenant")
    return "金丹六印首轮护体可多开一印。";
  return "";
}
export function tieLetters(s: State, before?: State) {
  const out: MessageDraft[] = [];
  if (!before || s.status !== "alive" || before.life !== s.life || !s.ties)
    return out;
  function post(
    id: string,
    title: string,
    body: string,
    received: number,
    sender = "苏婉宁",
  ) {
    out.push({
      id: "ties:" + id,
      kind: "news",
      sender,
      title,
      body,
      received,
      reliability: "personal",
      destination: "story",
      expires: null,
    });
  }
  const t = s.ties,
    v = t.voyage,
    l = t.loss,
    old = before.ties;
  if (v && !old?.voyage) post("sail", "两处空白", voyageText(s), v.start);
  if (v && before.month < v.start + 1 && s.month >= v.start + 1)
    post("shore", "署名那一栏", firstPort(s), v.start + 1, "陶泊");
  if (v?.route && !old?.voyage?.route)
    post(
      "return",
      married(s)
        ? "两枚契环"
        : v.route === "school"
          ? "滩上的学舍"
          : "退回的契环",
      voyageText(s),
      v.start + 3,
    );
  if (l?.heard !== undefined && old?.loss?.heard === undefined)
    post("seal", "腰牌已送达", inquiry(s), l.heard, "阮芷");
  return out;
}
