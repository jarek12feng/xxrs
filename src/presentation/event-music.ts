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

export const eventScores = {
  "ferry-letter": "墨未干 · 渡口再逢",
  "crooked-stroke": "末笔向右 · 灯下家书",
  "winter-tea": "添一炉炭 · 雪夜来访",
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
