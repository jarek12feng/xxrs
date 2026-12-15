import type { State } from "./chapter";

// Projection only: presentation never changes the story or its random seed.
export function luchiView(
  s: Omit<State, "version"> & {
    journey?: { maps: { sea: number; peak: number }; encounters?: { sea: { aid: string } | null } };
    adventure?: {
      step: string;
      mist: { stage: string; partner: string; settled: boolean };
    };
  },
) {
  const kind = s.pending?.kind;
  const m = s.adventure?.mist;
  const together =
    m?.partner === "luchi" && !["dormant", "letter"].includes(m.stage);
  const metOnRoad = s.adventure?.step === "done";
  const portrait =
    s.story.luchi === "foundation"
      ? "foundation"
      : kind === "meeting" || kind === "crossing"
        ? "injured"
        : s.memories.confided || kind === "visit"
          ? "relieved"
          : "base";
  // EventScene supplies the actor separately. Use unoccupied locations here.
  const scene = s.story.luchi === "distant" || !kind ? null : {
    meeting: "/art/initiation/herb-ferry-arrival.webp",
    letter: "/art/scene2d/apothecary-floor-v1.png",
    visit: "/art/scene2d/apothecary-floor-v1.png",
    departure: "/art/scene2d/ferry.png",
    crossing: "/art/world-story/qi/stone-ravine-vault.webp",
    relic: "/art/qi-progression/qingshi-inner-platform.webp",
  }[kind];
  const whereabouts =
    kind === "meeting"
      ? metOnRoad
        ? "听松渡口 · 营救之后再会"
        : "听松山下 · 渡口初逢"
      : kind === "letter" || kind === "visit"
        ? "听松山居 · 与你相叙"
        : s.story.luchi === "stranger"
          ? "听松山下 · 渡口未逢"
          : s.story.luchi === "foundation"
            ? s.realm
              ? "听松山 · 出关相叙后整理行装"
              : "听松山 · 守在你的洞府外"
            : s.story.luchi === "distant"
              ? "山外 · 去向不明"
              : s.story.choice === "self"
                ? "归乡途中 · 陪母亲过冬"
                : s.story.stage === "crossing" || s.story.stage === "relic"
                  ? "青石遗府 · 与你同行"
                  : s.month >= 24
                    ? "渡口 · 准备青石之约"
                    : "山下集市 · 为赴约奔走";
  const delivered = s.journey?.maps.sea === 3;
  const known = delivered
    ? "父亲的亲笔来信已经送到陆家。他仍在雾海守着引航阵，母亲已让陆迟铺纸写回信。"
    : s.memories.confided
      ? "父亲进山采药后失踪。母亲还在渡口点灯。陆迟说，他要往雾岭深处找一趟。"
      : s.story.stage === "unmet"
        ? "你还不知道渡口那名散修的故事。"
        : "寡言，记人恩情。旧剑上有三道刻痕，他从不肯换。";
  const quote =
    s.story.luchi === "stranger"
      ? kind === "meeting" && metOnRoad
        ? "“上次一起救人，没顾上问。你下回过渡口，能替我捎封信么？”"
        : "渡口有人倚剑而坐，似乎在等一封回信。"
      : s.story.luchi === "foundation"
        ? s.realm
          ? "“你也筑基了。好。往后山外见。”"
          : "“这回，你安心闭关。我在门外。”"
        : s.story.luchi === "distant"
          ? "渡口旧约已经错过，他的去向只剩山下传来的消息。"
          : s.story.choice === "self"
            ? "“我先回家。等你出关，替我去山里看一眼。”"
            : kind === "visit"
              ? "“上回是你帮我。这次，换我。”"
              : s.memories.confided
                ? "“我想找到父亲。我娘还在等他。”"
                : "“约期开府之时，我在渡口等你。”";
  return {
    portrait: "/characters/luchi-" + portrait + ".png",
    scene,
    whereabouts: delivered
      ? "故乡 · 与母亲读父亲的来信"
      : together
        ? m?.stage === "home"
          ? "山下坊市 · 与你整理归途记录"
          : "雾海归路 · 与你同行"
        : whereabouts,
    known,
    quote: delivered
      ? s.journey?.encounters?.sea?.aid === "luchi"
        ? "“我爹把信塞给我时，灯油都沾在纸边上了。我娘说留着，别擦。”"
        : "“这封信我替娘回。写到家门那句，她叫我把字写大些。”"
      : together
        ? "“还没查完。我陪你。”"
        : s.journey?.maps.peak === 3
          ? "“海那么大，好在如今知道该往哪一盏灯去找了。”"
          : quote,
  };
}
