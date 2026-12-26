import type { State } from "../world";
import { pupilAt, pupils, lessonSkill } from "./pupils";
import { mainTraining } from "../techniques";
import { isTideArt, tideLessons, type TideArt } from "./tide-inheritance";
import { ferrySkills } from "./lesson-effects";
import { nascentCap } from "./growth";
import { reflectionAt, discoveries, learned, oldBook } from "./old-sites";
import type { NascentJourney } from "./state";

// One earlier insight and one reflection at the threshold. The proof
// belongs to the character even if they later equip a different technique.
export const lessons = {
  blade: {
    site: "lamp",
    name: "听松剑经",
    clue: "青岳宗寄来一截断桩。满院剑痕都偏了半掌，背后那只灯钩，百年来没挨过一剑。",
    solo: "收剑入鞘，再看他走一趟",
    teach: "只留半道剑痕，让他续完",
    kept: "你散去护灯的剑气。少年踉跄一步，先把灯掩进怀里。出鞘多年的本命剑，在鞘里轻轻一鸣。",
    taught:
      "少年照着剑痕走到一半，停下来等身后的师弟。再落脚时，他把那半道弧又让宽了一寸。",
    prop: "穿过灯影的剑罡",
    trouble:
      "倒影里，天门垂下一线剑罡。你每添一分剑力，江面就多裂开一寸。裂痕底下，两个孩子正并肩提灯过桥。",
    answer: "过桥的孩子走了半道，忽然侧身。剑院那半道弧，恰好多让了一寸。",
    use: "剑域让开半步，只斩余波",
    result:
      "你让剑罡从两域之间穿过。末尾那一缕扫向人间，才被你拦下。江心一线白光散尽，孩子们还在争谁提灯。",
    gain: 104,
  },
  spring: {
    site: "pear",
    name: "长春诀",
    clue: "药乡寄来一枝梨花。花下结着去年的果子，枝头却生着霜。落款的笔迹，已经换了三回。",
    solo: "散去指尖春意，等花自己落",
    teach: "留半枚春印，让她自己落剪",
    kept: "指尖的青光一散，老梨落尽了花。你掌心还捧着最后一瓣，树皮底下，冬芽已悄悄合紧。",
    taught:
      "小姑娘提剪走了一圈，偏留下最枯的那根枝。「这根得睡一冬。祖母教过我。」你把催春的印诀抹去了一笔。",
    prop: "一息枯荣的梨林",
    trouble:
      "倒影里，天门漏出一线春光。每过一息，山下梨林就开过一年花。最老的那株已经空了心。",
    answer: "山下有人沿着你留下的空白落印。满坡飞花间，唯独那根枯枝还在沉睡。",
    use: "撤去长春印，给群山还一冬",
    result:
      "你收拢地脉中的春气，任霜雪落满枝头。雪底传来极轻的一响。神识扫过百里，千万枚冬芽正一同合紧。",
    gain: 104,
  },
  breath: {
    site: "shed",
    name: "归元息",
    clue: "断潮山寄来三层蛇蜕，每层都缺了同一角。药工说，山里只有一条青蟒，泉里却有三道呼吸。",
    solo: "收回分念，听空山自息",
    teach: "授一息留影之法，听他回声",
    kept: "你一一收尽分念。水底又传来一息。崖上松枝拂过泉面，恰好划开旧蜕上的缺口。",
    taught:
      "你只传了一息。年轻的药工低头试了几回，忽然笑道：「剩下这一息，山里会替我接上。」",
    prop: "门外迟归的一息",
    trouble:
      "你试着唤回分念，天门里同时答了两声。两道身影都记得你此生的名姓，连抬手的先后也分毫不差。",
    answer: "远山传来断潮山药工的吐纳声。每过一息，便空出一息。",
    use: "停息一瞬，听谁先应",
    result:
      "你停了呼吸。一道身影仍在答话，另一道随你静了下来。收回沉默的那一缕神念时，山风刚好穿过胸口。",
    gain: 105,
  },
} as const;
export type LessonForm = keyof typeof lessons;
export interface FieldLessons {
  taughtAt?: number;
  revisedAt?: number;
  first?: { form: LessonForm; choice: "keep" | "teach" };
  last?: LessonForm | "ferry" | TideArt;
}
export const scaleAt = reflectionAt;
export const lessonSites = {
  learnFromPupil: ["swordyard", "orchard", "valley"],
  keepLesson: ["swordyard", "orchard", "valley"],
  teachLesson: ["swordyard", "orchard", "valley"],
  chartFerry: ["ferry"],
  applyLesson: ["ferry"],
  listenTide: ["ferry"],
} as const;
export type LessonMove = keyof typeof lessonSites;
export const isLessonMove = (k: string): k is LessonMove =>
  Object.hasOwn(lessonSites, k);
