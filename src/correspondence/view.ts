import { pastStone } from "../qi-journey/breath-stone";
import { seaQuote } from "../outer-sea/rules";
import type { State } from "../world";
import type { Letter } from "./state";
import { auctionLocationError, auctionVenues } from "../auction/venues";
import { venueAuction, auctionTimingWarnings } from "../auction";
import { travelQuote } from "../wayfaring/rules";
import { pactDestinationError } from "../secret-pact/revision";
import { tournamentCommitment, tournamentLetterEdition } from "./conclave";
import { surveyPreparation, tideCommitment, tideLetterEdition } from "./tide";
import { tideDepartureDeadline, tideSurveyMonths } from "../tide-survey";
import { tideEdition } from "../tide-survey";
import { ferryTravel } from "../outer-sea/ferry-travel";
import { suAgendaInvitation, suAgendaLastMeet } from "../friend-journey/agenda";
export function correspondenceThread(id: string): string {
  if(id.startsWith("stone:"))return "stone";
  if(id.startsWith("flood:"))return "flood";
  if(id.startsWith("race:"))return id.split(":").slice(0,2).join(":");
  if(id.startsWith("war:"))return "war";
  if(id.startsWith("fourth:"))return "fourth";
  if(id.startsWith("hearing:"))return "hearing";
  if(id.startsWith("ruan:"))return "ruan";
  if(id.startsWith("ties:"))return "ties";
  if(id.startsWith("moon-pool:"))return "moon-pool";
  if (id.startsWith("old-debt:")) return "old-debt";
  if (id.startsWith("snow-case:")) return "snow-case";
  if (id.startsWith("return-lamp:")) return "return-lamp";
  if (id.startsWith("friend:su:")) return "friend:su";
  if (id.startsWith("su-agenda:")) return id.split(":").slice(0, 2).join(":");
  if (id.startsWith("tide:")) return id.split(":").slice(0, 2).join(":");
  if (id.startsWith("auction:")) return id.split(":").slice(0, 3).join(":");
  if (id.startsWith("sea:ruins")) return "sea:ruins";
  if (id.startsWith("arena:foundation:")) return "arena:foundation";
  if (id.startsWith("arena:qi:")) return "arena:qi";
  if (/^(personal|answer):/.test(id)) return `contact:${id.split(":")[1]}`;
  if (id.startsWith("reunion:")) return "reunion";
  if (id.startsWith("pact:")) return "pact";
  if (id.startsWith("rescue:")) return "rescue";
  if (id.startsWith("companion:")) return "companion";
  if (id.startsWith("conclave:")) return `conclave:${id.split(":").at(-1)}`;
  return id; // Auction editions and unrelated announcements never merge.
}
export function messageThreads(letters: readonly Letter[]) {
  const groups = new Map<string, Letter[]>();
  for (const l of letters) {
    const key = correspondenceThread(l.id);
    const group = groups.get(key) ?? [];
    group.push(l);
    groups.set(key, group);
  }
  const order = new Map(letters.map((letter, index) => [letter.id, index]));
  return [...groups]
    .map(([id, items]) => ({
      id,
      letters: items,
      title:
        id==="stone"?"温蘅 · 听息石":
        id==="war"?"北台与三宗争渡":
        id==="fourth"?"贺崇 · 第四舟":
        id==="hearing"?"澄渊宗 · 北台公议":
        id==="ruan"?"阮芷 · 灯下问剑":
        id==="ties"?"苏婉宁 · 两封旧信":
        id==="moon-pool"?"沉月台 · 争渡":
        id === "old-debt" ? "贺崇与渡灯社" :
        id === "snow-case" ? "阮芷与旧药箱" :
        id === "return-lamp" ? "洄灯驿的旧案" :
        id === "friend:su" ? "苏婉宁的勘潮行程" : id === "contact:su"
          ? "与苏婉宁的书信"
          : id === "contact:ye"
            ? "与叶照的书信"
            : id === "reunion"
              ? "古渡重逢与同行"
              : id === "pact"
                ? "照玄探府之约"
                : id === "rescue"
                  ? "古道接应往来"
                  : id === "companion"
                    ? `${items[0]!.sender}的来信`
                    : items[0]!.title,
      latest: items[items.length - 1]!,
      unread: items.filter((l) => !l.read).length,
    }))
    .sort((a, b) => order.get(b.latest.id)! - order.get(a.latest.id)!);
}
export interface Commitment {
  id: string;
  title: string;
  place: string;
  /** First month that is too late to take the action. */
  deadline: number | null;
  travelMonths: number | null;
  window?: { kind: "tournament" | "tide"; months: number };
  preparation: string;
  destination: Letter["destination"];
}

