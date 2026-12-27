import { roles } from "../combat/ordinary";
import type { BattleId, Destination, Side } from "./state";
import type { Move } from "../expedition/content";
export interface Challenge {
  realm: 1;
  stage: number;
  name: string;
  foe: string;
  hp: number;
  attack: number;
  cultivation: number;
  cost: number;
  prize: number;
  pattern: Move[];
  array: boolean;
  image: string;
  purpose: string;
}
const battle = (
  stage: number,
  name: string,
  foe: string,
  hp: number,
  attack: number,
  cultivation: number,
  pattern: Move[],
  image: string,
  purpose: string,
  array = false,
): Challenge => ({
  realm: 1,
  stage,
  name,
  foe,
  hp,
  attack,
  cultivation,
  cost: 40,
  prize: 120,
  pattern,
  array,
  image,
  purpose,
});
/** Non-person formations drawn on the battlefield instead of an opponent sprite. */
export function formationOpponent(id: BattleId) {
  return id === "estate" || id === "snow" || id === "application" || id === "culmination";
}

export const guestBouts = ["rankBlood", "rankBeast"] as const;
export type GuestBout = typeof guestBouts[number];
export function isGuestBout(id: string): id is GuestBout {
  return guestBouts.some(bout => bout === id);
}
export const rankPrizeStep = 40;
export const victoryCultivation = 16;
export const battlePreparationMonths = 1;
export const estateReliefHerbs = 6;
export const snowLanternTrainingCap = 2;
export const challenges: Record<BattleId, Challenge> = {
  moon: {...battle(2,"沉月台 · 倒月潭","衔月灵虺",236,30,400,["discern","strike","guard"],"/art/moon-pool/serpent.webp","衔月灵虺藏在水下，辨清真鳞再反击。苏婉宁会在危急时拉住你一次。"),cost:0,prize:0},
  sluice: {...battle(2,"断潮崖 · 药泉暗府","执锚鼍将",200,27,400,["discern","strike","guard"],"/art/bestiary/sluice.webp","鼍将拖锚拦住闸口。看准链扣出水的一瞬再反击。石门一开，谁去牵缆由你定。",true),cost:0,prize:0},
  pactRival: {...battle(1,"照玄夺简","贺崇",200,28,200,["guard","discern","strike"],"/art/secret-pact/he-chong-combat.webp","贺崇横剑护住玉简。先护住自身，再辨清剑路；可随时撤出，既有主材不失。"),cost:0,prize:0},
  application: {...battle(0,"试运新法","沉井试法阵",145,23,120,["guard","discern","strike"],"/art/conclave/spirit-array-stone-v1.webp","以熟悉的功法稳住灵元，穿过阵中乱流。沉井传承可助力，也可沿用原主修。",true),prize:0},
  salamander: battle(1,"药泽引离","玄鳞螈",175,24,280,["guard","strike","discern"],"/art/foundation-growth/darkscale-salamander-field.webp","水面鼓起时护住药床，水落后逼退它。逼退玄鳞螈便可取药心，无须追杀。"),
  deer: battle(1,"雪线取髓","霜角鹿",165,23,280,["discern","guard","strike"],"/art/foundation-growth/frost-antler-deer-field.webp","鹿群以霜角守住采髓点，与你周旋时会随行动变势；逼退即可取得寒髓晶。"),
  steady: {...battle(2,"独立调息","调息室逆流",180,25,420,["guard","discern","strike"],"/art/foundation-growth/meridian-retreat.webp","先稳住经脉，再将逆流引回；调息成功学会稳脉。",true),prize:0},
  culmination: battle(
    2,
    "圆满试炼 · 长风归流",
    "古道归流阵",
    225,
    26,
    500,
    ["guard", "discern", "strike"],
    "/art/conclave/spirit-array-stone-v1.webp",
    "你踏进阵心，石阶上的三股乱流齐至。你须独自稳住经脉，辨清来势，再引气归流，运成一个完整周天。",
    true,
  ),
  well: battle(
    0,
    "沉井探府",
    "失控守府石偶",
    110,
    20,
    0,
    ["discern", "guard", "strike"],
    "/art/characters/golem.webp",
    "井水倒悬在头顶，石壁上三道运功痕迹各自延伸。你试着引气，腕脉间的滞涩竟松动了一些。石偶却在此时转过身，封住通往内室的石阶。",
    true,
  ),
  exit: battle(
    1,
    "破开离渡禁制",
    "祝庭的渡口执卫",
    roles.祝庭的渡口执卫.hp,
    roles.祝庭的渡口执卫.attack,
    80,
    ["guard", "strike", "discern"],
    "/art/foundation-journey/ferry-guard.webp",
    "祝庭站在渡牌后，将一张空名籍推来：“得了井里的东西，就该留在渡上效力。”你没有接笔。执卫横枪封住石阶，身后已有渡客收起行囊，退回雨棚。",
  ),
  estate: battle(
    0,
    "药庄引水试炼",
    "失控护圃阵",
    120,
    21,
    80,
    ["discern", "guard", "strike"],
    "/art/conclave/spirit-array-stone-v1.webp",
    "水渠两头，一边是快枯死的新苗，一边是积水的老根。药工喊出家传的开渠次序，掌柜却指向另一道闸。先稳住护圃阵，才能看清这片药圃究竟靠什么活着。",
    true,
  ),
  snow: battle(
    1,
    "雪线留引试炼",
    "残损护山阵",
    155,
    24,
    180,
    ["guard", "discern", "strike", "guard"],
    "/art/conclave/spirit-array-stone-v1.webp",
    "雪从两道门间卷来，主门后的阵石已被压碎，西门绳槽却仍完整。季衡的印只落在主门令上。你沿绳槽踏进风口，要亲手试出另一道门能不能接人。",
    true,
  ),
  frontier: battle(
    1,
    "古道外缘挑战",
    "踏罡彪",
    165,
    25,
    240,
    ["discern", "guard", "strike"],
    "/art/bestiary/wind.webp",
    "一张人脸探出崖沿，虎尾一扫，垂下的归绳应声而断。外缘还有人等着上岸。你将补给系紧，运起沉井所学，去找两股灵流交错的空隙。",
    true,
  ),
  rescue: battle(
    2,
    "内外应声",
    "崩裂的核心禁制",
    205,
    28,
    420,
    ["guard", "discern", "strike", "guard"],
    "/art/conclave/spirit-array-stone-v1.webp",
    "内侧的绳结连响三次，与你手中的绳头相应。只破外阵，回流就会灌进石室；只守住这里，里面的人便出不来。你得等到内侧换绳的那一息，拆开压住出口的支点。",
    true,
  ),
  rankBlood: battle(
    1, "榜外斗法 · 赤灯", "殷烬 · 魔修", 166, 23, 200, ["guard", "discern", "strike"],
    "/art/guest-duel/yin-jin.webp", "殷烬滴血点灯。守住焰浪，辨清血线截断回流。"
  ),
  rankBeast: battle(
    1, "榜外斗法 · 双影", "桑岫 · 御兽修士", 158, 22, 200, ["guard", "discern", "strike"],
    "/art/guest-duel/sang-xiu.webp", "桑岫袖中掠出一只逐香灵貂。盯住结印的手，截断人兽合击。"
  ),
  rank1: battle(
    0,
    "筑基试剑 · 初登榜",
    "罗砺 · 护舟刀",
    105,
    20,
    0,
    ["guard", "strike", "discern"],
    "/art/foundation-journey/rank-luoli.webp",
    "刀势重，收刀后露出空当。首胜进入筑基榜前三十。",
  ),
  rank2: battle(
    1,
    "筑基试剑 · 前十五",
    "周雁回 · 回风剑",
    135,
    23,
    100,
    ["strike", "guard", "strike", "discern"],
    "/art/foundation-journey/rank-zhouyanhui.webp",
    "追剑会吃反击，分辨她收势与回身的节拍。",
  ),
  rank3: battle(
    1,
    "筑基试剑 · 前八",
    "孟照野 · 照石阵",
    160,
    25,
    220,
    ["discern", "guard", "strike"],
    "/art/foundation-journey/rank-mengzhaoye.webp",
    "以阵步封路，稳守与辨影能为下一合创造机会。",
    true,
  ),
  rank4: battle(
    2,
    "筑基试剑 · 前三",
    "江问荷 · 长息诀",
    185,
    24,
    360,
    ["guard", "discern", "guard", "strike"],
    "/art/foundation-journey/rank-jiangwenhe.webp",
    "长息守势要求连续应对；准备灵草，或以剑经抢攻。",
  ),
  rank5: battle(
    3,
    "筑基试剑 · 争魁",
    "邱星罗 · 重整阵步",
    220,
    26,
    500,
    ["discern", "guard", "strike", "discern"],
    "/art/characters/qiuxingluo.webp",
    "邱星罗展开阵图。台下的人都往前挪了半步。他先向你拱手，才落下第一枚阵石。",
    true,
  ),
};
export const rankIds: BattleId[] = [
  "rank1",
  "rank2",
  "rank3",
  "rank4",
  "rank5",
];
export const destinations: Record<
  Destination,
  { name: string; image: string; intro: string }
