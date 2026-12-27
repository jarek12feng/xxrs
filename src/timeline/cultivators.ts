// World dates, in years since the first ferry. An advancement must happen
// before the previous lifetime runs out. It never restarts the age clock.
const limits = [100, 200, 500, 1000] as const;
type Step = readonly [year: number, realm: 0 | 1 | 2 | 3, record: string];
function path(initialAge: number, ...steps: Step[]) {
  if (
    !steps.length ||
    initialAge + steps[0]![0] < 0 ||
    initialAge + steps[0]![0] >= limits[steps[0]![1]]
  )
    throw Error("修行起年有误");
  let last: Step | undefined;
  for (const step of steps) {
    if (
      last &&
      (step[0] <= last[0] ||
        step[1] < last[1] ||
        step[1] > last[1] + 1 ||
        initialAge + step[0] >= limits[last[1]])
    )
      throw Error("修行年表越过寿限");
    last = step;
  }
  return { initialAge, steps, end: (limits[last![1]] - initialAge) * 12 };
}
export const chairYear = 350;
const rulerYear = 120;
export const lives = {
  gu: path(
    41,
    [0, 1, "顾沧遥在古渡打下第一根堤桩，桩心有他筑基时留下的掌印。"],
    [46, 2, "连守十九场大潮，他借回流凝丹。堤内的水退了，掌下还响着潮声。"],
    [172, 2, "他试过一次碎丹。旧堤崩了三丈，捡回来的碎桩还摆在岸上。"],
    [231, 3, "新堤合龙那夜，他撤去护身水甲。三股回潮穿胸而过，元婴破浪出水。"],
  ),
  frost: path(
    32,
    [0, 1, "纪闻霜在冰湖底下结了道基，剑一出鞘，湖底便有两道影子。"],
    [62, 2, "斩断冰下第二道剑影，凝成金丹。"],
    [193, 2, "她带着残卷走遍雪岭，在背风处种下十二畦药苗。"],
    [259, 3, "雪岭开春，十二畦药苗同时破土。她以霜华护住初生的元婴。"],
  ),
  // 问苓比主角晚一代，离乡十二年后出生，十四岁开始学阵。
  ye: path(
    -12,
    [26, 0, "叶问苓入衡璇院，替师父在潮图上补漏刻。"],
    [42, 1, "她把十二支潮尺连成一阵，潮平时筑成道基。"],
    [75, 2, "阵盘上滴下第一百滴露水，百川倒转，叶问苓结丹。"],
    [286, 2, "她借倒潮阵凝婴。阵心少了一道支流，丹火熄在最后一刻。"],
    [chairYear, 2, "她把归舟议席的阵盘交给弟子，独自回古渡重测暗流。"],
  ),
  shen: path(
    360,
    [0, 2, "沈渡虚接过界闸总簿。簿上第一笔渡钱，已是六百年前的旧账。"],
    [87, 3, "他在界闸下撑了十日，五桩共鸣，元婴托起闸门。"],
    [407, 3, "他试着破界，界门只开了一线。石桩从此多了一道与他同声的印灵。"],
  ),
  sang: path(
    19,
    [0, 0, "桑月入夜仍在抄帖，纸背密密麻麻，尽是练指力的墨点。"],
    [42, 1, "她以指作笔，一气写尽三千篆，筑基。试笔的纸上，第一行墨还没干。"],
    [73, 1, "桑月学会隔纸辨出印泥的深浅。她在废帖堆里挑出了七张同样的错印。"],
  ),
  qin: path(46,
    [0, 1, "秦照晚在坊市开炉，右手虎口有道旧火痕。"],
    [57, 2, "淬刀百次，听雪出炉，金丹初成。"],
    [176, 3, "她以一炉星铁重铸听雪，刀鸣声中元婴离体。"]),
  qinScar: path(46,
    [0, 1, "秦照晚在坊市开炉。"],
    [57, 2, "听雪出炉，金丹初成。"]),
  xiao: path(
    58,
    [0, 1, "俞枭拜在渡口刀师门下，以逆水刀筑基。"],
    [78, 2, "他用刀截住三叠潮，浪落时金丹已成。刀背上留着三道白线。"],
    [311, 2, "他闭关凝婴，刀脉反噬，只好把一缕刀意封进铜印。"],
  ),
  qiao: path(
    96,
    [0, 1, "乔砚在印坊修篆，十指都磨出了铜绿。"],
    [88, 2, "他取七炉铜汁合铸母印，引七火入丹田，结成金丹。"],
    [
      310,
      2,
      "乔砚借三峰地火凝婴，火尽而婴未成。母印上却多出一道能自行结阵的神念。",
    ],
  ),
  wen: path(
    100,
    [0, 1, "筑基后期。温蘅用银针引寒毒出脉，针尖常年结霜。"],
    [60, 1, "交了教席。她封炉入定，把三十年试过的火候一张张贴在炉边。"],
    [
      64,
      2,
      "寒气沿着针孔倒卷入炉，九针熔成一线。温蘅结丹，右手落下一道针形灼痕。",
    ],
    [181, 2, "她把当年熔针的火候减了两成，第一次替人拔净经脉里的寒毒。"],
    [302, 2, "闭关凝婴，出关时丹上只剩一道裂纹。她收起炉火，重抄了一遍针谱。"],
  ),
  ji: path(
    85,
    [0, 1, "季衡在雪线筑基，剑鞘里塞着一截断绳。"],
    [60, 1, "交出主门令后，他独上雪脊练剑。"],
    [84, 1, "冲关时剑罡震裂丹田。他用余下的剑气，在山道上刻出一行回身的脚印。"],
  ),
  yu: path(
    17,
    [0, 0, "郁青拿药篓试水，每涨一寸，便在竹柄上划一刀。"],
    [36, 1, "逆潮练息十七年。那夜水没过桥头，他在水底换过第一口真息，筑基。"],
    [99, 1, "他教徒弟量两回水，涨潮用尺头，落潮用尺尾。"],
    [rulerYear, 1, "渡尺传到了徒弟手里。郁青往上游去，寻三江合流的水眼。"],
    [135, 1, "三江水眼里，丹气聚了又散。他在石壁上刻下行气走岔的三处。"],
  ),
  wan: path(
    24,
    [0, 0, "郁晚舟随队行医，夜里借熬药的炉火吐纳。"],
    [30, 1, "她在废驿守了九年药炉，筑基那天，药汤头一回整夜没沸。"],
    [110, 1, "第一次试着凝丹，真火灼伤右手。往后的药方换了左手写。"],
    [rulerYear, 1, "郁晚舟把炉钥交给小徒，带着半册手方回山养伤。"],
  ),
  lu: path(
    18,
    [0, 0, "渡口旧剑上刻了三道深痕。他每练满一千遍，便添一道。"],
    [42, 0, "他在灯塔下练听潮剑，整整七年没拔剑，只练收势。"],
    [74, 0, "他把练剑的石墩留在渡口，下一班船工也开始在上头刻痕。"],
  ),
  luFoundation: path(
    18,
    [0, 1, "青石遗府分丹后，他在家门前的渡口筑成道基。"],
    [68, 1, "他把听潮剑拆成十二式，传给守灯的徒弟。"],
    [127, 1, "陆迟冲击金丹，丹纹散在第三道潮声里。旧剑从此短了半寸。"],
    [159, 1, "陆迟把断剑磨成了裁信刀。末页只写了四个字，「别等满潮」。"],
  ),
};
export type Life = (typeof lives)[keyof typeof lives];
export function lifeAt(
  life: Life,
  month: number,
  death?: { month: number; cause: string },
) {
  if (death && death.month <= month && death.month < life.end)
    month = death.month;
  else death = undefined;

  const age = life.initialAge + Math.floor(Math.min(month, life.end) / 12);
  const past = life.steps.filter((step) => step[0] * 12 <= month);
  if (!past.length)
    return {
      gone: false,
      stage: "未入道",
      age: Math.max(0, age),
      record: "",
      history: [] as string[],
      label: "尚无修行记录",
    };
  const [, realm, record] = past.at(-1)!;
  const gone = !!death || month >= life.end;
  const stage = ["炼气", "筑基", "金丹", "元婴"][realm]!;
  return {
    gone,
    stage,
    age,
    record,
    history: past.map(([y, , text]) =>
      y === 0 ? text : life.initialAge + y + "岁 · " + text,
    ),
    label: death
      ? stage + " · " + death.cause + " · 终年" + age + "岁"
      : gone
        ? stage + " · 寿终于" + limits[realm] + "岁"
        : stage + " · " + age + "岁",
  };
}
type Lu = { story: { luchi: string }; month: number };
export const luLife = (s: Lu) =>
  s.story.luchi === "foundation" ? lives.luFoundation : lives.lu;
export const luPresent = (s: Lu) => s.month < luLife(s).end;
export const rulerHandover = rulerYear * 12;
export const yuArchive = (s: { month: number }) => s.month >= rulerHandover;
