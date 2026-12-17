import { stoneOnCart } from "./breath-stone";
import { floodRoad } from "./high-water";
import type { State } from "../world";
import { flagOwner } from "../arena/escort-flag";

// A round trip takes nine months, even when the player is in seclusion.
// As with the auction, a long jump reads the current phase in constant time.
export function caravanAt(month: number) {
  const offset = month % 9;
  if (offset < 3) return { phase:"loading", next:3-offset, title:"药车装行", music:"cart-bells" } as const;
  if (offset < 6) return { phase:"valley", next:6-offset, title:"车行药谷", music:"empty-yard" } as const;
  return { phase:"home", next:9-offset, title:"药车回坊", music:"homeward-cart" } as const;
}

export function springCord(s: State, month = s.month) {
  const q = s.qiJourney;
  if (s.realm || q.gates || q.trial || !q.cultivation.middle || q.essence || s.qi < 120 || s.adventure.step !== "done") return;
  if (q.commissions.includes("healing")) return "knotted";
  if (caravanAt(month).phase === "valley") return "team";
}

export function caravanVisit(s: State) {
  if (s.realm || s.adventure.step !== "done" || s.qi < 120 || s.qiJourney.node) return;
  const q = s.qiJourney;
  const owner = flagOwner(s);
  const sounding = stoneOnCart(s);
  const schedule = caravanAt(s.month);
  const { phase, next } = schedule;
  const medicine = q.commissions.includes("healing");
  const route = q.commissions.includes("survey");
  const load = q.commissions.includes("herbs");
  const book = route || s.adventure.road.met || q.gates > 0;
  const tied = springCord(s, s.month + 1);
  const scene = {
    loading: {
      clock: `${next} 个月后进谷`,
      sight: load ? "温蘅把一枚药签别上篓沿，拍了拍车板。药童挨个查过绳结。" : "温蘅在篓底铺了干藤，抽出一枚空药签。",
    },
    valley: {
      clock: `${next} 个月后回坊`,
      sight: route ? "木桩上钉了张拓图。你补的水线旁，郁青新画了一根白桩。" : "两道辙印没入山雾。檐下的旧铃摘走了，留在钩上的麻绳还在晃。",
    },
    home: {
      clock: `${next} 个月后再装车`,
      sight: book ? route ? "郁青沿车辕摸到那张拓图，在归程簿上补了最后一笔。" : "郁青在车尾点人。最后一个脚夫应了声，他才搁下笔。" :
        medicine ? "季衡用左手把湿绳盘好，右腕裹着细布。你送药时见过的那个弟子正替他卸篓。" :
        "篓底滴着水。走在最后的脚夫伸手数过车轮，才把肩上的粗绳卸下来。",
    },
  }[phase];
  const note = medicine && !q.gates && !q.essence
    ? "季衡在药簿上画了两个结。旁边是弟子的字。「绳子系好啦。季执事手上的伤也换过药了，您放心。」"
    : q.people.scoutReward === "medicine"
    ? "许照岚在包袱上添了个双结。「上回你摸着结就认得药。这回我给全队都系上了。」"
    : q.people.scoutReward === "money"
      ? "许照岚把护袖翻过来给你看。「认得这块鳞斑么？替我挡过两回碎石了。」"
      : owner === "player"
        ? "旗杆下压着巩砚的字条。「掌旗的，头车过了弯，记得回身数一数人。我在队尾替你应一声。」"
        : owner === "gong"
          ? "巩砚的字刻在木桩上。「过弯时，末车敲两声，我在前头等。」下面新添了两道浅印。"
          : q.people.scout
            ? "许照岚的草叶夹在药簿里。「若见泉边又多了一道白痕，回来跟我说一声。我去量量水涨了多高。」"
            : q.gates || q.essence ? "" : "药簿扉页写着「装行三月，入谷三月，归歇三月」。";
  const crossing = tied === "knotted" ? "季衡留下了双结绳，药队不在也能借绳过泉。"
    : tied === "team" ? "此刻动身，一月后到泉边，正赶上药队递绳。"
      : !q.gates && !q.essence ? "入谷需一月。到泉边时药队不在，可另寻过水的办法。" : "";
  if (sounding && phase !== "valley") scene.sight += phase === "loading"
    ? "车夫把听息石的绳扣收紧，朝队尾扬了扬手。" : "头车上的听息石低鸣，末车也有人应了一声。";
  if (phase === "loading" && q.breathStone && s.month >= q.breathStone.month + 3) {
    if (q.breathStone.action === "stone:clay") scene.sight += "小药童颈间挂着一只陶哨，哨口的泥纹和旧石座上一模一样。";
    if (q.breathStone.action === "stone:clinic") scene.sight += "小药童把耳朵贴在篓里的听息石上，跟着它慢慢吐气。";
  }
  return { ...schedule, ...scene, sounding, note, crossing, medicine, load, route, book, road: floodRoad(s) };
}
