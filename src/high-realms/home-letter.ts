import type { State } from "../world";
import { homeMemory, ageAtMonth } from "../proof-chronicle/home-years";
import { pearRecord } from "../proof-chronicle/reflection";

// An echo can only put a scene on paper if that event actually happened.
// Each pair is two things one might tell the family about a part of the journey.
export interface Impression {
  id: string;
  name: string;
  place: string;
  subject: string;
  line: string;
  answer: string;
}
export type Leaves = [Impression, Impression];
export function letterLeaves(s: State): Leaves[] {
  const f: NonNullable<State["qiJourney"]["volume"]>["flags"] =
    s.qiJourney.volume?.flags ?? {};
  const entry = s.proofChronicle?.entries ?? [];
  const gate = "conclave/court-empty-v1";
  const hill = "scene2d/qingzhang-pass-v1";
  const river = "wayfaring/river-panorama";
  const home = "nascent-journey/pear-orchard";
  const pairs: Leaves[] = [];
  function leaf(
    id: string,
    name: string,
    place: string,
    subject: string,
    line: string,
    answer: string,
  ) {
    return { id, name, place, subject, line, answer };
  }
  const bag = leaf(
    "bag",
    "药囊",
    home,
    "initiation/ferry-herb-pouch",
    "背带磨坏了好几回。里头那个歪歪的「禾」字还在。",
    "她把手指伸进囊口。“我藏得那么深，还是叫你翻着了。”",
  );
  // Losing under the lamp and passing the lamp both set lamp. Only a vow proves the bout on that branch.
  const lamp =
    !f.lamp && (f.taught || f.keep || f.betray)
      ? leaf(
          "pei",
          "灯绳",
          gate,
          "characters/peizhufeng",
          "阿禾，头一回赢的是裴逐风。那晚我抢到了灯。",
          "“裴、逐、风。”她一字一顿念了两遍。“这回记住了。”",
        )
      : f.vow && f.lamp
        ? leaf(
            "loss",
            "灯下三剑",
            gate,
            "characters/peizhufeng",
            "上山先输给了裴逐风。说好了谁赢谁教，他真教了我。",
            "“原来山上也有比输了还赖着不走的。”她抿了抿嘴。“像你。”",
          )
        : undefined;
  const cart =
    f.press && !f.pledge
      ? leaf(
          "gong",
          "头车押帖",
          hill,
          "characters/gongyan",
          (f.lamp ? "头一回赢的是巩砚。" : "押车时，我赢了巩砚。") +
            "头车的押帖就在我手里。",
          "“巩砚。好，我记下了。”她往纸背一翻。“头一回输给谁呢？”",
        )
      : f.pledge
        ? leaf(
            "bridge",
            "桥下木撑",
            hill,
            "escort/cart",
            "我跟巩砚一道补了桥。他把押帖推给了我。",
            "她拿指头在纸上比了比。“这里还缺一根撑。下回我也去。”",
          )
        : f.win1
          ? leaf(
              "banner",
              "头旗",
              hill,
              "characters/gongyan",
              "我赢了巩砚。他把车辙抹掉，把头旗递给了我。",
              "“巩砚。好，得把这名字记下来。”",
            )
          : undefined;
  if (lamp || cart) pairs.push([lamp ?? bag, cart ?? bag]);
  const water = f.boat
    ? leaf(
        "hand",
        "断缆",
        river,
        "wayfaring/travel-boat",
        "药船那回断了缆。我抓住船工的手，把他拽了回来。",
        "她反过来握住你的手腕。“这手劲儿，够跑船了。”",
      )
    : f.rope
      ? leaf(
          "cord",
          "铜扣",
          river,
          "initiation/ferry-drift-basket",
          "断缆那回，药篓险些落水。多亏那枚青线铜扣。",
          "她捻了捻青线。“我就说，得多缝两针。”",
        )
      : bag;
  const pill = "items/foundation-pill";
  const lu = f.repaid
    ? leaf(
        "debt",
        "迟来的丹",
        river,
        pill,
        "欠陆迟的那枚丹，后来总算还上了。",
        "她长出一口气。“那你可要跟他说一声，叫他也别挂心了。”",
      )
    : f.chiDebt
      ? leaf(
          "owed",
          "欠条",
          river,
          pill,
          "我答应让陆迟先用。只有一枚丹的时候，我食言了。",
          "她将纸折好，又展平。“这句，跟他讲过么？”",
        )
      : f.gift
        ? leaf(
            "gift",
            "丹瓶",
            river,
            pill,
            "那一回我把筑基丹留给了陆迟。下山时手里空空的。",
            "“陆迟。”她在信上点了一点。“再回来，带他来家里吃饭。”",
          )
        : f.arm
          ? leaf(
              "wrist",
              "护腕",
              gate,
              "characters/luchi",
              "陆迟把我给的护腕扣得紧紧的，甩了两下手才走。",
              "“倒有个人能跟你搭把手了。”",
            )
          : undefined;
  if (lu || water !== bag) pairs.push([water, lu ?? bag]);
  const visit = entry.find(
    (e) => e.fact === "returnHome" || e.fact === "leaveHome",
  );
  const pear = pearRecord(s);
  const family = visit
    ? leaf(
        visit.fact === "returnHome" ? "visit" : "ticket",
        visit.fact === "returnHome" ? "回家的船票" : "退回的船票",
        home,
        "items/family-letter",
        homeMemory(s, visit)!.sentence,
        visit.fact === "returnHome"
          ? "“那三个月，你还记得呀。”"
          : "她把空船票拢进掌心。“这回，坐到开船再走吧。”",
      )
    : pear
      ? leaf(
          "measure",
          "一丈二尺",
          home,
          pear.fact === "pearBook"
            ? "memory-cinema/register"
            : "memory-cinema/cord",
          "我量过了。树长到一丈二尺了。",
          "她张开双臂，低头看了看。“得再找几个人来。”",
        )
      : bag;
  const when = entry.find((e) => e.fact === "foundation")?.month;
  const flight = s.qiJourney.volume?.trail?.flight;
  const sky =
    flight != null
      ? leaf(
          "flight",
          "御剑",
          "wayfaring/sea-panorama",
          "hero-life/foundation-flight",
          ageAtMonth(s, flight) +
            "岁那年，我终于能飞了。山那头，还有好远的水路。",
          "“再低一点。往左，瞧！”她拽了拽你的袖子。“那是咱家的屋顶！”",
        )
      : leaf(
          "peak",
          "山门",
          "gate-cinema/path",
          "items/spirit-lantern",
          when != null
            ? ageAtMonth(s, when) + "岁那年，我筑了基。"
            : "这一趟，我走到了山门之上。",
          "她仰头数着石阶。数到一半，回头朝你一笑。",
        );
  pairs.push([sky, family]);
  return pairs;
}

