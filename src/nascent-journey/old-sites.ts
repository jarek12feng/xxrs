import { cartHistory } from "../expedition/cart-history";
import type { NascentJourney, JourneyPlace } from "./state";
import type { State } from "../world";

export const discoveries = {
  lamp: {
    place:"swordyard", name:"听松 · 歪桩演武场", landmark:"半掌偏开的木桩", image:"/art/sect-contest/tingsong-empty-v1.webp",
    opening:"旧演武场只换过一根桩。新削的木面上，每道剑痕都在桩心旁半掌。背后的灯钩却被衣袖磨得发亮。",
    inspect:"按旧谱击桩", inspectLabel:"歪桩上的剑痕", inspection:["剑按谱走得正，痕却总落在左侧。矮处鞋印朝右斜了半步。","剑按谱走得正，痕却总落在右侧。矮处鞋印朝左斜了半步。"],
    measure:"俯身，从小弟子的肩高挂灯", measureLabel:"身后的旧灯钩", measurement:["横桩从灯左扫来。从弟子肩高看，灯芯在右肩后，右侧有一双旧脚窝。","横桩从灯右扫来。从弟子肩高看，灯芯在左肩后，左侧有一双旧脚窝。"],
    choices:["右移半步，回剑托灯","左移半步，回剑托灯"], miss:"剑尖压住横桩，灯盏却从另一肩坠进沙盘。你拾灯添回灯油，灯钩还在晃。",
    gap:{inspect:"横桩扫过你脚前，沙盘上的旧鞋印被拂去一层。桩上的剑痕还没同脚印对过。",measure:"你让开了横桩，背后的灯钩却撞上衣袖。还没从小弟子的肩高看过，很难知道灯会从哪边落下来。"},
    proved:"横桩迎面扫来，你移开半步，反手接住身后的灯。小弟子举着那盏亮灯从你背后走过。",
  },
  shed: {
    place:"valley", name:"断潮山 · 蜕皮泉", landmark:"挂着三层蛇衣的泉口", image:"/art/nascent-journey/springless-valley.webp",
    opening:"村药簿多年只录一条青蟒。石缝却垂着三层蛇衣，泉边的药工仍竖着伤蛇的警牌。",
    inspect:"逐层对合缺鳞与尾距", inspectLabel:"泉石上的三层蛇衣", inspection:["三层旧皮尾端都有一道斜缺，鳞距逐年长大。尾印从白沙走到黑石。","三层旧皮尾端都有一道斜缺，鳞距逐年长大。尾印从黑石走到白沙。"],
    measure:"两股泉各栽一茎测温草", measureLabel:"冷暖泉水交界", measurement:["白沙的草先合叶。青蟒沿冷的黑石游出，热影仍留在白沙蜕皮上。","黑石的草先合叶。青蟒沿冷的白沙游出，热影仍留在黑石蜕皮上。"],
    choices:["假形留在白沙，真身沿黑石走","假形留在黑石，真身沿白沙走"], miss:"假形落在冷水里，青蟒越过空影，重新缠住你的袖口。药工错过了这次采药的空隙。",
    gap:{inspect:"尾印在水下分成了几道。三层蛇衣还没对过，哪一道印子是这条蟒留下的，尚无从认。",measure:"假形在泉面晃散了。两股水的冷暖还没分清，药工把伸向泉里的手收了回来。"},
    proved:"暖泉上留着一圈完整的身影。青蟒守着旧影，药工趁这一息取回落进泉里的药篓。",
  },
  snow: {
    place:"pass", name:"雪线 · 倒影峰", landmark:"迎着晨光的第二道影", image:"/art/foundation-journey/snow-gates.webp",
    opening:"日头正落，针一样的孤峰却投出两道影子，一道指向晨光。运药人只敢在风里勒马。",
    inspect:"在雪面和石壁各标影尖", inspectLabel:"雪面与石壁的影尖", inspection:["西侧雪影斜指晨光，石壁那道却贴着山根。","东侧雪影斜指晨光，石壁那道却贴着山根。"],
    measure:"御空升高，回看两枚标石", measureLabel:"冰面上的反光", measurement:["西影随冰光移走，下面露出的石阶没有飞雪。东坡旗布正被风拉平。","东影随冰光移走，下面露出的石阶没有飞雪。西坡旗布正被风拉平。"],
    choices:["向西影下方降落","向东影下方降落"], miss:"雪粒横着打进衣领。你只好重新拔高，停在标石旁的灵禽又被风推远了一程。",
    gap:{inspect:"风把两道影尖吹得一晃。雪面和石壁还没立过记号，你提身时已经找不回刚才那一道。",measure:"低处看，两道影子贴得一样紧。靴底将触雪时吹来横风，你只得拔高，再从上面看标石。"},
    proved:"靴底踩到背风的一条干石阶。你以细石标出上升气流边界，将无房无田的平台画回旧航图。",
  },
  pear: {
    place:"orchard", name:"药乡 · 花先开的一院", landmark:"石墙外的一株春梨", image:"/art/nascent-journey/pear-orchard.webp",
    opening:"同一条街上，只有矮墙外的梨先开。照料梨树的人说，远行人回来那日，本该能吃到第一篮梨。",
    inspect:"摸土温，辨认接枝痕", inspectLabel:"老梨根与两畦新土", inspection:["西畦土温偏高；两根枝条却接在同一棵老砧上。","东畦土温偏高；两根枝条却接在同一棵老砧上。"],
    measure:"绕到屋后，给两渠各插一支温签", measureLabel:"屋后的分水板", measurement:["闸还没动，西渠温签已红。东渠的温签仍是白的。","闸还没动，东渠温签已红。西渠的温签仍是白的。"],
    choices:["截西侧温泉，以东渠为照","截东侧温泉，以西渠为照"], miss:"两支签同时变色。你截的是参照的冷渠，眼下读数分不出花期和地脉。园主把闸板扶正，请你重新看。",
    gap:{inspect:"水往两畦分去，枝头一并晃动。两根枝条是各自生根还是共接一砧，得从枝接和土温查起。",measure:"闸板已经动了，两渠里的水声也变了。屋后的两支温签还没插下，方才哪股水先进园，已经无从比。"},
    proved:"你只改一边，另一支签维持原色。提早的花期确由挪来的温泉养出；院主留了一枝花给归人。",
  },
  ruler: {
    place:"ferry", name:"古渡 · 无名侧尺", landmark:"新痕盖住旧字的侧尺", image:"/art/nascent-journey/trial-quay.webp",
    opening:"渡工新磨的刻痕横在两人的旧记号上。舟还在原处，两岸报来的尺数却对不上。",
    inspect:"依旧刻送一次空船", inspectLabel:"旧刻边的空舟", inspection:["对岸回报三格；船腹吃水仍停在同一枚铜钉。","对岸回报两格；船腹吃水仍停在同一枚铜钉。"],
    measure:"依新刻重走同一只空船", measureLabel:"侧堤的新刻", measurement:["对岸回报两格。船腹仍只湿到原铜钉，旧刻读高一格。","对岸回报三格。船腹仍只湿到原铜钉，旧刻读低一格。"],
    choices:["在旧数上减一格再校船","在旧数上加一格再校船"], miss:"空舟碰上浅滩，船工撑篙退回来。吃水钉纹没挪；这回写出的尺差不能给满载用。",
    gap:{inspect:"空舟已经碰到第一根桩。旧刻出发时的吃水没记下来，这趟船回来也无从对数。",measure:"船腹只湿到原铜钉，对岸却还没报新刻的一趟。渡工把刻刀搁回木楔边，等另一组数。"},
    proved:"空舟从旧刻出，在新刻稳稳触岸。你把同一铜钉的两组读数刻在木楔上，渡工也留下一个副本。",
  },
} as const;

