import { receiving } from "../../household/record";
import type { State } from "../../world";
import { firstRosterEnds } from "../../timeline/first-roster";
import { active } from "../../economy/peers/house";
import { peiHere } from "../../second-volume/peers";
import { prior, windows, type Visitor, type Window } from "./record";

export type Answer = { text: string; result: string };
export interface Meeting {
  at: Window;
  who: Visitor;
  place: string;
  line: string;
  answers: [Answer, Answer];
  portrait?: string;
}
function pair(text: string, result: string): Answer {
  return { text, result };
}
function meeting(
  at: Window,
  who: Visitor,
  place: string,
  line: string,
  a: Answer,
  b: Answer,
  portrait?: string,
): Meeting {
  return { at, who, place, line, answers: [a, b], portrait };
}
function early(s: State) {
  const b = s.qiJourney.volume!,
    f = b.flags;
  if (
    s.month >= firstRosterEnds ||
    s.month < 2 ||
    !["home", "gear", "dose", "work", "friends", "study", "knock"].includes(
      b.scene,
    )
  )
    return;
  if (s.month < 45) {
    if (f.studyAway || f.peiPaid) return;
    return meeting(
      "feet",
      "pei",
      "檐下 · 灯影",
      f.betray
        ? "一截木剑挡在门边。“欠的半步先记着。地上这两道印子，你敢挑一道踩么？”"
        : f.taught
          ? "裴逐风把灯往低处一搁。“你那半步，我又练过了。别看剑，看我的影子！”"
          : f.lamp
            ? "檐下摊着半张灯帖，落款是裴逐风。帖旁的少年抹平一小块沙地。“一人只动一只脚，试试？”"
            : "“别急着走。”裴逐风抹平一小块沙地。“光比快有什么意思？这回只许动一只脚。”",
      pair(
        "踩住他影子里的剑尖",
        "你鞋底才落，他已抽剑。裴逐风低头瞧了瞧那道浅印。“盯梢的法子，倒能拿来破快剑。再来！”",
      ),
      pair(
        "故意空出身后半步",
        "裴逐风一剑追空，蹲下量了半晌。“原来让开这一寸，剑就能转回来。”他把足印拓进灯帖。",
      ),
      "characters/peizhufeng",
    );
  }
  if (s.month < 150)
    return meeting(
      "bell",
      "gong",
      "青嶂 · 风口",
      f.broken
        ? "巩砚从腰带上扯下半截旧线。“索的事另算。山上起雾，后车瞧不见我的旗，你给听听。”"
        : f.left
          ? "赶车的汉子自称巩砚，正替药队试铃。“道友，风口上听得见哪只铃？劳你帮我试试。”"
          : "巩砚把一只裂铃和一只好铃塞给你。“山口风大，前头看不见末车。你站远点，听哪只响？”",
      pair(
        "用裂铃敲两短一长",
        "巩砚把裂铃绑到最后一根车辕上。“好。听不见这一声，头车就不走。”",
      ),
      pair(
        "把两只铃串在活扣两端",
        "车索一松，两只铃先后响了。巩砚用牙一扯绳头，笑出了声。“手上抱着人也能解。”",
      ),
      "characters/gongyan",
    );
  return meeting(
    "shoot",
    "xu",
    "药圃 · 分苗",
    f.root
      ? "许照岚蹲在渠边，掰开两片叶。“那截根还在。这两棵一沾灵泉就打架，帮我挑个地方？”"
      : "许照岚捧着两棵缠根的幼芝。“强的把水全抢了。你若是这棵小的，往哪儿扎根？”",
    pair(
      "垫块碎瓦，让细根先饮",
      "许照岚用指尖拨开湿土。“方才还蔫着，你瞧。”细根攀住瓦沿，慢慢舒开。",
    ),
    pair(
      "把两条根引到渠的两头",
      "“各走各的，也好。”她把两枚竹签背靠背插好，留出中间一寸空土。",
    ),
    "scene-people/xu-zhaolan-standing-v1",
  );
}
function foundation(s: State) {
  const b = s.qiJourney.volume!,
    z = s.second!,
    f = z.flags;
  const bell = prior(s, "bell"),
    shoot = prior(s, "shoot"),
    feet = prior(s, "feet"),
    here = s.month < firstRosterEnds;
  if (["peak", "ferry", "commission"].includes(z.scene) && here)
    return meeting(
      "ford",
      "gong",
      "青嶂 · 车铃传音",
      bell?.pick === 0
        ? "两短一长。巩砚的声音从裂铃里钻出来。“头车那小子听得比我快。下趟换他领头，我站哪儿？”"
        : bell
          ? "“你串的那对铃救过我一回。”巩砚在传音符上打了个活扣。“我要教人接旗了。先教哪一手？”"
          : "“我想把头旗让出去。那小子只顾着冲，你说我头一趟跟不跟？”",
      pair(
        "请他去末车，等最后一声铃",
        "“行，让他自个儿数人头。”回音里传来一阵笑骂，最后一只铃响了，前面才肯动。",
      ),
      pair(
        "让新领队亲手接一次断索",
        "巩砚把头旗往路边一插。“有我拽着呢。来，撒手！”隔着符纸，你听见两声惊叫，跟着是一片笑声。",
      ),
    );
  if (["roads", "inn"].includes(z.scene) && here)
    return meeting(
      "soil",
      "xu",
      "药圃 · 一张叶笺",
      shoot?.pick === 0
        ? "“那片碎瓦裂了。细根钻过裂缝，竟开了花。”笺角粘着一粒瘪籽。“这一粒也留么？”"
        : shoot
          ? "“分渠那两棵，根尖又碰上了。”许照岚拓了两道细细的根纹。“结的籽只半粒饱，你说呢？”"
          : "许照岚寄来一张叶笺。“一筐芝籽，只有一粒不肯沉水。旁人让我扔了。”",
      pair(
        "替这粒瘪籽讨一只小盆",
        "“一只盆可够你折腾的。”叶笺一热，夹层里多了一幅小盆图。",
      ),
      pair(
        "与她约好，拓下根纹再放归山涧",
        "“也让山风试试。”一缕湿气沿着根纹，洇出半张山涧图。",
      ),
    );
  if (["invite", "stable", "flow", "core"].includes(z.scene)) {
    const alive =
      (!b.flags.peiPaid && !b.flags.studyAway && here) || peiHere(s);
    const lead =
      feet?.pick === 1
        ? "灯帖上留着你当年让开的那一寸。"
        : feet
          ? "帖角那道浅浅的印子，正踩在剑尖上。"
          : "半张灯帖，画着三道脚印。";
    const can = alive && !f.sever && !b.flags.betray;
    return meeting(
      "fourth",
      "pei",
      can ? "剑帖 · 追锋" : "旧剑帖 · 未完的一笔",
      lead +
        (can
          ? f.fourth
            ? "裴逐风写道：“雪地里那第四剑，你再拆一遍试试。”"
            : "“我若再多出一剑呢？”落款的裴字几乎戳破了纸。"
          : f.sever
            ? "那道抹掉足印的鞘痕还在。"
            : b.flags.betray
              ? "灯油凝在边上。欠他的半步，还没有还。"
              : "翻到背面，纸上还有半道没写尽的剑光。"),
      pair(
        "顺着笔锋，续一剑追影",
        can
          ? "裴逐风一口气圈了三个破绽。“总算有人敢往前抢了！”"
          : "你在自己的摹本上留下一道极快的斜锋，没去动他的原帖。",
      ),
      pair(
        "停笔留白，给后来人试招",
        can
          ? "空白处很快多了一行小字。“成。等我碰上个更快的，再填给你。”"
          : "你把那半张摹本留给演法台。末尾空着，落款仍是裴逐风。",
      ),
    );
  }
}
function golden(s: State) {
  const v = s.high!,
    b = s.qiJourney.volume!,
    step = prior(s, "fourth"),
    seed = prior(s, "soil"),
    bell = prior(s, "ford");
  if (["return", "sea", "imprint"].includes(v.scene))
    return meeting(
      "margin",
      "shao",
      "青岳剑院 · 小字夹批",
      "“前辈，我叫邵平，替剑院拓谱的。”一页纸折了七折，展开尽是小脚印。" +
        (step?.pick === 0
          ? "“您补的斜锋我追不上。我若先看影子，算取巧么？”"
          : step
            ? "“您留下的空白，我填了七回，师兄说都不成。您瞧哪张能用？”"
            : "“大家都说裴逐风的剑快。可我腿短，练到第三步就踩自己的袍子。”"),
      pair(
        "请他把七步缩成三步",
        "“三步也成？”邵平撕掉半页纸，在窄处重新踩了一遍。“这回，我够得着了。”",
      ),
      pair(
        "圈出他摔倒后撑地的那只手",
        "“这也算一招？”纸上多了一道倒写的剑痕。邵平在旁边规规矩矩注了个‘摔’字。",
      ),
    );
  if (v.scene === "assembly" && v.power < 599)
    return meeting(
      "seed",
      "lin",
      "青岳丹堂 · 夹在药签里的信",
      "丹堂弟子林穗寄来一张药签。“前辈，我不想再分炉火了。我想领一块谁也种不活的地。”" +
        (seed?.pick === 0
          ? "签尾还描着许照岚那只小盆。"
          : seed
            ? "她照着许照岚的根纹，画出一条干涸的山涧。"
            : "药签上粘着白花花的盐壳。"),
      pair(
        "问她，地底下可还有活根",
        "林穗寄回一段发白的根须。“我挖了三尺。只剩这一根，还在吸水。”",
      ),
      pair(
        "替她在药签上画一场夜雨",
        "“天亮前把雾收进土里？”她把小小的聚露阵画了三遍，最后一遍只剩两笔。",
      ),
    );
  if (v.scene === "seals" && v.power < 899)
    return meeting(
      "banner",
      "gong",
      "听松药队 · 换过几代的头旗",
      (bell?.pick === 0
        ? "末车的铃先响，头旗才动。"
        : bell
          ? "新领队上任，头一件事还是接断索。"
          : b.flags.beltKnot
            ? "旗角缀着个一咬便松的腰带结。"
            : "头旗背面缝着一只磨白的旧铃。") +
        "药队带来一张阵图。新弟子想把巩砚的老规矩挪到飞舟上。",
      pair(
        "把末舟那声铃接进护阵",
        "小舟坠在风尾，领舟的阵灯便暗了一盏。直到它追上来，七盏灯才一起亮。",
      ),
      pair(
        "给每条舟索都留一个活扣",
        "最重的舟索一断，旁边六条同时接住了它。阵图背后添了一行字。‘老巩的结，天上也好使。’",
      ),
    );
  if (v.scene === "test" && v.power < 1200) {
    const start = prior(s, "margin");
    return meeting(
      "test",
      "shao",
      "剑院回拓 · 一柄木剑",
      start
        ? (start.pick === 0
            ? "剑院送回一柄短得出奇的木剑。三步之间，便能护住身后的孩子。"
            : "剑院的入门谱上，头一式赫然是个‘摔’字。摔下去，剑锋却挑了起来。") +
            "页角的小字还写着‘拓谱弟子邵平’。"
        : "剑院的旧谱里夹着七张废纸。落款邵平，最短的那张，只够画半步。小弟子把它单独装订了一册。",
      pair(
        "把邵平的名字从页角移到卷首",
        "新拓本送到山下，卖木剑的铺子也学着刻了两个小字。",
      ),
      pair(
        "把他的废稿和正谱订在一起",
        "孩子们挨个试那几步错招。有人跌倒了，坐在地上笑，捡起剑又试了一遍。",
      ),
    );
  }
}
function soul(s: State) {
  const v = s.high!,
    c = v.lives?.student,
    root = prior(s, "seed"),
    lesson = prior(s, "test");
  if (["emerge", "tea", "middle"].includes(v.scene)) {
    return meeting(
      "return",
      "lin",
      "丹堂 · 盐地上的花",
      (root?.pick === 0
        ? "盐壳底下那截白根，已在几代药图上分出了细细的支脉。"
        : root
          ? "林穗那道两笔聚露阵，沿着白花花的坡地铺了七里。"
          : "一捆旧药签，头一枚写着‘林穗试种，颗粒不收’。最后一枚，压着一朵小小的白花。") +
        "新来的丹童问：“这块地有名字么？”",
      pair(
        "照最初那张药签，题作穗田",
        "丹童把林穗写坏的第一张签嵌进田埂。风过处，数十穗白花齐齐低头。",
      ),
      pair(
        "把第一畦留给种坏过药的弟子",
        "石碑上多了行小字。‘种坏一畦，来此再领一畦。’底下很快挤满了歪歪扭扭的名字。",
      ),
    );
  }
  if (["onePlace", "peaks", "keys"].includes(v.scene) && v.power <= 600) {
    if (
      c &&
      active(s, "student") &&
      c.mission !== "away" &&
      c.mission !== "refused" &&
      !["retreat", "brewing", "recovery"].includes(c.stage)
    ) {
      const learnt = (
        {
          blade: "剑尖没动，松针已经断了",
          spring: "枯根还活着，孩子们偏不信",
          breath: "潮声断了，孩子们就跟着断气息",
        } as const
      )[c.art];
      return meeting(
        "pupil",
        "student",
        "渡口 · 沾了水的课帖",
        (c.instruction ? "你当年的批字还在纸背。" : "一张课帖横竖改了三次。") +
          "“师父，" +
          learnt +
          "。我讲了三遍，还不如您那一回。再讲一遍么？”",
        pair(
          "问他小时候最怕听哪一句",
          "“‘再来一遍’。”砚舟落完笔，自己也笑了。他把那句话抹去，叫孩子们挑一处自己想练的。",
        ),
        pair(
          "把笔递还给他，请他教你一次",
          "“师父，那我可真挑错了。”他把你画的那道灵息从头改到尾，只留了起笔一点。",
        ),
      );
    }
    return meeting(
      "pupil",
      "school",
      "剑院 · 第一次执教",
      lesson?.pick === 1
        ? "后辈寄来邵平的废稿。“这几招全是错的。第一堂课，真让我教这个？”"
        : "一张新拓本，页角粘着木屑。“前辈，今日头一回教人，我的手比他们抖得还厉害。”",
      pair(
        "回他一张自己写歪的剑帖",
        "剑帖贴上了演法台。头一个学剑的孩子歪着头，把那道歪痕也学了去。",
      ),
      pair(
        "让他先把木剑交给最小的孩子",
        "一阵木剑落地的脆响。孩子先笑了。执教的那双手也慢慢稳了下来。",
      ),
    );
  }
  if (v.scene === "note" && v.power < 1799) {
    const partner = v.bond;
    if (partner === "su" && active(s, "su"))
      return meeting(
        "night",
        "su",
        "枕边 · 一点潮声",
        "婉宁把两只螺壳碰了碰。“夫君，猜猜看。哪只里头是咱们头一回听过的水声？”",
        pair(
          "将左边那只贴在她耳边",
          "“这只是昨天的。”她听了半晌，悄悄把它也收进旧匣。“再过些年，它也算头一回了。”",
        ),
        pair(
          "不猜了，听她再讲一遍",
          "“那一日啊……你把水图拿反了。”她学着你当年的样子，把两只螺壳也摆反了。",
        ),
      );
    if (partner === "qin" && active(s, "qin"))
      return meeting(
        "night",
        "qin",
        "北岭 · 一张烫手的纸",
        "纸中央烫了个窟窿。“夫君，听雪没崩，是我的茶碗崩了。说吧，这一刀算谁赢？”",
        pair(
          "认输，许她下一炉的第一盏茶",
          "纸面浮出个滚圆的碗底印。“得用你那只碗。缺口的那只，我用惯了。”",
        ),
        pair(
          "把纸折成两只小碗，约她再比",
          "两只小碗只回来一只。碗底有字。“另一只归我。再比，茶凉了算你输。”",
        ),
      );
    if (
      active(s, "he") &&
      !v.marks.some((m) => ["ambushHe", "brokenVow"].includes(m))
    )
      return meeting(
        "night",
        "he",
        "北台 · 空剑匣",
        v.marks.includes("heNote")
          ? "“上回隔纸试招，剑痕还在。如今不动剑，你守得住那半招么？”"
          : "贺崇寄来一只空剑匣。“刀剑都搁下。若只剩一口气，你拿它做什么？”",
        pair(
          "把余息封在匣底，等他开匣",
          "匣盖原封退回，底下多了一个针眼。“你以为我还会上当？”",
        ),
        pair(
          "留给身后的人，自己退半步",
          "“我偏往前走。”落款的最后一笔却往回挑，稳稳护住了后半张纸。",
        ),
      );
    return meeting(
      "night",
      "school",
      "山门 · 留灯",
      "青岳山门拆下第一盏旧灯。灯台上另装了一盏新的。守夜弟子问起，换下的灯该放在哪儿。",
      pair(
        "留在演法台，照最后一个收剑的人",
        "灯罩上指印层层叠叠，最矮的一道才及膝。",
      ),
      pair(
        "放到山脚，让第一次上山的人看见",
        "山脚那盏灯亮了。雾中，有人把走偏了的小弟子牵回石阶。",
      ),
    );
  }
  if (v.scene === "one" && v.power < 2399) {
    const knot = prior(s, "banner"),
      young = prior(s, "pupil");
    return meeting(
      "pass",
      "school",
      "青岳 · 众人合阵",
      (knot?.pick === 0
        ? "末舟铃声接进了阵眼。"
        : knot
          ? "阵脚之间，条条灵索都打着活扣。"
          : "青岳后学送来一张护山阵图。") +
        (young?.who === "student" ? "角上有砚舟改过的笔迹。" : "") +
        "阵图分成两路，都缺最后一笔。你先试哪处？",
      pair(
        "从剑院起势，留出转身的余地",
        lesson?.pick === 1
          ? "一名弟子摔倒了，手里的木剑顺势挑开逆流。阵里响起一片笑声。"
          : "短剑贴着山门绕了三转，阵外迷路的少年也跟了进去。",
      ),
      pair(
        "从丹堂引水，给枯脉留一道生机",
        prior(s, "return")?.pick === 0
          ? "穗田那头先亮起一点微光。盐地底下，细小的支脉纷纷接上。"
          : "最细的一道荒脉先活了过来。守阵的丹童满手是泥，没舍得松。",
      ),
    );
  }
  if (["windLetter", "gate"].includes(v.scene) && v.power >= 2399) {
    const trial = prior(s, "pass"),
      night = prior(s, "night");
    const old =
      night?.who === "su"
        ? night.pick
          ? "两只摆反的螺壳压着信。"
          : "一只螺壳压着信，里面还是那日的潮声。"
        : night?.who === "qin"
          ? night.pick
            ? "纸折的小碗还在。"
            : "缺口的茶碗还搁在手边。"
          : night?.who === "he"
            ? "空剑匣里多了一封信。"
            : "";
    return meeting(
      "last",
      "school",
      "天门前 · 一册无名谱",
      old +
        (trial
          ? trial.pick === 0
            ? "扉页拓着合阵那天的剑痕。"
            : "扉页压着合阵那天的一枝新叶。"
          : "山门送来一本由无数双手添过字的旧谱。") +
        "“前辈，封面还空着。我们该写谁的名字？”",
      pair(
        "一笔一笔，写下教过我本事的人",
        "名字挤出纸边。有人接上第二页，又有人摊开了第三页。",
      ),
      pair(
        "把最后一页留给头一回上山的人",
        "新墨落得很重。一个小小的名字，端端正正写在最中间。",
      ),
    );
  }
}
export function meetingNow(s: State) {
  const b = s.qiJourney.volume,
    v = s.high;
  if (
    !b ||
    s.version < 190 ||
    s.social.gender !== "male" ||
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.crossing ||
    b.scene === "duel" ||
    receiving(s) ||
    s.second?.duel ||
    v?.duel ||
    v?.trip ||
    v?.raid ||
    v?.council?.visit
  )
    return;
  const event = v
    ? s.realm === 2
      ? golden(s)
      : soul(s)
    : s.second
      ? s.realm === 1 && foundation(s)
      : !s.realm && early(s);
  const last = b.visits?.at(-1);
  if (!event || (last && windows.indexOf(last.at) >= windows.indexOf(event.at)))
    return;
  return event;
}
