import { luPresent } from "./timeline/cultivators";
import type { State } from "./chapter";
import { firstRosterEnds } from "./timeline/first-roster";
import { luPostDeadline } from "./nascent-journey/people-history";

// Leaving the ferry establishes an introduction. The later pact and rescue are separate.
const firstJourney: Partial<Record<string, string>> = {
  apothecary: "听松山 · 山门药庐",
  forest: "听松山 · 雾林寻人",
  shrine: "听松山 · 山祠寻人",
  home: "听松山 · 药工已脱险",
  done: "听松山 · 渡口旧识",
};

export function luchiLetterRequest(step?: string) {
  if (step === "done") return "上次一起救人，走得匆忙，还没来得及谢你。下回过渡口，能托你捎封信么？";
  if (firstJourney[step ?? ""]) return "又见面了。下回过渡口，能托你捎封信么？";
  return "我叫陆迟。道友下回过渡口，能替我捎封信么？";
}

// Projection only: presentation never changes the story or its random seed.
export function luchiView(
  s: Omit<State, "version"> & {
    nascentJourney?: {people?: { postDeliveredAt?: number; luReply?: string }};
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
  const firstPlace = firstJourney[s.adventure?.step ?? ""];
  const history = s.story.luchi === "distant"
    ? s.story.choice === "self" ? "你们在渡口有过同行之约。后来各走一程，你独自取回了筑基丹。"
      : "你们原约好同探青石遗府，后来各走一程。"
    : s.story.choice === "gift" ? "青石遗府里，你把筑基丹让给了陆迟。三个月后，你们带着丹方一同归山。"
    : s.story.choice === "self" ? "青石遗府里，你留下了筑基丹。陆迟临行前托你打听父亲的消息。"
    : s.story.stage !== "unmet"
    ? `你们在渡口相识，约在第 ${s.story.deadline} 月会合。`
    : firstPlace
      ? "你们在渡口的药篓旁互通姓名，带着湿布一同上山找温蘅。"
      : "你们尚未相识。";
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
        : firstPlace ? "听松山下 · 渡口再会" : "听松山下 · 渡口初逢"
      : kind === "letter" || kind === "visit"
        ? "听松山居 · 与你相叙"
        : s.story.luchi === "stranger"
          ? firstPlace ?? "听松山下 · 渡口未逢"
          : s.story.luchi === "foundation"
            ? s.realm
              ? "听松山 · 旧日同道"
              : "听松山 · 已应下护法之约"
            : s.story.luchi === "distant"
              ? "山外 · 去向不明"
              : s.story.choice === "self"
                ? "故乡 · 探望母亲"
                : s.story.stage === "crossing" || s.story.stage === "relic"
                  ? "青石遗府 · 与你同行"
                  : s.month >= 24
                    ? "渡口 · 准备青石之约"
                    : "山下集市 · 为赴约奔走";
  const delivered = s.journey?.maps.sea === 3;
  const post = s.nascentJourney?.people;
  const deliveredAt = post?.postDeliveredAt;
  const alive = luPresent(s);
  if (!kind && deliveredAt !== undefined && deliveredAt <= s.month) {
    const deadline = luPostDeadline(deliveredAt);
    const present = alive && s.story.luchi !== "distant" && s.month <= deadline;
    const reply = post?.luReply;
    return {
      portrait: "/characters/luchi-" + portrait + ".png",
      scene,
      history,
      whereabouts: present ? s.month === deadline ? "古渡 · 陆迟当值末月" : "古渡 · 陆迟当值"
        : alive && s.story.luchi !== "distant" ? "故乡旧址 · 陆迟已交班" : "故乡旧址 · 陆家寄信簿",
      known: "陆家收过父亲的亲笔来信。写信那年，他还在雾海守着引航阵。" +
        (present ? `陆迟在古渡代收家信，值到第 ${deadline} 月。`
          : alive ? "古渡的回函如今由掌簿人代收。" : "陆迟已故，旧簿还留着他当年的笔迹。"),
      quote: present
        ? reply === "answered" ? "“这页回话我收好了。换班时，我把它捎回家。”"
          : reply === "closed" ? "“好，簿子先搁我这儿。你路上当心。”"
          : s.month === deadline ? "“我这班船就要开了。来，趁这会儿一起拆回函。”"
          : "“回函到了。等送走这班船，咱们一道拆。”"
        : reply === "answered" ? "掌簿人翻开陆家那一页。你托出去的回话还在。"
          : "陆家的回函压在旧簿里，转寄那一栏已经换了笔迹。",
    };
  }
  const old = !kind && s.month >= firstRosterEnds && (!luPresent(s) || !together || m?.settled);
  if (old && (firstPlace || s.story.stage !== "unmet" || delivered)) {
    return {
      portrait: "/characters/luchi-" + portrait + ".png",
      scene,
      history,
      whereabouts: delivered ? "故乡旧址 · 陆家寄信簿" :
        s.story.luchi === "distant" ? "渡口旧约 · 去向不明" : "旧渡口 · 当年留影",
      known: delivered ? "陆家收过父亲的亲笔来信。写信那年，他还在雾海守着引航阵。寄信簿上没写他何时归家。" :
        s.journey?.maps.sea === 2 ? "陆父当年留下的亲笔信已经取到，还得送回陆家。" :
        s.memories.confided ? "陆迟说起过，父亲进山采药后失踪。那时他母亲还在渡口点灯。" : "旧剑上那三道刻痕，你还认得。",
      quote: post?.luReply === "answered" ? "掌簿人翻开陆家那一页。你托出去的回话还在。" :
        delivered ? "这封信折了三折。灯油渍还压在纸边，转寄的那一栏已经换了笔迹。" :
        "老渡口又换了一面旗，石阶下只剩水声。",
    };
  }
  const known = delivered
    ? "父亲的亲笔来信已经送到陆家。信里写着，雾海的引航阵还得由他看守。"
    : s.journey?.maps.sea === 2
      ? s.month >= firstRosterEnds ? "陆父当年留下的亲笔信已经取到，还得送回陆家。"
        : "守灯人就是陆迟的父亲。亲笔信已封好，还得送到陆家。"
    : s.memories.confided
      ? "父亲进山采药后失踪。母亲还在渡口点灯。陆迟说，他要往雾岭深处找一趟。"
      : s.story.stage === "unmet"
        ? firstPlace ? "陆迟在找进山采药后未归的父亲。" : "你还不知道渡口那名散修的故事。"
        : firstPlace || s.memories.letter || s.story.choice === "gift" || (s.story.choice === "self" && s.story.luchi !== "distant")
          ? "陆迟在找进山采药后未归的父亲。他那柄旧剑上，刻着三道痕。"
          : "陆迟的旧剑上有三道刻痕。提起那封家书时，他的拇指总按着剑柄。";
  const quote =
    s.story.luchi === "stranger"
      ? kind === "meeting"
        ? `“${luchiLetterRequest(s.adventure?.step)}”`
        : firstPlace ? "“我爹进山采药那天，渡口也响了三声铃。”" : "渡口有人倚剑而坐，似乎在等一封回信。"
      : s.story.luchi === "foundation"
        ? s.realm
          ? s.realm >= 3
            ? "“旁人要听你讲渡劫，我就不去挤了。等你得空，来家里吃顿饭吧。”"
            : s.realm === 2
              ? "“当年咱俩对着一枚筑基丹发愁，如今你都结丹了。走，喝一杯去！”"
              : "“可算等到你出关了！走，陪我喝碗茶去。”"
          : "“你安心闭关吧，这回我来给你守门。”"
        : s.story.luchi === "distant"
          ? "渡口的船已经离岸。自那以后，你没再收到陆迟的音信。"
          : s.story.choice === "self"
            ? "“我得回去陪陪我娘。你要是去了雾岭，帮我打听打听我爹，好么？”"
            : kind === "visit"
              ? "“大雪天的，别出来接我！快让我进去暖暖手。”"
              : s.memories.confided
                ? "“我想找到父亲。我娘还在等他。”"
                : "“青石遗府开门那天，咱们还在渡口见。”";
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
    history,
    quote: delivered
      ? s.story.luchi === "distant"
        ? "“那年咱们没能一道走完。你还肯替我跑这一趟……多谢。”"
        : s.journey?.encounters?.sea?.aid === "luchi"
        ? "“我爹把信塞给我时，灯油都沾在纸边上了。我娘说留着，别擦。”"
        : "“这封信我替娘回。写到家门那句，她叫我把字写大些。”"
      : together
        ? "“我也想听听他们还记得些什么。一起去吧。”"
        : s.story.luchi === "distant" ? quote
        : s.journey?.maps.sea === 2
          ? s.journey.encounters?.sea?.aid === "luchi"
            ? "“我娘还在等。走，咱们把信带回去。”"
            : "信封上写着陆家的门址，封泥边沾了一点灯油。"
        : s.journey?.maps.peak === 3
          ? "雾岭的航图上，一条细线穿过暗礁，指向海上的孤灯。"
          : quote,
  };
}
