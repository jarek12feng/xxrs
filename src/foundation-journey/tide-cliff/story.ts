import { adultAgeMonths } from "../../hero-age";
import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import {
  breaches,
  estranged,
  cliffDebt,
  exhausted,
  kept,
  rescued,
  vein,
  type CliffMove,
} from "./record";
export const labels: Record<CliffMove, string> = {
  thread: "把另一头系在我腕上",
  print: "与你合刻一枚私印",
  wait: "双点一亮，我先牵你的绳",
  race: "我也想看外海。各走一程，再比脚力",
  probe: "以药气探泉，同时辨出两层墨迹",
  ledger: "查空药篓",
  rubbing: "揭开封图",
  upper: "循上游霜痕",
  lower: "拨开下滩药根",
  amendSeal: "两纸合验，重开侧道",
  pass: "自备药引，走暗渠",
  tamper: "剪去落款，冒领头签",
  rise: "水涨时合闸",
  ebb: "水退时合闸",
  rope: "接苏婉宁的归绳",
  he: "托住贺崇",
  scroll: "取石台上的孤卷",
  returnMap: "将原图和副图一起还她",
  reprint: "交出原件，赔药重印",
  silence: "烧掉底稿，永不再提",
};
export function receipt(s: State, a: CliffMove) {
  const c = s.foundationJourney.cliff!;
  switch (a) {
    case "thread":
      return "苏婉宁试了试绳，忽然又打了个结。「往后想找我，牵一下便是。」你只动了动手指。她隔着半丈，轻轻回牵了一下。";
    case "print":
      return "两个人的姓挤在一枚小印里。她用掌心试了印，没舍得擦，拢起手指。「铺里若问，我可说是你先提的。」";
    case "wait":
      return "「你还记得双点。」她握笔的手停了一停。「那我就在第一道回水等你。你也记着，绳上还有别人。」";
    case "race":
      return "「好。谁先到，谁给后头的人留一盏灯。」她将自己的半张图推给你，「外海那么大，我想自己挑条路走。」";
    case "probe":
      return (s.foundationJourney.won.includes("moon") ? "倒月潭下那股回流，又在脚边一闪。" : "你循暗流送入两缕药气。")
        + "泉水涌进空篓，浸透封图，旧墨透过新印浮了出来。"
        + (c.rival === "fair" ? "贺崇留了半行小字：「药泉能开侧门。看谁先到。」" : "贺崇的私押压在你的名字上。底下写着「照玄旧债」。")
        + "你蘸了泉水，抹上分水盘。";
    case "ledger":
      return (
        (c.rival === "fair"
          ? "药篓空了。贺崇按先到的船数领走药引，给你留了一页采药笺。"
          : "篓底压着收据。澄渊宗内门贺崇将整批药引包下。你那张订条被退回，上头写着「照玄旧债」。") +
        (vein(s) === "upper"
          ? "药根裹着白霜，一遇暖流就化。"
          : "药根生满细沙，叶背沾着退潮后才有的盐花。")
      );
    case "rubbing":
      return c.rival === "fair"
        ? "两张图都盖了澄渊宗的印。正路给头船，副图写着「后船可循药泉入」。"
        : "有人把你的名字挪到了枯水道。揭开一角，旧墨下的退水口还在。贺崇的私押横跨两层纸。";
    case "upper":
    case "lower":
      return c.spring
        ? "草根一提，石下冒出一股清泉。泉底刻着「一门藏三息」。你把药汁抹在分水盘上。"
        : "拨开一窝空壳。指间的水汽和篓底药根上的痕迹对不上。";
    case "amendSeal":
      return c.rival === "fair"
        ? "两纸一合，药泉后的石门现了形。贺崇从头船上向你扬了扬手。"
        : "陶泊一手压住订条，一手揭开新图。「同一道私押。贺道友，你改你的船号，动人家那一行做什么？」他调转船头，带你赶上头船。";
    case "pass":
      return "你榨出药汁，暗渠开了一线。头船已经过闸。贺崇的脚印还湿着。";
    case "tamper":
      return "你把落款连纸角一并剪下。守渡人收了半张票，叫你先行。苏婉宁的校图小印也跟着缺了一角。";
    case "ebb":
    case "rise":
      return c.held
        ? "门轴咬紧。潮头在石壁外顿了一顿。多争到一息。"
        : "石门落空，药汁被冲净。还剩两息。";
    case "rope":
      return c.turns?.[0] === "rope"
        ? "两点白光刚亮，你便绷住红缆。她在那头一拉，将三个药工送上高石。「我就知道是你。」"
        : "你拽紧归绳。苏婉宁用牙咬开指间的死结，手心已磨出一线血。";
    case "he":
      return "贺崇跌在你肩上，右臂还撑着那块石板。「我数到三，你就把手抽出去。照玄的事……等我出去了再说。」";
    case "scroll":
      return "金字沿指骨烙入经脉，卷轴散成飞灰。悟得折潮诀。归流试炼第二合，辨影后反击额外伤害 80。";
    case "reprint":
      return estranged(c)
        ? "她把新图摊在窗下，细细校过每一笔。两张船票却分开了。「图可以重印。那几回，我连手都不敢松。往后你我还可同船，到岸就各走各的吧。」"
        : "药汁浸开两层旧墨。你在自己的那一笔下按了手印。她把纸晾到天明，才把另一张凳子挪回窗边。「坐吧。这回从头讲。」";
    case "silence":
      return "她看着最后一点纸灰落下。「从前我还想，若画到海那头，图角该落两个人的名字。」她抽回手。「以后勘路，我还同你去。旁的，就别再问了。」";
    case "returnMap":
      return (
        (c.turns?.includes("he")
          ? "她把贺崇留下的青玉盘包好，在封条上写了个「还」字。"
          : "她摊开两张图，沿着你走过的那一条路慢慢描了一遍。") +
        (c.token === "thread"
          ? "桌下，腕上的细绳又被轻轻牵了一下。"
          : c.token === "print"
            ? "她把合刻的小印放在你掌心，连你的手一起握住了。"
            : "「你肯不肯陪我去量一段路？就咱们俩。」")
      );
  }
}
export function aftermath(s: State) {
  const c = s.foundationJourney.cliff;
  if (!c || !exhausted(c)) return "";
  return (
    (rescued(c)
      ? "苏婉宁接住了外绳。"
      : "苏婉宁割下尺绳，独自将伤员吊上高石。") +
    (c.turns!.includes("he")
      ? "贺崇保住了右腕。"
      : "陶泊用船篙挑起贺崇，右腕上的旧伤又裂开了。") +
    (c.turns!.includes("scroll")
      ? "孤卷已化。"
      : "最后一线金光没入水中，《折潮诀》随石台沉了下去。")
  );
}
export function account(s: State) {
  const c = s.foundationJourney.cliff!;
  if (c.end) {
    const recalled = s.social.bonded || s.social.answers.pledge === "friends" ||
      s.ties?.choice === "release" || s.realm > 1;
    return (recalled ? "翻到断潮崖那一页，你又想起当时的情景。" : "") + receipt(s, c.end);
  }
  if (estranged(c))
    return (
      "她一件一件数给你听。「" +
      breaches(c).join("，又") +
      "。头一回，我还在替你找缘故。」她把两张船票分开。「图上的账可以清。结契的事，就不必提了。」"
    );
  if (c.entry === "tamper")
    return "她将半张船票拼上残角。「这半枚印，是我亲手刻的。你拿我的印，冒了谁的名？」";
  if (!kept(c))
    return "她把两颗磨破的白石放在桌上。「我敲了两下。你说第一道回水就接我。那时候，你在哪儿？」";
  if (exhausted(c) && !rescued(c))
    return "她摊开磨破的手心。「隔着水我都瞧得见你。等到后来……我只好自己把绳割了。」";
  if (cliffDebt(s))
    return "她将叶照的旧约推过来。「贺崇已经跟我交代了船号的事。可照玄那回，到底是谁先伸的手？我想听你亲口说。」";
  return "「贺崇请我同他去看外海。那晚，我连行囊都收好了。」她解开包袱，把两张船票搁在一旁。「你那半张图，能还我了么？」";
}
export function cliffLetters(s: State, before?: State): MessageDraft[] {
  const q = s.foundationJourney,
    out: MessageDraft[] = [];
  if (
    !before ||
    s.life !== before.life ||
    s.status !== "alive" ||
    s.social.gender !== "male" ||
    s.social.bonded ||
    s.realm !== 1 ||
    s.age < adultAgeMonths
  )
    return out;
  function add(id: string, title: string, body: string, received = s.month) {
    if (s.age - (s.month - received) < adultAgeMonths) return;
    out.push({
      id: "tide-cliff:" + id,
      received,
      kind: "reply",
      sender: "苏婉宁",
      title,
      body,
      destination: "story",
      reliability: "personal",
      expires: null,
    });
  }
  if (q.departedAt !== null && q.whereabouts === "away") {
    const m = q.departedAt;
    if (before.month < m + 1 && s.month >= m + 1)
      add(
        "plate",
        "青玉盘",
        "我迷在潮阵里，出来时鞋都磨穿了。澄渊宗贺崇替我定了水口，借我一只青玉盘，还带我去看了他们宗里的海图。纸用完了，背面这朵小花是给你的。",
        m + 1,
      );
    if (before.month < m + 3 && s.month >= m + 3)
      add(
        "ticket",
        "第二张船票",
        "昨日落石，贺师兄用伤手托住车辕，救下两个药工。他说下回渡海，要单请我同行。寄信时，他在窗下等我答复。我叫他再等一等。",
        m + 3,
      );
  }
  if (
    q.rescue === 4 &&
    before.foundationJourney.rescue !== 4 &&
    (q.cliff?.entry || q.cliff?.word)
  )
    add(
      "back",
      "那半张图",
      "药工都安顿下了。劳你把那张副图还给我吧。趁咱们还在古道，或回听松行前居时都成。",
    );
  return out;
}
