import type { QiNarrative } from "./narrative-state";

type Motive = QiNarrative["motive"];
type Answer = Exclude<Motive, "unspoken">;
const lines = {
  ferry: {
    peak: "阿禾踮起脚，指了指山头。“那可说好了。头一回赢了谁，得写信告诉我。”",
    life: "阿禾把引荐纸压平。“等你白了头，咱们再来比谁跑得快。”",
    kin: "阿禾替你紧了紧背带。“那你也得护好自己。”",
    world: "阿禾指着渡口那株树。“百年以后，替我量量它有多粗。”",
    quiet: "阿禾把药囊往你怀里一塞。“路上慢慢想。船要走了。”",
  },
  comingOfAge: {
    peak: "“那年踮着脚才够得到的剑架，低了这么多。”",
    life: "“才四年。溪里的脸，差点认不出了。”",
    kin: "“阿禾，这回换我背你过溪了。”",
    world: "水里那道山脊，已不及你肩头高。",
    quiet: "“阿禾问的那句话……再走远些吧。”",
  },
  foundation: {
    peak: "“听松山那一剑，今日我也使得了。”",
    life: "“百年以后，我还能走下这道石阶。”",
    kin: "“下回石门再落，我一手就能撑住。”",
    world: "“山门外那道风壁，如今能过了。”",
    quiet: "“那天没答上来。今日，倒想试试御剑。”",
  },
  golden: {
    peak: "“听说云壁那头，有人能一剑分潮。”",
    life: "“这一口气，竟能绵延这么久。”",
    kin: "“这点丹火，够照亮一条夜航的船了。”",
    world: "“云壁那头，该是海了。”",
    quiet: "“丹中也有山河。若让阿禾猜，她猜得到么？”",
  },
  nascent: {
    peak: "“天下还有几人，肯接我的战帖？”",
    life: "“一晃这么多年，跑起来还和那天一样快。”",
    kin: "“我这一念，能赶在浪头前面了。”",
    world: "“从这儿望下去，渡口只剩一点青。”",
    quiet: "两道呼吸一齐歇下。耳畔依稀又响了三声铃。",
  },
} satisfies Record<string, Record<Answer, string>>;

export function firstAnswer(motive: Motive | undefined, scene: string) {
  if (!motive || motive === "unspoken" || !Object.hasOwn(lines, scene)) return "";
  return lines[scene as keyof typeof lines][motive];
}

type Ending = "stay" | "teach" | "ascend";
const lastWords = {
  peak: {
    ascend: "“阿禾，天外的第一场，我还没打呢。”",
    stay: "“明日开擂。我也下场。”",
    teach: "“来，试试你那一招。赢了我，榜首就换你的名字。”",
  },
  life: {
    ascend: "“阿禾，今天这段路，倒想走得慢些。”",
    stay: "“旧渡口到山门，还是我先跑到了。”",
    teach: "“写到驻颜这一页，我才想起，那时连一根白头发也找不着。”",
  },
  kin: {
    ascend: "“这回我系紧了背带。你瞧，绳结还是你教的那个。”",
    stay: "“天冷了。我得回去看看，还有谁没下山。”",
    teach: "“护身那一篇，我挪到卷首了。每个上山的孩子都得先学。”",
  },
  world: {
    ascend: "“再走一步，便能看看天门外的树了。”",
    stay: "“我还想看看，再过百年，渡口那棵树要几人合抱。”",
    teach: "“末页留了半幅空白，等百年后的人来添那株树的年轮。”",
  },
  quiet: {
    ascend: "“那天没说出口。如今，我还是想亲自过去瞧瞧。”",
    stay: "“船来了。这回我在岸上等人。”",
    teach: "“当年你问我的话，我也写进了书里。下面空了一行。”",
  },
} satisfies Record<Answer, Record<Ending, string>>;

export function lastAnswer(motive: Motive, ending: Ending) {
  if (motive === "unspoken") return;
  return { memory: lines.ferry[motive], now: lastWords[motive][ending] };
}
