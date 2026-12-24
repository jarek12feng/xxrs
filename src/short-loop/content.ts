import { firstBend } from "./cart-bend";
import type { ResourceAmounts } from "../economy";
import type { State } from "../world";
import { combatArts, tacticalEffects } from "../combat";
import { techniqueCombatProfile, type Technique } from "../techniques";

/** Where a loop can be picked up and worked. Rules stay generic; only this table knows geography. */
// Keep the map tutorial available to an older save that has yet to reach the pass.
export const acceptsMarketJobs = (s: State) => !s.realm || !s.adventure.road.map;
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
  technique?: Technique;
  line: string;
  failure?: string;
  lesson?: NonNullable<ReturnType<typeof firstBend>>["lesson"];
}
export interface LoopStep {
  prompt: string;
  bend?: boolean;
  options: LoopOption[];
}
export function loopStepOptions(s: State, step: LoopStep): LoopOption[] {
  if (step.bend) {
    const option = firstBend(s);
    return option ? [option, ...step.options] : step.options;
  }
  const { main, mainActive } = techniqueCombatProfile(s);
  return step.options.filter(option => !option.technique ||
    (mainActive && main === option.technique && s.journey.known.includes(option.technique)));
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
            line: "你照后页的用量誊过，那张同日原签还压在木尺下。",
            failure: "账房将同日原签压在药单旁。两页的收药人对得上，原签上的剂量是三钱，你却按后页另填了一个数。",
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
            failure: "账房把水浸残页与邻页摊开，点过两处不同的署名。你补上的那一行，找不到这位病人的原签。",
          },
        ],
      },
    ],
    reward: stone(6),
    bonus: { study: 1 },
    cooldown: 0,
    failedAt: 5,
    failed: "账房收回药单，扣下了工钱签。",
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
      "郁青的伤药挤在渡口最后一辆车上。先接它下坡，再过窄弯。工钱可留作过关盘缠；车把式也认得青嶂关的刻线。",
    use: "车把式指着轮辙：“去年翻车就在那道弯。随我走，我教你认背风的记号，到了青嶂关也用得着。”",
    requires: (s) => s.adventure.road.commission && !s.adventure.road.map,
    retired: (s) => s.adventure.road.map,
    locked: "先接下郁青备药的委托",
    acceptMonths: 0,
    steps: [
      {
        prompt: "湿坡上，断木卡住车轮。药车每滑一寸，篓子就往崖边倒一点。",
        options: [
          {
            id: "cart:spring",
            label: `使${combatArts.springBind.name}，缚住车轮`,
            technique: "spring",
            hint: "当场稳车 · 不耗月 · 不增压力",
            months: 0,
            cost: { herbs: tacticalEffects.spring.herbs },
            line: "你捏碎一株灵草，青藤缠紧车轮。车把式拔出断木，把将倒的药篓重新压回车板。",
          },
          {
            id: "cart:blade",
            label: `使${combatArts.swordRush.name}，挑出断木`,
            technique: "blade",
            hint: "跃进车辙 · 不耗月 · 压力 +1",
            months: 0,
            strain: 1,
            line: "你抢进车辙，第一剑挑开断木，第二剑将它拨向山壁。车轮回到原辙，车把式按住药篓，把它拉回车板。",
          },
          {
            id: "cart:breath",
            label: `先稳住身形，再用${combatArts.qiWave.name}削开断木`,
            technique: "breath",
            hint: "近轮蓄息 · 不耗月 · 压力 +1",
            months: 0,
            strain: 1,
            line: "你把呼吸压稳，送出一道气刃。断木从贴着轮沿的地方裂开，车把式趁势回拉车头，那篓药也跟着落回车板。",
          },
          {
            id: "cart:ropes",
            label: "打楔稳车，留下检修车队",
            hint: "当场止滑 · 逐车换绳验轴一月",
            months: 1,
            line: "一楔钉下，车轮停在崖边。车把式卸下药篓，朝后队挥了挥手。往后一个月，你跟他把这一队的旧绳和裂轴逐辆换过。",
          },
          {
            id: "cart:rush",
            label: "让车把式接手，催后车下坡",
            hint: "省一月 · 压力 +2",
            months: 0,
            cost: stone(1),
            strain: 2,
            line: "车把式手还在拽侧绳，你已经招呼后车下坡。几辆车借坡势冲下，药篓撞出闷响。",
          },
        ],
      },
      {
        bend: true,
        prompt: "窄弯只容一辆车。头车已勒住，后队还排到山口。外侧草梢伏低时，三道短线旁的砂砾纹丝不动。车把式等你喊放行。",
        options: [
          {
            id: "cart:wait",
            label: "等外侧草梢伏低，领车沿刻线过弯",
            hint: "驻守逐批放行 · 一月",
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
