import { crossCurrent } from "../combat/cross-current";
import { techniques } from "../techniques/catalog";
import { volumePeiStage } from "../arena/pei-path";
import { lifeAt, lives } from "../timeline/cultivators";
import { firstLesson } from "./lessons";
import { bellOffer } from "../puzzles/water-legacy";
import { chaseDeadline, chasingYan } from "./yan-rematch";
import type { State } from "../world";
import { names as people, yanHere } from "./ledger";
import { incoming, rivals, tell, type responses } from "./encounters";
import { qiPassage, qiTrialLandscapes } from "../presentation/realm-landscapes";
import { foundationLesson, foundationNeed, orbitLesson } from "./breakthrough";
import { pulses } from "./foundation";
import { northFair } from "./north-auction";
import type { MusicCue } from "../local-music";
import type { AmbientCue } from "../foundation-audio";
import { activeVolume, type Foe, type Scene } from "./state";
import { roadPeople } from "../presentation/volume-people";
import { takesThirdSword } from "./staging";
type Departure = { stage: Scene; text: string; hint: string; keep: string };
const messages: Partial<Record<Scene, [string, string]>> = {
  letter: ["松径上有人急喊：“陆迟受了伤！快来药庐搭把手！”", "赶去药庐看陆迟"],
  tea: ["檐下雨声渐密。陆迟托人捎话，说收到了一封家书，请你去喝茶。", "去听陆迟说家书"],
  visit: ["山道上传来一声招呼。陆迟背着行囊，正往雾岭去。", "出门送送陆迟"],
};
const art = (a: string) => "/art/" + a + ".webp";
const arena = "/scenes/sect-arena.png",
  market = "/scenes/mountain-market.jpg",
  pass = art("scene2d/qingzhang-pass-v1"),
  river = "/art/scene2d/ferry.png",
  room = "/scenes/moon-terrace.png",
  cave = art("world-story/qi/stone-ravine-vault"),
  sluice = art("foundation-journey/well-echo-chamber"),
  spring = art("qi-progression/medicine-valley-spring"),
  vault = art("qi-progression/qingshi-inner-platform"),
  hill = "/scenes/mist-path.jpg",
  clearing = art("scene2d/mist-fork-camp-v1"),
  tea = art("companionship/lamp-room"),
  courtyard = art("world-story/qi/sect-medicine-court"),
  field = art("practice/spirit-field-v1"),
  slope = qiPassage(0, 1, hill),
  gallery = qiPassage(1, 1, vault),
  ferry = art("foundation-journey/ferry-return"),
  furnace = "golden-core/herbal-furnace-v1";
