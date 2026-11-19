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
      "兴和堂请你驻场整理积存药单，逐批与原签核对，再交账房复查。两段各需一月；赶工可以省月，却要垫付抄录费用并承担差错。",
    use: "点校药单可积累心得，用于行功、识路或向师门求教。",
    acceptMonths: 0,
    steps: [
      {
        prompt: "首批药单已有一处“桂枝八钱”与原签不一致，收药人和日期却能对上；余下几箱也须逐批复核。",
        options: [
          {
            id: "ledger:source",
            label: "对照原签，改正并留下校记",
            hint: "稳妥 · 一月",
            months: 1,
            line: "这一月，你逐批核对原签，改正钱数，并在页边留下校记。",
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
        prompt: "待归档的第二批有不少水浸残页，原签也有缺失；其中一页整行浸去，相邻几页是别人的处方。",
        options: [
          {
            id: "ledger:omit",
            label: "留出缺文，注明待查",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你用一月整理残页与待查目录，缺文留白，把不能证明的事交回堂里。",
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
    failed: "账房复核时看出两处对不上，收回这批药单另请人校正：“这批不结工钱。下次接新单，先把原签对清楚。”",
    done: "药单誊清交回兴和堂，账房按页点过，把工钱推到你面前。",
  },
  {
    id: "sort",
    place: "market",
    title: "分拣潮药",
    brief: "药铺请你承接两批潮药的分拣、翻晒与入库复检，每批照看一月。赶工可省月，但要垫付费用，也更容易损药。",
    use: "掌柜分你四株好草，可以交给郁青配伤药，也可以留着温养灵器。",
    acceptMonths: 0,
    steps: [
      {
        prompt: "首批药叶干湿混杂，后续还有数车送来。你要定下这一批的分拣与翻晒办法。",
        options: [
          {
            id: "sort:apart",
            label: "先分干湿，再分筐摊开",
            hint: "稳妥 · 一月",
            months: 1,
            line: "这一月，你逐筐分开干湿药叶，随天气翻晒照看，直到首批药材可以收拢。",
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
        prompt: "入库复检时，有几筐叶心泛黑，闻着有霉气；第二批也要逐筐查验，不能只看表层。",
        options: [
          {
            id: "sort:pick",
            label: "挑出霉叶，单独记数",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你用一月逐批挑出霉叶、复晒并登记损耗，药铺按实数收了其余。",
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
      "药队雇你分两段护送往返药车，每段驻守一月，负责验绳、接车与窄道引行。末车还捎着郁青的一只竹筒；赶工交接能省月，也会增加护运风险。",
    use: "车把式指着轮辙：“去年翻车就在那道弯。随我走，我教你认背风的记号，到了青嶂关也用得着。”",
    requires: (s) => s.adventure.road.commission && !s.adventure.road.map,
    retired: (s) => s.adventure.road.map,
    locked: "先接下郁青备药的委托",
    acceptMonths: 0,
    steps: [
      {
        prompt: "首段要照看接连出坊的药车。药篓堆得高，下坡碎石路已有松绳的车。",
        options: [
          {
            id: "cart:ropes",
            label: "逐车验绳，驻守坡道接运",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你驻守坡道一月，逐车收紧绳结、引导下坡，首段药车陆续送过。",
          },
          {
            id: "cart:rush",
            label: "赶工交接，让车队自行下坡",
            hint: "省一月 · 压力 +2",
            months: 0,
            cost: stone(1),
            strain: 2,
            line: "你赶着交接，未逐车验绳；几辆车借坡势冲下，药篓撞出闷响。",
          },
        ],
      },
      {
        prompt: "到了翻车的窄弯，外侧草梢倒伏，内侧石上有三道短线。两辆牛车迎面而来，你打算怎么放行？",
        options: [
          {
            id: "cart:wait",
            label: "驻守窄道，逐批安排错车",
            hint: "稳妥 · 一月",
            months: 1,
            line: "你驻守窄道一月，等外侧草梢压低，便领车队沿三道刻线贴内弯过。",
          },
          {
            id: "cart:squeeze",
            label: "赶工交接，令车队贴边通行",
            hint: "省一月 · 压力 +3",
            months: 0,
            cost: stone(1),
            strain: 3,
            line: "你匆匆交接，车队贴坡挤行，几辆药车的车板都擦出了白痕。",
          },
        ],
      },
    ],
    reward: stone(10),
    injuryOnFail: true,
    cooldown: 0,
    failedAt: 5,
    failed: "药车在窄道上散了架，车把式扣下工钱，只叫你帮着收拾。你被车辕扫了一下。",
    done: "这批药车安抵渡口，车把式验过篓架，按约定付了工钱，又从渡口管事手里接过一片竹签塞给你：“拿好。山口也有三道短线，风压倒外侧的草，就沿内弯走。”",
  },
];

export const loopDef = (id: string) => loopDefs.find((d) => d.id === id);
export const loopIds = loopDefs.map((d) => d.id);
