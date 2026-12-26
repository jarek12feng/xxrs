import { parting } from "./foundation-journey/tide-cliff/record";
import { married, former } from "./ties/record";
import { withdrew } from "./nascent-journey/fourth/consequence";
import { companionIntimacy, suPromiseGreeting, surveyTerms } from "./companion-voice";
import { companionContact } from "./nascent-soul/contact";
import type { State } from "./world";
import { companionPresent } from "./friend-journey/presence";

export function socialConversation(s: State): readonly string[] {
  const r = s.social;
  if (!r.met || !r.gender || !companionPresent(s)) return [];
  const su = r.gender === "male";
  const q = s.foundationJourney;
  if (married(s)) {
    const w = s.nascentJourney?.war;
    if (w?.north && !w.feud) return ["你收到贺崇的战帖了吧？", "我拦不住他。你能不能答应我，把古渡的潮阵撤了？他那边我去劝。"];
    if (w?.feud === "defeated") return ["他把洞府封了。等我送完最后一班船，就回去守着他。"];
    if (w?.feud === "exile") return ["船走远了。道友还要查哪段水路？我把公图找给你。"];
    if (s.ties?.loss) return ["他还没下台么？下游的缆都收齐了。"];
  }
  if (withdrew(s.nascentJourney?.fourth)) return ["道友，交图请去渡房吧。往后我只跟当值的船工交接。"];
  if (married(s)) return ["我跟贺崇一人量了一岸。道友，劳你看看，两张图上的浅滩可对得上？"];
  if (parting(s)) return ["道友把量好的那段搁在桌上吧。我校完公图就走。"];
  if (former(s)) return ["劳你帮我看看这段山路吧。你从前总能挑出我画错的地方。"];
  if (su && surveyTerms(s) === "unsettled") return ["断潮崖的事还没说清。把你手里的副图也拿来，好么？"];
  const promise = suPromiseGreeting(s);
  if (promise) return [promise];

  const intimacy = companionIntimacy(s);
  if (su) {
    const { age, lifespan, confirmedGolden } = companionContact(s);
    if (age >= lifespan - 80 * 12 && confirmedGolden) {
      if (intimacy === "spouse") return ["夫君，别替我磨墨了。今儿让徒弟们自己落笔。", "陪我去一趟旧渡口吧。就咱们俩，不带图。"];
      if (intimacy === "beloved") return ["这几册水图，我交给后辈了。", "这张留下。你按着纸角的地方，我一直没舍得裁。"];
      if (q.reunion) return ["老朋友，来认认这张图。前头是我描的，后头换了好几双手。", "一眼就认出来了？我那会儿画山，总爱多添一道弯。"];
    }
  }
  if (intimacy === "spouse") {
    if (su) {
      if (s.realm === 3 && s.nascentSoul.emerged) return ["夫君，你渡劫的事，外头的人能讲上三天三夜。", "我只问一句，身上还有哪儿疼么？"];
      if (s.realm === 2 && companionContact(s).confirmedGolden) return ["夫君，我结丹那天写给你的信，你可还留着？", "才那么几句话，我写了三遍呢。你可不许笑。"];
      if (s.realm >= 2) return ["夫君，先别看图，帮我捂捂手吧。量了一天水，到这会儿指尖还是凉的。"];
      return ["夫君，帮我按住这边。哎，坐近些呀，隔着整张桌子怎么够得着？"];
    }
    if (s.realm === 3 && s.nascentSoul.emerged) return ["娘子，手给我。", "这几道雷落下来，我把阵盘的铜沿都捏弯了。你瞧。"];
    return [s.realm >= 2 ? "娘子，回来得正好。我刚把阵盘收了，陪我出去走走吧？" : "娘子，回来了？快来坐，我给你倒茶。"];
  }
  if (intimacy === "beloved") {
    if (q.bond === "promised") return ["墨还没干呢。你再想想也成，我陪着你。"];
    if (s.realm === 3 && s.nascentSoul.emerged) return su
      ? ["你倒好，结了婴，脚下连个响儿也没有。", "再走近些。让我好好瞧瞧你。"]
      : ["回来就好。门前的灯，我还给你留着呢。", "怎么，结了婴，便不肯牵我的手了？"];
    if (s.realm >= 2) return [su ? "你一闭关，我就忍不住往图上添路。瞧，兜了这么大一圈，还是想来见你。" : "回来啦？我在门口修灯，听着脚步就猜是你。"];
    return su ? ["回来啦！坐我身边吧，图待会儿再看。", "这一路好玩么？挑件我没见过的说给我听听。"]
      : ["你回来了！当心脚下的铜线。", "我把阵盘挪开些。来，坐近点儿。"];
  }

  const familiar = q.reunion || r.memories.length > 0 || r.answers.pledge === "friends";
  if (su) {
    if (s.realm === 1 && r.answers.pledge === "later") return ["那晚我说的话，你慢慢想。今日还跟从前一样，一块儿看看图吧。"];
    if (s.realm === 1 && !r.answers.pledge && q.cliff?.end === "reprint") return ["新印的图干了。先前说好要从头讲的，今日有空么？"];
    if (s.realm === 3 && s.nascentSoul.emerged && familiar) return ["苏婉宁见过……哎，你还真等着我行礼呀？", "老朋友，替我瞧瞧对岸。那片浅滩过了白石没有？"];
    if (s.realm === 2 && companionContact(s).confirmedGolden) return ["咱俩如今都是金丹修士了。下次量水，一人站一岸，看看谁先量准，怎么样？"];
    if (!familiar && s.realm >= 2) return ["前辈，能劳您看看这张图么？我有几处水线拿不准。"];
    if (r.answers.pledge === "friends") return ["老朋友，来得正好！这条山路我走了两遍，怎么都比旧图上多出二里。你来瞧瞧？"];
    if (!familiar && r.answers.meet === "share") return ["道友，我照着你那卷书，把槐树后的岔路添到图上了。你瞧，弯儿可画对了？"];
    if (!familiar && r.answers.meet === "help") return ["道友，你瞧图上这两片小叶子。下回见着那味草，我便在图上添一笔。"];
    return [familiar ? "你可算来了。上回咱们对过的路，我又去量了一遍。猜猜这次差了多少？" : "道友，这张图上你走过哪一段？说给我听听吧。"];
  }
  if (!familiar && r.answers.meet === "help" && s.realm === 1)
    return ["多亏你帮我裹了伤。道友，能再帮我扶一下阵盘么？我把这根铜线接上。"];
  if (!familiar && r.answers.meet === "share")
    return [s.realm >= 2 ? "前辈，您给我看的阵图上，第三道纹往回折了半寸。晚辈斗胆，想照着试一试。"
      : "道友，旧卷先别合上。你看，第三道阵纹拐了个弯，我少刻了这一折！"];
  if (!familiar) return [s.realm >= 2 ? "前辈，您来得巧。能否帮晚辈瞧瞧，这阵眼为何一过水就暗了？" : "道友来得正好。这道阵纹我越看越不对劲，劳你也瞧瞧？"];
  if (s.realm >= 2) return [s.realm === 3 ? "你都结婴了，我还在跟这几道阵纹较劲呢。快给我讲讲，哪一道雷最难接？" : "听说你结丹了！来，借我一缕丹元试试。看看这旧阵到底能亮到哪一级石阶。"];
  return [r.answers.walk === "care" ? "还记得你给药工上药的地方么？我给那儿添了盏灯。这回总算能看清脚下了。" : "来，替我扶一下阵盘。就知道你一来，我能腾出只手喝茶。"];
}
