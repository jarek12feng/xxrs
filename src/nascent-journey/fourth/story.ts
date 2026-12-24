import {
  broken,
  cultivationBonus,
  distant,
  keepsHeart,
  relation,
  supportLimit,
  detourCost,
} from "./consequence";
import { fourthReply } from "./player";
import type { State } from "../../world";
import { unbound } from "../../ties/record";
import { result } from "../../conclave/old-debt/record";
import { cost } from "./options";
import {
  bond,
  promotion,
  stillHere,
  type FourthMove,
  type Fourth,
  type Tie,
} from "./record";

const first: Record<Tie, string> = {
  former:
    "那年退回的约书，我已经收好了。今天这封，是你走后第二天写的。贺崇，你也留下听。",
  wife: "贺崇，先把长老印收好。我领第四条船，舵上只听我的。",
  beloved: "你上雷台那夜，我写了封信。等你下来，又没舍得给你看。",
  past: "这封信晚了些。那年你把约书推回来，第二日我还去了一趟渡口。",
  captain: "我领末舟。你们哪一位先拿到潮心，记得回头看我的灯。",
  absent: "",
};
function oldLetter(s: State, f: Fourth) {
  if (f.tie === "former")
    return "我写的是「我还想等你」。等到第三封，我没再写了。后来贺崇来接我，我自己把缆递给了他。";
  if (f.tie === "past")
    return "我写了个「等」字。那天风大，纸吹到了水里。我捡回来，改画了这道回流。";
  return unbound(s)
    ? "我写的是「若你不回来，我就自己渡」。不结契那句话，我记得。你也记住，别替我挑哪条船。"
    : "我在信上写了两遍你的名字。头一遍手抖，写歪了。你倒好，一回来就问我北台是谁赢了。";
}
export function endSpeech(f: Fourth) {
  if (distant(f)) {
    if (f.tide !== "seize")
      return "刚才你托起船，我头一个在图上写了你的名字。那七张拓纸还是空的。护航牌留下吧。";
    if (f.tie === "beloved")
      return "你回来，我会给你留灯。船上的人再喊第二遍时，我不会等你了。把护航牌还给我。";
    if (f.tie === "former")
      return "那年我等的是你。这一回，喊了三声还在等你的，是一船人。以后有事，找渡工。";
    return f.tide === "seize"
      ? "你伸手时，船上的孩子也伸了手。护航牌留下，往后我自己领舟。"
      : "我收过一份有你名字的约。今日这份，我替船上的人收回去。";
  }
  if (f.reply === "regret")
    return "我喊你的时候，你回头了。那年我想听的那句话，今天也听见了。贺崇，咱们回家。";
  if (f.reply === "bless")
    return "方才你说长长久久。往后每年开渡，我们都在这儿摆三只酒盏。你来不来？";
  if (f.tie === "former")
    return f.invitation === "word"
      ? "这封信我烧了。你救下来的小徒弟说，他也想学你那一手。贺崇，给他让个位置。"
      : "把咱们三个的名字都写上吧。回去我就坐贺崇的船了。";
  if (f.tie === "beloved")
    return "浪打过来的时候，我还怕你听不见呢。可我一喊，你就回头了。今晚让我把那封信念给你听，好不好？";
  if (f.tie === "wife")
    return "贺崇，你守北岸。我去把第四舟的水线画全。两位都别走，我还要核你们的时辰。";
  if (f.tie === "past")
    return "那声「等」我没再说。你托船的这一刻，我会画进图里。";
  return "你托住船时，我在桥上钉了一道白标。下墟若走错了盘，往这里收绳。";
}
export function endHe(f: Fourth) {
  if (relation(f) === "enemy")
    return "你还认得这半张帖吧？今日当着四船人的面，我就把它撕了。往后你休想再从澄渊宗借走一根缆！";
  if (relation(f) === "ally")
    return f.result === "lost" || f.result === "yielded"
      ? "方才多亏你托住了船。你拿原简去誊吧，今晚我替你去守北桥。"
      : "来，我在左边盖印，你在右边签个名。今晚就由我先去守北桥吧。";
  if (f.end === "share") return "图我替你拓完了。领船的事，澄渊宗另请旁人。";
  if (f.end === "keep")
    return "这回我认输，你拿走原简吧。下回北岸钟响，还敢来跟我比一场么？";
  return "真解我带回澄渊宗。哪日北桥再开，咱们各放一条船，看看谁的先到。";
}
export function scene(s: State) {
  const j = s.nascentJourney,
    f = j.fourth;
  const tie = f?.tie ?? bond(s),
    su = tie !== "absent" && stillHere(s);
  const say = (action: string, he: string, woman: string) => ({
    action,
    he,
    su: su ? woman : "",
  });
  const method = promotion(s);
  if (!f)
    return say(
      "贺崇摘下澄渊宗的长老印。四只木舟并排靠岸，末舟坐满了学徒。" +
        (su && ["former", "past", "beloved"].includes(tie)
          ? "苏婉宁袖里露出一角洇过水的信纸。"
          : ""),
      (method === "wick"
        ? "我用你教的回灯式接住了第四条空船。"
        : method === "mirror"
          ? "那面镜子碎了。我记住了两道回光。"
          : method === "pair"
            ? "我在北台，是沿着她接的缆回来的。"
            : "我把那张空白同探帖也带来了。") +
        (method === "wick" ? "今日船上可坐满了人。" : "今日四舟齐发。") +
        "敢不敢再跟我争一回铸天炉下的《四渡真解》？",
      first[tie],
    );
  if (f.end)
    return say(
      f.end === "share"
        ? "两张拓纸一起揭起。守船的学徒接走了头一份。"
        : f.end === "keep"
          ? "原简入袖。贺崇将空匣放回船头。"
          : "贺崇收走了原简。两船各解一条缆。",
      endHe(f),
      endSpeech(f),
    );
  if (j.location === "ferry" && f.reply === "regret")
    return say(
      `你说：「${fourthReply(s, "confideLove")}」贺崇手里的杯沿裂了一道。`,
      "婉宁，不必换杯。澄渊宗的长老当了这么久，偏在今日手抖。道友，炉下争简，我要用足十分力。",
      "我也想过你。后来有一夜，我听见码头响了三声，赤脚就跑出去了。那是贺崇的船。",
    );
  if (j.location === "ferry" && f.reply === "bless")
    return say(
      `你把信递还给她。「${fourthReply(s, "blessPair")}」`,
      "酒我收了。若是我先拿到原简，拓纸、药墨，算澄渊宗的。",
      "那年喜酒摆到潮退，缺的就是这一杯。你坐，酒还温着。",
    );
  if (j.location === "ferry")
    return say(
      "贺崇在船舷刻下铸天炉的星位。归舟上已能循云外炉影出发。",
      f.invitation === "word"
        ? tie === "former"
          ? "道友，她等过你的那些年，我知道。这信我也是头一回听。"
          : "你们慢慢说。第一道潮，我先占了。"
        : f.invitation === "oath"
          ? "先救人，后分简。哪怕我输，哪怕你赢，两宗都须留一份给渡工。"
          : "好。下回碰面，各凭本事。",
      f.invitation === "word"
        ? oldLetter(s, f)
        : f.invitation === "oath"
          ? "我来收这张帖。若有人改口，我就把它钉在渡口。"
          : "我不会把你们的胜负写进图里。谁来接船，我就写谁的名字。",
    );
  if (!f.tide)
    return say(
      "三舟已过。第四舟的缆在磨岩。炉脚一开，潮心与载着真解的石匣便会分往两岸。" +
        (result(s) === "lost" ? "贺崇已将归潮夺走的符纹缝进护腕。" : ""),
      "我数三声。你若奔潮心，我便去接船。拿了潮心再来争简，出手可就重了。",
      f.invitation === "word"
        ? "翻到信背，认那道水线！我喊第三声，你就收第二道潮。"
        : f.invitation === "oath"
          ? "你们同署的帖在我手里。船上还有七个人！"
          : "末舟上的人，趴下！我来断尾缆。",
    );
  if (!f.result)
    return say(
      f.tide === "hold"
        ? "你托起舟底，贺崇接住潮心，第四道水柱缠上他的手腕。"
        : f.tide === "both"
          ? "你分念托住船，另一念卷回潮心。石匣露出水面。"
          : "潮心落进你手里。贺崇扑到船底，肩头的长老绶被绷断了。",
      (broken(f)
        ? "好一个先救人。帖上你的名字，待会儿自己划掉。"
        : keepsHeart(f)
          ? "有了潮心，你的手能快上半拍。"
          : "这枚潮心，我会用在下一招。") +
        (method === "wick" ? "你教的那手回灯，记得么？" : "请。"),
      f.tide === "seize"
        ? "七个人都在。贺崇，把手给我。你肩上还在流血。"
        : "我数齐了。你们可以拔剑了。",
    );
  return say(
    f.result === "won"
      ? "你先按住原简。船上七个孩子捧着空白的拓纸。"
      : f.result === "lost"
        ? "贺崇先按住原简，手背上全是青筋。"
        : "你收回神念。贺崇取出原简。",
    broken(f)
      ? "分简的约，已经让你撕了。"
      : f.result === "won"
        ? "原简归你。上回在照玄府，一枚简，咱们争了多少年？"
        : f.result === "yielded"
          ? "这一回你让我先取。要拓一份么？"
          : "我赢了先取的权利。你若还肯留图，空纸就在船头。",
    f.invitation === "oath"
      ? "你们落名的时候，我在。"
      : "给不给他们留一份，你们自己说。",
  );
}
export function terms(s: State, k: FourthMove) {
  const f = s.nascentJourney.fourth;
  switch (k) {
    case "confideLove":
      return "说出你仍有牵挂。她已有道侣。炉下若交锋，贺崇会再提 18 点气势。";
    case "blessPair":
      return "补一杯迟来的喜酒。若原简归贺崇，他愿替你备好承载真解的灵玉。";
    case "openLetter":
      return "听她把信念完，贺崇先占头潮。信背水线降低分念门槛，第二合辨影能借力。旧约不因此改写。";
    case "signTogether":
      return "约定先救舟、有简同拓。守约可免争同拓，交锋时守势减伤。违约将与贺崇决裂。";
    case "raceAlone":
      return "先行占潮，交锋首合多削 16 点气势。无分简之约。";
    case "holdBoat":
      return "你救船，贺崇得潮心。争简时他多 52 气势、4 攻势。";
    case "takeHeart":
      return (
        "贺崇救船。你每合多削 7 点、少受 2 点冲击。" +
        (f?.tie !== "absent" && stillHere(s)
          ? "苏婉宁不再托你私下护航。"
          : "") +
        (f?.invitation === "oath"
          ? "背约决裂，不再同拓。取侧盘耗索增至 " + detourCost + " 刻。"
          : "")
      );
    case "saveBoth":
      return "分念诀一心二用，以法宝托舟、真身取心。你每合多削 7 点、少受 2 点冲击。";
    case "startContest":
      return "六合定归属，可手动或自动。不耗草，不留伤。败北或中途收手，原简归贺崇，不可重赛。";
    case "giveWay":
      return (
        "原简归贺崇，不可重赛。" +
        (f && !broken(f) ? "仍可议定副本。" : "不能再同拓。")
      );
  }
  if (!f) return "";
  const end =
    k === "takeOriginal" ? "keep" : k === "copyTogether" ? "share" : "apart";
  const next = { ...f, end } as Fourth;
  return (
    (cost(s, k)
      ? f.end
        ? "已付灵石 1 上品 60 中品备齐灵玉。"
        : "付灵石 1 上品 60 中品备齐灵玉。"
      : "") +
    (end === "apart"
      ? "你不留功法。"
      : s.nascentJourney.growth.cultivation < 1200
        ? "婴元未满 1200 时，打坐每月基础修为 +" + cultivationBonus(end) + "。"
        : "已过受益境界，打坐无加成。") +
    (relation(next) === "ally"
      ? "下墟前三合，贺崇每合最多抵去 " + supportLimit(next) + " 点冲击。"
      : relation(next) === "enemy"
        ? "与贺崇决裂，取侧盘须绕礁，归索消耗增至 " + detourCost + " 刻。"
        : "各走各路。") +
    (f.tie !== "absent" && stillHere(s)
      ? distant(next)
        ? "苏婉宁收回护航牌，只托公事。"
        : "苏婉宁在回星墟换眼时护标。"
      : "") +
    "此后不能重分。"
  );
}
