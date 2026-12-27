import type { State } from "../world";
import type { MusicCue } from "../local-music";
import type { QinFact } from "./facts";
import type { Page } from "./history";
import { furnacePlan, remembers, together, type Offer } from "./rules";

const shop="/art/nascent-journey/forge-terrace.webp", river="/art/outer-sea/ferry.webp";
const ridge="/art/foundation-journey/snow-gates.webp", dusk="/art/golden-core/cloud-survey-ledge-v1.webp";
export const settings: Record<Page,[string,string,MusicCue]>={
  forge:["一炉刀火",shop,"home"],question:["红衣问刀",river,"trial"],
  blades:["听雪出鞘",river,"crossing-blades"],testimony:["古渡画供",river,"one-brush"],
  search:["案房旧拓",river,"one-brush"],echo:["刀意已散",river,"one-brush"],
  fire:["地火炉",shop,"grand-ruins"],
  shadow:["一命还一命","/art/secret-realms/ambush.webp","crossing-blades"],
  repair:["炉边守火",shop,"home"],parcel:["无名木匣",shop,"one-brush"],
  sunset:["无事也来",dusk,"one-brush"],tea:["洞府外","/art/shadow-trail/courtyard.webp","home"],
  truth:["故人有罪","/art/shadow-trail/courtyard.webp","one-brush"],
  farewell:["北岭辞行",ridge,"one-brush"],grudge:["雪岭战帖",ridge,"trial"],
  late:["迟了一步",shop,"last-lamp"],
};
type Line=[who:string,words:string];
export function dialogue(s:State,o:Offer):Line[]{
  const q="秦照晚", y="俞枭", me=s.name, su="苏婉宁", seen=(k:string)=>remembers(s,k);
  const first=seen("qinLesson") || seen("qinOre");
  const intro:Line[]=first?[]:[[q,"我叫秦照晚。俞枭用的那柄逆水刀，是我打的。"]];
  const elder=s.realm===3 && o.life.stage==="金丹";
  const you=elder?"前辈":"道友";
  switch(o.page){
    case "forge":return [
      ["","炉门半开。红衣女子拿布托着半截断刀，迎光看了看断口。"],
      [q,"又拿刀去截潮了？"],[y,"试试你这刀结不结实。"],[q,"下次断了，自己修。"],
      ["","她搁下断刀。俞枭笑了一声，把一只玉瓶放在炉边。"],[y,"寒髓。省着些用。"],
      [q,(o.life.stage==="筑基"?"这位道友":"小友")+"，往旁边让半步。铁花溅着，可要留疤的。"]];
    case "question":return [
      ["",first?"山道中央插着一柄空鞘。那年炉边的女子就站在鞘旁。":"一名红衣女子迎面拦路。她手里捧着半截刀尖。"],
      ...intro,[q,elder?"古渡那一夜，是前辈出的手？":"古渡那一夜，是你？"],
      [me,"是。"],[q,"他最后说了什么？"]];
    case "testimony":return [...intro,[q,"堂上的手印，我认得。他握刀那只手，再也使不上力了。"],
      [me,"先看看他卖给谁，再问我为什么断他的刀脉。"],["","她把供纸压在灯下。一行行小字从水痕里透出来。"]];
    case "search":return [...intro,[q,you+"交给案房的印样，我想借看一眼。俞枭有些日子没往铺子里捎信了。"],
      [me,"我只验过印。人在哪里，你还得自己找。"]];
    case "echo":return [["","铜印已经冷透。红衣女子用一根细针，慢慢挑出沟槽里的铁屑。"],
      [q,"我替他锻过那么多把刀，没想到最后剩下的，是印里这一缕。"]];
    case "blades":return [
      [q,seen("qinWords")?"这柄刀，从前是我替他试的。今日你来试。":seen("qinSang")?"桑月的事，我会去查。今日，先接我一刀。":
        seen("qinLie")?"你赶到时，账册就已经烧了？":seen("qinReturn")?"刀我收下了。俞枭的命，另算。":"好。那就手底下见。"],
      ["",elder?"她尚未结婴。分出一念便可压住听雪。":o.life.stage==="元婴"?"元婴威压落下。她封住修为，只以金丹刀势与你过招。":"她反手一拨，听雪出鞘。留神第四刀，她认得折锋诀。"]];
    case "fire":return [
      ["","炉底嵌着与刀镡相同的半枚印。携印人见你近前，掀开地火，翻墙便逃。"],
      [q,"别往里走！底下还有一层火！"],
      ["","她脚下的石砖一寸寸化红。逃走的人已攀上最后一道石阶。"]];
    case "shadow":return [
      ["","你正俯身辨认残阵，身后的水面映出一张绷紧的弩。"],
      ["","赤色刀光擦着鬓角飞过，第一枚透骨钉断成两截。"],
      [q,elder?"前辈，右手边！":"你这人，怎么总把后背留给旁人？"],[q,elder?"我来截弩箭，请前辈留心他脚下的阵。":"袖弩交给我。找出他落脚的地方！"]];
    case "repair":return [
      [q,"上回听你运器，有一声杂响。拿来。"],[me,"收多少灵石？"],
      [q,"三百。"],["","她转身拉了两下风箱。"],[q,"……算了，你替我看着炉火。"]];
    case "parcel":return [["","没有署名的木匣里，搁着那块曾被她用来压炉谱的玄铁。底下有张纸。"],
      ["匣底小笺","多出来的，扔了可惜。"]];
    case "sunset":return [
      ["","她坐在山崖边。刀搁得很远，身边倒是多放了一只酒盏。"],
      [me,seen("bloodEdge")?"今日又是来讨债的？":"今日也要看炉火？"],
      [q,"不是。"],[me,"那是？"],[q,"路过。坐一会儿吧。"],["","你往山下望了望。从她的铺子到这里，得绕过三座山。"]];
    case "tea":return [
      [su,"他在静室。秦道友若不嫌弃，进来喝杯茶吧。"],
      [q,"我就不进去了。东西交给你，也是一样。"],
      ["","苏婉宁接过木匣，拂开门上的禁制，把刀镡放在那只用旧的器架上。"],
      [q,"苏道友，你们……相识多久了？"],
      [su,s.foundationJourney.heroine.meeting!=="none" && s.foundationJourney.ferry>=4?
        "无名渡那会儿，他还在筑基。那张旧图，我们一人捏着一角，谁也不肯先松手。":"久到他一推门，我就听得出他手里拿的是哪件法器了。"],
      [q,"原来他也有那时候。"]];
    case "truth":return [
      ["",seen("judgeInk")?"三宗碑前，七笔入山钱列在乔砚的母印下。她在俞枭的名字前站了许久。":
        seen("cutInk")?"母印已毁。获救弟子在她掌心画出那枚假印，又说起当年卖帖的人。":"旧碑只剩凿痕。她把古渡的印样摊在膝上。"],
      [q,"当年我筑基不成，火毒烧得握不住刀。他把寒髓给了我，自己的刀脉却伤了。"],
      [q,"十块灵石一张。我认得他写的十字，第一横总是翘起来。"],
      ...(seen("qinLie")?[[q,"渡口的执事说，你伸手就能按灭火符。你告诉我，赶到时只剩灰了。"] as Line]:[]),
      [q,seen("bloodEdge")?"那夜你取刀时，账册还来得及救么？":"桑月的名字，后来从罪榜上划掉了么？"]];
    case "farewell":return seen("qinSunset")?[
      [q,seen("bloodEdge")?"当年一路追你，是想取你性命。":"当年一路追你，是想问清俞枭的事。"],
      [q,"后来一路追你……"],["","她低头笑了笑。"],[q,"罢了。往后若是兵器坏了，自己找人修。"]]:
      [[q,"听雪该去试试北岭的风了。给我留一道传书剑印，如何？"]];
    case "grudge":return [
      [q,seen("qinPaid")||seen("qinCover")?"你救过我，我也救过你。如今，我们可以好好算一算古渡那笔账了。":"古渡那一刀，我记到今日。"],
      ["",o.fight?"她在雪地里划下一道线。越过此线，生死自负。":"她将刀留在鞘中。「等我也结了婴，再来讨这一刀。」"]];
    case "late":return [["","炉边换了个年轻人。柜台后那张旧竹椅，已经落了厚厚一层灰。"],
      ["炉前学徒", "师父临走前说，若有一位姓"+Array.from(s.name)[0]+"的前辈来，就把这只木匣交给他。"]];
  }
}