export function lastDepartureMonth(c: Commitment) {
  return c.deadline === null || c.travelMonths === null ? null : c.deadline - 1 - c.travelMonths;
}
/** Never guesses a zero journey when a route is unavailable. */
function inlandTime(s: State, to: "estate" | "home" | "pact"): number | null {
  const plans = (["land", "flight"] as const)
    .map((mode) => travelQuote(s, to, mode))
    .filter((q) => !q.error);
  return plans.length ? Math.min(...plans.map((q) => q.remaining)) : null;
}
export function commitments(s: State): Commitment[] {
  const letters = s.correspondence.letters,
    result: Commitment[] = [];
  const stone = letters.find(l => l.id === "stone:ask");
  if (stone?.expires && stone.expires > s.month && !s.qiJourney.breathStone && !pastStone(s)) {
    result.push({
      id: stone.id, title: "温蘅托你取石", place: "听松山下 · 药车旁",
      deadline: stone.expires, travelMonths: s.qiJourney.node ? null : 0,
      preparation: "再迟，巩砚会把听息石运上头车。取石不耗月。", destination: "story",
    });
  }
  const agenda = s.suAgenda;
  if (s.realm === 2 && agenda?.reply?.answer === "accepted" && !agenda.result &&
      s.tideSurvey.edition < agenda.edition && s.month <= suAgendaLastMeet(agenda.edition)) {
    result.push({
      id: suAgendaInvitation(agenda.edition),
      title: "苏婉宁 · 同探侧廊",
      place: "外海古渡 · 潮隙口",
      deadline: suAgendaLastMeet(agenda.edition) + 1,
      travelMonths: ferryTravel(s)?.months ?? null,
      preparation: `第${tideEdition(agenda.edition).opens}至${suAgendaLastMeet(agenda.edition)}月可同往。${surveyPreparation(s)}`,
      destination: "world",
    });
  }
  if (
    letters.some((l) => l.id.startsWith("pact:")) &&
    s.realm === 1 &&
    ["promised", "inside", "betrayed", "resolved"].includes(
      s.secretPact.stage,
    ) &&
    s.secretPact.trial !== "complete"
  ) {
    const error = pactDestinationError(s, "zhaoxuan");
    result.push({
      id: "pact",
      title: "照玄同行之约",
      place: "照玄遗府",
      deadline: null,
      travelMonths:
        s.secretPact.site === "zhaoxuan" ? 0 : inlandTime(s, "pact"),
      preparation:
        s.secretPact.site === "zhaoxuan"
          ? "已抵达，可循现场险阵与分宝之处继续。"
          : error ||
            (s.injury > 2
              ? "先将伤势养至2或以下，再入府。"
              : "修为与取材条件已具备，备好护持后赴府。"),
      destination: "world",
    });
  }
  if (
    s.realm === 2 &&
    !["none", "departed"].includes(s.goldenStory.reunion.stage)
  ) {
    const route = ferryTravel(s);
    result.push({
      id: "reunion",
      title: "古渡侧堤之约",
      place: "外海古渡 · 侧堤",
      deadline: null,
      travelMonths: route?.months ?? null,
      preparation: route?.months
        ? `${route.route}。回古渡后去侧堤找苏婉宁，先前布的锚和测记都还在。`
        : "去古渡侧堤找苏婉宁，先前布的锚和测记都还在。",
      destination: route?.months === 0 ? "story" : "world",
    });
  }
  for (const l of letters.filter(
    (l) => l.followed && l.id.startsWith("auction:"),
  )) {
    const [, key, edition] = l.id.split(":");
    if (key !== "market" && key !== "foundation" && key !== "golden") continue;
    const def = auctionVenues[key],
      saved = venueAuction(s, key);
    if (
      l.expires === null ||
      s.month >= l.expires ||
      (saved?.number === Number(edition) && (saved.closed || saved.entered))
    )
      continue;
    const here = !auctionLocationError(s, key);
    result.push({
      id: l.id,
      title: `${def.name}第${edition}届`,
      place: def.place,
      deadline: l.expires,
      travelMonths: here
        ? 0
        : key === "golden"
          ? seaQuote(s, { kind: "guild" }).error
            ? null
            : seaQuote(s, { kind: "guild" }).months
          : key === "foundation"
            ? inlandTime(s, "estate")
            : null,
      preparation: `第${l.expires - def.window}月开场，最迟第${l.expires - 1}月入场。备好竞价的灵石，到了还得亲自报名。`,
      destination: "world",
    });
  }
  for (const letter of letters) {
    if (!letter.followed || letter.expires === null || letter.expires <= s.month) continue;
    const edition = tournamentLetterEdition(s, letter.id);
    const tide = tideLetterEdition(letter.id);
    const entry = edition ? tournamentCommitment(s, edition) : tide ? tideCommitment(s, tide, letter.id) : null;
    if (entry) result.push(entry);
  }
  const t = s.sectContest;
  if (
    letters.some((l) => l.id === `contest:${t.edition}` && l.followed) &&
    ["invited", "preparing"].includes(t.stage) &&
    s.month < t.starts + 12
  )
    result.push({
      id: `contest:${t.edition}`,
      title: "青岳宗内比",
      place: "青岳宗山门",
      deadline: t.starts + 12,
      travelMonths:
        s.foundationJourney.location === "home" &&
        s.outerSea.location === "home" &&
        !s.wayfaring.trip &&
        !s.wayfaring.passage
          ? 0
          : inlandTime(s, "home"),
      preparation: `第${t.starts}月开场，须在一年会期内回山办理赴会。`,
      destination: "story",
    });
  if (
    s.realm === 2 &&
    s.outerSea.notice !== null &&
    letters.some((l) => l.id.startsWith("conclave:") && l.followed) &&
    s.conclave.location === "away" &&
    s.conclave.wins === 0
  )
    result.push({
      id: "conclave",
      title: "诸宗会谷之约",
      place: "外海古渡 → 诸宗会谷",
      deadline: null,
      travelMonths: null,
      preparation: `第${s.outerSea.notice + 600}月正会；之后仍有补试。沿古渡已有行程赴会，原会期停关规则保留。`,
      destination: "story",
    });
  return result;
}
export function commitmentWarnings(s: State, months: number): string[] {
  if (!Number.isSafeInteger(months) || months < 0) return [];
  const entries = commitments(s),
    followedVenues = entries
      .filter((c) => c.id.startsWith("auction:"))
      .map(
        (c) =>
          auctionVenues[c.id.split(":")[1] as "market" | "foundation"].name,
      );
  const warnings = auctionTimingWarnings(s, months).filter(
    (text) => !followedVenues.some((name) => text.includes(name)),
  );
  for (const c of entries) {
    if (c.deadline === null) continue;
    const exit = s.month + months;
    if (c.id === "stone:ask") {
      if (exit >= c.deadline) warnings.push(`第${exit}月出关，巩砚已在第${c.deadline}月运走听息石。要替温蘅取石，最迟第${c.deadline-1}月回山下药车旁。`);
      continue;
    }
    if (c.id.startsWith("su-agenda:")) {
      const last = lastDepartureMonth(c);
      if (exit >= c.deadline || (last !== null && exit > last)) {
        const route = c.travelMonths ? `回古渡还要${c.travelMonths}个月，` : "";
        warnings.push(`第${exit}月出关，${route}赶不上与苏婉宁会合。她只等到第${c.deadline - 1}月，之后会独自勘测近壁。`);
      } else if (last === null) {
        warnings.push(`苏婉宁只等到第${c.deadline - 1}月。回古渡的路程还得先在地图上核对。`);
      }
      continue;
    }
    if (c.window && exit + (c.travelMonths ?? 0) >= c.deadline) {
      const route = c.travelMonths ? `及${c.travelMonths}月航程` : "";
      if (c.window.kind === "tournament") {
        warnings.push(`按本次出关年月${route}，将错过${c.title}第${c.deadline - 1}月的最晚报名日。散会前须留足三轮交锋时间。`);
      } else {
        const deep = c.window.months === tideSurveyMonths.deep;
        const shallowDeadline = tideDepartureDeadline(c.deadline + c.window.months, "careful");
        const canShallow = deep && c.travelMonths !== null && exit + c.travelMonths < shallowDeadline;
        warnings.push(`按本次出关年月${route}，将错过${c.title}第${c.deadline - 1}月的最晚${deep ? "深探" : "浅探"}日。${canShallow ? "仍可改为浅探，须在涨潮前返渡。" : `涨潮前须留足${c.window.months}个月探查和返渡。`}`);
      }
      continue;
    }
    if (exit >= c.deadline)
      warnings.push(
        `${c.title}：本次安排至第${exit}月，已到或超过第${c.deadline}月截止。若要赴会，请缩短安排；继续则可能错过本届。`,
      );
    else if (c.travelMonths !== null && exit + c.travelMonths >= c.deadline)
      warnings.push(
        `${c.title}：出关后尚需至少${c.travelMonths}月行程，预计第${exit + c.travelMonths}月抵达，将错过第${c.deadline}月截止。请提前出关并预留准备时间。`,
      );
    else if (c.travelMonths === null)
      warnings.push(
        `${c.title}：第${c.deadline}月截止；当前无法确认完整行程，不能保证出关后赶得上，请先在地图核对去路。`,
      );
  }
  return warnings;
}
