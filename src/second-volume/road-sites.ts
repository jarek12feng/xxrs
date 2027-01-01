import type { Site } from "./field-treasures";

// Objects that can be touched separately get their own focus. When there is
// only one object, the player first examines it, then chooses a gesture.
type Spot = [label: string, art: string, x: number, y: number];
const spots: Record<string, Spot> = {
  pearBook: ["谱堂","",47,46], pearBag: ["旧药囊","/art/initiation/ferry-herb-pouch",71,61],
  pearPage: ["旧谱","",53,64], pearDoor: ["门外","",86,45],
  pearThread: ["针脚","",64,60], pearKneel: ["两道旧刻","",71,60],
  pearFirst: ["筑基","",52,63], pearThunder: ["凝婴","",73,51],
  pearOther: ["另一圈年轮","",68,60], pearWindows: ["窗影","",49,47],
  pearName: ["父亲的名字","",54,63], pearOpen: ["旧窗","",85,45],
  pearSay: ["树影","",68,57], pearPoint: ["量身高","",66,63], pearHand: ["拓纸","family-letter",62,61],
  pearChild: ["竹尺","",61,65], pearTurn: ["院门","",48,46],
  chiRiver: ["江心","",56,64], chiStone: ["石阶","",77,50],
  chiRipple: ["泡影","",61,59], chiFoot: ["脚印","",57,69],
  chiAsk: ["第三声","",60,61], chiCatch: ["竹篙","",63,62], chiName: ["听潮剑","",62,61],
  chiTea: ["茶叶","",55,63], chiJar: ["丹瓶","vial",67,56],
  chiSlip: ["叠纸","family-letter",55,60], chiLid: ["丹瓶","vial",67,56],
  chiTruth: ["青石遗府","",52,61], chiPage: ["旧信","family-letter",67,54],
  chiFar: ["对岸","",67,44], chiBow: ["船头","",53,66],
  chiSight: ["风中小旗","",67,44], chiDeck: ["渡船","",53,66],
  chiTap: ["篙声","",62,61], chiListen: ["船沿","",58,63],
  chiPair: ["两岸接剑","",54,63], chiAlone: ["分念","",69,49],
  chiCarry: ["第三声","",61,59], chiCarryFour: ["第四声","",61,59],
  chiBrew: ["茶盏","/art/nascent-crossing/ceremony-tea-v1",49,62],
  chiAnswer: ["归舟","",50,62], chiLook: ["渡亭","",68,51],
  courtBelow: ["台下","",45,69], courtRim: ["台沿","",56,50],
  courtDew: ["剑痕","",51,64], courtHold: ["一寸剑光","",51,64],
  courtStill: ["石粉","",50,58], courtEdge: ["台边","",45,66],
  courtStep: ["落脚处","",51,68], courtLift: ["剑影","",50,63],
  courtFull: ["回锋","",51,61], courtAsk: ["台下弟子","",50,65],
  courtPrint: ["半个脚印","",51,71],
  hallBell: ["石阶","",48,66], hallCloth: ["末席","",75,58],
  hallFront: ["前排","",55,53], hallBack: ["后排","",74,67],
  hallWick: ["灯芯","",56,54], hallPalm: ["袖口","",72,68],
  hallSeek: ["验脉灯","",57,54], hallFinger: ["指缝","",72,68],
  hallSlow: ["一星火","",60,63], hallDivide: ["灵脉","",60,63], hallPair: ["同伴","",71,68],
  hallPage: ["白纸","",45,61], hallBook: ["讲席","",61,64],
  hallWithdraw: ["灯火","",61,64], hallRead: ["听讲","",54,65], hallDoor: ["殿门","",78,48],
  hallTest: ["试灯","",60,62], hallName: ["讲席","",64,63],
  brookPalm: ["江心药舟","/art/nascent-journey/empty-skiff",60,68],
  brookTea: ["青石渡","/art/nascent-crossing/ceremony-tea-v1",45,70],
  brookSword: ["北台","/art/scene-signs/jian",79,60],
  brookLetter: ["家书","family-letter",68,78],
  brookMap: ["半张江图","route-map",54,56],
  brookReach: ["水中的手","",49,65],
  boyRain: ["江心雨","",54,61], boySound: ["水下","",74,69],
  boyPalm: ["掌纹","",50,63], boyHeight: ["树影","",75,53],
  boyAge: ["旧刻","",61,70], boyLu: ["青石渡","",61,70],
  boyAskBlade: ["北台","",61,70], boyScar: ["心关","",61,70], boyYears: ["答少年","",61,70],
  boyPack: ["药包","/art/initiation/ferry-herb-pouch",53,58],
  boyGap: ["江图","route-map",50,59], boyTurn: ["江图","route-map",50,59],
  boyTeach: ["山门","",50,59], boyInk: ["引荐帖","family-letter",50,61],
  boyChart: ["半张江图","route-map",50,59], boyReach: ["水中的手","",48,66],
  leave: ["辞行","",54,63],
};

export function roadSites(actions: readonly {id:string}[]): Site[] {
  const sites: Site[] = [];
  for (const {id} of actions) {
    const spot = spots[id.slice(5)];
    if (spot) sites.push([id,...spot,[]]);
    else sites.at(-1)?.[5]?.push(id);
  }
  return sites;
}
