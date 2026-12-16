import type { State } from "../world";
import { estateGeneration } from "../world-revisits/seasons";

// Calendar appointments can be read before or after the change of hands.
// A missing foundation entry never supplies a made-up date for a reunion.
export function estateChangedHands(s: State, month = s.month) {
  return estateGeneration(s, month)?.stage === "successors";
}

export function lastEstateSpring(s: State) {
  const month = s.foundationJourney.springAppointments?.attended.estate;
  if (month == null || month >= s.month) return;
  return { month, elapsed: s.month - month, newRoster: estateChangedHands(s, month) };
}

export function fieldGreeting(s: State) {
  const hands = estateGeneration(s);
  const old = hands?.stage === "successors";
  const spring = lastEstateSpring(s);
  const life = s.estateLife;
  if (life.work?.kind === "medicine") return life.work.progress
    ? "小徒弟把湿叶摊开了。你捏捏背面，还有几层没干？" : "叶子干了。伸手摸摸，热气散透了没有？";
  if (life.work?.kind === "escort") return life.work.progress === 3
    ? "三道签都回来了。拿去给掌案过目，别把工钱忘了。" : "这批托你送了。出门前记得试试篓底，短坡上颠得厉害。";
  if (life.packing) return old
    ? "旧册上记着你会分层封药。我带的这个徒弟一折纸，四角就漏。借你的手给她瞧瞧？"
    : "小徒弟问，篓里一株干草也没垫，湿叶怎么就隔开了？你来，我腾张案子给你。";
  if (life.completed.medicine || life.completed.escort) return old
    ? "交接簿上有你的名字。我替你找到了，拿这页去问岑霁就成。"
    : "你那张签我留着呢。岑霁说，回头拿给她看，她就教你怎么折这层油纸。";
  if (old) return spring && !spring.newRoster
    ? "这页是许芦的字。急用的药先走，余下六株……落款是你！你也来分过药？"
    : "这块分水签背面刻着许芦两个字。你瞧，今天该我当值了。";
  if (hands && hands.months >= 40 * 12)
    return "小的们嫌我走得慢，水闸都抢着开。来，坐我旁边，帮我看看他们拣的药。";
  if (hands?.stage === "teach") return spring && spring.elapsed >= 12
    ? "你当年分湿草用的那张案子还在。我把药架挪到另一边了。瞧这孩子，惯用左手。"
    : "轮到我这垄了。别急着开闸，先看我徒弟拣的这两篓。都裹了油纸，哪一篓能送出门？";
  if (hands?.stage === "measure") return "轮到我这垄了。帮我卸一下背篓吧。走了趟山阴，这一层叶子全返了潮。";
  return "那边收完水，就轮到我这垄。你摸摸土，还潮着，今早用不着跟人抢了。";
}

export const nextEstate = {
  keeper: "阙家掌柜",
  worker: "许家药工",
  keeperArt: "/art/scene-people/lizhao-apothecary-v1.webp",
  keeperLines: [
    "明棠留下这只匣子，开匣得两家人在场。你也来做个见证吧。",
    "遗嘱的印我认得。可药工手里的簿子多出几垄苗，得顺水渠挖开看看。",
    "几家的记号都对上了。药圃还在，欠下的工钱也得认。你肯替我们落笔么？",
  ],
  workerLines: [
    "许芦留下的领药凭单，折痕都磨穿了。这一摞是几户人家的工钱，至今没销账。",
    "许芦把他爹那笔错账圈了出来。旁边这几户人家的工钱，还得去老渠对一对。",
    "老渠底下有我家的记号。旁边这两家也出过力，庄账上一个都找不见。",
    "验药的旧秤还在，先把这筐打开吧。",
  ],
  entrance: "药庄檐下，两家人把旧匣抬上桌。一叠未兑的药签底下，还压着几页发脆的欠条。",
  opened: "掌柜取出阙明棠收着的遗嘱。许家药工摊开补页，指着迟了几天的落款。「先偿工钱。」两家核过印，庄账上却少记了几垄苗。老渠那头又响起水声。",
  tested: "护圃阵平息，老根下面露出药工一代代补接的细渠。你和许家药工扒开渠底的泥，育苗簿上几户人家的记号，一一对上了旧木签。掌柜把签摆在庄账空白处，一枚一枚地描。",
};

export function inheritedDecision(outcome: string) {
  switch (outcome) {
    case "heir": return "阙家掌柜把祖宅契纸押在账下。几户药工先领了急欠，剩下的各自收好凭单。旧匾留了下来。";
    case "shared": return "许家药工划去「赏」字，添上育苗人的名字。新约按出力分成，账册两边都能查。掌柜提笔押印时，药车已经走远。";
    case "split": return "掌柜列出闲产，卖了先还急欠。两家分头接过药圃和库房，新站收下旧订单。卸下的匾放在旧秤旁。";
  }
}

export function inheritedClosure(outcome: string) {
  const line = outcome === "heir"
    ? { before: "祖宅还押着。这批药得开筐验过，你来帮我掌一回秤？", after: "今日谁验的药，谁点的工钱，都照旧写在同一行。" }
    : outcome === "shared"
    ? { before: "渠水先过哪一畦？两家各拿了一把签，请你帮着移一回苗。", after: "到了放水的时辰，就把签传下去。许家那姑娘已经拣好两篓药，在田边等着验呢。" }
    : { before: "还差一箱，劳你帮我抬到新站。", after: "新站还亮着灯。换班的药工自己排了时辰，没来问我。" };
  return { speaker: nextEstate.keeper, ...line };
}

export function inheritedHandover(outcome: string) {
  switch (outcome) {
    case "heir": return {
      scene: "许家药工把验药木牌翻到空白的一面，掌柜逐筐记下收药人的名字。刚解开绳，筐底就漏出几片褐色的根皮。",
      result: "你从筐底捡出两株旧根，掌柜补上新药。验药的木牌又添了一行，灵石 +8。",
    };
    case "shared": return {
      scene: "几株新苗挤在一起，细渠里的水都漫过了田埂。许家药工把分水签递到隔壁，自己卷起裤脚，等你来搭把手。",
      result: "你们把新苗移开，清水顺着细渠流进另一畦。两边各分了些新叶给你，灵草 +4。",
    };
    case "split": return {
      scene: "卸下的旧匾靠在秤旁。掌柜把最后一箱药捆牢，隔着河举起灯。新药站那头，也有人点亮了一盏。两盏灯之间，是刚铺好木板的小桥。",
      result: "你把药箱抬到新站。许家药工放下灯，腾手接住箱底，又把新配的药交给你，回春散 +1。",
    };
  }
}
