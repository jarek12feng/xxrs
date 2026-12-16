import { estateChangedHands } from "./estate-shift";
import type { State } from "../world";
import { snowHandedOver, snowPouchAge } from "./snow-reunion";

export const innWaymarkX = 56;

export function innMedicineNote(s: State) {
  const { sides, aftermath } = s.foundationJourney;
  if (sides.estate.step !== 3 || !aftermath.estate) return;

  if (estateChangedHands(s)) {
    switch (sides.estate.outcome) {
      case "shared": return "签背上印着许芦旧时的分水记号。许家药工用细线把药包挂低了些，旁边写着「小个子的也够得着」。";
      case "heir": return "送药签上新旧两方印并排。细看新印下，掌柜和药工各押了一笔。";
      case "split": return "新药站的签上画着盏小灯。值夜的药工在灯下留了取药的时辰。";
    }
  }
  switch (sides.estate.outcome) {
    case "heir":
      return "路牌背面压着阙明棠的送药签。签上添了许芦的押印，药筐送来前，两人已经验过。";
    case "shared":
      return "路牌背面夹着药工合署的送药签。许芦把自己那畦的分成换了几包药，托亭主留给赶夜路的人。";
    case "split":
      return "路牌背面夹着新药站的送药签。落款是许芦，纸角还沾着他挂在站门口那盏灯的灯油。";
  }
}

export function innSnowNote(s: State) {
  const { sides, aftermath } = s.foundationJourney;
  if (sides.snow.step !== 3 || !aftermath.snow) return;

  switch (sides.snow.outcome) {
    case "public":
      if (snowHandedOver(s)) return "路牌上系着一张新值簿。西门、主门各签了一回，两个名字分两行写。";
      return "路牌上系着季衡留下的西门检查记录。这次领队的是那日随你辨痕的新弟子，季衡只在末尾签了复核。";
    case "protect":
      if (snowPouchAge(s) !== undefined) return "温蘅的旧签上画了道青线长环。备用引绳的留话只记绳位。下面有人添了一行。「过西门时，一手托着孩子，另一手拿它借了力。多谢留绳的人。」";
      if (snowHandedOver(s)) return "掌药人的回签只写着绳位。西门避风石后的备用引绳仍能受力。";
      return "温蘅托亭主转告过路的药队，西门避风石后那截备用引绳仍能受力。留话只记绳位，落款只有温蘅。";
    case "repair":
      return "路牌旁挂着一截换下的旧引绳。那日跟你试绳的弟子留了字：新绳已换，他留下来教下一班的人。";
  }
}

export function innScene(s: State) {
  const { step, outcome } = s.foundationJourney.sides.inn;
  if (step < 2) return {
    image: "roadside-pavilion", trace: "叼灯的阿团",
    observation: "獾咬着提梁，从灶门边挤过去。地上落了一点灯油，两行湿脚印一直拐向溪边。",
    speech: step === 0
      ? "来檐下避避雨，面还在锅里。咦，我的灯呢？阿团，慢些，别又洒自己一身油！"
      : "它叼着灯往溪边跑了。我才添的油，你瞧，这一路都滴在石头上。",
  };
  if (step === 2) return {
    image: "inn-old-shelter-v1", trace: "檐下的旧灯",
    observation: "阿团把旧灯往怀里拨了拨。两只山雀挤在它肚皮旁，檐上每漏下一滴，湿痕便往草窝近一点。",
    speech: "轻点，窝里有两只小的。阿团，灯先放你这儿。待会儿天黑了，驿门也得让人看得见，我先看看这檐是从哪儿漏的。",
  };
  return outcome === "roof" ? {
    image: "inn-mended-shelter-v1", trace: "补过的竹檐",
    observation: "新竹篾扎紧了旧椽。雨顺着檐口落到石坎外，火边两双湿鞋下的草垫还是干的。", speech: "",
  } : {
    image: "roadside-pavilion", trace: "阿团的旧灯",
    observation: "灯留在小亭里。阿团卧在灯旁，两只山雀已经敢跳上它的背。隔溪回望，木路标正朝着桥头。", speech: "",
  };
}
