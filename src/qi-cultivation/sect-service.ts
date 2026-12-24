import { dutyTerms } from "../preparation-rates";
import { materialText } from "../economy/realm";
import { formatStones } from "../economy/stones";
import { goldenService, nascentService } from "./high-service";
import { firstRosterEnds } from "../timeline/first-roster";
import { dutyCompletions, dutySituations, dutyOptions, type DutyKind } from "./duties";

// Keep the original action IDs and pressure order, including a duty resumed from a save.
type Cases = { [K in DutyKind]: readonly [string, string, string][] };
const cases = {
  herbs: [
    ["三座炉的炭火都亮着，北炉底下却结了白霜。寒气已沿铜管向病榻爬去。", "你把真元送入炉底，霜退了。弟子揭开药盏，热气扑上眉梢。", "铜管又白了一截。北炉的火没灭，寒气是从炉底来的。"],
    ["药色已清，炉盖还在跳。弟子收了风门，炉壁上的铜山却越来越烫。", "你引走积热，炉盖落稳，满室的药香才透出来。", "药汁又溅出几滴。风门已经关紧，炉壁还烫得发红。"],
    ["炉火平稳，两张病榻间的药雾却在散。弟子指给你看，铜管接缝处正往外冒白气。", "你封住裂口，药雾重新漫过整排病榻。", "白气还在从接缝往外喷。两名弟子已腾出手来，等你封住那道缝。"],
  ],
  watch: [
    ["风从岭上直压下来，整列阵灯都向山外倾。贴着崖根的两盏，火苗仍是直的。", "阵幕顺着崖根张开，车顶的篷布一张张落稳。", "迎风处的灯又灭了一盏。崖下那一线光还亮着。"],
    ["谷底三盏阵灯同时沉进水下。山腰的旧阵桩还露在云上，灯芯尚有余光。", "山腰的阵桩次第亮起。领队看见新路，举旗转向高处。", "水面还在抬升。山腰那排旧桩尚能接阵。"],
    ["前后两段阵幕都稳，唯独断崖上方黑了一截。对岸弟子举着阵索，索头够不到这边。", "你隔空牵住阵索。灯火越过断崖，末车也进了阵幕。", "两段阵幕仍隔着一道空隙，阵索还在崖下荡着。"],
  ],
  copy: [
    ["拓本上两道灵线相交，原碑上却是一上一下。你试着引气，交点当即烫穿了纸。", "你照原碑分开两线。弟子再引一遍气，纸上只留下一点暖意。", "两线交处仍有焦痕。原碑上两道刻痕深浅分明。"],
    ["残碑从正中断开，两端都缺了半个阵眼。弟子递来的三张补图，合上去竟各通往一处。", "你圈出断口，封住未明的阵眼。试阵弟子绕过了这一段。", "三张补图各指一处，原来的走向已无从查证。"],
    ["两张拓本灵流相反，印记却都是真的。你拂去碑脚积尘，朝阳一面刻着「启」，背面刻着「合」。", "你把启阵、合阵两图并排留下。弟子循图一开一合，石门应声而动。", "石门只开了一半。碑阳与碑阴的两行小字各记着一道工序。"],
  ],
} as const satisfies Cases;
const service = {
  herbs: {
    names: ["护持药炉", "丹元镇炉", "神识统御群炉"],
    object: "药炉与铜管", labels: ["真元温炉底", "引出炉壁积热", "封住药脉裂口"],
    opening: "药堂三炉共用一脉。掌药人撤开挡火的铜屏，把三处炉况报给你。",
    end: "末炉的药雾落定，掌药人把今夜的用火次序传给了下一班",
  },
  watch: {
    names: ["接续护山阵", "丹元护山道", "神识巡护群峰"],
    object: "护山阵灯", labels: ["沿背风崖根展阵", "改接山腰高阵", "隔崖牵合阵索"],
    opening: "护山阵一连传来三道警讯。值守弟子举起阵灯，山路尽收眼底。",
    end: "群峰阵灯连成一线，山下各队先后打出了平安旗",
  },
  copy: {
    names: ["验校阵图", "推演古阵", "神识复演山门大阵"],
    object: "阵碑拓本", labels: ["依碑纠正拓本", "封存缺阵待考", "并录启合两式"],
    opening: "阵碑拓本摊满长案。三处阵纹尚未核准，试阵的弟子都停在门外。",
    end: "最后一道试阵的光退尽，阁中弟子将你核过的阵图拓入新卷",
  },
} as const;

export const serviceSite = { watch: "ward", herbs: "stove", copy: "tablet" } as const;

function council(realm: number, kind: DutyKind) {
  return realm === 3 ? nascentService[kind] : realm === 2 ? goldenService[kind] : undefined;
}

export function sectService(realm: number, kind: DutyKind) {
  if (!realm) return;
  const entry = service[kind];
  const high = council(realm, kind);
  const terms = dutyTerms(realm, kind);
  const cost = terms.material ? "，药引需" + materialText(terms.material.tier, terms.material.count)
    : terms.cost.herbs ? "，灵草 −" + terms.cost.herbs
    : terms.cost.stones ? (high ? "，先付阵材费 " : "，拓材费 ") + formatStones(terms.cost.stones) : "";
  return { ...entry, ...high, site: serviceSite[kind], cost, income: terms.income, net: terms.net, name: entry.names[realm - 1]!, options: dutyOptions[kind].map(([id], i) => [id, high ? high.decisions[i]![0] : entry.labels[i]!]) };
}

export function dutyCase(realm: number, kind: DutyKind, pressure: number) {
  const original = dutySituations[kind][pressure]!;
  if (!realm) return original;
  const decision = council(realm, kind)?.decisions[pressure];
  if (decision) {
    const [, clue, success, mistake] = decision;
    return { answer: original.answer, clue, success, mistake };
  }
  const [clue, success, mistake] = cases[kind][pressure]!;
  return { answer: original.answer, clue, success, mistake };
}

export function dutyEnd(realm: number, month: number, kind: DutyKind) {
  if (realm) return council(realm, kind)?.end ?? service[kind].end;
  const line = dutyCompletions[kind];
  return month < firstRosterEnds ? line : line.replace("温蘅", "掌药人").replace("季衡", "守门弟子");
}

const records = [...Object.values(service), ...Object.values(goldenService), ...Object.values(nascentService)];
export const serviceOpenings: readonly string[] = records.map(d => d.opening);
export const serviceEndings = records.map(d => d.end);
