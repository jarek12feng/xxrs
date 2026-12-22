import { luPresent,yuArchive } from "./timeline/cultivators";
import { adultAgeMonths } from "./hero-age";
import { archiveMargin, homeAccount, shrineOath } from "./mist-return";
import { combatSense } from "./spirit";
import { evaluateEquipment } from "./equipment";
import { companionPresent } from "./foundation-journey/progression";
import { expeditionMistEcho } from "./expedition/resolution";
import type { State } from "./world";
import { companions } from "./social";

export type MistStage =
  | "dormant"
  | "letter"
  | "camp"
  | "garden"
  | "station"
  | "gate"
  | "archive"
  | "home"
  | "shrine";
export type MistPartner = "none" | "solo" | "luchi" | "companion";
export interface Mist {
  stage: MistStage;
  partner: MistPartner;
  firstRoute: "none" | "garden" | "station";
  garden: boolean;
  station: boolean;
  hazard: "none" | "echo" | "wind";
  vow: "none" | "steady" | "pursue";
  insight: boolean;
  ward: boolean;
  attempts: number;
  roll: number;
  chance: number;
  passed: boolean;
  lamp: boolean;
  settled: boolean;
  revisited: boolean;
  result: string;
}
export const freshMist = (): Mist => ({
  stage: "dormant",
  partner: "none",
  firstRoute: "none",
  garden: false,
  station: false,
  hazard: "none",
  vow: "none",
  insight: false,
  ward: false,
  attempts: 0,
  roll: 0,
  chance: 0,
  passed: false,
  lamp: false,
  settled: false,
  revisited: false,
  result: "",
});
export type MistAction =
  | "caravanBridge"
  | "receive"
  | "accept"
  | "camp"
  | "solo"
  | "luchi"
  | "companion"
  | "garden"
  | "station"
  | "tend"
  | "attune"
  | "decode"
  | "gate"
  | "steady"
  | "pursue"
  | "challenge"
  | "ward"
  | "read"
  | "home"
  | "share"
  | "shrine"
  | "illuminate";
export const mistScenes: Record<
  MistStage,
  { title: string; image: string; body: string }