> = {
  home: {
    name: "听松行前居",
    image: "journey-fork",
    intro:
      "筑基之后，你已能走过从前止步的风口，可每逢运气到经脉深处，仍有一线滞涩。旧卷提到无名渡的沉井修行院：有人曾在那里学会借乱流行功。你把那页折好，放在行囊最上面。",
  },
  ferry: {
    name: "无名渡",
    image: "wuming-ferry",
    intro:
      "沉井旁的招牌写着“有缘者自取”。渡头却有人攥着还清药债的凭单，第三次被执卫赶回。祝庭替他扶起倒下的药筐，随手又将凭单压在名册下：“船小，下一班。”那人没再争，只望着已经空了半边的渡船。",
  },
  estate: {
    name: "晴川药庄",
    image: "herb-estate",
    intro:
      "你来求一批温养经脉的药材，却见药庄门前排满了人。阙明棠抱着祖父留下的匣子，迟迟不开库门。许芦把一张领药凭单放到门槛上：“我娘今早咳血。你先告诉我，这张纸今天还作不作数。”",
  },
  snow: {
    name: "雪线旧门",
    image: "snow-gates",
    intro:
      "你来旧门试一试筑基后的护体。碑上“全队撤回”四字被积雪填满，温蘅带来的旧诊页却比归队名册多了几行。季衡没有看她，伸手拂去碑上的雪：“先别刻新的。陪我走一遍西门。”",
  },
  inn: {
    name: "听雨旅亭",
    image: "roadside-pavilion",
    intro:
      "驿门的灯钩空着。灶边一只獾叼着旧灯，踩过地上一摊雨水。老人端着面出了门，还往灯钩上望了一眼。",
  },
  frontier: {
    name: "云外古道",
    image: "frontier-valley",
    intro:
      "云外古道的灵流从脚下升起，与你在沉井遇见的全然相反。你刚想试着运气，腕脉便被震得发麻。陶泊把船钩横在你面前：“在岸上站稳了，再谈过河。”远处有人撑着半幅阵旗，石台上留着供人调息的空位。",
  },
};
export const sideChoices: Record<
  Side,
  Record<string, { label: string; result: string }>