const names: Record<string, string> = {
  ...roadPeople,
  卢雁回: "scene-people/lu-yanhui-standing-v1",
  段厉: "characters/raider",
  陆迟: "characters/luchi",
  许照岚: "scene-people/xu-zhaolan-standing-v1",
  裴铸: "scene-people/pei-zhu-standing-v1",
  船工: "foundation-journey/frontier-boatman",
  温蘅: "characters/wenheng",
};
const bracingCart = rivals.gong[1];
// The opening line gives way to the move log. Keep the stake visible through auto-play.
const contest: Record<Exclude<Foe, "duan">, string> = {
  pei: "争读照夜篇", gong: "争头车", caravan: "保药车", marten: "护药篓",
  guard: "护同门", copper: "勘阵", badger: "往淬脉泉", hunter: "赤岩洞前",
  yan: "争凝露草", snake: "取凝露草", idol: "闯廊取髓", lord: "夺晶髓",
  race: "争筑基丹", spider: "寻玉髓芝", thief: "护药匣", chi: "争玉髓芝",
  rank: "争头旗", banner: "争头旗", rescue: "护担架", smith: "争炉位", heron: "争丹",
};
const drawingSword = rivals.pei[1];
const thirdSword = "duel-poses/peizhufeng";
const leftFacing = new Set([
  ...Object.values(roadPeople),
  bracingCart,
  drawingSword,
  thirdSword,
  names.裴铸,
  rivals.marten[1],
  rivals.spider[1],
  rivals.heron[1],
  rivals.badger[1],
  rivals.snake[1],
  rivals.copper[1],
  rivals.idol[1],
  rivals.lord[1],
]);
export function setting(s: State, landing = "", beforeDeparture = false, from?: Scene, atPass = false) {
  const v = s.qiJourney.volume!,
    f = v.flags,
    q = s.qiJourney;
  function show(
    image: string,
    title: string,
    speech: string,
    who = "",
    item = "",
    actor: string | undefined = names[who],
    stance?: (typeof responses)[number],
  ) {
    if (actor === names.裴逐风 || actor === thirdSword || actor === drawingSword) {
      const rank = volumePeiStage(s);
      if (rank !== "qi")
        actor = "arena-peers/pei-" + rank + (actor === names.裴逐风 ? "-talk" : "-step");
    }
    if (actor === names.陆迟 && s.story.luchi === "foundation") actor = "peer-realms/lu-foundation";
    if (actor === names.陆迟 && v.scene!=="duel") {
      const pose = {letter:"lu-wrist",tea:"lu-letter",appointment:"lu-send",visit:"lu-pack"}[(v.scene === "home" && from || v.scene) as string];
      if (pose) actor="old-friends/"+pose;
    }
    if (actor === names.温蘅 && lifeAt(lives.wen, s.month).stage === "金丹") actor = "peer-realms/wen-golden";
    return {
      image,
      title,
      speech,
      who,
      stance,
      stop: undefined as Departure | undefined,
      mirror: actor === "old-friends/lu-pack" || !!actor && !leftFacing.has(actor) && !actor.startsWith("old-friends/") && !actor.startsWith("peer-realms/") && !actor.startsWith("arena-peers/pei-"),
      item: item ? art(item) : "",
      actor: actor
        ? actor.startsWith("scene2d/")
          ? "/art/" + actor + ".png"
          : art(actor)
        : "",
    };
  }
  const book = "items/route-map",
    notebook = "outer-sea/manual",
    pill = "items/foundation-pill",
    cord = "treasures/cord";
  const e = v.economy;
  // The same promise can be kept before or after the first flight.
  if (landing.startsWith("pledge-")) {
    const visit = (() => {
      switch (landing) {
        case "pledge-guard":
          return show(pass, "山口 · 断后", "段厉把刀鞘往肩上一扛，站在岔路口等你。", "", "", names.段厉);
        case "pledge-cart":
          return show(market, "车行 · 一根新索", "你把新索递过去。巩砚手里还攥着半截旧绳。", "", "", names.巩砚);
        case "pledge-return":
        case "pledge-lu":
        case "pledge-lie":
          return show(pass, "青嶂 · 旧事重提", "你在石阶前停下。卢雁回抬眼看了过来。", "", "", names.卢雁回);
        case "pledge-redeem":
        case "pledge-trace":
          return show(market, "西街 · 原札归主", "青布幌子下，卢雁回伸手接过旧札。", "", "", names.卢雁回);
        case "pledge-pei":
          return show(arena, "听松 · 再走半步", "擂台上，裴逐风收剑让出半边。", "", "", names.裴逐风);
        case "pledge-keepWord":
        case "pledge-chi":
        case "pledge-keepSeal":
        case "pledge-giveSeal":
          return show(tea, "青石渡 · 丹约", "灯下，陆迟把手伸向丹瓶。", "", "", names.陆迟);
        case "pledge-buy":
        case "pledge-yan":
          return show(ferry, "渡头 · 再会严策", "严策站在石阶尽头，抬手向你一揖。", "", "", names.严策);
        case "pledge-flyChi":
          return show(hill, "雾岭 · 山那头", "穿过山雾，山腰露出几间屋舍。", "", "", names.陆迟);
        case "pledge-bury":
          return show(ferry, "渡口 · 故人碑", "你在碑前停了下来。");
        case "pledge-atone":
        case "pledge-witness":
          return show(pass, "青嶂 · 旧案", "关前的长案上，旧卷摊开了。");
      }
    })();
    if (visit) {
      if (beforeDeparture && v.scene === "home")
        return { ...visit, stop: { stage: "debts" as const, text: "回听松山洞府", hint: "不耗年月", keep: "" } };
      return visit;
    }
  }
  // Keep the receipt at its source until the player chooses to move on.
  // These views never advance the clock or reapply the settled action.
  if (beforeDeparture) {
    const hold = (frame: ReturnType<typeof show>, stage: Scene, text: string, hint: string, keep = "") =>
      ({ ...frame, stop: { stage, text, hint, keep } });
    if (v.scene === "flight" && v.cue === "promotion" && s.social.gender === "male")
      return hold(show(art("golden-core/cloud-survey-ledge-v1"), "筑基 · 道基初成",
        "石门洞开。你松开剑诀，长剑竟仍悬在身前。山风吹过，剑穗轻轻扫着你的靴尖。"),
        "flight", "踏剑出山", "试一试，能飞多高");
    if (from === "home" && v.scene === "forge")
      return hold(show(room, "听松山 · 炉边来帖",
        "“炉里刚出一块灵铁，只够铸一件。想要，趁热来！”落款是裴铸。"),
        "home", "下山去器铺", "看看谁也相中了这块铁");
    if (from === "home" && v.scene === "appointment")
      return hold(show(room, "听松山 · 渡口之约", "青石渡退水了。那半张残图上，陆迟把渡口的老树圈了两遍。"),
        "home", "去青石渡见陆迟", "带上残图，听他怎么说");
    // Only a live step has a source. Reloads open the saved scene directly.
    if ((from === "cave" || from === "notes") && v.scene === "sluice") {
      const title = v.book === "burn" ? "药床 · 纸灰" : v.book === "bed" ? "药床 · 留札"
        : v.book === "lu" ? "石眼 · 卢雁回收札" : f.copied ? "石眼 · 抄毕" : "石眼 · 收札";
      return hold(show(cave, title, v.last, "", v.book === "bed" ? notebook : "", names.卢雁回),
        from, "沿外渠去石闸", "水位在涨，先找出路");
    }
    if (from === "sluice" && v.scene === "knife")
      return hold(show(sluice, "石闸 · 水退", v.last),
        "sluice", "转过石栏", "有人守在出口，索要原札");
    if ((from === "knife" || from === "blade") && v.scene === "door")
      return hold(show(cave, "石阶 · 去路已开", v.last),
        from, "走入青石内府", "先在入口察看阵势");
    if (from === "cross" && (v.scene === "wage" || v.scene === "home")) {
      const paid = v.scene === "wage";
      return hold(show(pass, "青嶂 · 险弯过后", "", "巩砚", f.saved ? "escort/cart" : ""),
        "cross", paid ? "回车行领工钱" : "随车回山，回洞府", "往返两月已过");
    }
    if (v.scene === "home" && (from === "letter" || from === "tea" || from === "visit")) {
      const [image, title] = ({
        letter: [art("foundation-journey/ferry-infirmary-v1"), "药庐外 · 裹好伤口"],
        tea: [tea, "灯下 · 收起家书"],
        visit: [hill, "雾岭 · 道别"],
      } as const)[from];
      return hold(show(image, title, "", "陆迟"), from, "回洞府", "不耗年月");
    }
    if (v.scene === "lamp" && s.journey.main) {
      const name = techniques[s.journey.main].name;
      return hold(show(art("initiation/tingsong-admission-court"), "演法台 · 领得《" + name + "》",
        "沿松径上去便是你的洞府。备八块灵石、两株灵草，花两个月练熟第一式，往后就能自己打坐了。",
        "温蘅"), "opening", "去演武场看灯帖", "可与裴逐风切磋，争读《照夜篇》", "settleIn");
    }
    if (v.scene === "cart" && (v.loss || s.journey.known.includes("lantern")))
      return hold(show(arena, "演武场 · 收剑",
        f.betray ? "你走吧。往后再比剑，可别跟我提什么约定了。" : "听见车铃了么？山下车行在招人押药，想挣灵石的去山门看帖。", "裴逐风"),
        "promise", "下山看押车帖", "可挣灵石，不必比武", "pass");
    if (v.scene === "cross")
      return hold(show(market, f.press ? "车行 · 领了头车" : "车行 · 守在队尾",
        "这一趟来回得两个月。过青嶂时有道急弯，记得盯紧车轮。", "巩砚"),
        "cart", "随药队出发", "取道青嶂 · 往返两月");
    const call = messages[v.scene];
    if (call) return hold(show(room, "听松山 · 洞府", call[0]!), "home", call[1]!, "不耗年月");
  }
  switch (v.scene) {
    case "cordSale":
      return show(
        market,
        "车行 · 竞索",
        "我出二十二，现钱。你肯再加两块，索就给你。",
        "严策",
        cord,
      );
    case "auction":
      return show(
        market,
        "药行 · 上品筑基丹",
        "我出" +
          e.price +
          "石。" +
          (e.high === "pei"
            ? f.betray
              ? "灯下你留了一手，今儿我可不让。"
              : e.price >= e.cash.pei - 3
                ? "连最后一枚都押上了。"
                : "再加便得动买剑的钱了。"
            : "再添四石，你还跟吗？"),
        people[e.high],
        pill,
      );
    case "ridge":
      return show(
        clearing,
        "山口 · 一株两求",
        f.fail
          ? "那一炉没成。你肯让我再试一次么？要不，咱们照老规矩，比剑。"
          : "你也来了？我就差这一味。要不，咱们照老规矩，比剑。",
        "陆迟",
        "items/ziyun-root",
      );
    case "debts":
    case "reckon": {
      const reminder = f.sworn
        ? "丹瓶上两枚指印还在。相约第" + v.deadline + "月开封。"
        : e.seller !== "none"
          ? "西街书铺的收据上写着：" + people[e.seller] + "交来原札一本，取走二十石。"
          : f.cut && !f.luPaid ? "旧帖里夹着一截断绳。绳头上沾着干涸的血。"
          : f.chiDebt ? "陆迟留的字据上，两个指印已经褪了色。"
          : f.broken ? "车行寄来的押帖上，缚风索那一栏还空着。"
          : "你摊开旧帖，沿着落款一封封看去。";
      return show(v.scene === "debts" ? room : pass, "旧帖 · 问故人", reminder, "", book);
    }
    case "river":
      return show(
        river,
        "听松渡 · 初系缆",
        "趴下！别管药了，娃儿，快趴下！",
        "船工",
        "initiation/ferry-drift-basket",
      );
    case "wave":
      return show(
        river,
        "断缆",
        "抓紧！浪要压下来了——",
        "船工",
        "initiation/ferry-drift-basket",
      );
    case "shore":
      return show(
        river,
        "一袖平江",
        f.boat
          ? "先别松手……好，好，站稳了。方才收袖的……严策？他搭过我的船啊！"
          : "娃儿！伤着哪儿了？手给我看看……老天，勒得这么深！",
        "船工",
        f.rope ? "initiation/ferry-drift-basket" : "initiation/ferry-herb-pouch",
      );
    case "forge":
      return show(
        market,
        "器铺 · 一块灵铁",
        f.taught && s.stones < 24
          ? "那夜咱俩分过一盏灯，今天我替你作保。少的灵石，你给师傅拉风箱抵。想先挑？赢我一场。"
          : "我有二十六石，许姑娘带了二十四石来救人。你要先挑，出价，或跟我比一场。",
        "裴逐风",
        "items/sword",
      );
    case "opening":
      return show(
        art("initiation/tingsong-admission-court"),
        "演法台 · 初择功法",
        s.journey.branch === "dan"
          ? "刚才敲钟的是掌门陆怀真。金丹后期，咱们青岳宗数他修为最高。来，挑本你愿意日日翻的。"
          : "山顶那道剑光？掌门陆怀真。青岳宗修为最高的便是他，金丹后期。这三册你都能学，挑一本吧。",
        "温蘅",
        "items/manual-blade",
      );
    case "lamp":
      return show(
        arena,
        "演武场 · 灯下试剑",
        "我叫裴逐风。你也拿了半张灯帖？灯油只够看一回《照夜篇》。咱们比三剑，你破我两招，就让你先看！",
        "裴逐风",
      );
    case "promise":
      return show(
        arena,
        "灯下的半步",
        f.vow
          ? "说好了，谁先看完，谁就演给另一个人。"
          : "你最后半步，我没看清。拿我的回锋换，成么？",
        "裴逐风",
      );
    case "cart":
      return show(
        market,
        "车行 · 押药过青嶂",
        "我叫巩砚。押药来回两个月，头车十六块灵石，尾车六块。你要争头车，咱俩先试三掌。",
        "巩砚",
        cord,
      );
    case "cross":
      return show(
        pass,
        "青嶂 · 绞住车辕",
        "绳套缠住车夫了！我用掌劲抵住车，你快解绳！",
        "巩砚",
        "escort/cart",
        bracingCart,
      );
    case "wage":
      return show(
        market,
        "车行 · 折价",
        "工钱十六。这根裂索抵工钱也成。旁边那个严策，出二十二收。" +
          (f.pledge ? "别忘了你答应过我什么。" : ""),
        "巩砚",
        cord,
      );
    case "home": {
      const deadline = chaseDeadline(s);
      if (deadline)
        return show(room, "听松山 · 严策的船期",
          (q.gates === 2 ? "凝元后可分劲破他袖剑。" : "养好伤、炼化晶髓，再去追丹。") +
          `最迟第${deadline}月动身，另赴交锋便赶不上了。`, "", book);
      if (q.gates === 2 && !s.injury && !foundationLesson(s))
        return show(room, "听松山 · 两气相冲",
          "两股灵力一碰便散。服丹前，先练分劲。" + foundationNeed(s) + "。", "", s.pills ? pill : "");
      if (f.chiDebt && s.pills && s.qi >= 360 && !s.injury)
        return show(
          room,
          "叩关前夜",
          "瓶底压着你当年立的字据。渡船明早才开，赶过去还来得及。",
          "",
          pill,
        );
      if (
        e.vault &&
        s.month <= 204 &&
        q.gates === 1 &&
        !f.tome &&
        !f.yanDead &&
        !q.essence &&
        s.qi >= 240
      )
        return show(
          room,
          "听松山 · 船信",
          (s.month >= e.vault ? "严策已到石台。" : "严策第" + e.vault + "月能到石台。") +
            (s.month === 204 ? "本月末船，" : "第204月末船，") +
            (!f.trial ? "先出山历练，再往石涧。" : s.injury >= 3 ? "须先养伤。" :
              (f.cutoff ? "循旧路入府" : "往石涧寻晶髓") + "需" + (f.entry ? 2 : 10) + "石、三月。") +
            (s.pills ? "已有丹，取髓后回山凝元。" : f.herb ? "玉髓芝在手，误期仍可开炉。"
              : f.crop ? "误期可回药圃守芝炼丹。" : "误期仍可去药庐育芝炼丹。"),
          "",
          book,
        );
      return show(
        room,
        "听松山 · 洞府",
        f.retry && !q.essence
          ? "支流还有旁草。先养好伤，再循冷水找青蟒。"
          : s.injury
            ? "伤处还在隐隐作痛。先静养，还是带伤赶路？"
            : q.essence
              ? "灵物已入囊。炼化还要备齐灵石和药草。"
              : !f.trained
                ? s.stones < 8 || s.herbs < 2
                  ? "桌角压着药行的招工帖。缺灵石可去做工，缺草可进山采。"
                  : "灵石和药草都齐了。摊开功法，先练第一式。"
                : !q.cultivation.middle
                  ? s.qi >= 119
                    ? orbitLesson(s) ? "腕间又传来熟悉的力道。试着引气绕行一周。" : "灵息堵在腕间。去山门接一趟历练，借交手时的力道寻出通脉的法子。"
                    : "修到一百一十九，出山胜一场历练，才能贯通小周天。"
                  : q.gates === 1 && s.qi < 240
                    ? "引气至二百四十，才经得起内府的灵压。"
                    : q.gates === 2
                      ? s.pills
                        ? s.foundation >= 12
                          ? s.qi < 360
                            ? "根基已稳，待修为圆满便可服丹。"
                            : (f.sworn || f.chiDebt) && s.pills === 1
                              ? "根基已稳。掌中这枚丹，陆迟还在等。"
                              : "根基已稳。掌中这枚丹，今日便可服下。"
                          : "固本至十二，修为圆满、无伤时再服丹。"
                        : "丹方里那味玉髓芝，药庐有消息。"
                      : f.trial
                        ? q.gates
                          ? "晶髓藏在青石深处。去石涧听听水声。"
                          : "有人也在收凝露草。进谷前先看看还缺什么。"
                        : "出山历练能挣行资。坊市可备药、演练虚招。",
        "",
        s.pills ? pill : "",
      );
    }
    case "work":
      if (f.broken && f.core)
        return show(
          market,
          "车行 · 旧押帖",
          "我给你照市价收。可那根索还欠十六。你肯把账结了，我才敢再托你一车人。",
          "巩砚",
          cord,
        );
      return show(
        market,
        "药行 · 谋生",
        q.gates === 1 && !f.hunter && s.qi >= 240
          ? "猎帖上钉着一撮灰毛。猎户比了个扑势。“赤岩洞那头獾，爪子没抬，石上的影子就先动了。”"
          : q.gates && !f.craft
          ? "丹师掀起门帘。“腾得出四个月么？替我看住回火，二十四石归你。”"
          : q.gates && !f.toxin
            ? "晒席旁，一个药工按着肚子蹲了下去。药方上有一团没干的墨。"
            : !f.hunter
              ? "晒席上还缺人手。若肯往山里去，那边有张猎帖。"
              : "晒席尽头空着一张竹凳，边上搁着新收的湿药。",
        "",
        "items/spirit-stone",
      );
    case "ironbank":
      return show(
        pass,
        "乱石滩 · 失货",
        "沉铁上刻着车行的印。巩砚还在水里捞那半张货单。",
        "巩砚",
        cord,
      );
    case "gear":
      return show(
        market,
        "坊市 · 整备",
        bellOffer(s)
          ? "好水纹！照它铸钟，能省一炉铜。缺石头就来帮我拉风箱。"
          : s.treasures.owned.bell && !s.treasures.equipped.includes("bell")
          ? "钟耳留了一窍。把气送进去，听听回声。"
          : s.journey.equipped
          ? "器用得顺手么？"
          : f.paidIron
            ? "料钱抵了。还差十二石工钱，打剑还是做瓶？"
            : f.iron
              ? (e.iron === "xu"
                  ? "许姑娘已经领了灵瓶。"
                  : "那块铁已铸成了剑。") + "找车行问问沉铁的事。"
              : f.order && f.taught && e.quote === 24 && s.stones < 24
                ? "二十四石。逐风给你作保，拉一个月风箱抵两石。做完了来取。"
                : q.gates
                  ? "炉里只剩一块好铁。要剑，还是要瓶？"
                  : "裂扣可修。先看清青线绕在哪儿。",
        "裴铸",
        "",
      );
    case "friends":
      return show(
        arena,
        "故人 · 听松擂台",
        f.broken
          ? "巩砚握着留索的字据，等你给句话。"
          : f.betray
            ? "裴逐风把那半张灯帖钉在桥头。"
            : f.left && !v.turn ? "擂台边有人拆招。下头摆着车行的借索摊。" : "台上还留着第一回交锋的脚印。",
        "",
        "items/family-letter",
      );
    case "trial":
      return show(
        hill,
        "山门 · 历练",
        firstLesson(s)?.route === "sect" && s.journey.branch === "none"
          ? "试刀帖只收门内弟子。药谷和古阵那两张，散修也接得。"
          : !q.cultivation.middle ? "护篓要托得住爪劲，勘阵得辨清虚实。胜一场，记住灵力怎样穿过手腕。" : "几张告示争的是同一段山路。选好一趟，办成结钱。",
        "",
        book,
      );
    case "orbit":
      return show(
        room,
        "小周天",
        f.warm ? "掌心慢慢发热。" : orbitLesson(s)?.[0] ?? "灵息又堵在了腕间。出山一试，或能找到解法。",
        "",
        "items/manual-breath",
      );
    case "study":
      if (f.stoking)
        return show(
          courtyard,
          "守双叉芝 · 只此一炉",
          "火舌已经越过釜口。药液还没收紧，底下的根须却在发黑。",
          "",
          furnace,
        );
      return show(
        f.fire ? courtyard : f.poison ? market : spring,
        "循迹",
        f.fire
          ? "火头发白，药液尚未聚合。"
          : f.poison
            ? "三钱的原签还在，抄本却多了一笔。"
            : f.traceRoot
              ? "激流撞到膝弯。银纹向上攀去。"
              : "铜扣先响，回声尚在，白根便往回缩。",
        "",
        f.fire ? furnace : "items/herbs",
      );
    case "letter":
      return show(
        art("foundation-journey/ferry-infirmary-v1"),
        "药庐外 · 染血的袖口",
        "我去雾岭找我爹，叫崖上的石棱豁了一道。帮我按住这儿……一只手系不上结。",
        "陆迟",
      );
    case "tea":
      return show(
        tea,
        "雨夜 · 家书里的残图",
        "看这个“迟”字，最后一笔总拖到下一行。我爹的字……信背面画的是青石渡。你肯陪我去一趟么？",
        "陆迟",
        "items/family-letter",
      );
    case "visit":
      return show(
        hill,
        "雾岭 · 临行",
        "你也要走山路，这副护腕你拿去。我……绕过那道石棱就是了。",
        "陆迟",
      );
    case "appointment":
      return show(
        ferry,
        "青石之约",
        "我在老树下点了灯，真把你盼来了。看，暗渠尽头那座石台，我爹在图上标了“筑基丹”。倘若只剩一枚……",
        "陆迟",
        book,
      );
    case "track":
      return show(slope, "山道 · 赤爪痕", "去淬脉泉的小径贴着岩洞。洞前两道新爪印，一深一浅。里头传来幼兽的呜咽。");
    case "spring":
      if (!yanHere(s))
        return show(spring, "淬脉泉", "满坡草叶都给蟒毒灼黑了。泉眼上那一株，叶尖还凝着银露。");
      return show(
        spring,
        "淬脉泉 · 一株凝露草",
        f.sold
          ? f.byCart
            ? "这满坡就一株结了银露。车行这根索，我可没白买。"
            : "认出这根索了？这一坡只结了一滴银露。多给你六块石头，值！"
          : "瞧见叶尖那滴银露了么？够你淬脉了。底下那条活根，归我。",
        "严策",
        "qi-progression/dew-herb",
      );
    case "roots":
      if (!yanHere(s))
        return show(spring, "淬脉泉", "青蟒已退，水下露出一簇母根。");
      return show(
        spring,
        "水势将尽",
        f.deal
          ? "叶子给你了……拉一把！我脚卡在根底下了！"
          : "别捞那张蜕了！拉我一把……我的脚卡住了！",
        "严策",
        "qi-progression/dew-herb",
      );
    case "yield":
      return show(
        spring,
        "母根的去处",
        "这根须还往水里钻呢。借我养一畦土，往后你来种芝，能早收一年。",
        "许照岚",
        "qi-progression/dew-herb",
      );
    case "stream":
      return show(spring, "泉眼 · 支流", "细根往冷水里钻。白光在水面打转，草下隐约有青鳞游过。");
    case "cave":
    case "rope":
      return show(
        cave,
        v.scene === "cave" ? "石涧 · 唯一的石眼" : f.duo ? "石眼 · 轮流守绳" : "石眼 · 抢先一步",
        v.scene === "rope" && !f.duo
          ? "你已经够着了，别再踩绳！容我抄一页护脉法，成么？"
          : v.scene === "rope"
            ? "绳子吃得住劲。上半夜我守，换班时你来接手。札记一人抄一份。"
            : "药床下那本札记，末页画着内府石匣的解环图。我只求抄一页护脉法。劳你守一守绳，成么？",
        "卢雁回",
        cord,
      );
    case "notes":
      return show(
        cave,
        "蜡封札记",
        f.cut
          ? "别过来！绳断在哪儿，我看得清清楚楚。"
          : f.lied
            ? "说好了轮班，你怎么趁我上来就拆了蜡封？"
            : "你看，运功这一页能抄。末页的铜环暗纹，得注入灵力才显出来。原札谁带？",
        "卢雁回",
        notebook,
      );
    case "sluice":
      return show(
        sluice,
        "旧水道 · 石闸",
        v.shallows?.spring?.result === "won" && !v.shallows.sluice && v.book !== "bed" && v.book !== "burn" ? "石栏下的水纹与淬脉泉正好相反。解开这道闸，就能参透筑基时分劲的法子。" : "朽木卡住闸口，积水快没过石阶了。隔着石栏，一截刀鞘露了出来，又慢慢缩了回去。",
      );
    case "knife":
      return show(
        cave,
        "石涧出口 · 横刀索札",
        v.book === "burn"
          ? "手上沾的什么灰？二十灵石一本的蜡封札记，你敢给我烧了？"
          : v.book === "bed"
            ? "我在这儿守了半天，等的就是那本蜡封札记。篓子打开，叫我瞧瞧！"
            : v.book === "lu"
              ? "姑娘，怀里那本蜡封札记留下。书商肯出二十灵石，我这刀可没长眼。旁边那位，让路！"
              : "书商出二十灵石收那本蜡封札记。把原本搁在石阶上，我就收刀。",
        "段厉",
      );
    case "blade":
      return show(
        cave,
        "石阶 · 刀势已尽",
        f.tracked
          ? "你若不信，尽管去西街查问。道友，能放我走了么？"
          : "我认栽。你若想知道谁在收这本札记……咱们能不能换条活路？",
        "段厉",
        "",
        "characters/raider-hurt",
      );
    case "door":
      if (!f.guardian && v.book === "me" && f.lied && !f.cut)
        return show(
          gallery,
          "石阶上的旧绳",
          "昨晚是谁说轮流守夜的？书你拿走了，那两声绳响，你也别等了。",
          "卢雁回",
          cord,
        );
      if (!f.guardian && f.reconciled && v.book === "lu")
        return show(
          gallery,
          "内府 · 水痕",
          "我记下了三处落石的方向。听见石子响，先看看阵眼。",
          "卢雁回",
          book,
        );
      return show(
        f.guardian ? vault : gallery,
        "青石 · 内府入口",
        f.guardian
          ? "巡廊里的石傀已经倒下。石台上晶髓露出一线，守台石傀的巨掌又合拢了。"
          : f.cut
            ? "断绳系在栏杆上。卢雁回独自走了。廊里还守着两尊石傀。"
            : "石台上的晶髓泛着冷光。你才踏过门槛，巡廊石傀便横臂拦路。台上另一尊也亮起了胸前的圆阵。",
      );
    case "coffer":
      return show(
        f.late && f.key ? ferry : art("item-growth/sealed-cache"),
        f.late ? f.key ? "渡头 · 拦船" : "石匣 · 迟来一步" : "落门前的两息",
        f.late && f.key
          ? "瓶子还在船上。"
          : f.late && !f.key
            ? s.month + 3 < e.swallow ? "铜环刚断，石阶上有湿脚印。严策还没走远。" : "石阶上的脚印早干了。匣底露出几行小字。"
            : f.key
              ? "匣底铜销回弹。托门、开环、送瓶各需一息。"
              : "我也等了十年。你拿了晶髓，丹匣让给我。",
        f.key || f.late ? "" : "严策",
        f.late && !f.key ? "" : pill,
        "",
      );
    case "split":
      return show(
        f.late ? ferry : vault,
        "一丹两命",
        f.lost
          ? f.map && !f.alone ? "我抄在水图背面了。纸给你，趁着天还亮，再拓一份带回山去。" : "空匣底下还刻着一张方子。"
          : f.map && s.pills
            ? "你还有一枚？让我看看……真的。那我就收下这瓶了？"
            : f.map
              ? "我想筑基，想去雾岭找我爹。可这枚丹给了我……你自己怎么办？"
              : "瓶里只有一枚成丹。匣底刻着丹方。",
        f.map && !f.alone ? "陆迟" : "",
        f.lost ? book : pill,
      );
    case "dose":
      {
        const fair = northFair(s);
        if (fair && s.pills && q.gates === 2 && !foundationLesson(s) && s.month < fair.opens) return show(
          courtyard, "药圃 · 分劲护芝",
          "已有丹了？那你到圃里试试。一手护芝，一手挡住白尾。手上的劲分不开，丹田里那两股气也要撞在一起。", "许照岚",
        );
        if (fair) return show(
          market,
          "药行 · 北坡双叉芝",
          s.month >= fair.opens
            ? "只成了一枚上品筑基丹。封瓶上还有一滴芝露，最迟第" + fair.last + "月举牌。"
            : (e.north === "shop" ? "药行订下了这炉上品丹。" : "药圃的幼苗还等着引水。北坡那株若归了采药队，药行就拍上品丹。") +
              "第" + fair.opens + "月开拍，一百零八石起。" +
              (s.foundation >= 24 ? "" : "丹师还会用余露洗脉，根基添六分，至多二十四。"),
          "许照岚",
          s.month >= fair.opens ? pill : "",
        );
      }
      if (f.stump && !f.herb)
        return show(
          field,
          "药圃 · 一截幼根",
          "这截还活着。用旧渠，十二石就能再种。兽爪划过的地方我插了竹签，再来就看得清了。",
          "许照岚",
        );
      return show(
        f.crop ? field : courtyard,
        f.herb ? "药庐 · 开炉炼丹" : f.crop ? "药圃 · 玉髓芝" : "药庐 · 求取玉髓芝",
        !f.herb && !f.crop && e.north === "burn"
          ? "这一炉只剩焦渣。要不要自己种一株？"
          : !f.herb && !f.crop && (e.north === "shop" || e.north === "sect")
            ? people[e.north] +
              "交来的双叉芝，" +
              (s.month < e.ready
                ? "第" + e.ready + "月出炉。"
                : e.north === "shop"
                  ? "只成一枚，第" + (e.ready + 18) + "月落槌。"
                  : "只成了一枚丹。")
            : f.herb
              ? "这一株够开一炉。火候可拿得准？"
              : f.crop
                ? s.month >= v.date
                  ? "芝盖都撑开了。快来，篱下挂着一撮白毛，爪印都踩到芝根上了！"
                  : "我帮你盯着水，你先回去行功。第" + v.date + "月回来守田。"
                : f.paid || (f.race && !f.lostRace)
                  ? "北坡那一株没了。圃里还有幼苗，咱们修渠引水，药熟了归你。"
                  : s.month > 237
                    ? "北坡赶不上了。圃里还有幼苗，肯同我修渠种一株么？"
                    : "黑风岭北坡那株玉髓芝，第240月才熟，行商肯出六十块灵石。你若不去争，我圃里还有幼苗。咱们修条渠，药熟了归你，孢子留给我。",
        "许照岚",
      );
    case "hill":
      return show(
        f.mature ? field : hill,
        (f.mature ? "药圃" : "山坡") + " · 辨真芝",
        "金须伸进背阴处。沾着白毛的那朵芝颜色鲜亮，却没有根。山口有人压低声音道：“等他装匣。”",
        "",
        "items/ziyun-root",
      );
    case "brew":
    case "heat":
      return show(
        courtyard,
        "守炉",
        v.scene === "brew"
          ? "须根透亮，再用猛火就要焦了。"
          : "药液分作三颗，离聚拢还差一息。",
        "",
        furnace,
      );
    case "knock":
      return show(
        art("realm-cinema/chamber"),
        "叩关 · " + ["引气", "稳脉", "结基"][v.edge],
        pulses[v.edge]![v.roll % 2]! + (!v.edge
          ? " 三息无差，能隔空转枢。失手后护持会散。"
          : v.edge === 2 && !v.strain ? " 榻前的浮尘离了地，绕着膝头打转。" : ""),
        "",
        pill,
      );
    case "endure":
      return show(
        art("realm-cinema/chamber"),
        "叩关 · 气息紊乱",
        "还剩 " + v.strain + " 道逆流。" + (v.strain > 1 ? "只剩一道时才可硬冲。" : "") + "退关须再筹一丹。",
        "",
        pill,
      );
    case "land":
      switch (landing) {
        case "returnStone":
          return show(pass, "青嶂 · 三息归元", "你屈指一送，阵枢直入石傀胸口。车轮下，碎石倒飞而起。");
        case "cart":
          return show(
            pass,
            "青嶂 · 一剑托车",
            "你并指一挑，剑光贴着崖壁钻进车轮底下。",
          );
        case "pei":
          return show(
            arena,
            "听松 · 第三剑",
            !takesThirdSword(v)
              ? "你落在旧擂前。裴逐风的手还拢在袖中。"
              : volumePeiStage(s) === "foundation"
                ? "裴逐风托着剑谱，指尖一点。第三道剑光掠过擂台，停在你掌前。"
                : "剑光贴着袖口掠过。你抬手一拦，剑尖停在掌前。",
            "",
            "",
            takesThirdSword(v) ? thirdSword : names.裴逐风,
          );
        case "home":
          return show(
            courtyard,
            "药乡 · 晒席",
            "飞剑越过江面。你在院门外收剑，走到檐下。那只竹匾还搁在老地方。",
          );
        case "study":
          return show(
            vault,
            "石台 · 还枢",
            "你把阵枢按进凹槽，碎石一颗颗滚向掌心。",
            "",
            "qi-progression/condensed-essence",
          );
        case "duan":
          return show(
            pass,
            "青嶂 · 讨札",
            "你落在前头，伸手一摊。“札记。”",
            "",
            book,
            names.段厉,
          );
      }
      return show(
        art("golden-core/cloud-survey-ledge-v1"),
        "归山 · 听松在望",
        "你在山道旁收剑。试剑坡上传来三声剑鸣，腰间的剑也跟着应了三声。",
      );
    case "flight": {
      const twoLamps = (f.gift || f.repaid) && s.story.luchi === "foundation";
      if (atPass || (s.social.gender === "female" && !f.chiDebt && !twoLamps))
        return {
          bend: true,
          ...show(pass, "青嶂关 · 崖下车铃",
            "你刚踏上关道，崖边一串急铃。头车一歪，车轮卡进石缝。" +
              (f.core && f.truePulse ? "袖中阵枢连震三下，崖壁上浮出一只石掌。" : "车夫咬紧牙，死死抵住车辕。")),
        };
      if (twoLamps)
        return show(
          art("foundation-journey/journey-fork"),
          "初御剑 · 渡口双灯",
          s.month < e.exit
            ? "你在山脊收剑。青石渡上双灯骤亮，陆迟的声音随风传来。“你也上来了！我在雾岭等你，比比谁快！”"
            : "你落在山脊上。隔着千丈，你竟看清了渡口灯下陆迟的字。“我先往雾岭去。另一盏，等你自己点。”",
        );
      if (f.chiDebt)
        return show(
          art("foundation-journey/journey-fork"),
          "初御剑 · 渡口空灯",
          "你落在山脊上。隔着千丈，你看见青石渡那盏没点着的灯。陆迟还在等你那一枚丹。",
        );
      return show(art("foundation-journey/journey-fork"), "初御剑 · 云开万里",
        "你落在对面的山脊上。回头一望，当年走了半日的山路，方才只用了三息。你忍不住笑出了声。");
    }
    case "duel": {
      const { concealed, expected, beat } = incoming(s);
      const flank = crossCurrent(beat, v.roll, v.prev);
      const stance = concealed ? undefined : expected;
      const stake = v.foe === "duan"
        ? v.book === "lu" ? "替卢雁回挡刀" : f.tracked ? "追回原札" : "护住原札"
        : contest[v.foe];
      return show(
        (
          {
            guard: qiTrialLandscapes.sect,
            marten: qiTrialLandscapes.medicine,
            copper: qiTrialLandscapes.wander,
            badger: slope,
            hunter: slope,
            rescue: art("sect-contest/tingsong-empty-v1"),
            thief: pass,
            caravan: pass,
            heron: courtyard,
            spider: f.mature ? field : clearing,
            chi: clearing,
            pei: arena,
            gong: market,
            duan: cave,
            yan: spring,
            snake: spring,
            idol: gallery,
            lord: vault,
            race: chasingYan(s) ? river : f.late ? ferry : vault,
            rank: arena,
            banner: arena,
            smith: market,
          } as Record<string, string>
        )[v.foe] || hill,
        stake + " · " + rivals[v.foe][0] + " · 第 " + (v.turn + 1) + " 合",
        tell(v, true, concealed) + "。" + (flank ? flank.tell + "。" + flank.hint : ""),
        "",
        "",
        (v.foe === "caravan" || v.foe === "thief") && stance === "guard"
          ? "characters/raider-attack" : rivals[v.foe][1],
        stance,
      );
    }
    default:
      return show(room, "归山", "山风渐歇。");
  }
}
export function score(
  s: State,
  backdrop?: string,
): { music: MusicCue; ambient: AmbientCue | null } | undefined {
  if (!activeVolume(s)) return;
  const { scene, foe, cue } = s.qiJourney.volume!;
  // The cart pays out at the market. Its receipt still covers the field
  // after the command has moved the saved character back home.
  if (scene === "home" && backdrop === market && cue !== "failure")
    return { music: "homeward-cart", ambient: "market-hum" };
  if ((scene === "home" || scene === "wage") && backdrop === pass)
    return { music: "homeward-cart", ambient: "mountain-wind" };
  if (scene === "home" && (backdrop === tea || backdrop === hill || backdrop === art("foundation-journey/ferry-infirmary-v1")))
    return { music: "lamps", ambient: backdrop === hill ? "mountain-wind" : "rain-shelter" };
  if (["letter", "tea", "visit", "forge", "appointment"].includes(scene) && backdrop === room)
    return { music: "home", ambient: "wind-chimes" };
  if (scene === "cross" && backdrop === market)
    return { music: "cart-bells", ambient: "market-hum" };
  if (scene === "cart" && backdrop === arena)
    return { music: cue === "failure" ? "parting" : "home", ambient: "mountain-wind" };
  if (scene === "duel")
    return {
      music:
        foe === "pei" || foe === "gong" ? "trade-moves" : "crossing-blades",
      ambient: null,
    };
  if (scene === "knock" || scene === "endure")
    return { music: scene === "knock" && !s.qiJourney.volume!.strain ? "grand-gate" : "sealed-depths", ambient: null };
  if (cue === "failure") return { music: "parting", ambient: "mountain-wind" };
  if (scene === "cart") return { music:"cart-bells", ambient:"market-hum" };
  if (scene === "cross") return { music:"iron-pass", ambient:"mountain-wind" };
  if (scene === "wage") return { music:"homeward-cart", ambient:"market-hum" };
  if (["auction","forge","gear","work"].includes(scene))
    return { music:"journey", ambient:"market-hum" };
  if (scene === "brew" || scene === "heat")
    return { music:"herb-lamplight", ambient:null };
  if (scene === "track") return { music: "mystery", ambient: "mountain-wind" };
  if (["river", "wave", "shore", "spring", "roots", "stream"].includes(scene))
    return {
      music: scene === "river" || scene === "wave" || scene === "spring" ? "mystery" : "herb-ferry",
      ambient: "waterside",
    };
  if (
    [
      "coffer",
      "cave",
      "rope",
      "notes",
      "knife",
      "door",
      "sluice",
      "blade",
    ].includes(scene)
  )
    return {
      music: scene === "knife" ? "trial" : "hollow-stone",
      ambient: "waterside",
    };
  if (scene === "land") {
    if (cue === "apothecary-bell")
      return { music: "homeward-cart", ambient: "mountain-wind" };
    if (cue === "cloth-lift")
      return { music: "herb-lamplight", ambient: "wind-chimes" };
    if (cue === "stone-echo")
      return { music: "hollow-stone", ambient: "mountain-wind" };
  }
  if (scene === "flight" && backdrop === art("golden-core/cloud-survey-ledge-v1"))
    return { music: "foundation-rise", ambient: "mountain-wind" };
  if (scene === "flight" && backdrop === pass)
    return { music: "iron-pass", ambient: "mountain-wind" };
  if (scene === "flight" && s.qiJourney.volume!.flags.chiDebt)
    return { music: "empty-yard", ambient: "mountain-wind" };
  if (scene === "flight" || scene === "land" || scene === "reckon")
    return { music: "grand-flight", ambient: "mountain-wind" };
  if (["letter", "tea", "visit", "split", "appointment"].includes(scene))
    return {
      music: scene === "split" ? "parting" : "lamps",
      ambient: "rain-shelter",
    };
  return {
    music: scene === "trial" ? "journey" : "home",
    ambient: "wind-chimes",
  };
}
