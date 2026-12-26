import {
  hasMirror,
  mirrorWarning,
  mirrorThunder,
  contestWarning,
} from "./mirror";
import { wickRule, wickReceipt } from "./wick-story";
import { married } from "../../ties/record";
import { keptOrder } from "../../lizhao/aman/pilot";
import { laterBell } from "./bell-story";
import type { State } from "../../world";
import {
  result,
  bindsLightning,
  canContest,
  holdsMark,
  doubled,
  atPlatform,
  trueBank,
  release,
  type DebtMove,
} from "./record";
import { tideCost, wardRule, wardBonus, solo, shared as half } from "./combat";
import { combatUnit } from "../../combat";
import { returnCord } from "./return-cord";
import { pairedReceipt, pairedTrace, presentTidePartner, tidePartner } from "./paired-tide";

export function debtReceipt(s: State) {
  const r = s.conclave.rival!;
  switch (r.answer) {
    case "petition":
      return wickReceipt(s);
    case "boundary":
      return "你请值守长老把界钉砸进石缝。贺崇伸脚碾碎半截红缆。「这道线拦得住雷。等你下了台呢？」";
    case "witness":
      return (
        (s.secretPact.aggressor === "player"
          ? "你在渡灯社的公簿上补了一行。「照玄府，是我先毁约。」"
          : "贺崇把写着自己先毁约的那页钉上了公示板。") +
        (married(s)
          ? "苏婉宁接过公簿。「今夜各守各的雷台。等你们都下来，我有句话要说。」"
          : "值守弟子收了公簿，在两座雷台间钉下界桩。")
      );
    case "intercept":
      return "贺崇解下北台印，递给值守弟子。你在袖中翻转阳符，把最后一根引雷线埋过了界钉。";
    case "contest":
      return "贺崇在生死帖上按下右掌。「照玄一简，归潮一符。我问你最后一回，敢不敢同渡？」你把阳符扣在雷台上。两座雷台之间，阴阳两纹渐渐接成一线。";
    case "reverse":
      return "你把外桩的铜环倒扣，青火沿石沟退回海里。贺崇松开手。「你连这一手也学去了。好，照玄的账，改日再算。」";
    case "refuse":
      if (married(s))
        return "值守弟子刚接过公簿，贺崇忽将外桩往前一推。界绳上多了一道焦痕。阮芷冲上石阶，伸手拦在你们中间。";
      return "你将外桩交还值守弟子。贺崇在石阶下站了一会儿，收走了红缆。旧账仍悬着。";
  }
  const outcome = result(s);
  const pair = pairedReceipt(s, outcome);
  if (pair) return pair;
  switch (outcome) {
    case "passed":
      return "贺崇取走了分潮符。你踏上石阶时，水已经漫过靴面。";
    case "won":
      return "铜符落在你掌中。贺崇割下空灯，左手仍攥着那根红缆。";
    case "shared":
      return (
        "你按住铜符，拓下阳纹，把阴纹留给了贺崇。他用左手写下分取数目，空出落款。" +
        (s.secretPact.aggressor === "player"
          ? "「这回，倒肯等我写完了。」"
          : "「上回若肯等叶照写完，也不至于……你收好。」")
      );
    case "lost":
      return r.bank !== trueBank(s)
        ? (trueBank(s) === "lamp"
            ? "水纹一碰就散。"
            : "红缆落回水里，末端只系着一盏空灯。") +
            "贺崇已收走铜符，一道回浪从背后拍来。"
        : "你被回浪逼退半步。贺崇接住浮起的铜符，左手仍扣着那根红缆。";
    default:
      return "你扯住实缆。贺崇手腕一翻，铜符沿缆滑到你们中间。";
  }
}
export function debtScene(s: State) {
  const r = s.conclave.rival!,
    player = s.secretPact.aggressor === "player",
    shared = result(s) === "shared";
  const shore = atPlatform(s);
  const close = shore ? !!r.answer : !!result(s);
  const cord = close && !shore ? returnCord(s) : undefined;
  const stake = tideCost(s) * combatUnit(2);
  const choices: { action: DebtMove; label: string }[] = [];
  let place = "",
    say = "",
    trace = "",
    cost = "";
  if (close) {
    trace = debtReceipt(s);
    if (!shore) say = cord?.say ?? "";
    cost = shore
      ? bindsLightning(r.answer)
        ? (r.answer === "contest" ? "已立生死约。" : "阳符已越界。") +
          contestWarning(s) +
          "你若渡过三重雷，阳符将取他性命。"
        : r.answer === "refuse"
          ? "天劫照常，外桩之约到此为止。"
          : wardRule(r.answer === "reverse", keptOrder(s), hasMirror(s))
      : "守珠傀儡首合承伤 " +
        (stake > 0 ? "+" : "最多减 ") +
        Math.abs(stake) +
        "。符已分定，撤回也不会重置。";
  } else if (shore) {
    const years = Math.floor((s.month - r.arrived) / 12);
    place = "雷台外桩" + (years > 0 ? " · 归潮别后" + years + "年" : "");
    say = shared
      ? "我拿那半道阴纹试了十七次。总算试出来了，外桩能替台上的人分一道雷！"
      : result(s) === "won"
        ? "我从断缆上摸出了半道阴纹。符在你手上，挂外桩的人却是我。"
        : "认得这道铜符么？你在归潮吃过的那道回浪，今夜也能引雷。";
    if (s.conclave.bell?.choice === "cut")
      say = "当年你截开两道水，我在对岸看得分明。今夜换我来分这道雷。";
    else if (s.conclave.bell?.choice === "join")
      say = "你在归潮抢了我半步，今天总该让我先上外桩了吧？";
    else if (s.conclave.bell?.choice === "carve")
      say = "阿满把那张碑拓给了我。他说，欠你那一笔，得我自己来还。";
    else if (s.conclave.bell?.choice === "send")
      say = "阿满托我捎了这截绳结。你认得吧？";
    say += married(s)
      ? "婉宁说，两边的桩隔远些。你要是还想争，我在北台候你。"
      : player
        ? "我还留着照玄那页旧约呢。怎么，这回也打算趁我不备先下手？"
        : "在照玄府是我先动的手。你要算这笔账，等雷散了就来渡口找我。";
    trace =
      laterBell(s) ||
      (s.conclave.snowCase?.answer === "sign"
        ? "阮芷的证词压在公簿下。贺崇把签过名的那页展平，避开了沾水的桌角。"
        : "旧约摊在石上，贺崇的姓名下留着一方空白。");
    if (keptOrder(s))
      trace += "贺崇用右手扣住第二枚铜环。离照的药签还系在腕间。";
    else if (s.lizhao.pilot && s.lizhao.allocation === "seize")
      trace += "贺崇只用左手试了试外桩。公簿下压着一只纸船，船底露出半个邵字。";
    if (canContest(s))
      trace += married(s)
        ? " 公簿最后还夹着一封生死帖，两道雷纹各指一座高台。"
        : " 他摘下北台印。界钉下还空着一道细槽，与你的阳符相合。";
    else if (s.foundationJourney.cliff?.turns?.includes("he"))
      trace +=
        " 贺崇屈伸右腕。「断潮崖上，若非你拉我那一把……」他把那截旧缆放到你手边。";
    choices.push(
      {
        action: "witness",
        label: married(s) ? "应苏婉宁之请，各守一台" : "请长老立界钉，各渡各劫",
      },
      ...(holdsMark(s)
        ? [{ action: "reverse" as const, label: "倒扣铜环，自引余雷" }]
        : []),
      { action: "refuse", label: "收起公簿，独自渡劫" },
      ...(canContest(s)
        ? [
            {
              action: "contest" as const,
              label: married(s) ? "翻看生死帖" : "察看界钉下的引雷槽",
            },
          ]
        : []),
    );
    cost =
      (keptOrder(s)
        ? "立界后护体、辨势皆可。" + (holdsMark(s) ? "自引仍用辨势。" : "")
        : holdsMark(s)
          ? "立界后用护体承雷，自引则用辨势导雷。"
          : "立界后用护体承雷。符纹已失，无法自引。") +
      "正式天劫第一重首合额外削雷 " +
      wardBonus +
      "。立界只隔劫雷。下台后，恩怨照算。";
  } else if (!r.bank) {
    place = doubled(s) ? "渡灯社 · 双灯阵" : "渡灯社 · 单灯阵";
    say = player
      ? "那年叶照连分取簿都没摊开，你的手就伸了过来。今日这道符，你还要抢？"
      : "照玄那回我先动的手。今日两家各凭本事，别把那笔账算到撑船的弟子头上。";
    trace = (doubled(s) ? "石阶上又亮起一盏灯。" : "") + (trueBank(s) === "lamp"
      ? "水纹随风倒走，灯下那根红缆却绷得笔直，铜屑正往下落。"
      : "灯下的红缆随风飘起。水面另有一线逆流而上，细密的铜屑沿着它往回滚。");
    choices.push(
      { action: "lamp", label: "扣住灯下的红缆" },
      { action: "wake", label: "探向水中的细纹" },
    );
  } else {
    place = "分潮符";
    say = "你也看清了？左边是你的船，右边是我的。你到底肯不肯松手？还是想连我这条船也一块儿管了？";
    trace =
      release(s) === "sink"
        ? "水流托着铜符往上冲，符背贴住上沿。下方的石槽恰好空出一线。"
        : "铜环猛地一沉，铜符卡在槽底。上沿露出一道能容铜符滑出的缺口。";
    choices.push(
      { action: "lift", label: "提缆出槽" },
      { action: "sink", label: "压缆入水" },
      { action: "split", label: "各拓半道符纹" },
    );
  }
  const partner = !shore && presentTidePartner(s);
  if (!shore && !partner && !close && tidePartner(s))
    trace = "外桩上只剩裴逐风当年打的旧结。贺崇独自绷紧了缆绳。" + trace;
  if (partner && close && !say)
    say = shared ? "阳纹归你，阴纹归我。说好了，一人一半。"
      : result(s) === "won" ? "好，分潮符归你。逐风，收缆。"
        : "分潮符我收下了。逐风，你我说好的事，照旧。";
  if (partner && !close) {
    say = !r.bank
      ? partner === "peer" ? "逐风，药船走外道。我只要这道符。等我收手，换步！"
        : "逐风，你看槽底的剑痕。铜环一转，这道符便归我。"
      : partner === "peer" ? "好眼力，竟能从他脚下取缆。这道符，你要独吞，还是同我各拓一半？"
        : "贺某许他的半招，就在这铜环底下。你若肯分拓，我便让出阳纹。";
    trace = pairedTrace(partner, !r.bank, trueBank(s) === "lamp", release(s) === "sink");
  }
  if (!shore && !close)
    cost =
      `守珠傀儡首合承伤，独取最多减 ${solo * combatUnit(2)}，分拓最多减 ${half * combatUnit(2)}，失手或径直迎战 +` +
      stake +
      "。深殿真诀只认整符，分拓可抢他半步，夺取截流身法。落手无悔。";
  if (shore && married(s) && r.answer === "refuse")
    cost = s.ties?.clash
      ? "北台有新记录，查验雷痕可回看。"
      : "可以查验越界雷痕，也可以退离，独自渡劫。";
  if (shore && r.answer === "petition") cost = "两人已撤桩。";
  if (shore && r.wick?.choice) cost += wickRule(s);
  if (!shore) cost += mirrorWarning(s);
  else if (!close && hasMirror(s))
    cost += "立界时镜心再削雷 " + mirrorThunder * combatUnit(2) + "。";
  return {
    place: place || (shore ? "雷前之约" : "符归何人"),
    say,
    trace,
    cost,
    choices,
    partner,
    cord,
    shore,
    close,
  };
}
