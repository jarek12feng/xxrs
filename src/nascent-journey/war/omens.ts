import type { State } from "../../world";
import type { JourneyPlace } from "../state";
import {
  canTend,
  frontAt,
  fronts,
  occupied,
  type Front,
  type War,
} from "./record";

// The ferry and the destination see the same blockade, at different dates.
const reports = {
  furnace: [
    "炉船刚靠岸，舱底淌着水。船家说澄渊宗正往山上运冰。",
    "炉船改走背风口了。澄渊宗不许它再靠炉桥。",
  ],
  valley: [
    "一担带霜的药苗退回了渡口。卖药的婆婆问，照霜门还要抽几天水？",
    "药农挑回两桶黄泥水。上游的泉眼已经封在冰底下。",
  ],
  steles: [
    "卖纸的铺子空了。澄渊宗连裁剩的边角都买去了。",
    "渡工捞起一卷废拓。碑上的字全叫人刮了，纸背还粘着石屑。",
  ],
  trialBank: [
    "前船带回半截银网，篙尖一碰，火星子直往手背上蹿。",
    "照霜门收紧了横江的网。掌船的摘下铜簪，换了根木头的。",
  ],
  gate: [
    "守闸人捎话来，门后的凿子响了三夜。",
    "守闸人的腰牌钉在了告示上。闸口换了澄渊宗的人。",
  ],
} satisfies Record<Front, [string, string]>;
export function passageRumor(
  s: State,
  to: JourneyPlace | undefined,
  months: number,
) {
  const w = s.nascentJourney.war,
    k = to && frontAt(to);
  if (!k || !w?.opened || w.claims[k] || w.siege) return "";
  const report = reports[k];
  if (occupied(w, k, s.month)) return report[1];
  const left = w.opened + fronts[k].deadline - s.month;
  if (left <= months)
    return report[0] + " 船夫按住缆绳。「等咱们到了，他们就把路封死了。」";
  if (left <= 12) return report[0] + " 封山令上还剩 " + left + " 月。";
  return report[0];
}
export function fieldSign(w: War, k: Front, month: number) {
  if (k === "furnace" && canTend(w, month))
    return "一杆澄渊青旗歪在炉脚。执旗的弟子咬住布条，往掌心又缠了一圈。血慢慢洇了出来。";
  if (k === "furnace" && w.scout !== undefined && !occupied(w, k, month))
    return "炉脚只剩个插旗的洞。少了这一角，冰窑外那排人得来回跑着补位。";
  if (occupied(w, k, month))
    return {
      furnace:
        "三座冰窑封死了炉口。路边的矿筐都叫人翻空了，筐底还嵌着几粒青屑。",
      valley: "药畦里只剩一排圆坑。井绳冻硬了，井底传来另一头绞盘转动的声音。",
      steles: "碑阳被凿得一片惨白。守碑人的鞋底沾着新蜡，脚印一直绕到碑后。",
      trialBank: "十九道银网绷得笔直。岸上翻着两条破船，桨叶烫成了焦炭。",
      gate: "石匣已空。轮值的澄渊弟子每换一次岗，就得抬着一只沉甸甸的木箱跟过去。",
    }[k];
  return fronts[k].detail;
}
export function arrivalSign(s: State) {
  const j = s.nascentJourney,
    w = j.war,
    k = frontAt(j.location);
  if (!k || !w?.opened || w.siege || w.claims[k]) return "";
  return " " + fieldSign(w, k, s.month);
}
export function pennant(s: State) {
  const j = s.nascentJourney,
    k = frontAt(j.location),
    w = j.war;
  if (!k || !w?.opened || w.siege || w.claims[k]) return;
  const sealed = occupied(w, k, s.month);
  return {
    sect: fronts[k].sect,
    sealed,
    wounded: k === "furnace" && canTend(w, s.month),
  };
}