const formKey = (v: unknown): v is LessonForm =>
  typeof v === "string" && Object.hasOwn(lessons, v);

export function validFieldLessons(j: NascentJourney, s?: State) {
  const p = j.oldSites?.lessons;
  if (p === undefined) return true;
  if (
    !p ||
    typeof p !== "object" ||
    Array.isArray(p) ||
    !j.confluence ||
    !j.works?.complete ||
    !Object.keys(p).every((k) =>
      ["first", "last", "taughtAt", "revisedAt"].includes(k),
    ) ||
    (!p.first && !p.last) ||
    (s && (s.version < 134 || s.realm !== 3))
  )
    return false;
  const { taughtAt, revisedAt } = p;
  if (
    Object.hasOwn(p, "taughtAt") &&
    (p.first?.choice !== "teach" ||
      taughtAt === undefined ||
      !Number.isSafeInteger(taughtAt) ||
      taughtAt < 0 ||
      (s && (s.version < 136 || taughtAt > s.month)))
  )
    return false;
  if (
    Object.hasOwn(p, "revisedAt") &&
    (taughtAt === undefined ||
      revisedAt === undefined ||
      !Number.isSafeInteger(revisedAt) ||
      revisedAt < taughtAt + 12 ||
      (s && revisedAt > s.month))
  )
    return false;
  const v = j.growth?.cultivation;
  if (!Number.isInteger(v)) return false;
  const proved = (f: unknown) =>
    formKey(f) &&
    learned(j, lessons[f].site) &&
    (!s || s.growth?.training?.[f] === 2);
  if (
    Object.hasOwn(p, "first") &&
    (!p.first ||
      typeof p.first !== "object" ||
      Array.isArray(p.first) ||
      Object.keys(p.first).length !== 2 ||
      !proved(p.first.form) ||
      !["keep", "teach"].includes(p.first.choice) ||
      v < 1201)
  )
    return false;
  if (
    Object.hasOwn(p, "last") &&
    (j.fullWorks?.phase !== 3 ||
      v <= scaleAt ||
      !learned(j, "ruler") ||
      (isTideArt(p.last)
        ? p.last !== j.people?.tide
        : p.last !== "ferry" && !proved(p.last)))
  )
    return false;
  return true;
}

export function lessonAt(s: State) {
  const j = s.nascentJourney,
    v = j.growth.cultivation,
    p = j.oldSites?.lessons;
  if (
    s.realm !== 3 ||
    s.status !== "alive" ||
    !j.confluence ||
    !j.works?.complete ||
    j.ending.snapshot ||
    v < 1200 ||
    v >= 2400 ||
    p?.last
  )
    return;
  const f = s.journey.main;
  const form = formKey(f) && mainTraining(s) === 2 ? f : undefined;
  if (v < 1800) {
    if (p?.first || !form) return;
    return {
      form,
      site: lessons[form].site,
      clue: lessons[form].clue,
      ready: true,
    };
  }
  if (j.fullWorks.phase !== 3 || (v === 2399 && !form && !j.people?.tide))
    return;
  return {
    form,
    site: "ruler" as const,
    clue: "古渡一声晚钟，天门倒影里的鸟群却惊飞了两回。可从水中分念入隙。",
    ready: v >= scaleAt,
  };
}

