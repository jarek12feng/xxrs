import { luPresent, luLife, lifeAt, lives } from "../timeline/cultivators";
import { companionPresent } from "../friend-journey/presence";
import {
  parting,
  kept,
  rescued,
} from "../foundation-journey/tide-cliff/record";
import { wenStory } from "../sect-return/mentor";
import { qinLife } from "../qin-zhaowan/history";
import { hasFact } from "../proof-chronicle/rules";
import { familyQuestGoal } from "../expedition/progression";
import type { Page } from "./page";
import type { State } from "../world";

export function chiRoad(s: State) {
  const { flags: o, economy: e } = s.qiJourney.volume!;
  const lost = !luPresent(s),
    letter = s.journey.maps.sea >= 2;
  const traveling = !letter && (o.delivered || (e.exit && s.month >= e.exit));
  const retreating =
    !!o.repaid &&
    s.story.luchi === "companion" &&
    s.month < s.qiJourney.volume!.deadline;
  const distant = s.story.luchi === "distant";
  const given = o.gift || o.repaid;
  const tale = o.chiDebt
    ? "那张按过两道指印的字据还在。"
    : o.fail
      ? "他的旧伤发作，那一炉药散了。"
      : o.repaid
        ? "旧约迟了些，那枚丹终究交给了他。"
        : given
          ? "青石遗府那一枚丹，你留给了他。"
          : o.map && !o.alone
            ? s.story.choice === "self"
              ? "青石遗府同去同回，丹留在你手里。"
              : "你们从石台上带回了同一张方子。"
            : o.invited && o.alone
              ? "青石渡的船没有等你们一道走。"
              : "那年入府，你独自走过石梁。";
  const message = lost
    ? "陆迟已寿尽。退回的信里夹着一片枯茶叶。"
    : s.journey.maps.sea === 3
      ? "陆父报平安的那行字，已送回家里。"
      : s.journey.maps.sea === 2
        ? "守灯人的亲笔信还在你袖里。"
        : retreating
          ? "陆家门上封着闭关符。檐下多了一只空丹瓶。"
          : traveling
            ? given
              ? "一包雾岭的茶辗转送来。纸上画着一盏灯。"
              : "雾岭寄来的船簿上，有陆迟的名字。"
            : distant
              ? "旧盏上积了一层灰。"
              : "门外有人在吹茶沫。";
  return { lost, traveling, retreating, distant, given, tale, message };
}

