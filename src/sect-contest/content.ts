import type { Move } from "../expedition/content";
export const NOTICE_MONTHS = { foundation: 120, golden: 600 } as const;
export const xuContestInvitation = "药队那几个小的问我，下趟能不能领头。嗐，他们一块儿挤上来我都拦不住，哪敢应啊。十年后内比，来跟我搭把手吧？";
export const contestFoes = [
  {
    name: "许砚舟",
    greeting: "我在队尾押了这么久，头一回有人喊我领队。你说我要是让人从眼皮底下闯过去，后头那帮小的怎么办？",
    art: "/art/sect-contest/xu-yanzhou-v1.webp",
    opening: "你就当药车在我身后。尽管往里闯，别怕撞疼我！",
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
    after: "许砚舟记下你的应对：“下趟押药跟咱们一道走吧？有你在，我也敢领头了。”",
  },
  {
    name: "温序",
    greeting: "等一等，我数岔了……怪了，守着药炉能一口气数到百，怎么一上台就乱呢？",
    art: "/art/sect-contest/wen-xu-v1.webp",
    opening: "好啦。你出招吧，我试试能不能趁这会儿回口气。",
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
    after: "温序把你刚才的换招画在掌心：“啊，原来在这儿就能换气！劳驾，容我再比画一遍。”",
  },
  {
    name: "沈砺",
    greeting: "我的第三剑明明刺中了，收剑时却总挨一下。下山访剑前，想请你挑挑毛病。",
    art: "/art/sect-contest/shen-li-v1.webp",
    opening: "看准了就刺。你要让着我，我可白来一趟了。",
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
    after: "沈砺收剑一礼：“山外碰见了，还请赐剑。”",
  },
] as const;
export const contestRank = (wins: number) =>
  ["切磋记名", "初露锋芒", "同门优胜", "本届魁首"][wins]!;
