import type { Move } from "../expedition/content";
export const NOTICE_MONTHS = { foundation: 120, golden: 600 } as const;
export const xuContestInvitation = "药队几个新来的问我，下趟能不能领头。我还没敢应。十年后的内比，你若也来，咱们试试手？";
export const contestFoes = [
  {
    name: "许砚舟",
    greeting: "药队的人把背后交给我。我想试试，真有人来时，我这双掌能不能拦住。",
    art: "/art/sect-contest/xu-yanzhou-v1.webp",
    opening: "从前押药，我总走在队尾。下趟想领队，今日先请你试试我的掌力。",
    hp: 108,
    attack: 18,
    pattern: ["guard", "strike", "discern"] as Move[],
    tells: [
      "沉肩推掌，厚重掌风迎面压来。",
      "掌势已尽，侧身露出空当。",
      "他借石台尘影换步，脚步与身影错开。",
    ],
    misses: [
      "许砚舟沉下的肩还在往前送，掌风直撞你胸口。",
      "你眼前那处空当只露了半息，许砚舟已侧身把掌收回。",
      "尘里的身影散了，许砚舟的鞋底在另一侧擦响，掌已到了肋边。",
    ],
    after: "许砚舟记下你的应对：“往后护送远路，也许能同行。”",
  },
  {
    name: "温序",
    greeting: "我熬药总怕火断。上台也是，上一口气还没收好，下一招就要来了。",
    art: "/art/sect-contest/wen-xu-v1.webp",
    opening: "我换了个回气的法子。独自打坐倒是顺当，就看接你一招会不会乱。",
    hp: 136,
    attack: 20,
    pattern: ["discern", "strike", "guard"] as Move[],
    tells: [
      "两股灵流交错，一明一暗。",
      "回气尚未接续，身侧露出空隙。",
      "灵流合拢护住周身，近身处传来反震。",
    ],
    misses: [
      "明处的灵流先散开，暗处那股从交错处钻出，擦过你手腕。",
      "温序胸前那口气已经接续，方才侧身露的空隙随即合上。",
      "两股灵流在温序身前合拢，回劲贴着你的手腕弹回来。",
    ],
    after: "温序把你刚才的换招画在掌心：“原来这口气还能这样接。我回去再试试。”",
  },
  {
    name: "沈砺",
    greeting: "我打算下山访剑。临走前，想请你看看我这第三剑收得怎么样。",
    art: "/art/sect-contest/shen-li-v1.webp",
    opening: "过几日我就下山访剑。你若瞧见我哪一剑收得慢，只管刺过来。",
    hp: 150,
    attack: 23,
    pattern: ["guard", "discern", "strike"] as Move[],
    tells: [
      "剑势连成一线，正面来路被剑锋封住。",
      "剑影偏向左侧，落脚却在右边。",
      "第三剑收得太急，护身出现间隙。",
    ],
    misses: [
      "前一剑刚擦过衣襟，后一剑已沿着同一道剑痕逼到胸前。",
      "左边的剑影先淡了，右边的鞋底碾住砂石，实剑跟着到了。",
      "沈砺回手把第三剑横了过来，方才剑下露着的半尺空当已经合上。",
    ],
    after: "沈砺收剑一礼：“山外再见时，我们再试一场。”",
  },
] as const;
export const contestRank = (wins: number) =>
  ["切磋记名", "初露锋芒", "同门优胜", "本届魁首"][wins]!;
