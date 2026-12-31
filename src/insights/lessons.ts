import { knows } from "../economy/holdings";
import { masteredRescue } from "../opening-combat/early-craft";
import { hasAct } from "../household/record";
import type { State } from "../world";
import type { Move } from "../combat";
import type { EquipmentId } from "../equipment/catalog";
import { sites, type Site } from "../wayfaring/volume-atlas";

export type Vessel =
  | EquipmentId
  | "jade"
  | "sky"
  | "ringing"
  | "frostGlass"
  | "spiritLamp"
  | "case"
  | "drum"
  | "banner";
export type Timing =
  Move | "first" | "hurt" | "finish" | "second" | "third" | "half";
export type Gift =
  | "反刺"
  | "卸力"
  | "回气"
  | "追斩"
  | "护脉"
  | "借劲"
  | "舍身"
  | "留命"
  | "截势"
  | "分影";
type Proof = (s: State) => boolean;
type Lesson = {
  realm: number;
  site: string;
  name: string;
  clue: string;
  proof: Proof;
  timing: Timing;
  move: Move;
  gift: Gift;
  tool: Vessel;
  pair: string;
};
function learn(
  realm: number,
  site: string,
  name: string,
  clue: string,
  proof: Proof,
  timing: Timing,
  move: Move,
  gift: Gift,
  tool: Vessel,
  pair: string,
): Lesson {
  return { realm, site, name, clue, proof, timing, move, gift, tool, pair };
}
const early =
  (
    ...keys: (keyof NonNullable<State["qiJourney"]["volume"]>["flags"])[]
  ): Proof =>
  (s) =>
    keys.some((k) => !!s.qiJourney.volume?.flags[k]);
const mark =
  (...keys: string[]): Proof =>
  (s) =>
    !!s.high && keys.some((k) => s.high!.marks.includes(k));
const water =
  (key: "spring" | "sluice" | "well" | "pool" | "shell" | "stele"): Proof =>
  (s) =>
    s.qiJourney.volume?.shallows?.[key]?.result === "won";
const route =
  (key: "estate" | "snow" | "frontier"): Proof =>
  (s) =>
    !!s.second && s.foundationJourney.growth.routes[key].processed;
const dwelling =
  (key: "blade" | "spring" | "breath"): Proof =>
  (s) =>
    s.second?.home === key;