export function choices(s:State):Partial<Record<QinFact,string>> {
  const plan=furnacePlan(s);
  const risk=remembers(s,"qinLie");
  const stamp=remembers(s,"judgeInk")||remembers(s,"cutInk")||remembers(s,"inkGrave")?"留作旧案凭据":"后山母印气势 −20000";
  const killed=remembers(s,"bloodEdge");
  return {
    qinOre:"辨认炉灰里的寒铁 · 玄铁料 +1",qinLesson:"请俞枭演逆水刀 · 日后可识第一刀",
    qinWords:"如实转述他的遗言",qinSang:"让她看桑月的腰牌",qinReturn:"将断刃还她 · 留下印拓与所学",
    qinLie:"谎称抵达时账已烧尽 · 可能结下死仇",qinDraw:"不答，拔出兵器",
    qinStop:"收势，留她性命",qinKilled:"追击至死 · 秦照晚殒命，旧事终止",
    qinRead:"摊开画供，同查收款人",qinSeek:"让她照着印样另拓一份",qinEcho:"与她送走最后一缕刀意",
    qinSave:"闯火救人 · 携印人逃脱",qinScar:"先夺炉印 · 她会伤及刀脉，"+stamp,
    qinBoth:plan?plan.text+" · "+(plan.ward?"护脉丹 −1，":"")+stamp:undefined,
    qinLeave:"退到谷外 · 此后不再追查她的下落",qinPaid:"与她合击，逼退伏兵",
    qinMend:"替她守火 · 玄铁料 +1",qinGift:"收起玄铁与小笺 · 玄铁料 +1",qinPart:"就此告别 · 不再往来",
    qinSunset:"坐下来，听她讲这些年的事",qinFriends:"请她拆两招，往后只做刀友",qinTea:"看她走下石阶",
    qinAdmit:killed?"承认当年能救账册，却先取了刀"+(risk?" · 她会留下战帖":""):
       remembers(s,"judgeInk")||remembers(s,"bloodInk")?"告知桑月已雪冤":"如实告诉她，罪名仍在",
    qinRefuse:"他该死，无须再问 · 留下战帖",qinFar:together(s)?"送她北去，道一声珍重":"送她北去，不再追问",
    qinAlly:"互留剑印，结为生死之交",qinGrudge:"收下战帖，不决生死",
    qinSpare:"刀止三寸，各自下山",qinSlay:"了断旧仇 · 秦照晚殒命",qinLate:"打开木匣",
  };
}