export type OldSite = keyof typeof discoveries;
// The same physical marks can be read from the other side of the gate.
// Preserve the original left/right pair and any proof earned before this visit.
export const reflectionAt = 1950;
export function atReflection(j: NascentJourney, site: OldSite) {
  return site === "ruler" && j.confluence && j.fullWorks.phase === 3 && j.growth.cultivation >= reflectionAt;
}
export const reflection = {
  place: "ferry", name: "天门外 · 一钟双响", landmark: "水中的天门倒影",
  image: "/art/nascent-journey/sky-breach.webp",
  opening: "本体留在古渡，分念穿过水里的天门。晚钟一响，两道潮痕迎面而来。哪一道能带你回去？",
  inspectLabel: "人间的钟声", inspect: "循钟声探回本体",
  inspection: ["钟槌落下。左边的潮痕先亮，右边迟了一息。","钟槌落下。右边的潮痕先亮，左边迟了一息。"],
  measureLabel: "界外的回音", measure: "屏去耳识，放开分念",
  measurement: ["第二声响起时，身影才在右边潮中抬手。左边那道，早已随你收掌。","第二声响起时，身影才在左边潮中抬手。右边那道，早已随你收掌。"],
  choices: ["循左潮归一","循右潮归一"],
  miss: "你追上了迟来一息的影子。影子还在抬手，掌心却已空了。再看一回钟槌落下的那一瞬。",
  gap: {inspect: "两道回音都在应你。先听本体那边的钟声。",measure: "两道潮痕都亮着。还未试过屏去耳识，看看倒影怎样应你。"},
  proved: "两道潮痕叠作一线。你立在天门之外，脚下是江山万里。古渡的晚钟，余音还未散尽。",
} as const;
// The marks on Yu's ruler turn a remembered escort into a physical test.
// Both observations and the player's choice of current are still required.
const cartEchoes = {
  guarded: ["按住歪篓旁的拇指印", "你按住篓绳，恰如当年拦刀。"],
  scattered: ["将两包药同时放上秤盘", "洒过半篓药的山口，如今每车都备着两只药包。你一手一只，同时放下。"],
  pursued: ["循旧尺上的两道剑痕出剑", "你重走当年挑开刀背的两剑。"],
  stopped: ["在歪篓前一步停足", "你踏上当年拦住劫匪的那枚鞋印。"],
  bend: ["沿三道短线引末车过弯", "你在最短的刻痕旁收缰，等末车转过内弯。"],
} as const;
export function oldSiteScene(j: NascentJourney, site: OldSite, s?: State) {
  if (atReflection(j,site)) {
    const cargo = s?.adventure.road.met && j.people?.memories?.includes("ruler") && cartHistory(s);
    if (!cargo) return reflection;
    const [measure, gesture] = cartEchoes[cargo];
    return {
      ...reflection, measure, measureLabel: "郁青尺上的药车印",
      measurement: [
        gesture + "左潮与你分毫不差，右潮里的你却等到钟声再响才动。",
        gesture + "右潮与你分毫不差，左潮里的你却等到钟声再响才动。",
      ],
      gap: { ...reflection.gap, measure: "两道潮痕映出同一条药道。拿青嶂的药车印试试，哪一道记得你当年的动作？" },
    };
  }
  const data = discoveries[site];
  if (j.confluence && j.growth.cultivation >= 1200) {
    if (site === "lamp") return {
      ...discoveries.lamp,
      opening: "护山剑阵扫过群峰。演武场上，一个少年偏开半步，背后的纸灯恰从剑光下穿了过去。",
      inspect: "以神识重观百年剑痕",
      measure: "敛去剑压，看少年提灯过阵",
      proved: "剑域朝身后让出半步。横扫山头的剑光里，一点灯火安然穿过。少年想了想，又倒回去走了一遍。",
    };
    if (site === "pear") return {
      ...discoveries.pear,
      opening: "小姑娘撑着竹竿要敲最后一只梨。梨花落了她一肩。神识沉入地下，百里地脉中，两股寒暖在老根下相逢。",
      inspect: "循根望气，辨两脉寒暖",
      measure: "分念入地，照见两渠温签",
      measureLabel: "两渠的温签",
      choices: ["暂封西脉，留东脉如故","暂封东脉，留西脉如故"],
      miss: "冷脉一断，整树的霜都化了。两支温签同时变红。你撤回神念，等热流退尽。",
      gap: {inspect:"你还未看清梨枝是否同根。先循根望气。",measure:"花影在两道水里摇曳。先照见两支温签，再试封脉。"},
      proved: "你只封住炽脉一瞬，百里外的泉眼便静了。小姑娘跳下墙头，摸了摸树皮。「今年它总算能歇一歇了。」",
    };
    if (site === "shed" && !j.oldSites?.shedLeft) return {
      ...discoveries.shed,
      opening:"药工扯着绳子，正往回捞药篓。泉下三条巨蟒同时睁眼，绕山的雾也跟着吐纳了三次。",
      inspect:"分念探入三层蜕影",
      measure:"听山中两股泉脉的吐息",
      measureLabel:"冷暖泉脉交界",
      measurement:["白沙下热流未散，三道呼吸里，只有黑石下那一道牵动了山雾。","黑石下热流未散，三道呼吸里，只有白沙下那一道牵动了山雾。"],
      miss:"冷泉里的身影被山雾一卷便散。热流还盘在另一边。你敛住呼吸，等泉水复归澄明。",
      gap:{inspect:"三道影子盘在一处。先辨清它们身上的缺鳞。",measure:"雾中听来，三息一般无二。先分辨冷暖泉脉。"},
      proved:"你将分念留在热流里，真身随山雾出入。青蟒绕着暖影睡着了。岸上绳子一松，药工自己捞回了篓子。",
    };
  }
  if (site !== "shed" || !j.oldSites?.shedLeft) return data;
  return {
    ...data,
    landmark: "立着测温草的泉口",
    opening: "泉口的木牌已经拆下。两株测温草守着水线，药棚的绳上按年份晾着三张蛇衣。",
    inspectLabel: "药棚晾着的蛇衣",
    inspection: [
      "三张蛇衣按年份排开，尾端都有同一道斜缺。药工把旧签系在棚柱上：那日尾印从白沙走到了黑石。",
      "三张蛇衣按年份排开，尾端都有同一道斜缺。药工把旧签系在棚柱上：那日尾印从黑石走到了白沙。",
    ],
    measureLabel: "泉边的两株测温草",
    measurement: [
      "两株测温草还在。药工在草标上记了那一回的次序：白沙先合叶，青蟒从黑石边游出。",
      "两株测温草还在。药工在草标上记了那一回的次序：黑石边先合叶，青蟒从白沙边游出。",
    ],
    proved: "水边还留着一道拖痕。这是那天青蟒守着暖泉蜕影、药工趁隙提回药篓的地方。",
  };
}
export type FieldAction = "inspect"|"measure"|"first"|"second";
export type FieldMove = `old-${OldSite}-${FieldAction}`;
export interface OldReading { side:0|1; inspect:boolean; measure:boolean; proved:boolean; missed:boolean }
export interface OldSites {
  lessons?:import("./field-lessons").FieldLessons;
  readings:Partial<Record<OldSite,OldReading>>;
  arrayNeedle?:true; sampleUsed?:true; ward?:true; bank?:"dark"|"lamp"|"both"; darkLanding?:true; needle?:true;
  control?:true; separated?:true; platform?:true; firstValve?:true;
  grain?: "person"|"chest"|"late"; corrected?:true; shedLeft?:true; bird?:"rescued"|"rested";
  drill?:OldSite; rehearsed?:Partial<Record<OldSite,true>>;
}
export const oldSiteKeys=Object.keys(discoveries) as OldSite[];
const fieldActions:FieldAction[]=["inspect","measure","first","second"];
export const fieldMove=(site:OldSite,action:FieldAction):FieldMove=>`old-${site}-${action}`;
export function parseField(k:string):[OldSite,FieldAction]|null {
  const parts=k.split("-");
  if(parts.length!==3 || parts[0]!=="old" || !oldSiteKeys.includes(parts[1] as OldSite) || !fieldActions.includes(parts[2] as FieldAction)) return null;
  return [parts[1] as OldSite,parts[2] as FieldAction];
}
export function oldBook(j:NascentJourney):OldSites {return j.oldSites??={readings:{}};}
export const learned=(j:NascentJourney,site:OldSite)=>j.oldSites?.readings[site]?.proved===true;
export function fieldMoves(j:NascentJourney,site:OldSite) {
  const read=j.oldSites?.readings[site];
  return fieldActions.filter(a=>!read?.proved && !(a==="inspect" && read?.inspect) && !(a==="measure" && read?.measure)).map(a=>fieldMove(site,a));
}
export function fieldCopy(s:State,site:OldSite,action:FieldAction):[string,string] {
  const data=oldSiteScene(s.nascentJourney,site,s);
  if(action==="inspect" || action==="measure") return [data[action],data.opening];
  return [data.choices[action==="first"?0:1],""];
}
export function oldSiteTrialReceipt(j: NascentJourney, site: OldSite, s?: State) {
  const d = oldSiteScene(j,site,s);
  return [d.miss, d.gap.inspect, d.gap.measure].some(text => text === j.note) ? j.note : "";
}
export function runField(s:State,site:OldSite,action:FieldAction) {
  const data=oldSiteScene(s.nascentJourney,site,s),book=oldBook(s.nascentJourney);
  const read=book.readings[site]??={side:(s.month+oldSiteKeys.indexOf(site))%2 as 0|1,inspect:false,measure:false,proved:false,missed:false};
  if(action==="inspect" || action==="measure") {
    read[action]=true;
    return data[action==="inspect"?"inspection":"measurement"][read.side];
  }
  if((action==="first"?0:1)!==read.side || !read.inspect || !read.measure) {
    read.missed=true;
    if(!read.inspect || !read.measure) return data.gap[read.inspect ? "measure" : "inspect"];
    return data.miss;
  }
  read.proved=true;
  return data.proved;
}
export const fieldLocations={} as Record<FieldMove,readonly JourneyPlace[]>;
for (const site of oldSiteKeys) for (const action of fieldActions) fieldLocations[fieldMove(site,action)]=[discoveries[site].place];
