import { secondSearch } from "./second-search";
import { familyVisit,offerFamily } from "./lu-letter";
import { stageGain } from "../progression/combat-gains";
import { offerOrders } from "../economy/consignments/orders";
import { answerLamp } from "../relationships/replies";
import { harvest } from "../abode/cycles";
import { settleChange, purseChange } from "../economy/holdings";
import { sluice, waterBoard } from "../puzzles/shallows";
import { luLife, luPresent } from "../timeline/cultivators";
import { settleUnattended } from "../first-volume/market";
import { names } from "../first-volume/ledger";
import { oldRoad } from "./old-road";
import { returnVisits } from "./return-visits";
import { tide } from "./tide";
import { assembly } from "./assembly";
import { formation } from "./formation";
import { page } from "./page";
import { combat } from "./combat";
import { opening } from "./opening";
import { zhaoxuan } from "./zhaoxuan";
import { bidder, market, unattendedLot } from "./trade";
import { preparation } from "./practice";
import { inSecond } from "./state";
import type { State } from "../world";
import { runVolume, type VolumeCommand } from "../first-volume/rules";
import { volumeMonth } from "../chapter";
import { advanceMonths } from "../timeline";
import { foundationCap } from "../progression/caps";
import { cultivationMonth } from "../progression/cultivation";
import { foundationPower } from "../foundation-journey/power";
function encounters(s: State) {
  const p = page(s);
  if (p.v.family) {familyVisit(p); return p;}
  opening(p);
  market(p);
  zhaoxuan(p);
  tide(p);
  assembly(p);
  formation(p);
  secondSearch(p);
  oldRoad(p);
  returnVisits(p);
  if (!p.v.duel && (p.v.scene==="roads" || p.v.scene==="core" || (p.v.scene==="river" && p.f.answered && p.f.visitLu))) offerFamily(p);
  if (p.v.scene === "core" && !p.v.duel) answerLamp(p);
  if (!p.v.duel || p.v.duel.source === "echo") preparation(p);
  return p;
}
export function validEncounter(s: State) {
  const v = s.second;
  if (
    v?.scene === "market" &&
    (v.ceiling > v.cash[bidder(v, v.lot)] || s.month > v.due)
  )
    return false;
  const d = v?.duel;
  if (!d) return true;
  return (
    d.maxHp === foundationPower(s).hp &&
    encounters(s).list.some((a) => a.id === d.source && a.foe === d.foe)
  );
}
export function view(s: State) {
  const p = encounters(s);
  offerOrders(s, p.add);
  if (p.v.duel) combat(p);
  else if (p.v.scene === "pool" || p.v.scene === "well") {
    const board = waterBoard(p.b, p.v.scene,s);
    if (board) {
      p.list.length = 0;
      p.frame.puzzle = board;
      p.show(
        board.title,
        board.rule,
        p.v.scene === "well" ? "sunken-entry" : "terrace",
      );
    }
    sluice(s, p.v.scene, p.add);
  }
  const m = p.q.moon;
  for (const a of p.list) {
    if (
      p.v.scene === "core" &&
      luPresent(s) &&
      s.month + a.months >= luLife(s).end
    )
      a.hint += " · 恐赶不上再见陆迟";
    if (
      p.v.holder !== "none" &&
      a.id !== "bidmedicine" &&
      a.months &&
      s.month < p.v.due &&
      s.month + a.months >= p.v.due
    )
      a.hint += " · 榜上芝心将入炉";
    if (
      p.f.plant &&
      a.months &&
      s.month <= p.v.opened + 26 &&
      s.month + a.months > p.v.opened + 26
    )
      a.hint += " · 雪芝会过季";
  }
  if (m && !m.wonAt && s.month - m.sent < 6)
    for (const a of p.list)
      if (a.months + s.month - m.sent >= 6) a.hint += " · 镜心将易主";
  if (p.v.scene === "commission" && p.f.closed && p.v.due > s.month) {
    for (const a of p.list)
      if (
        a.months + s.month >= p.v.due &&
        !a.id.startsWith("bid") &&
        (p.v.mirror === "none" ||
          (p.f.free && !p.f.alloy) ||
          (!p.f.ore && !p.f.bought && !p.f.alloy))
      )
        a.hint += p.f.free && !p.f.alloy
          ? a.id === "sword" || a.id === "vial"
            ? " · 铸毕余下交易散场"
            : " · 办完免炉之约已过，另付360石"
          : " · 将错过余下炉期和交易";
  }
  return p;
}
export function runSecond(input: State, c: VolumeCommand) {
  if (
    !inSecond(input) ||
    input.pending ||
    input.social.scene ||
    c.step !== input.qiJourney.volume!.step
  )
    return input;
  if (c.action === "revisit")
    return input.second!.scene === "peak" ? runVolume(input, c) : input;
  let s = structuredClone(input);
  const a = view(s).list.find((x) => x.id === c.action);
  if (!a || a.blocked) return input;
  const b = s.qiJourney.volume!;
  b.step++;
  b.last = "";
  b.cue = "minor-settle";
  if (a.special) {
    const next = a.special(c.id);
    if (!next.seen.includes(c.id)) return input;
    s = next;
  } else {
    s.seen = [...s.seen, c.id].slice(-512);
    advanceMonths(s, a.months, {
      interrupt: (t) => (t.status === "alive" ? "" : "寿尽"),
      tick: (t) => {
        volumeMonth(t);
        if (t.status === "alive") {
          if (t.month % 3 === 0) t.second!.cash.hall += 300;
          if (a.practice !== undefined) {
            const gain = cultivationMonth(t, a.rotation?.(t.month-input.month) ?? a.practice);
            t.cultivationRemainder = gain.remainder;
            t.foundationJourney.cultivation = Math.min(
              foundationCap(t),
              t.foundationJourney.cultivation + gain.gain,
            );
          }
        }
        return t;
      },
    });
    if (s.status !== "alive") return s;
    a.run();
  }
  const v = s.second!,
    f = v.flags,
    volume = s.qiJourney.volume!;
  const previous = input.second!;
  // Only cross the original closing date. Loading an old save after the
  // auction must neither invent a purchaser nor charge a second time.
  const e = volume.economy;
  const close = e.ready + 18;
  if (
    e.north === "shop" &&
    e.ready &&
    input.month < close &&
    close <= s.month
  ) {
    settleUnattended(s, close);
    const owner = volume.economy.north;
    if (owner === "pei" || owner === "yan" || owner === "chi") {
      if (owner !== "chi") v.cash[owner] = e.cash[owner];
      volume.last += " 北坡丹药落槌，" + names[owner] + "取走了封瓶。";
    }
  }
  if (
    ((previous.scene === "commission" && input.month < previous.due) ||
      (previous.scene === "market" && previous.lot !== "medicine")) &&
    previous.flags.closed &&
    s.month >= v.due &&
    v.scene !== "market"
  ) {
    const missed = [];
    if (f.free) {
      delete f.free;
      missed.push("秦家炉期已过。");
    }
    if (v.mirror === "none") missed.push(unattendedLot(v, "mirror"));
    if (!f.ore && !f.alloy && !f.bought) missed.push(unattendedLot(v, "crystal"));
    if (missed.length) volume.last += " " + missed.join("");
  }
  if (v.holder !== "none" && s.month >= v.due && v.scene !== "market") {
    if (v.holder === "su") f.suBrew = true;
    v.holder = "none";
    volume.last += " 榜上那一株芝心已入炉。";
  }

  const crop = harvest(s);
  if (crop) volume.last += " " + crop;
  settleChange(s);
  const delta: string[] = [];
  function diff(label: string, n: number) {
    if (n) delta.push(label + (n > 0 ? " +" : " ") + n);
  }
  for (const [key, n] of [
    ["month", "月"],

    ["herbs", "草"],
    ["pills", "筑基丹"],
    ["injury", "伤"],
    ["sense", "神识"],
    ["study", "心得"],
    ["mastery", "剑意"],
  ] as const)
    diff(n, s[key] - input[key]);
  const changed = purseChange(s, input);
  if (changed) delta.push(changed);
  diff(
    "修为",
    s.foundationJourney.cultivation - input.foundationJourney.cultivation,
  );
  diff(
    "灵蕴草",
    (s.materials?.foundation ?? 0) - (input.materials?.foundation ?? 0),
  );
  diff("芝心", s.goldenCore.medicine - input.goldenCore.medicine);
  diff("凝丹丹药", s.goldenCore.pills - input.goldenCore.pills);
  diff("贡献", s.journey.contribution - input.journey.contribution);
  volume.feedback = [stageGain(input, s), ...delta].filter(Boolean).join(" · ");
  s.log.unshift({
    month: s.month,
    text: [a.text, volume.last, volume.feedback].filter(Boolean).join("　"),
    kind: "story",
  });
  s.log.length = Math.min(s.log.length, 180);
  return s;
}
