import { yuArchive } from "../timeline/cultivators";
import { estateChangedHands, inheritedDecision, nextEstate } from "./estate-shift";
import { ferryAfterPassage, wellForms } from "./ferry-passage";
import type { State } from "../world";
import type { Side } from "./state";
import { sideChoices } from "./content";
import { laterDecision, laterGate, snowHandedOver } from "./snow-reunion";

// Read-only scenes follow facts already recorded by the journey commands.
export function ferryScene(s: State): string {
  const q = s.foundationJourney;
  if (q.ferry === 4)
    return ferryAfterPassage(s)?.scene ?? "渡船已经离岸，下一班正靠近石阶。";
  if (q.ferry === 3)
    return "执卫退到渡牌后，空船仍系在岸边。有人试着拎起行囊，却不敢先走。祝庭看着你，没有再提那张空名籍。";
  if (q.ferry === 2)
    return q.inheritance === "none"
      ? "石偶停在阶下。石壁上三条运功痕迹在此处分开，一条绵长，一条凌厉，一条在回流中始终不动。你将手贴上石壁，选一条继续推演。"
      : `「${wellForms[q.inheritance].name}」的拓纸已收进衣襟。石阶顶上一杆长枪拦住去路。执卫把空名籍推向你：“祝先生说，先签了，再走。”`;
  return "井口石阶湿了半截。水往下落，一缕灵流却贴着刻痕上行。你也试着逆转腕间那口气，仍旧卡在老地方。渡头的铜铃响了，船空着半边，一位背药筐的渡客还攥着凭单站在岸上。";
}

export function sideScene(s: State, side: Side): string {
  const step = s.foundationJourney.sides[side].step;
  if (side === "estate" && estateChangedHands(s)) {
    if (step === 3) return inheritedDecision(s.foundationJourney.sides.estate.outcome) ?? "";
    return [nextEstate.entrance, nextEstate.opened, nextEstate.tested][step]!;
  }
  if (side === "snow" && snowHandedOver(s)) {
    if (step === 3) return laterDecision(s, s.foundationJourney.sides.snow.outcome) ?? "";
    return [laterGate.entrance, laterGate.trial, laterGate.tested][step]!;
  }
  if (step === 3)
    return (
      sideChoices[side][s.foundationJourney.sides[side].outcome]?.result ?? ""
    );
  if (side === "inn") return step === 2
    ? "阿团放下提梁，趴回两只山雀身边。老人蹲下来，抹开草窝边一小片湿痕，抬头看看漏水的檐口。"
    : "";
  if (step === 0) return "";
  if (side === "estate")
    return step === 1
      ? "两份遗嘱并排放在檐下。阙明棠按着传庄的那页，许芦指着后来补下的欠账，谁也没再开口。药圃的水闸又响了一声，你收好育苗记录，先去查看阵眼。"
      : "护圃阵平息，老根下面露出药工一代代补接的细渠。许芦认出父亲的记号，阙明棠也看见阙家的账里从未写过这些人。药圃救活了，旧欠却不能只拿下一季收成来抵；门口的人还在等。";
  return step === 1
    ? "季衡带来的封门令与韩肃另发的西门令放在一起。温蘅将少报过的原诊页收好，跟你走到雪线外。主门旧闸已经弯了，西门槽里却还留着断绳。"
    : "你从西门退上来，引绳还压得掌心发麻。主门的门杆已弯，雪没翻过闸；西门的绳槽没垮，引绳还承得住一个人的分量。季衡接过绳头。温蘅摊开原诊页，把抄写的纸搁在旁边等你。";
}

export const sideTrialResult = {
  estate:
    "乱流退去，你与许芦扒开老根下的泥，找到几代药工补接的细渠，记号与育苗记录一一相合。阙明棠蹲下来，擦去一块木签上的泥：“这片是你父亲接活的？”许芦点头，又指向更深处。她望着连成一片的渠，半晌没有起身。",
  snow: "你稳住主门，雪潮仍将闸杆压弯；转到西门，缺了阵石的留引却能借绳槽接起。韩肃另发的封门令截断了这条退路。季衡试着拉住绳头，手背青筋绷起：“当夜若有人在这里……”温蘅将原诊页展平，一行行读出未归者的名字，他没有把话说完。",
};

export function kinLead(s: State) {
  const q = s.foundationJourney;
  if (s.realm !== 1 || q.sister !== "promised" || q.ferry < 2) return "";
  return yuArchive(s)
    ? "无名渡的守案药师翻出两封郁家旧信。一封在尺袋里，一封从侧院来。"
    : "无名渡侧院又响起捣药声。渡边的郁青把那张讣帖折了又展开。";
}

export function sisterNote(s: State): string {
  if(yuArchive(s))return s.foundationJourney.sister==="reunited"?"郁家旧信与药案俱在。讣帖上写的死讯是假的。":s.foundationJourney.sister==="none"?"":"郁青留下的讣帖，可去无名渡侧院核实。";
  if (s.foundationJourney.sister === "reunited")
    return "郁青姐姐：已在无名渡与郁晚舟当面重逢。她仍在照料伤者，尚未与弟弟一同归家。";
  if (s.adventure.mist.station && s.expedition.cleared === 3)
    return "郁青姐姐：废驿记录证实她曾随队救治，近况仍待打听。";
  if (s.expedition.cleared === 3)
    return "郁青姐姐：药签指向雾海废驿，可前往核对交接簿。";
  if (s.foundationJourney.sister === "promised")
    return "郁青姐姐：讣帖来历可疑，已答应在无名渡打听消息。";
  return "";
}

export function homeScene(s: State): string {
  const q = s.foundationJourney;
  if (q.rescue === 2 || q.rescue === 3)
    return "程砚仍守着古道落脚点。" + (q.heroine.supplied
      ? "第一批药包已经送到。你把归绳一寸寸理过，换掉两处磨薄的绳扣。"
      : "内侧已有回讯。你把要送进石室的药包拆开，试着扎得再细些。");
  if (q.rescue === 1)
    return "断裂行牌放在灯下，石屑已从裂口落尽。你还没收到内侧回讯，把问讯的记号抄在纸边，准备再去古道辨认。";
  if (q.condensation)
    return "你在窗下运完一周天，沉井所学与稳脉法已能顺畅衔接。灯焰被吐息带得轻轻一晃，丹田里的灵息却稳稳收住。";
  if (q.rescue === 4)
    return "古道接应之后，你回听松歇脚。绳结已经收好，两股相冲灵流的触感仍留在腕间。你展开沉井拓纸，试着用稳脉法把这两股灵流接成一个完整周天。";
  if (q.inheritance !== "none")
    return "沉井里拓下的铭记摊在桌上。你按所学调转灵息，原先淤在腕脉的那一线已能缓缓通过。窗外山风正起，你想试试这门法在更深的乱流里能走多远。";
  return "";
}
