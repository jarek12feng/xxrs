import { volumePeiStage } from "../arena/pei-path";
import { lifeAt, lives } from "../timeline/cultivators";
import { firstLesson } from "./lessons";
import { bellOffer } from "../puzzles/water-legacy";
import { chaseDeadline, chasingYan } from "./yan-rematch";
import type { State } from "../world";
import { names as people, yanHere } from "./ledger";
import { incoming, rivals, tell, type responses } from "./encounters";
import { qiPassage, qiTrialLandscapes } from "../presentation/realm-landscapes";
import { pulses } from "./foundation";
import { northFair } from "./north-auction";
import type { MusicCue } from "../local-music";
import type { AmbientCue } from "../foundation-audio";
import { activeVolume } from "./state";
import { roadPeople } from "../presentation/volume-people";
import { takesThirdSword } from "./staging";
const art = (a: string) => "/art/" + a + ".webp";
const arena = "/scenes/sect-arena.png",
  market = "/scenes/mountain-market.jpg",
  pass = art("scene2d/qingzhang-pass-v1"),
  river = "/art/scene2d/ferry.png",
  room = "/scenes/moon-terrace.png",
  cave = art("world-story/qi/stone-ravine-vault"),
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
export function setting(s: State, landing = "") {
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
      const pose = {letter:"lu-wrist",tea:"lu-letter",appointment:"lu-send",visit:"lu-turn"}[v.scene as string];
      if (pose) actor="old-friends/"+pose;
    }
    if (actor === names.温蘅 && lifeAt(lives.wen, s.month).stage === "金丹") actor = "peer-realms/wen-golden";
    return {
      image,
      title,
      speech,
      who,
      stance,
      mirror: !!actor && !leftFacing.has(actor) && !actor.startsWith("old-friends/") && !actor.startsWith("peer-realms/") && !actor.startsWith("arena-peers/pei-"),
      item: item ? art(item) : "",
      actor: actor
        ? actor.startsWith("scene2d/")
          ? "/art/" + actor + ".png"
          : art(actor)
        : "",
    };
  }
  const book = "items/route-map",
    pill = "items/foundation-pill",
    cord = "treasures/cord",
    lamp = "items/manual-lantern";
  const e = v.economy;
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
    case "reckon":
      if (e.seller !== "none")
        return show(
          market,
          "西街 · 青布幌子",
          "柜上压着收据。" + people[e.seller] + "交来原札一本，取走二十石。",
          "",
          book,
        );
      if (f.cut && !f.luPaid)
        return show(
          cave,
          "石涧 · 旧绳",
          "那天摔下去，我拿左手扒了整夜的石缝。你来做什么？",
          "卢雁回",
          book,
        );
      if (f.chiDebt)
        return show(
          tea,
          "渡口 · 旧约",
          "你自己写的字，还认得么？",
          "陆迟",
          pill,
        );
      if (f.sworn)
        return show(
          tea,
          "两枚指印",
          "那天说好了，第" + v.deadline + "月一起揭封。",
          "陆迟",
          pill,
        );
      if (f.broken)
        return show(
          market,
          "药车 · 旧帖",
          "十六石才够补一根。车上的人可以等，药等不得。",
          "巩砚",
          cord,
        );
      return show(
        pass,
        "青嶂 · 旧事",
        "商旅在关前歇脚，收信的小桌上搁着一摞旧帖。",
        "",
        book,
      );
    case "river":
      return show(
        river,
        "听松渡 · 初系缆",
        "娃儿，先别搬了。瞧江心！为了一株草，那两人连剑都拔了！",
        "船工",
        "initiation/ferry-drift-basket",
      );
    case "wave":
      return show(
        river,
        "断缆",
        "当心船头！浪要盖过来了！",
        "船工",
        "initiation/ferry-drift-basket",
      );
    case "shore":
      return show(
        river,
        "一袖平江",
        f.boat
          ? "多亏你拉了我一把！青岳宗那位一拂袖，浪就平了。方才收袖出剑的，我认得，叫严策。"
          : "青岳宗那位只一拂袖，整条江就平了……娃儿，手给我瞧瞧！让铜扣勒伤了吧？",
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
        "灯芯只够再照一次",
        "你也有半张灯帖？看好我的剑尖，别光盯着衣角。三剑破我两招，这盏灯就归你！",
        "裴逐风",
        lamp,
      );
    case "promise":
      return show(
        arena,
        "灯下的半步",
        f.vow
          ? "说好了，谁先看完，谁就演给另一个人。"
          : "你最后半步，我没看清。拿我的回锋换，成么？",
        "裴逐风",
        lamp,
      );
    case "cart":
      return show(
        market,
        "车行 · 最后一张押帖",
        "头车给我。你要押也成，先接我三掌。过弯时那根绳，可比我的掌劲沉得多。",
        "巩砚",
        cord,
      );
    case "cross":
      return show(
        pass,
        "青嶂 · 绞住车辕",
        "后轮要悬空了！我拉着人，你快想法子！",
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
        f.retry
          ? "主株已经被带走。支流里还能找到淬脉用的叶片。"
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
                    ? "腕间的灵息不肯再往前了。试着引它绕行一周。"
                    : "腕口的寒意还未散。先打坐至修为一百一十九。"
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
        q.gates && !f.craft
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
            : "台上还留着第一回交锋的脚印。",
        "",
        "items/family-letter",
      );
    case "trial":
      return show(
        hill,
        "山门 · 历练",
        firstLesson(s)?.route === "sect" && s.journey.branch === "none"
          ? "试刀帖只收门内弟子。药谷和古阵那两张，散修也接得。"
          : "几张告示争的是同一段山路。选好一趟，办成结钱。",
        "",
        book,
      );
    case "orbit":
      return show(
        room,
        "小周天",
        f.warm ? "掌心慢慢发热。" : "寒意沿腕口逆行，脉息未稳。",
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
        "再逢 · 染血的袖口",
        "劳驾……能替我压一会儿么？我一只手系不上结。",
        "陆迟",
      );
    case "tea":
      return show(
        tea,
        "雨夜 · 未寄的家书",
        "这个迟字，末笔总要碰到下一行。我爹写的。青石那边，陪我去一趟么？",
        "陆迟",
        "items/family-letter",
      );
    case "visit":
      return show(
        hill,
        "雾岭 · 临行",
        "这护腕留给你吧。我绕点路，也能上山。",
        "陆迟",
      );
    case "appointment":
      return show(
        ferry,
        "青石之约",
        "潮要退了。我在老树下留了盏灯，还来得及赶上这趟船。",
        "陆迟",
        book,
      );
    case "track":
      return show(slope, "山道 · 赤爪痕", "赤岩下有个洞。洞前两道新爪印，一深一浅。碎石响了两声。");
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
      return show(spring, "泉眼 · 支流", "细根往冷水里钻。白光在水面打转。");
    case "cave":
    case "rope":
      return show(
        cave,
        "石涧 · 唯一的石眼",
        v.scene === "rope" && !f.duo
          ? "我让你先取。护脉法那页，匀我半刻成么？"
          : v.scene === "rope"
            ? "扯一下，松绳。两下，拉人。三下……我也下去。"
            : "你往里走，水就往我这边灌。肯替我守半刻么？我只想抄一页护脉法。",
        "卢雁回",
        cord,
      );
    case "notes":
      return show(
        cave,
        "蜡封札记",
        f.cut
          ? "别过来！绳断在哪儿，我看得清清楚楚。"
          : "纸还有两张，够咱们抄了。原本给谁？",
        "卢雁回",
        book,
      );
    case "sluice":
      return show(
        cave,
        "旧水道 · 石闸",
        "闸前的白沫向下游漂。石栏后传来金铁刮擦声。",
        "",
        book,
      );
    case "knife":
      return show(
        cave,
        "横刀截路",
        v.book === "burn"
          ? "纸灰？把篓子打开。"
          : v.book === "lu" || (f.duo && !f.cut)
            ? "东西留下。你们两个，可以走。"
            : "蜡封那本。搁下。",
        "段厉",
      );
    case "blade":
      return show(
        cave,
        "石阶 · 刀势已尽",
        "我认栽。你要押我回去，还是给条活路？",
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
          ? "巡廊里的石傀已经倒下。尽头那尊还守着石台。"
          : f.cut
            ? "断绳系在栏杆上。卢雁回独自走了。廊里还守着两尊石傀。"
            : "廊下积水一颤。前头那尊石傀动了，石台上还立着一尊，胸前嵌着圆阵。",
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
        if (fair) return show(
          market,
          "药行 · 北坡双叉芝",
          s.month >= fair.opens
            ? "只成了一枚上品筑基丹。封瓶上还有一滴芝露，最迟第" + fair.last + "月举牌。"
            : (e.north === "shop" ? "药行订下了这炉上品丹。" : "若是采药队得了芝，药行就拍上品丹。") +
              "第" + fair.opens + "月开拍，一百零八石起。" +
              (s.foundation >= 24 ? "" : "丹师还会用余露洗脉，根基添六分，至多二十四。"),
          "许照岚",
          s.month >= fair.opens ? pill : "items/ziyun-root",
        );
      }
      if (f.stump && !f.herb)
        return show(
          field,
          "药圃 · 一截幼根",
          "这截还活着。用旧渠，十二石就能再种。兽爪划过的地方我插了竹签，再来就看得清了。",
          "许照岚",
          "items/ziyun-root",
        );
      return show(
        f.crop ? field : courtyard,
        "药庐 · 玉髓芝",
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
                  ? "北坡那一株没了。我这儿有幼苗，肯修渠么？"
                  : s.month > 237
                    ? "北坡赶不上了。山下开炉要等到第249月。"
                    : "北坡那株芝，第240月成熟。有人出六十收。我这儿有幼苗，肯修渠么？",
        "许照岚",
        "items/ziyun-root",
      );
    case "hill":
      return show(
        f.mature ? field : hill,
        (f.mature ? "药圃" : "山坡") + " · 辨真芝",
        "金须伸进背阴处。沾着白毛的那朵芝颜色鲜亮，却没有根。",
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
        "还剩 " + v.strain + " 道逆流。丹已服下，退关须再筹一丹。",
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
            "你一压剑锋，贴着崖壁俯冲下去。",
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
            "/scenes/apothecary.jpg",
            "药乡 · 晒席",
            "窗外一阵药香。檐下那只竹匾，还是你走时的样子。",
            "",
            "items/herbs",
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
        art("realm-cinema/ridge"),
        "归剑 · 听松在望",
        "云开了一线。山那头，试剑坡上的松涛声清晰可闻。",
      );
    case "flight":
      if ((f.gift || f.repaid) && s.story.luchi === "foundation")
        return show(
          art("realm-cinema/ridge"),
          "筑基 · 渡口双灯",
          s.month < e.exit
            ? "青石渡上，灯火骤亮。陆迟的声音从灯里传来。“你也上来了！我在雾岭等你，比比谁快！”"
            : "青石渡挂着两盏灯。旧灯下压着陆迟的字条。“我先往雾岭去。另一盏，等你自己点。”",
          "",
          lamp,
        );
      if (f.chiDebt)
        return show(
          art("realm-cinema/ridge"),
          "筑基 · 渡口空灯",
          "你御剑掠过青石渡。树下还挂着陆迟的灯，灯芯已经湿透了。",
          "",
          lamp,
        );
      return {
        bend: true,
        ...show(
          pass,
          "筑基 · 初踏青云",
          (f.left ? "青嶂的险弯已在脚下。" : "当年的险弯已在脚下。") +
            "头车一歪，车轮卡进石缝。" +
            (f.core && f.truePulse ? "袖中阵枢连震三下，崖壁上浮出一只石掌。" : "药篓还在晃。"),
        ),
      };
    case "duel": {
      const { concealed, expected } = incoming(s);
      const stance = concealed ? undefined : expected;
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
        rivals[v.foe][0] + " · 第 " + (v.turn + 1) + " 合",
        tell(v, true, concealed) + "。",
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
): { music: MusicCue; ambient: AmbientCue | null } | undefined {
  if (!activeVolume(s)) return;
  const { scene, foe, cue } = s.qiJourney.volume!;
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
      music: scene === "wave" || scene === "spring" ? "mystery" : "herb-ferry",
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