> = {
  dormant: {
    title: "旅亭来信",
    image: "/art/scene2d/cloud-pavilion-v1.webp",
    body: "你留下的归路迎来了第一位信使。他送来的信，落款竟是失踪药队里的陈渡。",
  },
  letter: {
    title: "不该到来的信",
    image: "/art/scene2d/cloud-pavilion-v1.webp",
    body: "路簿还摊在灯下。信使把一封薄信搁在旁边，纸边已经起毛，封泥上却还有一线灵光。",
  },
  camp: {
    title: "灯下分路",
    image: "/art/scene2d/mist-fork-camp-v1.webp",
    body: "木柱下盘着一捆归绳。左边的旧渠伸进药圃，渠底还留着湿泥；右边石道上缺了几级，雾散时，能望见废驿的屋脊。",
  },
  garden: {
    title: "雾生旧药圃",
    image: "/scenes/mist-herb-garden.jpg",
    body: "石角蹲在渠边，手心托着一团细根。他腾出一只手拨开泥巴，槽底只渗出指甲大的一点水。",
  },
  station: {
    title: "无人的废驿",
    image: "/scenes/mist-courier-station.jpg",
    body: "檐下的木格空了大半。只剩一封信压在石阵中央，两个槽口，一处积水，一处干燥。",
  },
  gate: {
    title: "雾海回声阵",
    image: "/scenes/mist-courier-station.jpg",
    body: "阵门里传来熟悉的呼唤，断桥旁却还系着药队留下的归绳。要赶在回声消失前追信，还是多备补给，先稳住大家的退路？雾里又响了一声，归绳绷得笔直。",
  },
  archive: {
    title: "灯还在等人",
    image: "/art/foundation-journey/inheritance-room.webp",
    body: "门后的石室里只有水滴声。灯座底下压着一本薄册，封皮发黑，最后几页却折得齐齐整整。",
  },
  home: {
    title: "有人等你归来",
    image: "/scenes/mountain-market.jpg",
    body: "郁青收起空白的路簿。探灵灯搁在摊前，灯光映出路簿上早已褪色的几行字。陆迟也在茶摊等你。",
  },
  shrine: {
    title: "再见那座山祠",
    image: "/scenes/shrine-relit.jpg",
    body: "你曾在这里救出药工。如今再看，倒塌的阵门背后还有一道浅浅的刻痕。过去你只看见一堵墙，这一次，也许能看见墙后的人留下了什么。",
  },
};
export function mistHomeBody(s: State): string {
  if(!luPresent(s)||yuArchive(s))return "药队旧簿摊在茶桌上。探灵灯照着护送人那一栏，陆家的旧印渐渐显出轮廓。";
  if (s.journey.maps.sea === 3)
    return "探灵灯照着你整理好的行路记录。陆迟已带亲笔信回到故乡，与母亲等候守灯人的归期。郁青留在茶摊，继续核对尚未归来的药工名单。";
  return (
    "郁青收起空白的路簿。探灵灯搁在摊前，灯光映出路簿上早已褪色的几行字。" +
    (s.adventure.mist.partner === "luchi"
      ? "陆迟与你一起放下行囊，把共同带回的记录铺在茶桌上。"
      : "陆迟在茶摊等你，想听听你带回的消息。")
  );
}
export function mistPartner(s: State) {
  const m = s.adventure.mist;
  if (m.partner === "companion" && s.social.gender)
    return {
      name: companions[s.social.gender].name,
      portrait: companions[s.social.gender].portrait,
    };
  if(!luPresent(s)||m.stage==="home"&&yuArchive(s))return {name:"陆家旧簿",portrait:null};
  if (m.stage === "shrine" && s.journey.maps.sea === 3)
    return { name: "行路手记", portrait: null };
  if (m.stage === "home" && s.journey.maps.sea === 3)
    return { name: "郁青", portrait: "/characters/yuqing.jpg" };
  if (m.partner === "luchi" || m.stage === "letter" || m.stage === "home" || (m.stage === "camp" && m.partner === "none"))
    return { name: "陆迟", portrait: "/characters/luchi-base.png" };
  return { name: "行路手记", portrait: null };
}
export function mistQuote(s: State): string {
  if(s.adventure.mist.stage!=="garden" && mistPartner(s).name==="陆家旧簿")return "旧簿扉页上压着三道刻痕。翻到末页，陆迟画的归绳还连着营地和阵门。";
  const m = s.adventure.mist;
  if (m.stage === "home" && s.journey.maps.sea === 3 && m.partner !== "companion")
    return "陆迟捎了口信回来，说他娘连看了两遍家书。你把这页也抄一份，下趟船我替你捎去。";
  if (m.stage === "garden")
    return m.garden ? "那天他们转回山里，我在渠边看得清楚。陈渡说，还有人没出来。你带这片叶走，雾里也能认得归绳。"
      : m.station ? "你说信在驿里搁了好些年？那就对了。我见他走那天，这渠里还有水。搭把手，先把草根托起来。"
      : "陈渡说过要回来修这道渠。我等到现在，水快干了。你先帮我托一托这团根，别让它断了。";
  if (m.stage === "station" && m.partner === "luchi")
    return m.station ? "原来他很早就写了信。我把这两道纹路抄一份，带回去给母亲看。"
      : "这纸角动的时候，檐下没有风。你看，它是被阵纹托起来的。";
  if (m.stage === "station" && m.partner === "companion")
    return m.station ? "我把应答的先后记下了。到了阵门，再听它合不合这个节拍。" : "我按住阵盘，你留意纸角。哪道先亮，哪道才把信接回来？";
  if (m.stage === "letter")
    return s.journey.maps.sea >= 2
      ? "印边缺了一角，跟父亲家书上的一样。他在守灯，这我知道。可他是哪一天留下的？"
      : "你看这道缺口。我爹给药队押车时，用的就是这枚印。我能再看一眼落款么？";
  if (m.stage === "shrine")
    return m.revisited
      ? m.partner === "luchi" && s.journey.maps.sea !== 3
        ? "“先带其他人下山”……是我爹的字。灯再借我一会儿吧，我想把这几行抄回去。"
        : "灯下能避雨，往后赶路的人也有处歇脚。"
      : "灯举近些。这道刻痕从前看不清，如今能辨出纹路了。";
  if (m.stage === "archive") {
    if (m.partner === "luchi") return "你看页脚这个印。小时候他写给家里的信，总要在末尾按一下。让我自己翻开吧。";
    if (m.partner === "companion") return "我替你托住灯。纸脆，先从折角那边慢慢翻。";
    return "右下角被许多人翻过，拢一拢灯芯就能看清。";
  }
  if (m.stage === "camp" && m.partner === "none")
    return s.adventure.method === "guide" && s.adventure.rescueChoice !== "legacy"
      ? "我又搓了根长的。山祠那回，你在雾里扯了两下，我手心都勒红了。这回你挑，带我进山，还是让我守着归路？"
      : "归绳我带来了。你若肯带我，我去托药圃的草根；若想自己走，把折返的路留给我就好。";
  if (m.stage === "home" && m.partner === "companion")
    return m.settled
      ? m.vow === "steady"
        ? "幸好你还记得问我一声。下回再碰上这样的事，咱们也一起拿主意，好不好？"
        : "雾里看不见你，听见回讯，我才松了口气。"
      : "这一页谁来念？你若从阵门讲起，我就补上手里归绳那一头的事。";
  if (m.stage === "home")
    return m.settled
      ? "这几页先收好。下次进山，我还想问问当年的药工。"
      : m.partner === "luchi"
        ? "一路都顾着赶路，现在终于能坐下来，一起把父亲留下的记录再读一遍了。"
        : "先坐一会儿。你愿意把这一路的事，从头讲给我听吗？";
  if (m.passed)
    return m.partner === "luchi"
      ? "以前走过这里，我只顾着赶路。这次想再听听他们说当年的事。"
      : "信的来路已查清，先别急着走，再问问当年的药队。";
  if (m.partner === "companion")
    return m.vow === "pursue"
      ? "我会替你认清阵纹。答应我，听见撤退的信号就回来。"
      : s.social.gender === "male"
        ? "这处岔口我记下了。待会儿折返，认准我系的绳。"
        : "我守住这道阵眼。你认准灯号，回来时别走岔。";
  if (m.partner === "luchi")
    return m.vow === "steady"
      ? "听你的，先把归绳系好吧。我再急着找我爹，也得把你平安接回来。"
      : "我替你看着绳。要真是我爹的信……等你出来，咱们一起拆，好么？";
  return "先记清退路，再独自入阵。";
}
export function mistRootPractice(s: State) {
  const fromShrine = s.adventure.rescueChoice === "roots";
  const fromPass = s.adventure.road.solution === "medicine";
  if (fromShrine && fromPass)
    return {
      label: "以山祠与青嶂的手法疏通",
      hint: "山祠护根，青嶂引水。可独自疏通，不耗灵草。",
      restored: "山祠护根，青嶂引水。石角递来一片引灯叶。",
      result: "石角认出你腕上的护根结。你先按山祠的法子护住细根，再像在青嶂那样从渠底拨开淤泥。石角提桶引水，清水漫过根须。",
    };
  if (fromShrine)
    return {
      label: "用山祠学来的护根手法",
      hint: "山祠留下的护根手法在这里也能使用：独自疏通，不耗灵草。",
      restored: "山祠留下的护根手法救了引灯草。石角递来一片引灯叶。",
      result: "石角认出你腕上的护根结：山祠的守卫曾提过留下成株的旅人。他让你独自循着旧手法疏通水渠，不耗灵草。",
    };
  if (fromPass)
    return {
      label: "沿用青嶂关救草手法",
      hint: "沿用青嶂关救草手法，不耗灵草也能疏通根脉。",
      restored: "青嶂的救草手法通了水渠。石角递来一片引灯叶。",
      result: "你用青嶂关救活镇风草的手法疏通根脉。石角认出了药站的包扎结，主动为你引水。",
    };
}

