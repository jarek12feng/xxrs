import type { ResourceAmounts } from "../economy";
import type { State } from "../world";

/** Where a loop can be picked up and worked. Rules stay generic; only this table knows geography. */
export type LoopPlace = "market";
export const loopPlaces: Record<LoopPlace, (s: Pick<State, "adventure">) => boolean> = {
  market: (s) => s.adventure.road.stage === "market",
};
export const placeNames: Record<LoopPlace, string> = { market: "坊市" };

export interface LoopOption {
  id: string;
  label: string;
  /** Cost and risk stay visible before the player commits. */
  hint: string;
  months: number;
  cost?: ResourceAmounts;
  strain?: number;
  line: string;
}
export interface LoopStep {
  prompt: string;
  options: LoopOption[];
}
export interface LoopDef {
  id: string;
  place: LoopPlace;
  title: string;
  brief: string;
  /** 这单补的是眼下哪一道门：过关灵石、山行补给还是心得门槛。 */
  use: string;
  /** 剧情锁：活计只在主线的某个阶段派得出来。 */
  requires?: (s: State) => boolean;
  locked?: string;
  /** 剧情用途结束后整桩收起；与尚未满足的 locked 区分，避免给出过期理由。 */
  retired?: (s: State) => boolean;
  acceptMonths: number;
  acceptCost?: ResourceAmounts;
  steps: LoopStep[];
  reward: ResourceAmounts;
  /** 修行类收获不进资源账：心得仍受原有的四点上限。 */
  bonus?: { study?: number };
  /** 体力活失手会带伤，账房或分拣失手只扣工钱。 */
  injuryOnFail?: boolean;
  cooldown: number;
  /** 差事做坏的门槛：压力到这个数就交不出活，报酬为零。 */
  failedAt: number;
  failed: string;
  done: string;
}

const stone = (n: number): ResourceAmounts => ({ stones: n });

