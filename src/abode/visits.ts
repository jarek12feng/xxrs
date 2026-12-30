import { homestead } from "../household/record";
import { plotNote } from "../household/grove";
import type { State } from "../world";
import { knows } from "../economy/holdings";
import { active } from "../economy/peers/house";
import { past } from "../economy/fortune";
import { lotusTime, oldThings } from "./seasons";
import { doorMemory, doorName, pupilSeat } from "./inscriptions";
import { houseNotes } from "./cycles";

export type Spot = "pool" | "garden" | "arch" | "mat" | "forge";
export function bySpot(id: string): Spot | undefined {
  if (
    /^(house-forge|quench-|yieldFire|refine-|temper-|fixFire|wakeSoul|home-forgeEcho|build-forge)/.test(
      id,
    )
  )
    return "forge";
  if (
    /^(house-copy|house-tea|house-chart|house-lamp|house-dew|house-craft|house-watch|house-herbs|house-incense|surveyTogether|steward|leaveRoot|will-|engrave-(su|student|qin))/.test(
      id,
    )
  )
    return "mat";
  if (/^(house-|listenDoor|homeEcho|home-stranger|engrave-)/.test(id))
    return "arch";
  if (
    /^(omen-|plant-|nurse-|gather-|seedAgain|root-Wen|deepen-garden)/.test(id)
  )
    return "garden";
  if (
    /^(deepen-|defendSpring|guardLotus|shareBlossom|pickLotus|sendWen|crop|sowLotus|spring-|elixir|build-garden|build-array)/.test(
      id,
    )
  )
    return "pool";
}
export function doorTrail(s: State) {
  return knows(s, "mirrorWon") || knows(s, "mirrorLost");
}
export function cup(s: State) {
  const v = s.high!;
  if (v.bond === "none") return "";
  const name = v.bond === "su" ? "婉宁" : "照晚";
  if (!active(s, v.bond)) return name + "的茶盏还在原处。";
  const years = Math.floor((s.month - v.wedding) / 12);
  const words =
    v.bond === "su"
      ? v.tide?.formed
        ? "她寄回了结婴那夜的潮图。"
        : v.tide
          ? "她还在为渡劫备药。"
          : "量脉尺横在杯上。"
      : v.bladeTrial?.formed
        ? "炉边放着她结婴那年试刀的旧石。"
        : v.bladeTrial
          ? "刀炉上又添一道试雷的刻痕。"
          : "案上搁着她的磨刀石。";
  return "与" + name + (years ? "结契" + years + "年。" : "新契初成。") + words;
}
export function greeting(
  s: State,
  spot: Spot | undefined,
  available: (id: string) => boolean,
) {
  const v = s.high!,
    a = s.abode;
  if (!spot)
    return homestead(s)?.bed?.omen === "open" ? plotNote(s) : houseNotes(s);
  if (spot === "mat") {
    if (available("house-lamp"))
      return "府印已经封好。还有一张空白的笺纸，想给接印的人留句话么？";
    if (available("house-copy"))
      return "砚舟摊开一张薄纸，照着案上的阵图描了半天。唯独你画的那一笔，他迟迟不肯落墨。";
    if (available("house-chart"))
      return (
        "案角摊着半张阵图，炉上茶水将沸。" +
        cup(s) +
        (v.lives?.student ? " " + pupilSeat(s) + "。" : "")
      );

    const seat = v.lives?.student
      ? " " + pupilSeat(s) + "。"
      : v.bond === "none"
        ? " 蒲团空着。"
        : "";
    const note = available("surveyTogether")
      ? "婉宁展开一卷湿淋淋的图。“夫君，我绕了两座山才找到这条暗河。你看，它从咱们脚底下过。”"
      : a?.surveyed
        ? "那张暗河图晾在窗下。" + cup(s)
        : v.bond === "qin" && active(s, "qin") && available("yieldFire")
          ? "照晚转着炉钥。“听雪还差一火。你要赶关，先炼你的。我替你看着。”"
          : cup(s);
    return (note || oldThings(s)) + seat;
  }
  if (spot === "garden")
    return (
      plotNote(s) ||
      "石畦只容一株珍药，与还神莲共饮一眼泉。引泉育药，方能生长。"
    );
  if (spot === "pool")
    return (
      (available("defendSpring")
        ? "水下浮起一片白鳞，寒气正顺阵脚往上爬。"
        : "") +
      [plotNote(s), lotusTime(s) || houseNotes(s)].filter(Boolean).join("　")
    );
  if (spot === "forge") {
    const q = v.bond === "qin" && active(s, "qin");
    if (available("quench-mine"))
      return "照晚递来两把炉钥。“夫君，听雪和你那件本命器都在等头火。你挑，剩下那一炉我接。”";
    if (available("fixFire"))
      return "炉底裂着一条缝，火星从缝里漏出来。等它自愈，或补好炉膛。";
    if (available("yieldFire") && q && v.marks.includes("stoveHome"))
      return "“夫君，听雪得占三年炉。你先炼，还是我先？”照晚把两枚炉钥推到案心。";
    if (available("wakeSoul"))
      return "心脉跳了一下，炉里也响了一下。养过五年的器影在等你唤它的名字。";
    if (available("home-forgeEcho"))
      return "雷声贴着匣底走，最亮的一团火却没有声音。这是器纹引来的劫雷。";
    if (past(s, "yieldFurnace") && (s.estate?.history?.furnace ?? 0) > s.month)
      return (
        "听雪尚在炉中。再等" +
        (s.estate!.history!.furnace - s.month) +
        "月，余火便轮到你。"
      );
    if (a?.firstFire)
      return a.firstFire === "saber"
        ? "听雪先入的炉。刀背照出的那一式，已经刻在炉沿。"
        : "头火淬过你的本命器，第二道火留下听雪的刀痕。";
    if (past(s, "trueName"))
      return "你指节在炉口轻叩了一下，法宝也轻轻应了一声。";
    return s.estate?.history?.vessel
      ? "本命器的火焰正随你的呼吸起落。温养五年，御使两胜，再听它应声。"
      : "地火贴着炉壁缓缓旋转。法宝先炼纹，再滴血温养。";
  }
  if (available("listenDoor"))
    return "笃。笃。门外叫了一声你的名字。那声音，竟跟你自己一模一样。";
  if (available("homeEcho"))
    return (
      "影子正往怀中藏阵石。开门可夺石。" +
      (available("home-stranger")
        ? "也可舍石，放一念循墨迹追经。"
        : "残经远在山外，待结婴后再放一念去追。")
    );
  if (available("home-stranger"))
    return doorTrail(s)
      ? "门外已无人。循旧日脚印望去，半卷经文浮在山外。"
      : "门下的影子抬起手，指尖流出半行墨迹。";
  const rows = v.inscriptions
    ?.map(
      (r) =>
        Math.floor((s.age - s.month + r.month) / 12) + "岁刻" + doorName(r),
    )
    .join("，");
  return rows
    ? rows + "。" + doorMemory(s)
    : oldThings(s) + " 门上还空着，可以刻一笔留念。";
}
