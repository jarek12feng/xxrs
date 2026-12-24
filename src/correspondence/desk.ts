import { tideSurveyMonths } from "../tide-survey";
import type { State } from "../world";
import type { Letter } from "./state";
import { activeLetters, needsAttention } from "./digest";
import { lastDepartureMonth, messageThreads, type Commitment } from "./view";
import { tournamentCommitment, tournamentLetterEdition } from "./conclave";
import { tideCommitment, tideLetterEdition } from "./tide";
import { lampLabel } from "../outer-sea/beacon/case";
import { atPlatform } from "../conclave/old-debt/record";
import { storyChapter, type StoryChapter } from "../scene2d/story-routing";

interface Route {
  chapter: StoryChapter;
  place: string;
  last?: number | null;
}

function dated(c: Commitment | null, chapter: StoryChapter): Route | undefined {
  if (!c) return;
  const survey =
    c.window?.kind === "tide"
      ? c.window.months === tideSurveyMonths.deep
        ? "深探"
        : "浅探"
      : "";
  return { chapter, place: c.place + survey, last: lastDepartureMonth(c) };
}

// Only consider letters already delivered. The route opens a scene, never a travel command.
function route(s: State, l: Letter): Route | undefined {
  const id = l.id;
  if (s.realm === 1) {
    if (
      id === "contest:" + s.sectContest.edition &&
      ["invited", "preparing", "entered"].includes(s.sectContest.stage) &&
      s.month < s.sectContest.starts + 12
    )
      return { chapter: "contest", place: "宗门邀约 · 松间石台" };
    if (needsAttention(s, l)) {
      if (id === "pact:invitation")
        return { chapter: "foundation", place: "照玄遗府 · 同探之约" };
      if (id === "rescue:request")
        return { chapter: "foundation", place: "古道接应" };
      if (id === "moon-pool:invite" && s.foundationJourney.rescue >= 4)
        return { chapter: "foundation", place: "云外古道 · 沉月台" };
    }
  }
  if (id === "companion:4" && needsAttention(s, l) && s.realm === 2)
    return s.goldenCore.farShore
      ? { chapter: "sea", place: "古渡潮堤 · 旧友来信" }
      : { chapter: "golden", place: "行前居 · 旧友来信" };
  if (s.realm === 2) {
    if (id === "old-debt:shore" && atPlatform(s) && !s.conclave.rival?.answer)
      return { chapter: "nascent", place: "古渡静室 · 雷台外桩" };
    if (
      id.startsWith("return-lamp:") &&
      s.outerSea.cleared === 2 &&
      (!s.outerSea.lamp?.learned || !s.outerSea.lamp.mirror)
    )
      return { chapter: "sea", place: "古渡 · " + lampLabel(s) };
    if (id.startsWith("sea:ruins") && s.outerSea.cleared < 2)
      return { chapter: "sea", place: "外海 · 退潮遗迹" };
    if (
      id === "reunion:invitation" &&
      s.goldenStory.reunion.stage === "none" &&
      l.response === "none"
    )
      return { chapter: "sea", place: "古渡 · 侧堤之约" };
    const tide = tideLetterEdition(id);
    if (tide) return dated(tideCommitment(s, tide, id), "sea");
    const event = tournamentLetterEdition(s, id);
    if (event) return dated(tournamentCommitment(s, event), "conclave");
  }
  if (s.realm === 3 && s.nascentSoul.ability === "done") {
    const j = s.nascentJourney;
    const chapter = "nascentJourney";
    if (id === "nascent:blade-letter" && !j.boat.blade && !j.boat.inscription)
      return { chapter, place: "古渡旧舟 · 残刃与签押" };
    if (id === "nascent:lamp-letter" && j.boat.lifted)
      return { chapter, place: "古渡旧舟 · 收刃复航" };
    if (id === "war:open" && needsAttention(s, l))
      return { chapter, place: "古渡 · 三宗争渡" };
  }
}

export function letterDesk(s: State) {
  const threads = messageThreads(s.correspondence.letters);
  const paths = new Map<string, Route>();
  const urgent = activeLetters(s, threads);
  const fresh = threads.filter(({ latest: l }) => {
    const path =
      s.status === "alive" && !s.nascentJourney.ending.snapshot
        ? route(s, l)
        : undefined;
    if (path && (path.last == null || path.last >= s.month))
      paths.set(l.id, path);
    return paths.has(l.id) || l.expires === null || l.expires > s.month;
  });
  const pending = new Set(urgent.map((l) => l.id));
  const priority = (l: Letter) =>
    pending.has(l.id) ? 0 : paths.has(l.id) ? 1 : 2;
  const current = fresh.sort(
    ({ latest: a }, { latest: b }) =>
      priority(a) - priority(b) ||
      (paths.get(a.id)?.last ?? Infinity) - (paths.get(b.id)?.last ?? Infinity),
  );
  const leads = current.flatMap(({ latest }) => {
    const path = paths.get(latest.id);
    if (!path) return [];
    const left = path.last == null ? null : path.last - s.month;
    const timing =
      path.last === null
        ? "路程待核对"
        : left === null
          ? ""
          : left
            ? `最迟 ${left} 个月后动身`
            : "本月须动身";
    return [{ letter: latest, ...path, timing }];
  });
  return { threads, current, urgent, leads };
}

export function accessibleChapter(s: State, chapter: StoryChapter) {
  return storyChapter(s, chapter) === chapter;
}
