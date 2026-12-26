import type { State } from "./world";
import { chartNight } from "./ties/record";
import { companionIntimacy, surveyTerms } from "./companion-voice";

export function companionReply(s: State, option: string): string {
  const su = s.social.gender === "male";
  const q = s.foundationJourney;
  const formal = su && surveyTerms(s) !== "familiar";
  switch (s.social.scene?.kind) {
    case "meet":
      if (su) {
        if (option === "recognize") return "连药庐那张图你都看过啦？那……纸角上那半块芝麻饼，你也瞧见了？";
        if (option === "help") return "溪边也有这味草呀。来，咱们顺着它找找，兴许真有条缓坡。";
        if (option === "share") return "咦，旧卷上画的岔路在槐树后头！借我抄两笔，成么？";
        return "这一说就说远了。来，你往这边坐，顺着我指的地方看。";
      }
      if (option === "recognize") return s.realm < 2 ? "你瞧见灯柱上那张修单了？那你过路的时候，灯还亮着么？" : "您见过我那张修单？那太好了。劳您告诉我，雨后那盏灯还亮不亮？";
      if (option === "help") return s.realm >= 2
        ? "多谢前辈。让您替我裹伤，实在过意不去。我换只手也能接线，您放心。"
        : "哎，轻点儿……多谢道友。我还当只划破了点皮呢。";
      if (option === "share") return "怪不得一接上就灭。劳烦再翻回去一页，我想把这道残纹描下来。";
      return "我家就在渡口。小时候我爹夜里撑船回家，全靠这几盏灯认路。";
    case "walk":
      if (option === "care") return su
        ? "好，我不往下探了。你问问他，腿还使得上劲么？"
        : "我这就接！等灯亮了再扶他起来，石阶上全是青苔。";
      if (option === "mark") return su
        ? "对，就画在那儿！走在最后头的人一抬眼也能瞧见。"
        : "看见了！我顺着你的记号往回找，断线就在这附近。";
      return su ? "等等我呀，我也跟你走后头。大伙儿别急，慢慢来！" : "你肯留下就好。劳你帮我照看最后那几位，我去接灯。";
    case "night":
      if (formal && chartNight(s)) return option === "promise"
        ? "有劳道友。明早守路人在山脚茶棚等你。"
        : "有劳。你誊干道这张，我来补雨后的水线。";
      if (chartNight(s)) return option === "promise"
        ? "那就劳烦你了。明早他在山脚的茶棚等你。"
        : "好啊，我把灯挪过来些。咱俩一人誊一半，天亮前来得及。";
      if (option === "promise") return su
        ? "真的？那我可记下了。到时候咱们还坐这儿，你得告诉我，山那头是什么样子。"
        : "那我得把好茶藏起来了。到时你还坐这儿，我给你沏。";
      return su ? "我也舍不得就这么走散呀。哪天路上碰见捎信的，给我带句话吧。"
        : "好，哪天得空就来。用不着提前捎信，我这儿总有热水。";
    case "watch":
      if (formal) return option === "thanks"
        ? "那就有劳了。记着画清楚脚下那一步。"
        : "道友请看。你右脚还没踩稳，剑尖就偏了半寸。";
      if (option === "thanks") return su
        ? "好呀。下回我上场，你可得站前头些，别叫我找不着你。"
        : "成。下回换你数我换气的拍子，可别也把自己憋着了。";
      return su ? "你看我画的这只脚。是不是早落了半步？我在台下都替你捏了把汗。"
        : "最后那口气换早了些。来，我用茶盖敲给你听，你照着试一回。";
    case "pledge":
      if (option === "friends") return q.cliff?.end
        ? "……好。往后就做朋友。哪天在渡口碰见了，可别躲着我呀。"
        : "好，就做一辈子的朋友。以后碰上难走的路，照旧叫我啊。";
      if (option === "later") return su
        ? "嗯，我等你想好了再说。……你别急着走呀，陪我再坐会儿，好么？"
        : "好。木符先搁我这儿。你哪天想说了，我都听。";
      if (!su) return "那我明日就来，好不好？……是不是太早了？";
      return q.cliff?.end ? "那就说好了！这回上船，我可要牵着你的手走。"
        : "那我就等你出关啦。到时候，可别忘了来找我。";
    case "background":
      if (formal) return "这点认路的本事，都是当年跟着师父一步步走出来的。道友若要查旧图，我去取。";
      if (companionIntimacy(s) === "spouse") return su
        ? "夫君，你小时候呢？也像我一样，整天惦记着往外跑么？"
        : "娘子，你也给我讲讲小时候的事吧。等我把饭热一热，咱们边吃边说。";
      return su ? "等我攒够了路费，就去旧图上那片空白的地方瞧瞧。你呢，想去哪儿？"
        : "等他能独自修好这盏灯，我就去看看那些古阵。哎，差点又忘了吃饭。";
    default: return "";
  }
}