export function mistGoal(s: State): string {
  const m = s.adventure.mist;
  if(m.stage==="home"&&!m.settled&&(!luPresent(s)||yuArchive(s)))return "合抄护送名单，交给陆家掌簿人。";
  if(m.stage==="camp"&&m.partner==="none"&&!luPresent(s))return "翻看陆家旧簿，选好进雾海的走法。";
  if (m.stage === "dormant") return "旅亭记路后，一封迟到的信将开启第三卷。";
  if (m.stage === "letter")
    return "追查陈渡的来信，找出护路印与陆迟父亲的关系。";
  if (m.stage === "shrine")
    return m.revisited
      ? "旧墙后的誓言已看清了。还想找旧迹，就翻翻山河见闻。"
      : m.lamp
        ? "举起探灵灯，看看当初无法看见的东西。"
        : "记住这道看不清的刻痕。雾海来信提到的灯，也许能照出它。";
  if (m.stage === "archive")
    return "陈渡留下的记录或许能解释这封来信。案旁的旧灯仍泛着灵光。";
  if (m.stage === "home" && m.revisited)
    return s.journey.maps.sea === 3
      ? "归灯亮了，陆家的信也送到了。还有没走过的旧迹，随时可以再去。"
      : "归灯已亮，雾海之行已完成。要问陆迟的家书，去山河探索里找「道友寻亲」。其余旧迹也可再探。";
  if (m.stage === "home" && s.journey.maps.sea === 3 && !m.settled)
    return "把护送记录抄一份，托郁青捎去陆家。";
  if (m.stage === "home")
    return m.settled
      ? "带着探灵灯重访救过药工的山祠，看看旧墙后藏着什么。"
      : m.partner === "luchi"
        ? "与陆迟一起整理带回的记录，谈谈这一路。"
        : m.partner === "companion" ? "把来信真相告诉陆迟，与同行者谈谈这一路。" : "陆迟在茶摊等你，给他看看护送册上的名字。";
  if (m.stage === "garden") {
    const practice = mistRootPractice(s);
    if (!m.garden)
      return practice?.hint ?? (m.lamp
        ? "探灵灯能照出堵塞的根脉，不耗灵草也能救下药圃。"
        : "可用灵草 4 救治引灯草，或用辨草知识 / 同行援助疏通根脉。");
    if (m.passed) return "石角的证言补全了旧事。回坊市分享，或再看看其他旧路。";
    const outcome = practice && m.result.startsWith(practice.result) ? practice.restored : "石角把引灯叶给了你。";
    return `${outcome}带它去阵门，或回营走一趟废驿。`;
  }
  if (m.stage === "station")
    return m.station
      ? m.passed
        ? "旧阵的节拍已记下。回坊市整理发现，或补探药圃的往事。"
        : "你已掌握归阵节拍；可以去阵门，或问问药圃的往事。"
      : s.adventure.road.solution === "array"
        ? "沿用与青嶂立约时记下的归阵手法，可独自辨读旧阵。"
        : `神识 8 + 心得 2 可辨认旧阵；${s.social.met && s.social.gender ? companions[s.social.gender].name : "相识的同行者"}也能协作辨阵。`;
  if (m.stage === "gate")
    return m.passed
      ? "阵门已开，信阵中的旧记录正等你阅读。"
      : m.vow === "none"
        ? "到回声阵前选定追信或护归路，再决定是否入阵。"
        : m.insight && !m.ward
          ? "上回闯阵时，你记下了阵眼换气的节拍。回营研究护归法，闯阵把握 +20，最高 100%。"
          : "现在可以入阵。若把握不大，先回营整备。";
  if (m.passed)
    return m.revisited
      ? "归灯已经点亮，没走过的旧迹还可以再去。"
      : m.settled
        ? "你已带回探灵灯。重访旧山祠，或用新本领补探药圃。"
        : "回坊市与等你的人分享真相，再带灯重访旧山祠。";
  return m.partner === "none"
    ? "陆迟在灯下等你。约好同行的人，或留一张独行的归程，再往雾里去。"
    : "沿渠去问守药人，或循石道去查看旧驿。只要摸清一头，就能往阵门去。";
}
export function mistDetails(s: State) {
  const m = s.adventure.mist;
  const terms = [
    { name: "筑基护体", value: 20 },
    { name: "神识", value: combatSense(s.sense) * 2 },
    { name: "心得", value: s.study * 4 },
    { name: "根基", value: Math.floor(s.foundation / 2) },
    { name: "药圃引灯草", value: m.garden ? 8 : 0 },
    { name: "废驿归阵节拍", value: m.station ? 8 : 0 },
    {
      name: m.partner==="luchi"&&!luPresent(s)?"陆家旧簿":"同行分工",
      value: m.partner === "solo" || m.partner === "none" ? 0 : 12,
    },
    { name: "护归路的准备", value: m.vow === "steady" ? 10 : 0 },
    { name: "带回的阵眼情报", value: m.insight ? 10 : 0 },
    { name: "护归法", value: m.ward ? 20 : 0 },
    {
      name: "应对当前阵势",
      value:
        (m.hazard === "echo" && s.sense >= 8) ||
        (m.hazard === "wind" && s.foundation >= 12)
          ? 10
          : 0,
    },
    {
      name: "装配灵器",
      value: evaluateEquipment(s, { kind: "mist", hazard: m.hazard }).chance,
    },
    {
      name: "照夜辨阵",
      value:
        s.journey.support === "lantern" ? 8 + s.growth.training.lantern * 2 : 0,
    },
    {
      name: "主修研修",
      value: s.journey.main ? s.growth.training[s.journey.main] * 2 : 0,
    },
    { name: "伤势", value: -s.injury * 5 },
  ];
  return {
    terms,
    chance: Math.max(
      5,
      Math.min(
        100,
        terms.reduce((sum, t) => sum + t.value, 0),
      ),
    ),
    cost: m.vow === "steady" ? 6 : 3,
  };
}
const allowed: Record<MistAction, MistStage[]> = {
  caravanBridge: ["camp"],
  receive: ["dormant"],
  accept: ["letter"],
  camp: ["garden", "station", "gate", "home", "shrine"],
  solo: ["camp"],
  luchi: ["camp"],
  companion: ["camp"],
  garden: ["camp"],
  station: ["camp"],
  tend: ["garden"],
  attune: ["garden"],
  decode: ["station"],
  gate: ["camp", "garden", "station"],
  steady: ["gate"],
  pursue: ["gate"],
  challenge: ["gate"],
  ward: ["camp"],
  read: ["archive"],
  home: ["camp", "shrine", "garden", "station"],
  share: ["home"],
  shrine: ["camp", "home"],
  illuminate: ["shrine"],
};
export function mistError(s: State, action: MistAction): string {
  const m = s.adventure.mist;
  if (
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel
  )
    return "先处理眼前的事情";
  if (!s.adventure.road.surveyed || s.realm < 1)
    return "先筑基越关，并在云栈旅亭留下归路";
  if (!Object.hasOwn(allowed, action) || !allowed[action].includes(m.stage))
    return "不在对应地点";
  if (action === "companion" && !companionPresent(s))
    return !luPresent(s)?"对方远行未归，可独行或循陆家旧簿入阵。":"对方正在远行或等待接应，不能同时赴约；可独行或邀陆迟";
  if (["solo", "luchi", "companion"].includes(action)) {
    if (m.passed) return "此行已经走过";
    if (m.partner === action) return "已经约好同行方式";
    if (
      action === "companion" &&
      (!s.social.met || !s.social.gender || s.age < adultAgeMonths)
    )
      return !luPresent(s)?"可独行或循陆家旧簿入阵。":"先在人物关系中结识成年异性同行者；也可邀陆迟或独行";
  }
  if (["garden", "station", "gate"].includes(action) && m.partner === "none")
    return "先决定同行者，或选择独行";
  if ((action === "tend" || action === "attune") && m.garden)
    return "已取得药圃证据，不重复消耗";
  if (action === "tend" && s.herbs < 4)
    return "需要灵草 4；可回营购买或用知识疏通";
  if (
    action === "attune" &&
    !m.lamp &&
    s.adventure.rescueChoice !== "roots" &&
    s.adventure.road.solution !== "medicine" &&
    !(s.journey.known.some(t => t === "spring" || t === "herb") && s.study >= 2) &&
    m.partner !== "luchi"
  )
    return !luPresent(s)?"需要护根手法、药理功法与心得 2、陆家旧图或探灵灯":"需要护根手法、药理功法与心得 2、陆迟同行，或探灵灯";
  if (action === "decode") {
    if (m.station) return "已经读懂旧阵";
    if (
      !(s.sense >= 8 && s.study >= 2) &&
      m.partner !== "companion" &&
      s.adventure.road.solution !== "array"
    )
      return "需要神识 8 / 心得 2，或已相识的异性同行者协作";
  }
  if (action === "gate" && !(m.garden || m.station))
    return "至少找到药圃或废驿的一处证据";
  if (action === "gate" && m.passed)
    return "阵门已开，旧记录已带回；可回坊市，或补探旧迹";
  if (["steady", "pursue"].includes(action) && (m.passed || m.vow === action))
    return "已作出这一约定";
  if (action === "challenge") {
    if (m.passed) return "阵门已经打开";
    if (m.vow === "none") return "先商定追信或护归路";
    if (s.injury >= 3) return "伤势达到 3，先回营养伤";
    if (s.stones < mistDetails(s).cost)
      return `补给需要灵石 ${mistDetails(s).cost}`;
  }
  if (action === "caravanBridge") {
    if (s.adventure.road.solution !== "sword")
      return "需要青嶂关开出的货车商道";
    if (m.passed || m.ward) return "归路已备妥";
    if (m.partner === "none") return "先决定同行方式";
    if (s.stones < 6) return "需要灵石 6 雇商队运来桥材";
  }
  if (action === "ward") {
    if (!m.insight) return "亲历一次受阻后，才有可研究的阵眼情报";
    if (m.ward) return "已掌握护归法";
    if (s.study < 2 && !s.journey.mentor)
      return "需要心得 2，或获得师门执事认可";
  }
  if (action === "home" && !m.lamp) return "先从雾海带回来信真相";
  if (action === "share" && m.settled)
    return "这段经历已记入关系，不重复加好感或信任";
  if (action === "illuminate") {
    if (!m.lamp) return "缺少能照见灵痕的探灵灯；先追查雾海来信";
    if (!m.settled) return "先回坊市与等你的人分享真相";
    if (m.revisited) return "已经记下墙后的誓言";
  }
  return "";
}
function roll(s: State) {
  let x = s.seed;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  s.seed = x >>> 0 || 1;
  return Math.floor((s.seed / 4294967296) * 100) + 1;
}
export function runMist(input: State, action: MistAction, id: string): State {
  if (mistError(input, action)) return input;
  const s = structuredClone(input),
    m = s.adventure.mist;
  m.result = "";
  switch (action) {
    case "caravanBridge":
      s.stones -= 6;
      m.ward = true;
      m.result =
        "药队的货车沿你斩开的商道运来桥材。药工把便桥架到阵门边，退路有了着落。护归准备 +20，与研究护归法不叠加。青嶂托车带来一捆护栏木，却没有捎来问候。";
      break;
    case "receive":
      m.stage = "letter";
      break;
    case "accept":
      m.stage = "camp";
      m.result =
        "你把信沿旧折痕叠好，护路印朝里，收进贴身的布囊。";
      break;
    case "camp":
      m.stage = "camp";
      break;
    case "solo":
    case "luchi":
    case "companion":
      m.partner = action;
      m.result =
        !luPresent(s)&&action!=="companion"?(action==="solo"?"你把折返的路画好，留在灯下。":"你在旧簿里找到陆迟画的归绳，又照着药圃那页描了张根脉图。"):action === "solo"
          ? "你把折返的路画给陆迟。他收起纸条，把柱下盘好的归绳递给你。"
          : action === "luchi"
            ? "陆迟带来药囊：“药圃的根脉我能帮忙。找我爹的事，也请你多费心了。”"
            : `${mistPartner(s).name}收好行囊：“我来辨阵，你沿途留个记号。下回再有人进雾海，也好照着走。”`;
      break;
    case "garden":
    case "station":
      m.stage = action;
      if (m.firstRoute === "none") m.firstRoute = action;
      break;
    case "tend":
    case "attune": {
      if (action === "tend") s.herbs -= 4;
      m.garden = true;
      const restored = action === "tend"
        ? "你用四株灵草救活引灯草。"
        : mistRootPractice(s)?.result ?? (m.lamp
          ? "探灵灯照出堵塞的根脉，你沿着光纹疏通石渠。"
          : m.partner === "luchi"
            ? !luPresent(s)?"你按陆迟旧图标出的走向托稳草根，抽出碎石，渠水重新漫过细根。":"陆迟托住草根，你拨出堵水的碎石，渠水重新漫过细根。"
            : "你托起草根，拨出堵水的碎石，渠水重新漫过细根。");
      m.result = `${restored}石角递来一片引灯叶：“陈渡不是逃走的。他和陆姓修士最后一次回来，是为了接还困在山里的人。”这片叶能稳住阵中的归绳。${m.station ? "你记起废驿里那封迟到的信。他们回山接人时，归路还没有通。" : ""}`;
      break;
    }
    case "decode":
      m.station = true;
      m.result = `${s.adventure.road.solution === "array" ? "你沿用与青嶂修阵时记下的归阵手法，独自对上旧阵的节拍。" : m.partner === "companion" ? `${mistPartner(s).name}扶住阵盘，你稳住灵气，两人让错位的阵纹重新咬合。` : "你闭目分辨灵脉，让自己的呼吸跟上旧阵。"}你发现信不是近日写的：它在等归路重新接通。抄下归阵节拍，可减轻回声阵的干扰。${m.garden ? "腰间的引灯叶随归线亮了一下，石角所说的那趟折返，如今有了来处。" : ""}`;
      break;
    case "gate":
      m.stage = m.passed ? "archive" : "gate";
      if (m.hazard === "none") m.hazard = roll(s) <= 50 ? "echo" : "wind";
      break;
    case "steady":
    case "pursue":
      m.vow = action;
      m.result =
        action === "steady"
          ? "你把归绳绕过石柱，拽了两下。绳结纹丝不动。护归路入阵时消耗灵石 6，把握 +10，失败不新增伤势。"
          : "回声还在。你在石上划下退路的记号，循声摸向阵眼。追信入阵时消耗灵石 3，失败伤势 +1，仍能带回阵眼情报。";
      break;
    case "challenge": {
      const d = mistDetails(s);
      s.stones -= d.cost;
      m.chance = d.chance;
      m.roll = roll(s);
      m.attempts++;
      if (m.roll <= m.chance) {
        m.passed = true;
        m.stage = "archive";
        const opening = m.garden && m.station
          ? m.firstRoute === "garden" ? "引灯叶先亮起来，废驿的节拍随即接上。" : "你按废驿的节拍落脚，引灯叶在绳结上亮了。"
          : m.garden ? "引灯叶在回声里亮着，你循光拉紧归绳。" : "你按废驿的节拍数了三息，从回声的间隙迈过阵门。";
        m.result = `${opening}${m.partner === "luchi" ? !luPresent(s)?"你照着旧图把归绳扣回阵眼。":"陆迟没有追着回声跑，而是一直握着你交给他的绳索。" : m.partner === "companion" ? `${mistPartner(s).name}回应了你的撤退信号，然后与你一起跨过最后一道阵纹。` : "你按自己留下的记号，稳稳走过了最后一道阵纹。"}把握 ${m.chance}%，判定 ${m.roll}。阵门开了。`;
      } else {
        const learned = !m.insight;
        m.insight = true;
        if (m.vow === "pursue") s.injury = Math.min(6, s.injury + 1);
        const retreat = m.vow === "steady" ? "绳结吃紧，你顺着归绳退回阵外，身上没有添伤。" : "你避开迎面的回声，灵流仍擦过经脉，伤势 +1。";
        const finding = learned ? "最后那声回音落得晚了一息。你记住这处空隙，下次入阵把握 +10。" : "这回再听，阵眼仍是那个节拍。你记下的空隙还管用。";
        m.result = retreat + finding + `此行耗用灵石 ${d.cost}。把握 ${m.chance}%，判定 ${m.roll}。`;
      }
      break;
    }
    case "ward":
      m.ward = true;
      m.result = s.journey.mentor
        ? "执事根据你带回的阵眼记录，教你以三息护住归绳。入阵把握 +20。"
        : "你循着上回记下的节拍试了几遍，阵眼每次换气都要歇上三息。趁这时放绳，绳子便不再绷紧。闯阵把握 +20。";
      break;
    case "read":
      m.lamp = true;
      m.stage = "home";
      m.result = archiveMargin(m) + "你翻开最后一页。三声铃是撤离信号，阵门原应向外开。陆迟父亲的名字在最后一队护送人里，归期那栏却空着。册角还画着陈渡教守祠妖修用药篓求援的绳结。你提起探灵灯，照见纸背上透出的旧纹。山祠那堵墙，也值得再照一回。";
      break;
    case "home":
      m.stage = "home";
      if (input.adventure.mist.stage === "shrine" && m.revisited)
        m.result = "你把墙上的誓言拓页收进行路册。旧山祠的石壁挡得住风，下一回药队歇脚，便有灯可寻。";
      else if (m.settled && m.station)
        m.result = "你将废驿的归阵刻线摊在茶桌上，核对手记。" + expeditionMistEcho(s, "share");
      break;
    case "share":
      m.settled = true;
      if (m.partner === "companion")
        s.social.affection = Math.min(100, s.social.affection + 8);
      if (m.partner === "luchi" && luPresent(s)) s.story.trust = Math.min(6, s.story.trust + 1);
      m.result = homeAccount(m, mistPartner(s).name, s.journey.maps.sea === 3,!luPresent(s)||yuArchive(s));
      break;
    case "shrine":
      m.stage = "shrine";
      break;
    case "illuminate":
      m.revisited = true;
      m.result = shrineOath(m, mistPartner(s).name, !!s.qiJourney.traces?.includes("mortar"),!luPresent(s));
      break;
  }
  const expeditionEcho = expeditionMistEcho(s, action);
  if (expeditionEcho) m.result += expeditionEcho;
  s.seen = [...s.seen, id].slice(-512);
  s.log.unshift({
    month: s.month,
    kind: "story",
    text: `雾海来信·${mistScenes[m.stage].title}：${m.result || mistGoal(s)}`,
  });
  s.log = s.log.slice(0, 180);
  return s;
}
export function validMist(s: State): boolean {
  const m = s.adventure.mist;
  if (!m || typeof m !== "object" || !Object.hasOwn(mistScenes, m.stage))
    return false;
  if (m.stage === "dormant")
    return (Object.keys(freshMist()) as (keyof Mist)[]).every(
      (k) => m[k] === freshMist()[k],
    );
  const int = (x: unknown, max: number) =>
    Number.isSafeInteger(x) && Number(x) >= 0 && Number(x) <= max;
  return (
    s.adventure.road.surveyed &&
    s.realm >= 1 &&
    ["none", "solo", "luchi", "companion"].includes(m.partner) &&
    ["none", "garden", "station"].includes(m.firstRoute) &&
    ["none", "echo", "wind"].includes(m.hazard) &&
    ["none", "steady", "pursue"].includes(m.vow) &&
    [
      m.garden,
      m.station,
      m.insight,
      m.ward,
      m.passed,
      m.lamp,
      m.settled,
      m.revisited,
    ].every((v) => typeof v === "boolean") &&
    int(m.attempts, 1e9) &&
    int(m.roll, 100) &&
    int(m.chance, 100) &&
    typeof m.result === "string" &&
    m.result.length < 2200 &&
    (m.partner !== "companion" ||
      (s.social.met && !!s.social.gender && s.age >= adultAgeMonths)) &&
    (m.firstRoute === "none"
      ? !m.garden && !m.station
      : m.partner !== "none") &&
    (!["garden", "station"].includes(m.stage) || m.firstRoute !== "none") &&
    (m.hazard === "none"
      ? m.attempts === 0 && m.vow === "none"
      : m.garden || m.station) &&
    (m.stage !== "gate" || m.hazard !== "none") &&
    (m.attempts === 0
      ? m.roll === 0 && m.chance === 0 && !m.insight
      : m.roll >= 1 &&
        m.chance >= 5 &&
        m.vow !== "none" &&
        m.hazard !== "none" &&
        (m.passed ? m.roll <= m.chance : m.roll > m.chance && m.insight)) &&
    (!m.ward ||
      (m.partner !== "none" &&
        (m.insight || s.adventure.road.solution === "sword"))) &&
    (!m.passed || m.attempts > 0) &&
    (!m.lamp || m.passed) &&
    (!m.settled || m.lamp) &&
    (!m.revisited || m.settled) &&
    (m.stage !== "archive" || (m.passed && !m.lamp)) &&
    (m.stage !== "home" || m.lamp) &&
    (m.stage !== "letter" ||
      (m.partner === "none" &&
        m.firstRoute === "none" &&
        m.hazard === "none" &&
        !m.passed))
  );
}
