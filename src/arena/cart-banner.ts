import type { State } from "../world";
import type { MessageDraft } from "../correspondence/sources";
import { peerDates, qiEnd, withinPeerYears } from "./peer-dates";
import { flagStep } from "./escort-flag";
import { activityInterruption } from "../scene-activity";

export type Teaching = "bell" | "fork";
export type CartLesson = { way: Teaching; month: number };
export type CartCommand = { type: "teachCart"; way: Teaching; id: string };

// Either a dated bout or actually pulling the cart together establishes the connection.
// A later meeting must not restart the apprenticeship.
function dates(s: State) {
  const stone = s.qiJourney?.breathStone;
  const bout = peerDates(s).gong;
  const cart = stone?.action === "stone:cart" ? stone.month : Infinity;
  const met = Math.min(bout ?? Infinity, cart);
  const start = met + 12 * 12;
  if (!Number.isSafeInteger(met) || met < 0 || start >= qiEnd) return;
  return {
    met,
    start,
    handover: Math.min(met + 30 * 12, qiEnd),
    cartFirst: cart <= met,
  };
}

export function hasCartLesson(s: State) {
  return Object.hasOwn(s.social?.arena ?? {}, "cartLesson");
}

export function validCartLesson(s: State) {
  if (!hasCartLesson(s)) return true;
  const lesson = s.social.arena.cartLesson;
  if (
    Number(s.version) < 114 ||
    !lesson ||
    typeof lesson !== "object" ||
    Array.isArray(lesson) ||
    Object.keys(lesson).length !== 2 ||
    !Number.isSafeInteger(lesson.month) ||
    lesson.month > s.month ||
    (lesson.way !== "bell" && lesson.way !== "fork") ||
    !Array.isArray(s.correspondence?.letters)
  )
    return false;
  const d = dates(s);
  return (
    !!d &&
    lesson.month >= d.start &&
    lesson.month < d.handover &&
    s.age - (s.month - lesson.month) < 1200
  );
}

export function cartPeriod(s: State, d = dates(s)) {
  if (!d || s.month < d.start) return;
  return s.month >= d.handover || !withinPeerYears(s) ? "passed" : "teaching";
}

export function teachCart(s: State, way: Teaching) {
  if (
    (way !== "bell" && way !== "fork") ||
    s.social.arena.cartLesson ||
    cartPeriod(s) !== "teaching" ||
    activityInterruption(s)
  )
    return false;
  s.social.arena.cartLesson = { way, month: s.month };
  return true;
}

const handoff = {
  bell: "后车先摇铃，前头一辆接一辆地停下。最后那只药篓也过了坡，篓里的瓷瓶没磕出一声响。",
  fork: "一面旧旗裁成了两面。小车载着急药走上崖径，大车沿谷绕行。两路人马恰好在山口碰头。",
  third:
    "头车接连空过三趟。第四趟，山里走不动路的老人坐着它下来了。车厢里还铺着厚厚的稻草。",
};
export const training = {
  bell: "你解下头车的铃，系到末车上。巩砚抬手要催，身后叮的一声。他放下手，等末车赶上来。",
  fork: "你把旗角打了个结，指向窄道。老三卸下半车药，推起独轮车就跑。巩砚提着空扁担，追了好一阵。",
};

export function cartScene(s: State) {
  const d = dates(s);
  const period = cartPeriod(s, d);
  if (!d || !period || activityInterruption(s)) return;
  const lesson = s.social.arena.cartLesson;
  const way = lesson?.way;
  const old = !withinPeerYears(s) || s.month - d.met >= 50 * 12;
  const later = lesson && s.month > lesson.month;
  const report =
    way === "bell"
      ? "听听，三长一短。你走以后，老三又添了几样铃声。如今隔着山弯，我也听得出后车断没断轴。"
      : "老三把你那旗结拆了又打。如今两条山道，哪边急、哪边缓，举起旗来就都明白了。";
  const passed = period === "passed";
  const remembered = d.cartFirst
    ? "当年咱俩拉车，等的是末车那口气。老三，你光顾着往前蹿，回头看看！"
    : flagStep(s) === "brace"
      ? "那年头旗归你，我在车尾吃了一路土。今儿你瞧，老三扛上旗，也把后车甩了。"
      : flagStep(s) === "wheel"
        ? "我扛头旗那回，叫你从辙外抢了半步。老三也想抄近道，险些把车掀下去。"
        : "那年你赢我一场，脚下这道辙我就没擦。老三，来，瞧瞧人家怎么带车！";
  return {
    years: Math.floor((s.month - d.met) / 12),
    passed,
    old,
    way,
    stepping: !!lesson && !later,
    speaker: passed ? old ? undefined : "老三" : lesson && !later ? undefined : "巩砚",
    title: !passed ? "巩砚的头车" : old ? "路旁的半截旗杆" : "老三接旗",
    words: !passed
      ? way
        ? later
          ? report
          : training[way]
        : remembered
      : old
        ? "旗杆上刻着一串名字。你拂去最上面的灰，指腹擦过两个歪歪扭扭的字。巩砚。"
        : way
          ? "师父交旗那天，非叫我再演一遍您教的那手。回过头，他自个儿在车尾搭了把肩。"
          : "师父交旗那天，我把头车上的药都卸了。他绕着空车转了三圈，问我缺不缺个赶车的。",
    trace: passed
      ? handoff[way ?? "third"]
      : way
        ? "巩砚把这一路的走法刻在了旗杆背面。"
        : "坡上只有一条窄道。末车还困在石辙里，头车已经看不见了。",
  };
}

// Only the mountain escort uses these carts. The agreed fare is unchanged for saved herbs.
export const forkArrival = "小旗一分，急药先到了。药铺多付了两块灵石。";
export function cartHelp(s: State) {
  const way = s.social.arena.cartLesson?.way;
  if (way && cartPeriod(s) === "passed") return way;
}

export function cartMail(s: State, before?: State): MessageDraft[] {
  if (
    !before ||
    before.life !== s.life ||
    s.month <= before.month ||
    s.status !== "alive"
  )
    return [];
  const d = dates(before);
  if (!d || before.month >= d.handover) return [];
  const passed = s.month >= d.handover;
  if (
    !passed &&
    (before.month >= d.start || s.month < d.start || !withinPeerYears(s))
  )
    return [];
  const way = s.social.arena.cartLesson?.way;
  return [
    {
      id: passed ? "race:cart:passed" : "race:cart:lesson",
      received: passed ? d.handover : d.start,
      sender: passed ? "听松药队" : "巩砚",
      title: passed ? "头旗底下，换了笔迹" : "老三要领头车了",
      body: passed
        ? "巩师傅交了头旗。听松擂台外，新车队头一趟下山。" +
          handoff[way ?? "third"]
        : "十二年了。老三催着我交旗，才走两道弯，末车就落下半里。你得空来听松擂台一趟，替我压一压这小子的脚。",
      kind: "news",
      reliability: "personal",
      expires: null,
      destination: "arena",
    },
  ];
}
