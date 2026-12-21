import type { State } from "../world";
import { spiritReadiness } from "../spirit/profile";

export type SpringChoice = "liftRoot" | "traceEcho" | "stoneKey";
export type VaultChoice = "readSeal" | "cutPin";
export type QiChoice = SpringChoice | VaultChoice;
export type PactChoice = "saveYe" | "breakSword" | "splitFlow";
export type Choice = QiChoice | PactChoice;
export const isQiChoice = (a: string): a is QiChoice =>
  a === "stoneKey" || a === "liftRoot" || a === "traceEcho" || a === "readSeal" || a === "cutPin";

interface Offer {
  id: Choice;
  label: string;
  detail: string;
  source: string;
  cost: number;
  error: string;
  result: string;
}
interface Opportunity {
  title: string;
  cue: string;
  image: string;
  hp: number;
  offers: Offer[];
}
export function interruption(d: { turn: number; choice?: Choice }) {
  if (d.turn >= 3) return;
  const left = d.turn === 1 ? "两合" : "一合";
  switch (d.choice) {
    case "cutPin":
      return "铜销已断，石臂卡住。还可免受" + left + "反击。";
    case "splitFlow":
    case "breakSword":
      return "剑诀已断，贺崇还有" + left + "无法还击。";
  }
}

export function capabilities(s: State) {
  const sense = spiritReadiness(s).effectiveSense;
  const main = s.journey?.main;
  const insight = s.wisdom >= 8 && s.study >= 3;
  const strong = s.root >= 8;
  const blade = main === "blade" || s.mastery >= 8 || s.path === "sword";
  const pry = strong || (s.mastery >= 4 && blade);
  const echo = s.qiJourney.springFind === "traceEcho";
  const stone = s.qiJourney.springFind === "stoneKey";
  const read = main === "breath" || insight || sense >= 10;
  const studied = main !== "breath" && s.qiJourney.preparations?.[0]?.wander === 3 && s.qiJourney.preparations?.[1]?.wander === 3;
  const key = stone || echo || read || studied;
  const divided = echo && (sense >= 12 || insight);
  const joint = divided || (s.qiJourney.vaultFind === "cutPin" && s.secretPact?.preparation === "anchor");
  return { main, sense, insight, strong, blade, pry, echo, stone, read, key, studied, divided, joint };
}

