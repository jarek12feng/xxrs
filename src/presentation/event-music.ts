export const battleScores = {
  "trade-moves": "松风对擂 · 登台",
  "last-banner": "一旗未落 · 终场",
  "crossing-blades": "短兵相接 · 交锋",
  "iron-pass": "孤关急鼓 · 险战",
  "sky-weight": "青霆洗身 · 第一劫",
  "split-echo": "紫电照神 · 第二劫",
  "heavens-close": "合劫归一 · 第三劫",
} as const;

export const revealScores = {
  "first-orbit": "一息周天 · 初破境",
  "top-of-the-roll": "金榜题名 · 夺魁",
  "honoured-guests": "鸣钟迎客 · 元婴观礼",
  "shared-tea": "一盏清茶 · 旧识简礼",
} as const;

export const storyLoops = {
  "herb-lamplight": "灯下辨青痕 · 山门药庐",
  "bell-trail": "雾里三声 · 循铃寻人",
  "basket-home": "药篓下山 · 救人归途",
  "last-manuscript": "未竟手稿 · 灯下授卷",
  "sky-reply": "一舟归来 · 人间回信",
  "ferry-letter": "墨未干 · 渡口托信",
  "crooked-stroke": "末笔向右 · 灯下家书",
  "winter-tea": "添一炉炭 · 雪夜来访",
  "green-stone": "解缆 · 青石之约",
  "mist-letter": "雾中来信 · 封泥",
  "mist-station": "雾中来信 · 废驿",
  "mist-lamp": "雾中来信 · 灯下旧册",
  "long-reunion": "故人来 · 久别重逢",
} as const;

export const storyFilms = {
  "cinema-coming-of-age": "一溪春秋 · 十八岁",
  "cinema-stay": "灯火在山下 · 留界",
  "cinema-teach": "朱痕入卷 · 传法",
  "cinema-vow-su": "江灯相依 · 苏婉宁",
  "cinema-farewell-su": "一程山水 · 各赴前程",
  "cinema-return": "老根新枝 · 药乡",
} as const;

export const eventScores = {
  ...storyLoops,
  "cart-bells": "车铃初响 · 装行",
  "empty-yard": "空檐候信 · 在途",
  "homeward-cart": "药香归巷 · 回坊",
  "one-brush": "独量潮痕 · 古渡归舟",
  "two-brushes": "一纸双痕 · 古渡添图",
  ...battleScores,
  ...revealScores,
  "terrace-call": "列席听钟 · 候场",
  "hollow-stone": "石中回响 · 初探",
  "sealed-depths": "暗潮将至 · 深入险地",
} as const;