> = {
  estate: {
    heir: {
      label: "保留药庄，押下祖产偿还旧欠",
      result:
        "阙明棠将祖宅的契纸压在欠账上：“药圃不能卖。到期还不上，先动这个。”许芦逐笔核过，拿走首批工钱凭单；余款仍留着她的押印。阙氏的匾保住了，祖宅却再不能任她处置。",
    },
    shared: {
      label: "让育苗的药工分得收成",
      result:
        "许芦指着新约里的“赏”字，迟迟不肯签。阙明棠提笔划去，改成按育苗出力分成，账册由双方查验。等两人议定，运大宗药材的车已走了。她站在空门前，最后还是先将救急的小包递给许芦。",
    },
    split: {
      label: "卖去闲产还急欠，分开药圃与药库",
      result:
        "阙明棠把能变卖的家产列在纸上，唯独祖父的旧秤写了又划掉。许芦没有催她，先带人清点药库。急欠偿清后，药圃和药库各自交接；她把最后一张旧订单递给新药站，门外已有人来卸阙氏的匾。",
    },
  },
  snow: {
    public: {
      label: "在碑旁刻下两道旧令，留名作证",
      result:
        "季衡要将名字刻在最前，温蘅拦下刻刀：“是我少报了人。季衡，这笔你别替我认。”韩肃挪售阵石、另令封门，季衡未查西门，温蘅低报伤亡，逐项写明。山门见证人与药队各存一份。新碑落成时，有家属没有来，谁也没去催。",
    },
    protect: {
      label: "封存原诊页，隐去证人住处再公示",
      result:
        "温蘅的手停在一行住址上：“她肯把这页给我，没答应让所有人找上门。”你们封存原页，在副本隐去住处。当日查明的经过仍交给山门见证人公布，缺漏另记待查。温蘅留下自己的名字，没有一并遮去。",
    },
    repair: {
      label: "先架起西门留引，另交旧令追责",
      result:
        "季衡扛着新留引上山，山下药队逐户交付补偿凭单。一位家属捎回一句话：“药钱我收了。见面就免了吧。”季衡听完，叫送话的人别再去请。旧令与诊页照旧分交两处堂口核查。",
    },
  },
  inn: {
    leave: {
      label: "把旧灯留在亭内，驿门另挂路标",
      result:
        "你把旧灯往干处挪了半尺。老人从柴棚找来一块旧门板，你们削出箭头，挂到驿门朝桥的一面。天擦黑，头一个路人照着箭头进来要了碗面。",
    },
    roof: {
      label: "补好漏雨屋檐，留作公共歇脚处",
      result:
        "老人从灶后搬来一捆干草，你爬上石墩，用竹篾把缺瓦下的缝绑实。雨水改从檐口落到石坎外，阿团先把爪子伸上了新草垫。",
    },
  },
};