// Only a settled exchange opens a window. Committing is a stance, not a second turn.
export function encounter(s: State): Opportunity | undefined {
  const q = s.qiJourney,
    p = s.secretPact;
  const d = s.realm === 0 ? q.duel : s.foundationJourney.duel;
  if (
    s.social.gender !== "male" ||
    !d ||
    d.turn !== 1 ||
    d.choice ||
    s.pending ||
    s.status !== "alive" ||
    !d.combatScale
  )
    return;
  const pact =
    s.realm === 1 &&
    s.foundationJourney.duel?.id === "pactRival" &&
    p.stage === "betrayed" &&
    p.trial === "division" &&
    p.aggressor === "rival";
  if (!pact && (s.realm || q.node !== 3 || q.trial)) return;
  const { main, sense, insight, strong, blade, pry, echo, stone, read, key, studied, divided, joint } =
    capabilities(s);
  const cost = Math.ceil((d.maxHp ?? d.hp) / 4);
  const bone = strong ? "根骨 " + s.root : "";
  const sword = main === "blade" ? "听松剑经" : s.path === "sword" ? "听风" : "剑意 " + s.mastery;
  const mind = insight ? "悟性 " + s.wisdom + " · 心得 " + s.study : "有效神识 " + sense;
  const reading = main === "breath" ? "归元息" : mind;
  const herb = main === "spring" ? "长春诀" : s.path === "wood" ? "识草" : "";
  const sources: Record<Choice, string> = {
    liftRoot: herb || bone,
    traceEcho: reading,
    stoneKey: bone || "剑意 " + s.mastery,
    readSeal: stone ? "钟纹石钥" : echo ? "分流法" : studied ? "两度勘阵" : reading,
    cutPin: blade ? sword : bone,
    saveYe: bone || (main === "spring" ? herb : p.preparation === "anchor" ? "备有阵钉" : ""),
    breakSword: q.vaultFind === "cutPin" ? "截流手" : blade ? sword : "",
    splitFlow: divided ? "分流法 · " + mind : "截流手 · 阵钉",
  };
  const offer = (
    id: Choice,
    label: string,
    detail: string,
    result: string,
    price = 0,
    error = "",
  ): Offer => ({
    id,
    label,
    detail,
    result,
    source: sources[id],
    cost: price,
    error: error || (price >= d.hp ? "气势不足，撑不过这一击" : ""),
  });
  if (pact) {
    const steady = strong || main === "spring" || p.preparation === "anchor";
    const cut = blade || q.vaultFind === "cutPin";
    const offers = [
      offer(
        "saveYe",
        steady ? "横身架住外桩" : "硬接一剑，拉住叶照",
        "胜后与叶照合力走通出府逆流，贺崇仍会出剑。",
        "你横臂捞起绳结。叶照翻上石台，反手钉牢外桩。「只管接剑，退路交给我！」",
        steady ? 0 : cost,
      ),
      offer(
        "breakSword",
        "截断贺崇的剑诀",
        "封住他接下来两合的攻势。胜后仍须走逆流。",
        "你压住贺崇的右腕，剑光在他掌中熄灭。叶照松手攀上高石，另寻落桩处。",
        cut ? 0 : cost,
      ),
    ];
    if (joint)
      offers.unshift(
        offer(
          "splitFlow",
          divided ? "分流牵绳，同时截剑" : "扣住阵钉，回刃救人",
          "保住叶照与外桩，封剑两合。胜后两人合力出府。",
          "绳结一紧，叶照踏着回浪上岸。贺崇的剑还未出鞘，腕上已缠了半截绳。",
        ),
      );
    return {
      title: "外桩断裂",
      hp: d.hp,
      image: "sword-refined",
      cue: "叶照脚下一空，一只手还缠着归绳。贺崇右腕微颤，剑尖压住了绳头。",
      offers,
    };
  }
  if (!q.gates) {
    const herbal = main === "spring" || s.path === "wood";
    return {
      title: "泉底两道水光",
      hp: d.hp,
      image: "ziyun-root",
      cue: "蛇尾压着一株赤须参。银纹逆水而上，没入石缝。" + (pry ? "缝里卡着一枚刻有钟纹的石钥。" : ""),
      offers: [
        offer(
          "liftRoot",
          herbal ? "循根托起赤须参" : "扛起蛇尾，抢下活根",
          "胜后服下活根，寿限延长十五年。银纹随水消散。",
          "你把带泥的活根裹进湿布，银纹没入石隙。",
          herbal || strong ? 0 : cost,
        ),
        offer(
          "traceEcho",
          "循银纹悟分流法",
          "胜后能辨内府暗室。日后悟性 8 且心得 3 或有效神识 12，可同时救人截剑。",
          "你分出一缕气息追入石隙。两道回流同时缠上指尖，赤须参已随浪漂远。",
          0,
          read ? "" : "需主修归元息、有效神识 10，或悟性 8 且心得 3",
        ),
        ...(pry
          ? [
              offer(
                "stoneKey",
                strong ? "扳开石缝，拔出石钥" : "剑尖入隙，挑出石钥",
                "胜后凭石钥打开内府暗门，可取借岁阵图。活根与银纹随水而去。",
                "石钥落入掌心。钟纹下的小字露了出来。「听三响，入内府。」",
              ),
            ]
          : []),
      ],
    };
  }
  return {
    title: "石臂下的暗门",
    hp: d.hp,
    image: "manual-lantern",
    cue: "石臂悬住，铜销一寸寸缩进肘弯。两只阵眼都亮了，脚下却响起第三声钟。",
    offers: [
      offer(
        "readSeal",
        stone ? "嵌入钟纹石钥" : echo ? "以分流法叩开暗门" : studied ? "循两座古阵的旧纹叩门" : "循第三声钟拓阵",
        "凝元后可引泉底回流入借岁阵。耗阵枢与 96 灵石修为 +24，或折寿十二年 +30，最多至 320。石臂仍会落下。",
        "你沿暗门按下掌印。石粉落尽，一卷古阵图贴上掌心。",
        stone || echo || main === "breath" ? 0 : cost,
        key ? "" : "需石钥、分流法、两度勘阵、主修归元息、有效神识 10，或悟性 8 且心得 3",
      ),
      offer(
        "cutPin",
        blade ? "听隙截断铜销" : "以肩撞断铜销",
        "打断重砸，封住两合攻势。胜后习得截流手，可借阵钉救人截剑。若通过宗门护送考校并研修听松剑经，凝元后至修为 300 前吐纳更快。暗门合拢。",
        "铜销应声飞出，石臂卡在半空。你顺势一扣，记下卸开关节的手法。",
        blade || strong ? 0 : cost,
      ),
    ],
  };
}

export function offerAt(s: State, id: Choice) {
  return encounter(s)?.offers.find((o) => o.id === id);
}

export function commitChoice(s: State, id: Choice) {
  const option = offerAt(s, id);
  if (!option || option.error) return false;
  const summary = option.result + (option.cost ? "气势 −" + option.cost + "。" : "");
  if (isQiChoice(id)) {
    const q = s.qiJourney;
    q.duel!.choice = id;
    q.duel!.hp -= option.cost;
    q.last = summary;
  } else {
    const q = s.foundationJourney;
    q.duel!.choice = id;
    q.duel!.hp -= option.cost;
    q.last = summary;
  }
  return true;
}

export function secureFind(s: State, choice?: QiChoice) {
  const q = s.qiJourney;
  switch (choice) {
    case "stoneKey":
      q.springFind = choice;
      return "取得钟纹石钥。内府钟声响起时，可凭此开启暗门。";
    case "liftRoot":
      q.springFind = choice;
      s.limit += 180;
      return "赤须参还在抽新芽。你嚼碎参须，热气直透胸腹。寿限延长十五年。";
    case "traceEcho":
      q.springFind = choice;
      return "两股灵息在掌中各走一脉。悟得分流法，能在内府循暗流探门。";
    case "readSeal":
      q.vaultFind = choice;
      return "带出暗室的借岁阵图。炼化晶髓后可在洞府路引旁启阵。若要用灵石代替寿元，须留好失灵阵枢。";
    case "cutPin":
      q.vaultFind = choice;
      return "习得截流手。若有人替你钉牢阵脚，便能借绳索隔空截剑。";
    default:
      return "";
  }
}