export function letterIn(s: State, key?: string) {
  if (!key) return;
  const turned = key.endsWith("_open");
  const pair = turned ? key.slice(0, -5) : key;
  for (const [a, b] of letterLeaves(s)) {
    if (a.id + "_" + b.id === pair) return { send: a, keep: b, turned };
    if (b.id + "_" + a.id === pair) return { send: b, keep: a, turned };
  }
}
export function letterKey(path: readonly string[]) {
  const key = path
    .find((id) => id.startsWith("orchInk_"))
    ?.split(":")[0]
    ?.slice("orchInk_".length);
  return key && path.includes("orchTurn:turned") ? key + "_open" : key;
}

export function familyAnswer(s: State, key: string, recipient: string) {
  const { send, keep, turned } = letterIn(s, key)!;
  if (turned) {
    if (
      (keep.id === "loss" && send.id === "gong") ||
      (keep.id === "gong" && send.id === "loss")
    )
      return "“裴逐风。巩砚。”她把两个名字念了一遍。“这才是一封整信。”";
    if (keep.id === "bag")
      return "她把药囊翻过来，在那个歪歪的「禾」字上轻轻按了一下。";
    return keep.answer;
  }
  if (recipient === "book")
    return (
      "孩子把「" +
      send.name +
      "」那一页翻给同伴看。有人学着你当年的样子，踮起了脚。"
    );
  if (recipient === "father")
    return send.id === "bag"
      ? "父亲眯起眼。“阿禾，你瞧。他还背着呢。”"
      : "父亲看罢，把信又递了回来。“这段，念给我听听。”阿禾的女儿抢着念了起来。";
  if (send.id === "gong" && keep.id === "loss")
    return "“巩砚！”她笑起来，翻到纸背。“那头一回输的呢？不肯说呀？”";
  return send.answer;
}