// The side room teaches the rubbing. Recovering the treasure from the inner
// chamber is a separate achievement. Neither visiting nor solving the door
// substitutes for either one.
// prettier-ignore
export const chambers = {
 twinRiver:["渡灯留魂","衔灯的两张脸才有倒影","guard","discern","护脉","tideSeal","moon"],
 heavenScale:["悬阶落鞘","剑鞘沉下去，空阶才肯浮起","discern","strike","舍身","tideBlade","snow"],
 inkstone:["四角藏山","藤根下的焦痕连成山势","strike","guard","借劲","jade","well"],
 starRuins:["错轮连环","两环同轴，内环慢一拍","second","strike","反刺","tideBlade","frontier"],
 undercurrent:["三折回潮","尺痕每隔三寸便有一处折返","third","guard","留命","tideSeal","ruler"],
 palace:["霜根并蒂","看寒莲三根各入哪一只瓶","hurt","guard","回气","vial","estate"],
 shuttle:["剑隙无踪","第三道剑痕会转动前两道","guard","strike","分影","sky","inkstone"],
 starSea:["星贝照夜","第三枚星贝背面藏着倒写的星谱","first","discern","截势","spiritPearl","shadowPeak"],
 hangingStone:["苔篆息心","蒲团下第四笔还湿着","discern","guard","回气","spiritPearl","stele"],
 skyWall:["峰罅断风","最浅的剑痕贴着山影","finish","strike","追斩","spiritPearl","starRuins"],
 thunderWell:["云心返电","三重水印，只有一滴雷液","strike","discern","反刺","jade","skyWall"],
 headwater:["三瓶一脉","提起花根，看三瓶水一同回落","half","guard","护脉","tideSeal","pear"],
 lastStep:["旧阶无名","被削去的名字下还留着五道足印","third","strike","追斩","sky","headwater"],
} as const satisfies Record<string,[string,string,Timing,Move,Gift,Vessel,string]>;
export type Chamber = keyof typeof chambers;
export function rubbed(s: State, k: string) {
  const path = s.high?.routes?.[k]?.path;
  return !!path && path !== "late";
}
const rubbings = Object.fromEntries(
  Object.entries(chambers).map(
    ([k, [name, clue, timing, move, gift, tool, pair]]) => [
      k,
      learn(
        ["inkstone", "twinRiver", "undercurrent", "palace"].includes(k) ? 2 : 3,
        sites[k as Site],
        name,
        clue + "。趁旁室拓片还在，取下阵纹。",
        (s) => rubbed(s, k),
        timing,
        move,
        gift,
        tool,
        pair,
      ),
    ],
  ),
);
// prettier-ignore
export const lessons:Record<string,Lesson>={
 river:learn(0,"江上渡口","望袖听风","救下船工，记住断缆时收剑的手势。",early("boat"),"first","discern","反刺","sword","shrine"),
 basket:learn(0,"渡口药船","松扣解围","护住药篓，顺着青线解开铜扣。",early("rope"),"first","guard","卸力","cord","shrine"),
 shrine:learn(0,"废弃山祠","借门卸山","循石刻、断枝或逆水救人，记住阵门卸力的一瞬。",masteredRescue,"guard","strike","反刺","sword","spring"),
 spring:learn(0,"淬脉泉","四闸缚鳞","解开泉底四闸，观察水脉怎样困住青蟒。",water("spring"),"discern","guard","截势","vial","well"),
 roots:learn(0,"淬脉泉母根","青芽续息","把母根交给许照岚留种。",early("root"),"hurt","discern","回气","vial","herbHome"),
 cave:learn(0,"石涧药窟","灰中护脉","在药床读懂护脉法，焚去或抄下原札。",early("learn"),"second","guard","护脉","vial","estate"),
 sluice:learn(0,"石涧外渠","翻渠倒刃","解开外渠水闸，让倒流的水冲开刀路。",water("sluice"),"strike","strike","追斩","cord","frontier"),
 vault:learn(0,"石台内府","听枢辨隙","听准石傀机括，或从阵枢参出门道。",early("latch","studyCore","sharedCore"),"strike","discern","卸力","bell","array"),
 hill:learn(0,"山中猎场","岩间猎影","接下猎户悬赏，打赢护巢岩獾。",early("hunter"),"finish","discern","追斩","mirror","moon"),
 flight:learn(0,"御剑旧路","踏石回锋","留住阵枢，初御剑时回石台复原。若屡败于石傀，也能从脚下听清转轴。",early("studyCore","stoneEcho"),"second","strike","截势","sword","heavenScale"),
 bladeHome:learn(1,"落剑崖","崖底听剑","在落剑崖安置洞府，借旧痕磨剑。",dwelling("blade"),"strike","guard","反刺","sword","snow"),
 herbHome:learn(1,"百药谷","千根抱元","在百药谷安置洞府，养护母根。",dwelling("spring"),"guard","guard","回气","vial","cave"),
 windHome:learn(1,"回风涧","回风卷叶","在回风涧安置洞府，借风行功。",dwelling("breath"),"guard","discern","分影","bell","sluice"),
 well:learn(1,"沉井","三镜分光","将倒悬的三面水镜叠在一处。",water("well"),"discern","discern","分影","mirror","spring"),
 inherit:learn(1,"沉井传承","一念两用","选定井底传承，再用灵元通过试法阵。",s=>!!s.second && s.foundationJourney.won.includes("application"),"first","guard","借劲","vial","moon"),
 forge:learn(1,"地火炉","赤炉听雪","探清火口并亲取主火，或与秦照晚分炉。",s=>!!(s.second?.flags.flame||s.second?.flags.coal),"guard","strike","舍身","sword","forgeEcho"),
 estate:learn(1,"晴川灵药谷","分根寄命","炼化晴川灵髓，看清母根的分生处。",route("estate"),"second","guard","留命","vial","palace"),
 snow:learn(1,"雪岭剑冢","残雪埋锋","炼化雪岭寒髓，听出落剑的先后。",route("snow"),"discern","strike","追斩","sword","heavenScale"),
 frontier:learn(1,"云外古阵","踏罡换位","炼化云外灵髓，记住阵心缺失的一角。",route("frontier"),"strike","discern","分影","cord","starRuins"),
 array:learn(1,"照玄遗府","照玄归一","在照玄取到护脉法，分清两股逆流。",s=>!!s.second && s.secretPact.manual,"guard","discern","回气","mirror","vault"),
 probe:learn(1,"双月悬湖","雨中窥月","在悬湖投石珠验影，看清哪一闸有倒影。",s=>!!s.second?.flags.mirror,"first","discern","卸力","mirror","pearl"),
 cliff:learn(1,"断潮崖","半卷折潮","断崖崩落时取到折潮诀。",s=>!!s.second?.flags.study,"discern","strike","反刺","cord","twinRiver"),
 moon:learn(1,"沉月台","六脉定影","在月下解开六道闸，钉住灵虺之影。",water("pool"),"second","discern","截势","mirror","well"),
 heart:learn(1,"沉月潭底","衔月回照","亲自击败衔月灵虺。",s=>!!s.second && !!s.foundationJourney.moon?.wonAt,"hurt","discern","借劲","spiritPearl","inn"),
 garden:learn(1,"凝丹药田","探根留蕊","采药之前，先认明母根的走向。",s=>!!s.second?.flags.guide,"half","discern","护脉","vial","estate"),
 flow:learn(1,"长风归流","长风贯脉","以灵元渡过长风归流。",s=>!!s.second && s.foundationJourney.won.includes("culmination"),"third","strike","分影","bell","windHome"),
 shell:learn(2,"退潮外府","三涡吞潮","拨正外府三股潮，借回旋扯开铜甲。",water("shell"),"guard","guard","借劲","tideSeal","well"),
 seal:learn(2,"退潮内府","镇海叠印","夺回镇潮印并温养认主。",s=>!!s.high && s.outerSea.attuned,"strike","guard","截势","tideSeal","shell"),
 ford:learn(2,"外海古渡","两岸分潮","留心两岸旧刻，认出第三痕。",mark("fordRule","fordShared","fordKept"),"first","strike","分影","tideSeal","sluice"),
 assembly:learn(2,"诸宗会谷","迎风换骨","取风法或以会谷所得参透风势。",mark("windTheory","peak"),"second","discern","追斩","bell","flow"),
 pearl:learn(2,"归潮石盏","珠心明灭","破开火索，温养定神珠。",s=>!!s.high && s.conclave.attuned,"discern","guard","护脉","spiritPearl","heart"),
 bell:learn(2,"沉钟阵","第四舟","循第四声追入钟腹，留下听澜回响。",mark("echoArt"),"third","discern","借劲","spiritPearl","letter"),
 wick:learn(2,"替劫灯","回灯还雷","在灯下教贺崇回灯式。",mark("taughtLamp"),"half","strike","回气","tideBlade","twinRiver"),
 blade:learn(2,"离照器室","莲前试锋","入离照立刻夺剑胚，再温养潮纹剑。",s=>!!s.high && s.itemGrowth.golden.blade==="attuned","first","strike","舍身","tideBlade","cliff"),
 lotus:learn(2,"离照莲池","滴露护神","花开时争下首滴护神莲露。",mark("leaf"),"third","guard","回气","spiritPearl","garden"),
 assay:learn(2,"离照药炉","一线生机","取出瓶底旧液，亲自验药。",mark("sample"),"hurt","strike","护脉","vial","roots"),
 letter:learn(2,"古渡石匣","隔岸传声","打开石匣，看那封没寄出去的信。",mark("inkLetter"),"second","guard","分影","cord","ford"),
 forgeEcho:learn(2,"洞府丹炉","火中留雷","接引器雷，让雷纹留在炉上。",mark("etched"),"strike","strike","舍身","tideBlade","forge"),
 stranger:learn(3,"洞府门影","分念逐身","追上门外的自己，夺回或分参残经。",mark("shadowTaken","shadowShared"),"hurt","discern","分影","spiritPearl","hangingStone"),
 forgeLand:learn(3,"铸天炉","星火锻骨","与阙行舟争得星火，或在听雪出炉时留住余火。",mark("flame"),"strike","strike","借劲","tideBlade","starRuins"),
 valley:learn(3,"无春药谷","冰脉回春","设法把无春灵脉留下。",mark("vein","leasedSpring"),"hurt","guard","护脉","vial","shed"),
 stele:learn(3,"无字碑林","碑阴行墨","从碑林带回星图，或走通碑下迷径。",s=>mark("atlas")(s)||water("stele")(s),"discern","discern","反刺","jade","shadowPeak"),
 lamp:learn(3,"歪桩演武场","灯下回剑","循歪桩走过旧剑路，再解灯阵。",mark("lesson-lamp"),"guard","strike","追斩","sword","bladeHome"),
 shed:learn(3,"蜕皮泉","空壳留形","沿蜕痕参透泉中旧阵。",mark("lesson-shed"),"discern","guard","分影","vial","spring"),
 shadowPeak:learn(3,"倒影峰","雪背无踪","循背风线解开双影。",mark("lesson-snow"),"first","discern","分影","sky","snow"),
 pear:learn(3,"药乡旧园","梨枝借春","拨正旧园水渠，借一春生机。",mark("lesson-pear"),"third","discern","回气","vial","roots"),
 ruler:learn(2,"古渡尺痕","侧尺量潮","拓下侧尺，辨出逆流。",mark("lesson-ruler"),"guard","discern","借劲","tideSeal","ford"),
 chime:learn(3,"天门余钟","余钟问星","听完门外余钟，辨明钟阵。",mark("lesson-chime"),"third","discern","留命","sky","lastStep"),
 gate:learn(3,"界门","裂界余光","亲身穿过裂界关，收住散开的神念。",mark("splitDone"),"second","guard","护脉","sky","chime"),
 home:learn(0,"听松山","山门定气","在药谷、师门或古阵通过一次试炼。",s=>s.qiJourney.preparations.some(r=>Object.values(r).includes(3)),"second","discern","截势","bell","shrine"),
 peak:learn(1,"听松峰","剑穗指东","循剑鸣向掌门问及丹经的末页。",s=>hasAct(s,"advice"),"third","strike","反刺","sword","home"),
 ferry:learn(1,"无名渡","双月引潮","潜入沉井后，用器髓修好照水盘。",s=>!!s.second?.flags.pan,"first","discern","护脉","mirror","river"),
 inn:learn(1,"断碑驿","隔盏问剑","将传承让给贺崇，重逢时与他切磋一次。",s=>!!s.secretPact.sparred,"second","strike","借劲","cord","array"),
 mirror:learn(1,"晴川竞价","镜背一线","在拍卖中夺得照隙镜，照见断潮的暗隙。",s=>s.second?.mirror==="me","guard","discern","追斩","mirror","probe"),
 ring:learn(1,"沉井石匣","分念开匣","击破水镜，取得栖尘戒。",s=>!!s.second && s.foundationJourney.won.includes("well"),"second","strike","分影","bell","basket"),
 wrist:learn(1,"照玄外府","折腕藏锋","辨清贺崇的腕伤。",s=>!!s.second?.flags.wrist,"hurt","guard","卸力","cord","cliff"),
 drift:learn(2,"退潮石门","澄息定流","铜甲裂开时先读澄息篇。",s=>s.outerSea.reward==="manual","first","guard","回气","tideSeal","well"),
 storm:learn(3,"三雷台","分念引雷","渡过三雷，结成元婴。",s=>!!s.high && s.realm>=3,"hurt","strike","截势","tideBlade","wick"),
 domain:learn(3,"三地归一","一域归身","把第一处灵地收入法域。",mark("firstDomain"),"half","discern","借劲","jade","valley"),
 ridge:learn(3,"双岸雷潮","两域合璧","互换两处的分念，合镇一域。",mark("twoDomains"),"strike","guard","护脉","jade","forgeLand"),
 founding:learn(1,"筑基叩关","三息归元","引气、稳脉、结基三息都判准，护持挡下的失误不算。",s=>s.realm>=1 && !!s.qiJourney.volume?.flags.truePulse,"first","strike","截势","sword","vault"),
 golden:learn(2,"凝丹静室","无漏金身","调顺丹纹，灵流无紊乱时叩关成丹。",s=>!!s.second?.flags.trueCore,"second","guard","借劲","tideSeal","flow"),
 steady:learn(1,"长风入脉","错浪回身","通过回脉劫，平下逆流。",s=>!!s.second && s.foundationJourney.won.includes("steady"),"hurt","strike","回气","vial","founding"),
 seals:learn(2,"六印阵","六印反照","击破六印阵，将古印引入金丹。",s=>!!s.high && s.nascentSoul.trialWon,"strike","discern","护脉","spiritPearl","golden"),
 clearSky:learn(3,"三雷台","劫后开天","第一次引雷便连渡三劫。",s=>!!s.high && s.nascentSoul.emerged && !s.nascentSoul.failures,"second","strike","舍身","sky","seals"),
 copper:learn(2,"沧澜竞拍","折骨锁剑","与同道竞价取下铜骨，分得一半也能看清纹路。",mark("copper"),"strike","guard","卸力","tideSeal","forge"),
 rootFruit:learn(3,"无春药谷","摘寿还阳","舍去泉眼，摘一季延寿果。",mark("medicineFruit"),"half","strike","留命","vial","pear"),
 frostProof:learn(2,"归潮深殿","针背寻踪","留下针痕追查母印。",mark("frostWitness"),"guard","discern","截势","mirror","wrist"),
 twins:learn(3,"回星墟","双盘互易","不收手，再争侧盘，败则两盘俱失。",mark("twinPlate"),"strike","discern","反刺","sky","bone"),
 echoBell:learn(1,"听雪旧炉","金铃催锋","借听雪炉火重炼裂金铃。",s=>!!s.treasures.rare?.found.includes("bell"),"guard","strike","借劲","ringing","forge"),
 echoMirror:learn(1,"沉月镜背","霜鉴回光","沉月潭底留痕，重炼含霜古鉴。",s=>!!s.treasures.rare?.found.includes("mirror"),"guard","discern","反刺","frostGlass","heart"),
 echoLamp:learn(2,"破灯火纹","灯照残骨","替劫灯下留下火纹，重炼照骨灯。",s=>!!s.treasures.rare?.found.includes("lamp"),"discern","guard","留命","spiritLamp","wick"),
 swordCase:learn(2,"传承器炉","匣中藏雪","斗法两胜后，铸出藏锋剑匣。",s=>!!s.estate?.forge?.owned.includes("case"),"strike","guard","分影","case","snow"),
 drum:learn(2,"传承鼓炉","沉江两响","斗法两胜后，铸出沉江鼓。",s=>!!s.estate?.forge?.owned.includes("drum"),"guard","strike","护脉","drum","ford"),
 banner:learn(2,"传承魂炉","招魂一线","斗法两胜后，铸出返魂幡。",s=>!!s.estate?.forge?.owned.includes("banner"),"half","guard","回气","banner","riverLamp"),
 iron:learn(2,"金丹妖兽","骨鸣","猎得妖骨，听出骨节共鸣。",s=>knows(s,"gotIron"),"hurt","guard","反刺","drum","shell"),
 grain:learn(2,"金丹禁阵","阵眼夺锋","金丹中期破禁，夺得阵髓。",s=>knows(s,"gotGrain"),"discern","strike","截势","case","array"),
 thunderScale:learn(3,"双岸雷潮","鳞下生雷","在定域或争雷时夺得雷鳞。",s=>knows(s,"gotScale"),"hurt","discern","舍身","banner","lightning"),
 recoverFire:learn(3,"天炉冰窑","冰中藏火","凭双盘破开冰窑，夺回界源晶。",mark("oldCrystal"),"third","guard","反刺","jade","twins"),
 recoverVein:learn(3,"药谷冷泉","寒针回脉","凭蜕影潜入冷泉，夺回灵脉。",mark("oldSpring"),"guard","guard","护脉","vial","shed"),
 recoverMap:learn(3,"碑后暗星","星移换影","走背风步绕过碑后，夺回太虚古图。",mark("oldAtlas"),"discern","discern","截势","spiritPearl","shadowPeak"),
 recoverBolt:learn(3,"雷网水下","网底翻雷","借古渡旧刻下网，夺回雷髓。",mark("oldBolt"),"strike","strike","反刺","tideBlade","ruler"),
 recoverGate:learn(3,"界闸","剑背托天","凭旧剑路托灯入闸，夺回定界神石。",mark("oldAnchor"),"third","guard","护脉","sky","lamp"),
 headFlag:learn(0,"车行旗场","卷旗入阵","赢过巩砚，拿到头旗。",early("win1"),"guard","strike","截势","cord","basket"),
 rank:learn(0,"听松比剑台","惊松落雪","在比剑台胜过裴逐风。",early("win2"),"third","strike","舍身","sword","headFlag"),
 remedy:learn(0,"石台丹匣","千钧留手","石梁倾斜时先保人或退路，让丹瓶落下。",early("dropped"),"half","guard","回气","vial","tome"),
 tome:learn(0,"内府匣底","炉心抱一","查明丹瓶归属，带出匣底丹方。",early("tome"),"discern","guard","护脉","vial","cave"),
 seat:learn(0,"山门护席","横身护脉","护住受伤同门，赢得执事引荐。",early("seatGuard"),"finish","guard","借劲","bell","roots"),
 ore:learn(1,"晴川地炉","炉中叠刃","取得沉纹矿晶，借地火重铸旧器。",s=>!!s.second?.flags.alloy,"strike","strike","截势","sword","vault"),
 fourth:learn(1,"雪岭剑冢","足下第四剑","与裴逐风合演第四剑，听清背后那一声。",s=>!!s.second?.flags.fourth,"guard","discern","舍身","ringing","rank"),
 buriedRoot:learn(1,"晴川母根","一脉藏春","重寻旧根，保住严策的分根印。",s=>!!s.second?.flags.keptRoot,"hurt","guard","留命","vial","seat"),
 stake:learn(1,"云外风眼","孤桩截浪","守住闻岑的定潮桩。",s=>!!s.second?.flags.passWitness,"first","strike","卸力","cord","sluice"),
 nail:learn(1,"照玄外桩","末钉听风","接住叶照，也保住阵桩。",s=>!!s.second?.flags.heldStake,"second","discern","分影","mirror","stake"),
 needle:learn(2,"照玄雪影","雪针续脉","照清师父落下的末针。",mark("snowNeedle"),"half","guard","分影","spiritLamp","wrist"),
 trail:learn(2,"照玄雪影","踏雪追踪","追查雪影，认出离照港的门牌。",mark("snowTrail"),"finish","strike","截势","tideBlade","fourth"),
 returnTide:learn(2,"重过无名渡","丹息平江","结丹出关，以丹元分开倒悬的水天。",s=>!!s.second?.flags.answered,"strike","discern","回气","tideSeal","ferry"),
 thunder:learn(3,"九霄雷网","雷髓入骨","夺得整份九霄雷髓。",mark("thunder"),"first","strike","舍身","sky","thunderScale"),
 starbook:learn(3,"第四渡","界外双身","在第四渡先取界外玉简。",mark("starbook"),"discern","guard","截势","jade","stone"),
 ...rubbings,
 riverLamp:learn(2,sites.twinRiver,"明灯渡厄","取回归灯诀，与纪闻霜分油或独留。",mark("riverShared","riverTaken"),"half","guard","留命","spiritPearl","bell"),
 scale:learn(3,sites.heavenScale,"归窍断剑","与阙行舟分卷或独取归窍剑图。",mark("scaleShared","scaleTaken"),"guard","strike","截势","tideBlade","blade"),
 jade:learn(2,sites.inkstone,"万山归砚","以器髓唤醒砚灵，通过试炼。",mark("relicJade"),"discern","guard","借劲","jade","seal"),
 sky:learn(3,sites.shuttle,"穿隙飞光","御山河砚过梭门，胜过太虚梭灵。",mark("relicSky"),"guard","strike","追斩","sky","plate"),
 plate:learn(3,sites.starRuins,"星归其位","取回主盘，或冒险兼取双盘。",mark("starPlate"),"third","discern","截势","sky","forgeLand"),
 marrow:learn(2,sites.undercurrent,"玉髓澄心","取到玉匣，再回石台炼髓。",mark("innerJade"),"discern","discern","回气","spiritPearl","palace"),
 frost:learn(2,sites.palace,"霜页封潮","破寒阵后留下霜法。",mark("frostTrade"),"second","guard","分影","tideSeal","roots"),
 star:learn(3,sites.starSea,"悬海倒悬","穿过水中倒影，解开悬海之秘。",mark("sky-starSea"),"hurt","discern","反刺","spiritPearl","stranger"),
 stone:learn(3,sites.hangingStone,"悬石止念","看破碑阴真身。",mark("sky-hangingStone"),"second","discern","留命","jade","stele"),
 bone:learn(3,sites.skyWall,"界骨撑天","过断层，得界骨。",mark("sky-skyWall"),"first","guard","反刺","jade","plate"),
 lightning:learn(3,sites.thunderWell,"雷脊逆走","穿过雷眼，逆走雷脊。",mark("sky-thunderWell"),"guard","strike","舍身","sky","bone"),
 source:learn(3,sites.headwater,"天河续命","溯过天河，悟源水之理。",mark("sky-headwater"),"half","discern","留命","vial","marrow"),
 step:learn(3,sites.lastStep,"咫尺天门","走尽旧阶，认明最后一步。",mark("sky-lastStep"),"finish","discern","舍身","sky","chime"),
};
export function learned(s: State, key: string) {
  return (
    !!s.qiJourney.volume &&
    Object.hasOwn(lessons, key) &&
    lessons[key]!.proof(s)
  );
}