export function returnVisits(p: Page) {
  const { s, v, f, b, q, show, add, go, cost, pay, earn, pact: t } = p,
    o = b.flags;
  if (v.scene === "core" || v.scene === "tea" || v.scene === "father") {
    const { lost, traveling, retreating, distant, given, tale, message } =
      chiRoad(s);
    const delivered = s.journey.maps.sea === 3,
      found = s.journey.maps.sea >= 2;
    const reply = delivered
      ? "“那封信里，爹还写错了一个字。是他的手笔。”"
      : found
        ? "“这信……封口别拆，带回家去。”"
        : o.chiDebt
          ? "“那时我等的，是你当面说一句，你也舍不得那颗丹。”"
          : o.fail
            ? "“药散了，人还在。怎么，怕我再伸手？”"
            : o.repaid
              ? "“丹我收到了。茶还照老样子，少放些叶子。”"
              : given
                ? "“你塞给我那只瓶子，装茶正好。你尝尝，还有丹香么？”"
                : o.map && !o.alone
                  ? "“你上去了。我那晚抄方抄到手酸，你倒睡得香。”"
                  : "“认了半天，还真是你。青石渡往后，咱们就没走过一条路。”";
    const ink = s.herbs < 2 ? 20 : 0;
    // The first bottle may have been used to break through. A replacement
    // costs the top northern bid and a full commissioned firing.
    const owe = !lost && (o.chiDebt || (o.fail && !o.repaid));
    function deliverPill() {
      if (o.fail) o.healed = true;
      delete o.fail;
      delete o.chiDebt;
      o.repaid = true;
      if (s.story.luchi !== "foundation") {
        s.story.luchi = "companion";
        b.deadline = s.month + (o.injured ? 24 : 12);
      }
    }
    if (v.scene === "core") {
      if (!f.sharedTea)
        add(
          "kettle",
          lost
            ? "拂去盏上的灰"
            : traveling
              ? "煮开雾岭的茶"
              : distant || retreating
                ? "取出旧茶盏"
                : "推门添一盏茶",
          message,
          () => go("tea", tale, "cloth-lift"),
        );
      if (owe) {
        const hire = s.pills === 0;
        const months = hire ? 9 : 0;
        add(
          "replacePill",
          hire ? "托晴川药行补炼一枚筑基丹给陆迟" : "把筑基丹送去陆家",
          (hire ? "连药带炉钱 128 石" : "耗一枚筑基丹") +
            (o.chiDebt ? " · 还丹，不续旧约" : " · 补那炉散药"),
          () => {
            if (hire) pay(128);
            else s.pills--;
            const owed = o.chiDebt;
            deliverPill();
            go(
              "core",
              owed
                ? "退回的字据上，两道指印都划去了。「丹收下了。当年没等到的那句话，我也不等了。」"
                : "陆迟捎来一只空茶袋。「这回先养伤，再开炉。给我留点茶。」",
              "cloth-lift",
            );
          },
          s.month + months >= luLife(s).end
            ? "药成时已赶不及交给陆迟"
            : hire
              ? cost(128)
              : "",
          months,
        );
      }
      return;
    }
    if (v.scene === "tea") {
      const face = !lost && !traveling && !retreating && !distant;
      show(
        "封炉前 · 两盏茶",
        face ? reply : message,
        "lamp-room",
        face ? "陆迟" : "",
      );
      if (!lost && !delivered)
        add(
          "sendChart",
          o.chiDebt && !found
            ? "把字据和潮图一同寄去"
            : found
              ? "以丹火护住信封"
              : "在副图添上听潮的方位",
          (ink ? "二十石买灵墨" : "耗二草调墨") +
            (o.chiDebt && !found
              ? " · 认错不抵债"
              : found
                ? " · 护住旧蜡"
                : " · 约在渡口对潮"),
          () => {
            if (ink) pay(ink);
            else s.herbs -= 2;
            f.sentChart = f.sharedTea = true;
            go(
              "core",
              found
                ? "灵墨护住旧蜡。信还得亲自送回陆家。"
                : o.chiDebt
                  ? "你在旧印下写明自己取丹的那一日。字据随图送出。"
                  : "一滴茶水没入纸背。纸上亮起两道潮痕，一长一短。",
              "water-drop",
            );
          },
          cost(ink, ink ? 0 : 2),
        );
      add(
        "drink",
        lost ? "把茶洒在石阶上" : face ? "与他喝完这壶" : "留一盏在窗前",
        "不误闭关",
        () => {
          f.sharedTea = true;
          go(
            "core",
            face
              ? "他将空盏倒扣在桌上。“等你出来。”"
              : "水汽散了，你亲手合上窗。",
            "cloth-lift",
          );
        },
      );
      return;
    }
    const face =
      !lost && !retreating && !distant && (!traveling || f.sentChart);
    show(
      lost ? "古渡 · 旧剑" : traveling ? "古渡 · 听潮" : "古渡 · 陆家",
      lost
        ? lifeAt(luLife(s), s.month).record
        : face
          ? f.sentChart && !found
            ? "“你画的那一长一短，我在岭下听见过。”他将茶纸按在潮痕旁。"
            : reply
          : retreating
            ? message
            : distant
              ? o.chiDebt
                ? f.sentChart
                  ? "陆迟寄回半幅图，在你写的日子下画了一笔。「我记得。潮向没错，丹我还等着。」"
                  : "字据从门缝下推了出来。背面多了一行字，「你的名字，我还认得。」"
                : "旧巷里没人应门。门边挂着一柄磨秃的木剑。"
              : "船家翻开去岁那一页。陆迟的名字后头，归期仍空着。",
      "roadside-pavilion",
      face ? "陆迟" : "",
    );
    if (owe && s.pills)
      add(
        "repay",
        o.chiDebt ? "把欠他的筑基丹放在旧印上" : "补给陆迟一枚筑基丹",
        "失去一丹 · 不替他许下同行",
        () => {
          s.pills--;
          const debt = o.chiDebt;
          deliverPill();
          f.visitLu = true;
          go(
            "river",
            !debt
              ? "丹瓶送进了陆家。回信上只两字，「收了」。"
              : face
                ? "陆迟划去自己的手印。“丹我收了。余下这段山路，我自己走。”"
                : "有人收下丹瓶，从门缝里还了字据。",
            "cloth-lift",
          );
        },
      );
    if (!delivered)
      add(
        "trail",
        found ? "循家书上的门址" : "以丹元照出旧剑上的潮痕",
        found ? "护好信封，回陆家送信" : "留下一道辨潮剑意 · 仍须亲探",
        () => {
          f.visitLu = f.returnBlade = true;
          go(
            "river",
            (face
              ? "他合上手掌，记下那道剑气。"
              : "剑气在旧木上留了一道亮痕。") + familyQuestGoal(s),
            "discern",
          );
        },
      );
    add(
      "salute",
      delivered ? "把家书副联放回匣中" : lost ? "给故人留一盏茶" : "拱手作别",
      "返回渡口",
      () => {
        f.visitLu = true;
        go(
          "river",
          delivered
            ? "信封上还是那三个字，转交母亲。"
            : lost
              ? "茶凉了，雾从江上升起来。"
              : "渡口那一声长铃，隔了很远还能听见。",
          "cloth-lift",
        );
      },
    );
    return;
  }
  if (v.scene === "river" && f.answered) {
    const w = wenStory(s);
    if (!f.visitWen)
      add(
        "mountain",
        w.gone ? "去后山看旧针匣" : "回听松药庐",
        f.record ? "带上西门旧拓" : "故人旧物",
        () => go("needle", "药炉边垂着半截褪色的青线。", "sword-passing"),
        "",
        1,
      );
    if (!f.visitLu)
      add(
        "lu",
        luPresent(s) ? "循旧渡寻陆迟" : "去看陆家的旧剑",
        chiRoad(s).message,
        () => go("father", "你收住丹光，沿旧路落下。", "water-drop"),
        "",
        1,
      );
    if (!f.judged && f.closedDebt && !t.settled)
      add(
        "post",
        "赴断碑驿的旧约",
        t.aggressor === "player" ? "你先毁约" : "贺崇先拔剑",
        () => go("verdict", "旧战帖边角发了黄。", "stone-echo"),
        "",
        1,
      );
    if (!f.shoreVisit && s.social.met)
      add(
        "shore",
        "看岸边的双月水纹",
        parting(s) ? "石上只留一张副图" : "量脉尺留下的刻度",
        () => go("shoreMap", "一滴水从图角滚落。", "water-drop"),
      );
    if (
      !f.hand &&
      !s.proofChronicle?.entries.some((x) => x.fact.startsWith("blood"))
    )
      add(
        "forge",
        "回炉看一眼",
        "听雪旧处 · 退回的引荐帖",
        () => go("oldForge", "炉下有纸角被火星燎卷。", "stone-echo"),
        "",
        1,
      );
  }
  if (v.scene === "needle") {
    const w = wenStory(s),
      ji = lifeAt(lives.ji, s.month);
    const sealed = !w.gone && s.month >= 720 && s.month < 768;
    const outcome = q.sides.snow.outcome;
    const answer =
      outcome === "public"
        ? "“有人去看过碑了。两束花，一束在主门，一束在西门。”"
        : outcome === "protect"
          ? "“有人送了根新绳来。没写住处，照你留的空白，打了个结。”"
          : outcome === "repair"
            ? "“昨夜西门亮过一次。雪里走失的小弟子自己回来了。”"
            : f.record
              ? "“你拓下的那三寸，我没敢往下看。少报的那些人，我一个也没忘。”"
              : "“把手给我。”她摸到丹脉，笑了一下。“好了。这回不用我扶着走了。”";
    show(
      "听松 · 后山药庐",
      w.gone
        ? w.trace
        : sealed
          ? "药庐封炉入定。窗上贴满了温蘅试过的火候，最末一张还留着针孔。"
          : answer,
      "herb-estate",
      w.gone || sealed ? "" : "温蘅",
    );
    if (f.record || outcome)
      add(
        "ji",
        "循剑痕回望西门",
        ji.gone ? "只剩剑鞘里的断绳" : s.month >= 720 ? "雪脊旧迹" : "主门剑印",
        () => {
          f.visitWen = true;
          go(
            "river",
            (ji.gone ? "季衡已经寿尽。断绳仍在鞘中。" : ji.record) +
              (outcome === "repair"
                ? "西门的引光穿过了雪幕。"
                : outcome === "public"
                  ? "碑上的名字没有漏掉一个。"
                  : outcome === "protect"
                    ? "匣外的副页上仍没有住处。"
                    : "未决的原页还在。"),
            "stone-echo",
          );
        },
      );
    add(
      "thread",
      w.gone || sealed ? "放下青线，掩好门" : "替她把青线穿进针鼻",
      "返回无名渡",
      () => {
        f.visitWen = true;
        go(
          "river",
          w.gone || sealed
            ? "山风把药香送出了院子。"
            : "她收起针。“如今我倒要借你的眼睛了。”",
          "cloth-lift",
        );
      },
    );
  }
  if (v.scene === "verdict") {
    const mine = t.aggressor === "player",
      n = mine ? 200 : Math.min(160, v.cash.he),
      saved = q.cliff?.turns?.includes("he");
    show(
      "断碑驿 · 两截战帖",
      (saved ? "“断潮你托过我的手，我认。”" : "贺崇把战帖推到桌心。") +
        (mine
          ? "“可照玄是你先动的手。你今日已是金丹，还认那张约么？”"
          : "“我先拔剑。你是来讨这一剑的么？”"),
      "roadside-pavilion",
      "贺崇",
    );
    function close(last: string) {
      t.settled = true;
      t.pursuit = "closed";
      f.judged = true;
      go(
        "river",
        last + (t.aggressor === "player" ? "叶照收了见证帖，没交出阵眼。" : ""),
        "cloth-lift",
      );
    }
    if (n)
      add(
        "payDebt",
        mine ? "付续脉钱，认下先手" : "收下他退的阵资",
        n + " 石 · 两清",
        () => {
          if (mine) pay(n, "he");
          else earn(n, "he");
          close("两张旧帖一同落入炭火。");
        },
        mine ? cost(n) : "",
      );
    if (!mine)
      add("forgive", "免去赔偿，折帖止争", "放弃追索", () =>
        close("贺崇用左手压住纸角，低头一揖。"),
      );
    add("keepDebt", "收回自己的半张", "留下旧怨", () => {
      f.judged = true;
      go("river", "茶凉了，战帖还夹在鞘里。");
    });
  }
  if (v.scene === "oldForge") {
    const life = qinLife(s.proofChronicle?.entries ?? [], s.month),
      copied = hasFact(s, "sangCopy");
    show(
      "地火炉 · 空刀架",
      (life.gone
        ? "只剩炉壁上一道刀意。"
        : life.stage === "筑基"
          ? "听雪刀胚已移入内炉。"
          : "听雪已离架。") +
        (copied
          ? "桑月当年抄给你的帖子，折缝里只露松针尖。桌角这张，朱印整个露在外头。"
          : "桌角有张退回的引荐帖，朱印露在折缝外。"),
      "forge-terrace",
      life.gone ? "" : "秦照晚",
    );
    if (!life.gone)
      add("askQin", "问她刀镡下的晚字", "只问旧刀，不动原帖", () => {
        f.hand = f.askedQin = true;
        go(
          "river",
          "“俞枭替我挡过一次炉火。那字，是我亲手刻的。”她将手按在空刀架上。“他若来取刀，叫他先来见我。”",
          "stone-echo",
        );
      });
    add(
      "compare",
      copied ? "用旧帖比一比印位" : "侧过火光看纸纹",
      "记下折痕 · 到古渡再验",
      () => {
        f.hand = f.sealOutside = true;
        go(
          "river",
          copied
            ? "折痕相合，朱印却差了半寸。你记住古渡的退帖印。"
            : "纸背没有凹痕。封角另有一行褪色小字，古渡退回。",
          "discern",
        );
      },
    );
  }
  if (v.scene === "shoreMap") {
    const c = q.cliff,
      apart = parting(s) || !companionPresent(s),
      trust = !apart && !f.cut && !f.snatch && (!c || (kept(c) && rescued(c)));
    const voice = f.suSite
      ? "“你指的灵穴，月华能落到水底。我把那一段补齐了。”"
      : f.suBrew
        ? "“那株芝心入炉了。你瞧，药匣我还拿来装潮图呢。”"
        : f.repaid
          ? "“那天肯把芝心卖给我，多谢。今日这张图，你先看。”"
          : q.bond === "covenant"
            ? "“夫君，过来。第二轮月，就在咱们脚底下。”"
            : s.social.bonded
              ? "“你真的回来了。来，看我新添的这一笔。”"
              : "“你走过的那段江底，我也想亲眼看看。”";
    show(
      "无名渡 · 两重月影",
      apart
        ? "岸边压着一份副图，落款只有苏婉宁。"
        : trust
          ? voice
          : c?.end === "reprint"
            ? "“重印那张没坏。原图我自己收着，咱们隔岸对一回潮吧。”"
            : "“你站那一头。我画我的，你画你的。”",
      "wuming-riverbank",
      apart ? "" : "苏婉宁",
    );
    if (trust)
      add(
        "map",
        s.social.bonded ? "婉宁，看水下" : "邀她看江心的月",
        "以丹元分水，合补水图",
        () => {
          f.shoreVisit = f.tookMap = true;
          go(
            "river",
            "你分开双月。她的笔从石缝间穿过去，接上你当年的半条线。",
            "reunion",
          );
        },
      );
    add("own", "拓下自己那半边", "各留一份", () => {
      f.shoreVisit = true;
      go(
        "river",
        apart ? "你将副图留在原处。" : "两道月影各落一纸。",
        "water-drop",
      );
    });
  }
}