export function lessonOptions(s: State) {
  const j = s.nascentJourney,
    offer = lessonAt(s);
  const pupil = pupilAt(s);
  if (
    pupil?.canLearn &&
    !j.travel &&
    discoveries[lessons[pupil.form].site].place === j.location
  ) {
    return [
      {
        kind: "learnFromPupil" as LessonMove,
        label: pupil.practise,
        scene: pupil.result,
        detail:
          "归一收念前，在古渡天门倒影中选「" +
          lessons[pupil.form].name +
          "」才悟得「" +
          pupil.skill.name +
          "」 · 静室劫云中" +
          pupil.skill.hint,
        gain: 0,
      },
    ];
  }
  if (
    !offer?.ready ||
    j.travel ||
    discoveries[offer.site].place !== j.location ||
    !learned(j, offer.site)
  )
    return [];
  const v = j.growth.cultivation;
  const option = (
    kind: LessonMove,
    label: string,
    scene: string,
    base: number,
  ) => {
    const gain = Math.min(base, nascentCap(v) - v);
    const detail =
      gain === 0
        ? "婴元已满"
        : `婴元 +${gain}` + (gain < base ? " · 已按瓶颈折算" : "");
    return { kind, label, scene, detail, gain };
  };
  const f = offer.form;
  if (offer.site !== "ruler" && f) {
    const l = lessons[f];
    return [
      ...(v === 1799 ? [] : [option("keepLesson", l.solo, l.kept, 96)]),
      option(
        "teachLesson",
        l.teach,
        l.taught + "「我叫" + pupils[f].name + "。明年您再来，我练给您看。」",
        48,
      ),
    ];
  }
  const rows =
    v === 2399
      ? []
      : [
          option(
            "chartFerry",
            "收念听尽一声晚钟",
            "你收回神念，门中万象随之散去。水鸟落回芦苇，远处一个孩子正学着钟声，拖长了尾音。",
            120,
          ),
        ];
  if (f && learned(j, lessons[f].site)) {
    const l = lessons[f],
      first = j.oldSites?.lessons?.first;
    const extra = first?.choice === "teach" && first.form === f ? 60 : 0;
    const applied = option(
      "applyLesson",
      l.name +
        " · " +
        (extra && j.oldSites?.lessons?.revisedAt !== undefined
          ? pupils[f].practise
          : l.use),
      extra && j.oldSites?.lessons?.revisedAt !== undefined
        ? pupils[f].echo
        : (extra ? l.answer : "") + l.result,
      l.gain + extra,
    );
    const shared = Math.max(0, applied.gain - l.gain);
    if (shared) applied.detail += "（其中薪火相传 " + shared + " 婴元）";
    const learnedSkill = lessonSkill(s, f);
    applied.detail +=
      " · 劫云悟得「" + learnedSkill.name + "」 · " + learnedSkill.hint;
    rows.push(applied);
  }
  const tide = j.people?.tide;
  if (tide) {
    const skill = ferrySkills[tide];
    const first = j.oldSites?.lessons?.first;
    const shared = first?.choice === "teach";
    const scene =
      (shared ? lessons[first.form].answer : "") + tideLessons[tide].result;
    const row = option(
      "listenTide",
      tideLessons[tide].use,
      scene,
      104 + (shared ? 60 : 0),
    );
    if (row.gain > 104)
      row.detail += "（其中薪火相传 " + (row.gain - 104) + " 婴元）";
    row.detail += " · 劫云悟得「" + skill.name + "」 · " + skill.hint;
    rows.push(row);
  }
  return rows;
}

export function rememberedLesson(
  j: NascentJourney,
  site: keyof typeof discoveries,
) {
  const record = j.oldSites?.lessons;
  const first = record?.first;
  if (first && lessons[first.form].site === site) {
    const l = lessons[first.form];
    return first.choice === "teach" ? l.taught : l.kept;
  }
  if (site === "ruler" && record?.last)
    return record.last === "ferry"
      ? "晚钟落尽，水鸟又歇在芦苇间。"
      : isTideArt(record.last)
        ? tideLessons[record.last].result
        : record.revisedAt !== undefined && first?.form === record.last
          ? pupils[record.last].echo
          : lessons[record.last].result;
  return "";
}

export function applyFieldLesson(s: State, kind: LessonMove) {
  const q = lessonOptions(s).find((o) => o.kind === kind);
  if (!q) throw Error("旧地实证尚不齐全");
  const f = s.journey.main,
    j = s.nascentJourney;
  const p = (oldBook(j).lessons ??= {});
  if (kind === "learnFromPupil") p.revisedAt = s.month;
  else if (kind === "chartFerry") p.last = "ferry";
  else if (kind === "listenTide") p.last = j.people?.tide;
  else if (formKey(f)) {
    if (kind === "applyLesson") p.last = f;
    else {
      p.first = { form: f, choice: kind === "teachLesson" ? "teach" : "keep" };
      if (kind === "teachLesson") p.taughtAt = s.month;
    }
  }
  const g = j.growth;
  g.cultivation += q.gain;
  if (g.cultivation === nascentCap(g.cultivation)) g.remainder = 0;
  const next = kind === "applyLesson" || kind === "listenTide"
    ? "回古渡静室打坐，遇劫云罅隙可试招。"
    : "";
  return q.scene + "　" + q.detail + "。" + next;
}
