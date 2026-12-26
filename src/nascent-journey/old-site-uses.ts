import type { State } from "../world";
import type { JourneyPlace, NascentJourney } from "./state";
import { canReachGate } from "./gate-state";
import { resolveGate } from "./gate";
import { fieldLocations, fieldMoves, learned, oldBook, parseField, runField, fieldCopy, type FieldMove, type OldSite } from "./old-sites";
import { drillAvailable } from "./old-site-state";
import { worksTerms } from "./works-state";
import { convoyReading } from "./lock-convoy";

const uses = {
  teachLampWatch:["swordyard"], visitSwordyard:["home"], leaveSnakeSkin:["valley"], rescueSnowBird:["pass"], restOnPlatform:["pass"],
  rigBankLantern:["gate"], carryInjured:["gate"], shelterLantern:["gate"], stepGuardLantern:["gate"], landByVoice:["gate"],
  braceArrayNeedle:["gate"], shedTideShape:["gate"], layControlChannels:["gate"], separateWarmTrace:["gate"],
  calibrateSavedNeedle:["orchard","trialBank","furnace"],
  drillFront:["gate"], drillBack:["gate"], abandonDrill:["gate"],
  divertPlatform:["orchard","trialBank","furnace"], bleedFirstValve:["orchard","trialBank","furnace"], bleedLastValve:["orchard","trialBank","furnace"],
  compareLoadedRules:["trialBank"], liftSounder:["trialBank"], haulDryChest:["trialBank"],
  replayLamp:["gate"], replayShed:["gate"], replaySnow:["gate"], replayPear:["gate"], replayRuler:["gate"],
} as const;
type UseMove=keyof typeof uses;
export type OldMove=UseMove|FieldMove;
export const oldSitesAt={...uses,...fieldLocations};
export const isOldMove=(k:string):k is OldMove=>Object.hasOwn(oldSitesAt,k);
const replay:Partial<Record<UseMove,OldSite>>={replayLamp:"lamp",replayShed:"shed",replaySnow:"snow",replayPear:"pear",replayRuler:"ruler"};
const rows:Record<UseMove,[string,string]>={
  teachLampWatch:["传半步托灯，送副索去旧闸","与值夜弟子合练一月。旧闸岸工照脚谱架起副索，浪来时能腾手先救人。"],
  visitSwordyard:["赴青岳宗旧剑院","青岳宗送来的木料账上，一百零八根练剑桩，数十年里竟只换过一根。"],
  leaveSnakeSkin:["留蜕给药工","保留泉口的三张原蜕供药工研究。你已亲身试过假形。"],
  rescueSnowBird:["沿背风线接下一只伤禽","石阶下面，带伤的白翎鸟又被上升气流吹回崖边。"],
  restOnPlatform:["在避风台卸帆歇脚","让身后运药的小船沿逆风标落台歇脚；同一阵上升气流即将散尽。"],
  rigBankLantern:["预架灯索与护阵","在举闸前花一月让岸工练过接力，腾出双手照看伤员。"],
  carryInjured:["托伤员上船","你能先背起伤员。水已到了灯架的下横木。"],
  shelterLantern:["抱紧悬灯，招呼舟工接人","对岸靠这盏灯辨岸。伤员还在更低的石阶上。"],
  stepGuardLantern:["移半步回剑，托住灯后的人","横浪推向身后，与听松那根横桩扫来时相同。灯钩只在一肩之外。"],
  landByVoice:["斜听两岸的篙声，摸黑接船","岸灯已灭，两岸要另报一轮篙声，伤员担架才能靠稳。"],
  braceArrayNeedle:["展开练过的双点护阵，护舟收针","金丹时亲练过守架与护通道。把第二个阵脚钉在测针座上，再从内圈撤舟。"],
  shedTideShape:["留下蜕影，反身取针","潮影锁着牵舟的神念，真身只需一息便能够到近岸测针。"],
  layControlChannels:["闸动前先给冷暖两渠留样","石门下分出一清一温两道小汊，可分别封入同形竹管。"],
  separateWarmTrace:["比对开门前后的两管根水","暖水先有微红，不随闸动；冷管新翻起的根泥来自深处。"],
  drillFront:["迎浪护第一处","把这一次神念留给靠前的目标。"], drillBack:["从背风面护另一处","借上次实测留下的侧隙照看后方。"], abandonDrill:["收回试验木舟","随时收回演练道具，仍可接着走真正的路。"],
  calibrateSavedNeedle:["把保住的原针插回器座","用完整原针封泥校回这次错刻，封泥只够破封一次。"],
  divertPlatform:["把余压导向自己落过的无人台","你亲自踏过背风石阶，画清过它与田畦的界线。台地会留下一道裂痕。"],
  bleedFirstValve:["缓开前阀卸第一段余压","守住前端阀门，等旁路工人收到水签再开后阀。"],
  bleedLastValve:["缓开后阀，引走第二段余压","前端已经减压，后阀可以缓开。两段都得有人守。"],
  compareLoadedRules:["沿铜钉换算侧堤双尺","满载舟底的铜钉恰好没在水下。两岸的读数差，与你送空船时一样。"],
  liftSounder:["用省下的一息托住落水探员","测工脚下的浮板已经翻侧，下方的记录匣也在往外滑。"],
  haulDryChest:["用省下的一息钩回记录匣","匣上的油布仍干；测工能抓住下游的拖网，再随舟返回。"],
  replayLamp:["重挂旧灯与草偶，试撤岸剑步","在已过的浪位上练手，旧日伤员与灯的结果仍在原簿里。"],
  replayShed:["放木探舟，复试一息两念","换班船工用木针重放当时潮影，原探舟的器物仍照旧结账。"],
  replaySnow:["以小股余水复验避风台引压","只走一道演练细槽，往日工程的料账与旧雪面仍照原簿。"],
  replayPear:["给空闸两渠重新留样","照空闸旧水在木槽中复验，原案取证次序不会改变。"],
  replayRuler:["把压舱石装回旧量舟","按旧闸汛录重放末舟，让后来人亲眼看旧尺报数。"],
};
const trialSite=(j:NascentJourney)=>j.works.plan!=="none" && j.location===worksTerms(j.works.plan).site;
export function oldError(j:NascentJourney,k:OldMove):string {
  const field=parseField(k),o=j.oldSites;
  if(field) return fieldMoves(j,field[0]).includes(k as FieldMove)?"":"这处实证已经记下。";
  const move=k as UseMove,site=replay[move];
  if (move==="drillFront" || move==="drillBack" || move==="abandonDrill") return o?.drill?"":"木槽里没有正在试的航次。";
  if(site) {
    const passed=drillAvailable(j,site);
    return passed && learned(j,site) && !o?.drill && !o?.rehearsed?.[site]?"":"原处仍有实汛可查，或本次演练已走完。";
  }
  switch(move) {
    case "visitSwordyard":return j.boat.landed?"":"先看过古渡归舟，再踏虚远行。";
    case "leaveSnakeSkin":return learned(j,"shed")&&!o?.shedLeft?"":"药工尚在看泉口，或三张原蜕已经收下。";
    case "rescueSnowBird":case "restOnPlatform":return learned(j,"snow")&&!o?.bird?"":"须先亲自落台，上升气流只有一阵。";
    case "teachLampWatch":
      if (!canReachGate(j) || j.gate.opened || o?.ward) return "试航归来、旧闸未开时才来得及另架副索。";
      if (!j.people?.memories?.includes("watch")) return "还没看过换灯簿上的脚位。";
      return o?.readings.lamp?.measure && o.readings.lamp.inspect ? "" : "先看桩痕，再从弟子肩高量灯。";
    case "rigBankLantern":return canReachGate(j)&&!j.gate.opened&&!o?.ward?"":"旧闸尚未可试或举闸的浪头已经过去。";
    case "stepGuardLantern":if(!learned(j,"lamp"))return "还不懂持剑时怎样护住身后。";break;
    case "carryInjured":case "shelterLantern":break;
    case "landByVoice":return o?.bank==="dark"&&!o.darkLanding&&j.gate.ridgeSkiff!=="drifting"?"":"灯下能接船，或舟工已经摸黑靠岸。";
    case "braceArrayNeedle":break;
    case "shedTideShape":if(!learned(j,"shed"))return "尚未掌握留蜕法。";break;
    case "layControlChannels":return learned(j,"pear")&&!j.gate.opened&&canReachGate(j)&&!o?.control?"":"闸前未留两管原水，或已经留样。";
    case "separateWarmTrace":return !!o?.control&&j.gate.response!=="none"&&!j.gate.veinRead?"":"须在浪前留样，浪后来比两管根水。";
    case "calibrateSavedNeedle":return o?.needle&&!o.sampleUsed&&trialSite(j)&&j.works.failed&&!o.firstValve?"":"原针没有待校的错刻，或此前已经破封。";
    case "divertPlatform":return learned(j,"snow")&&trialSite(j)&&j.works.failed&&!o?.platform&&!o?.firstValve?"":"未见能卸下的这轮余压，或已有前阀在卸。";
    case "bleedFirstValve":return trialSite(j)&&j.works.failed&&!o?.firstValve?"":"阀前没有未经卸放的余压。";
    case "bleedLastValve":return trialSite(j)&&j.works.failed&&!!o?.firstValve?"":"前端阀门还在承压。";
    case "compareLoadedRules":return learned(j,"ruler")&&j.works.plan==="locks"&&j.fullWorks.phase===1&&!j.fullWorks.sounded&&!j.fullWorks.failed&&!o?.corrected?"":"满载舟已复测，或本次还未进入旧闸的尾水。";
    case "liftSounder":case "haulDryChest":return o?.corrected&&!o.grain&&j.fullWorks.phase===1&&!j.fullWorks.failed?"":"这次换尺所省的一息已经过去。";
    default:return "";
  }
  return j.gate.opened&&j.gate.response==="none"?"":"第一股逆潮已经过去，或闸仍合着。";
}
export const practicedNeedleWard=(s:State)=>s.goldenStory.teachingPracticeResults?.some(p=>p.topic==="ground")===true;
export function oldUseMoves(s:State) {
  const j=s.nascentJourney;
  return (Object.keys(oldSitesAt) as OldMove[]).filter(k=>(oldSitesAt[k] as readonly JourneyPlace[]).includes(j.location)&&!oldError(j,k)&&(k!=="braceArrayNeedle"||practicedNeedleWard(s)));
}
export const oldCopy=(s:State,k:OldMove):[string,string]=>{
  const field=parseField(k);
  if(field)return fieldCopy(s,...field);
  const site=s.nascentJourney.oldSites?.drill;
  if(site && (k==="drillFront" || k==="drillBack")) return drillLessons[site][k==="drillFront"?0:1];
  if (s.nascentJourney.oldSites?.ward && (k==="carryInjured" || k==="shelterLantern"))
    return [rows[k][0],"副索已在肩高。岸工一收绳，灯架便能让出抬担架的过道。"];
  return rows[k as UseMove];
};
const drillLessons:Record<OldSite,[[string,string],[string,string],string,string]>={
  lamp:[["迎浪守正面","水杠先磕桩心。"],["半步回剑护灯","横杠越过桩心还会向灯后扫。"],"正面木偶立住，背后的灯落进托沙。","试灯仍亮，后排草偶随板舟靠岸。"],
  shed:[["真念直返针架","潮影仍缠在肩后。"],["暖痕留影，取针回身","潮影先追那一点热。"],"试针被潮索绊倒。","草影牵开潮索，木针平稳落回器匣。"],
  snow:[["把余水送向有药旗的坡","药圃低于坡首。"],["把余水送向背风标石","标石后的平台没有人烟。"],"模拟的药畦被冲成两截。","余水落在空台的浅槽，药畦模型仍立着。"],
  pear:[["只看温管最先变红","温管闸前的底色已深。"],["以闸前双管抵掉底色","冷管上的新泥在闸响以后才到。"],"两道热痕混在一起，看不清哪一支失压。","假热痕被排去，真正受压的一渠留在冷管底。"],
  ruler:[["沿单岸旧尺发船","木船铜钉与旧湿线错开。"],["先按实渡尺差换算","铜钉与两支空舟刻度恰好齐平。"],"试舟搁在木槛。","试舟赶在假退潮后进槽，船工收回没湿的木匣。"],
};
export const urgentOldMove=(k:string)=>["carryInjured","shelterLantern","stepGuardLantern","shedTideShape","braceArrayNeedle"].includes(k);
export function afterGateSurge(j:NascentJourney,kind:string,note:string) {
  if(kind!=="shieldGateBank")return note;
  const o=oldBook(j);
  o.bank=o.ward?"both":"lamp";
  return note+(o.ward?"预架的灯索当空绷紧，岸工把伤员的担架接上亮着灯的船。":"灯还亮着。低阶上的伤员泡过逆潮，由下一班担架从浅滩接走。");
}
export function resolveOld(s:State,k:OldMove):string {
  const j=s.nascentJourney,field=parseField(k);
  if(field)return runField(s,...field);
  const move=k as UseMove,o=oldBook(j),site=replay[move];
  if(site) { o.drill=site;return rows[move][1]+drillLessons[site][1][1]; }
  if(move==="abandonDrill"){delete o.drill;return "船工把木槽收回旧闸平台。";}
  if(move==="drillFront" || move==="drillBack"){
    const lesson=o.drill!;
    if(move==="drillFront")return drillLessons[lesson][2]+"船工扶正试具，再等你出手。";
    (o.rehearsed??={})[lesson]=true;delete o.drill;
    return drillLessons[lesson][3]+"原案仍照当时实汛的结果结账。";
  }
  switch(move) {
    case "leaveSnakeSkin":o.shedLeft=true;return "泉口立了测温草标，药工拆掉了拦人伤蛇的木牌，三张蛇衣按年份晾在棚中。";
    case "rescueSnowBird":o.bird="rescued";return "你在背风线下接到白翎，石阶挡住了雪。养好翅伤，它会再从这片无人台飞出去。";
    case "restOnPlatform":o.bird="rested";return "药船卸下风帆，在背风台歇足一更。船上的人用彩石替后来人添了一道落脚记号。";
    case "teachLampWatch":
      o.ward=true;
      return "你把灯降到弟子肩后。整整一月，演武场的横桩从两边轮着扫过。最后一夜，弟子背着同门走过桩林，灯油一滴未洒。旧闸传来回音：「副索照图系好了。请前辈放心。」";
    case "rigBankLantern":o.ward=true;return "岸工轮过一班，用一月把副索调到伤员肩高，灯座留出抬担架的过道。";
    case "stepGuardLantern":case "carryInjured":case "shelterLantern":{
      const note=resolveGate(s,"shieldGateBank");
      o.bank=move==="stepGuardLantern"||o.ward?"both":move==="carryInjured"?"dark":"lamp";
      const outcome=o.bank==="both"?"灯芯只晃了一下。伤员仍在你的背后，舟工看着亮处把担架抬进正船。":o.bank==="dark"?"你抢到担架，伤员安稳上船，头顶的灯架却被水扭断。舟工在黑暗中互报篙声，船还靠不了岸。":"岸灯保住。低阶的伤员吃过逆潮才被下班担架接走。";
      return (o.ward ? "有人喝道：「低半掌！」副索一绷，整排灯钩从担架上方掠过。" : "")+outcome+"远岸浮标被逆潮卷走。"+(j.gate.ridgeSkiff==="drifting"?note.slice(note.indexOf("外汊")):"");
    }
    case "landByVoice":o.darkLanding=true;return "两岸再过一轮汛，旧灯杆下响起两声竹篙。伤员担架在黑暗中靠岸，断灯架仍横在滩上。";
    case "braceArrayNeedle":case "shedTideShape":{
      const note=resolveGate(s,"haulGateBoat");
      o.needle=true;j.gate.backup=true;
      if(move==="braceArrayNeedle")o.arrayNeedle=true;
      return (o.arrayNeedle?"外阵脚护住测针座，内阵脚带探舟与两名舟工离开急潮。":"潮影追着留在舟尾的假形，你收回真念，一手接回两名舟工，一手托起完好的测针。")+"针尖仍封着潮起次序，无须拆舟补刻。"+(j.gate.ridgeSkiff==="drifting"?note.slice(note.indexOf("外汊")):"");
    }
    case "layControlChannels":o.control=true;return "两根同长竹管各封一股小汊。清管无泥，温管在闸动之前已发红。";
    case "separateWarmTrace":o.separated=true;j.gate.veinRead=true;return "温管依旧先红，清管却是闸响以后才自根底涌泥。你排掉温泉假象，将真正的受压支流记在水签上。";
    case "calibrateSavedNeedle":o.sampleUsed=true;j.works.failed=false;return "针匣原封的朱泥还带着开闸那一刻的次序。你用它校回失准器座，原封已经拆去，不能再用来重校。";
    case "divertPlatform":o.platform=true;j.works.failed=false;return "细阀向风台打开，整片无人雪面裂开一道长缝。岸边药圃没有吃到余压，失准器件即时归位。原来的试验仍须重新做准。";
    case "bleedFirstValve":o.firstValve=true;return "前阀缓降，余压还在后段。药工退到田埂，看着等水签的后阀。";
    case "bleedLastValve":delete o.firstValve;j.works.failed=false;return "后阀按前阀的水签卸压，药圃得保，晴雪坡仍完好。本次失准归位，须重走判断。";
    case "compareLoadedRules":o.corrected=true;j.fullWorks.sounded=true;return "铜钉一对，两岸报的是同一段尾浪。假退潮还差一息，那一息还够你向外舷伸一次手。"+convoyReading(j);
    case "liftSounder":o.grain="person";return "你托住落水探员，他当班即可归船。漂离甲板的记录匣沉在闸牙边。";
    case "haulDryChest":o.grain="chest";return "完整记录匣勾上甲板，油布下的原图还是干的。测工被下游拖网兜住，下班才回。";
    default:throw new Error("未知旧地行动");
  }
}