export const loopDefs: LoopDef[] = [
  {
    id: "ledger",
    place: "market",
    title: "代校药单",
    brief:
      "兴和堂的账房把一叠药单交给你，说今日就要誊清；错一处，抓药的人就要吃错药。",
    use: "小周天贯通、散修识路与内门受录都卡在心得二；点校药单能长一分心得。",
    acceptMonths: 0,
    steps: [
      {
        prompt: "第三页的“桂枝八钱”与夹在其中的原签不一致，收药人和日期却能对上。",
        options: [
          {
            id: "ledger:source",
            label: "对照原签，改正并留下校记",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你按同日原签改正钱数，并在页边留下校记。",
          },
          {
            id: "ledger:guess",
            label: "按前后文推断，直接誊清",
            hint: "省一月 · 压力 +2",
            months: 0,
            cost: stone(1),
            strain: 2,
            line: "你照后页的用量推断补上，账房看不出改过，却也无法复核。",
          },
        ],
      },
      {
        prompt: "末页整行被水浸去，原签也已丢失，相邻几页是别人的处方。",
        options: [
          {
            id: "ledger:omit",
            label: "留出缺文，注明待查",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你留白一行，写明缺文待查，把不能证明的事交回堂里。",
          },
          {
            id: "ledger:fill",
            label: "照常见方补上，莫让人空等",
            hint: "省一月 · 压力 +3",
            months: 0,
            cost: stone(1),
            strain: 3,
            line: "你补上一个常见的方子，纸面齐整了，药却未必对症。",
          },
        ],
      },
    ],
    reward: stone(6),
    bonus: { study: 1 },
    cooldown: 0,
    failedAt: 5,
    failed: "账房复核时看出两处对不上，只结给你半吊钱，这单不再让你碰。",
    done: "药单誊清交回兴和堂，账房按页点过，把工钱推到你面前。这一叠校下来，你对药性字句又熟了一层。心得 +1。",
  },
  {
    id: "sort",
    place: "market",
    title: "分拣潮药",
    brief: "药铺后院的潮药混了水汽，须趁天晴分拣晾开；分错一批，整筐都要折价。",
    use: "山口的一份山行补给要四份灵草，分拣所得正好换得出一包。",
    acceptMonths: 0,
    steps: [
      {
        prompt: "成筐的药叶一半发潮，一半还干着，日头已过正午。",
        options: [
          {
            id: "sort:apart",
            label: "先分干湿，再分筐摊开",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你把干叶与潮叶分开，各占一席，日头落前都摊开了。",
          },
          {
            id: "sort:rush",
            label: "整筐摊开，等日头晒透",
            hint: "省一月 · 压力 +2",
            months: 0,
            cost: stone(1),
            strain: 2,
            line: "你整筐摊开，省下分拣的工夫，干叶也被晒得发脆。",
          },
        ],
      },
      {
        prompt: "摊到傍晚，墙角一小堆叶心泛黑，闻着有霉气。",
        options: [
          {
            id: "sort:pick",
            label: "挑出霉叶，单独记数",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你挑出霉叶另记一数，药铺按实数收了其余。",
          },
          {
            id: "sort:hide",
            label: "混进好叶里充数",
            hint: "省一月 · 压力 +3",
            months: 0,
            cost: stone(1),
            strain: 3,
            line: "霉叶混进好叶，份量看着足了，味儿瞒不过行家。",
          },
        ],
      },
    ],
    reward: { herbs: 4, stones: 2 },
    cooldown: 0,
    failedAt: 5,
    failed: "掌柜翻筐闻出霉气，扣下工钱让你把叶子退回去。",
    done: "潮药分拣入库，药铺按筐折价，把四份灵草并两枚灵石算作你的工钱。",
  },
  {
    id: "cart",
    place: "market",
    title: "护车到渡口",
    brief:
      "一辆药车要出坊市去渡口，路上有段石坡，车把式一个人压不住。车上还捎着郁青藏起的一只竹筒。",
    use: "护车到渡口能挣一份盘缠，并取回引路签；伤药仍要交四株灵草或凭神识与心得辨出毒叶。",
    requires: (s) => s.adventure.road.commission && !s.adventure.road.map,
    retired: (s) => s.adventure.road.map,
    locked: "先接下郁青备药的委托",
    acceptMonths: 0,
    steps: [
      {
        prompt: "车上药篓堆得高，出坊市不远就是一段下坡碎石路。",
        options: [
          {
            id: "cart:ropes",
            label: "先加固绳索，再慢慢下坡",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你重新收紧绳结，车轮一寸寸碾下石坡。",
          },
          {
            id: "cart:rush",
            label: "趁天色还早，一口气推下去",
            hint: "省一月 · 压力 +2",
            months: 0,
            cost: stone(1),
            strain: 2,
            line: "车借着坡势冲下去，人跟着跑，药篓在车里撞出闷响。",
          },
        ],
      },
      {
        prompt: "半路起了风，前头一辆牛车横在窄道中间。",
        options: [
          {
            id: "cart:wait",
            label: "等牛车让开，再走窄道",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你等牛车挪开，才把药车缓缓推过窄道。",
          },
          {
            id: "cart:squeeze",
            label: "贴边挤过去",
            hint: "省一月 · 压力 +3",
            months: 0,
            cost: stone(1),
            strain: 3,
            line: "车沿贴着山坡挤过去，车板擦出一串白痕。",
          },
        ],
      },
    ],
    reward: stone(10),
    injuryOnFail: true,
    cooldown: 0,
    failedAt: 5,
    failed: "药车在窄道上散了架，车把式扣下工钱，只叫你帮着收拾。你被车辕扫了一下。",
    done: "药车安抵渡口，车把式验过篓架，按约定付了工钱，又从渡口管事手里接过一片竹签塞给你：“山口盘问，就亮这个。”",
  },
];

export const loopDef = (id: string) => loopDefs.find((d) => d.id === id);
export const loopIds = loopDefs.map((d) => d.id);
