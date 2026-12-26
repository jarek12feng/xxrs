import type { State } from "../world";
import { canReachGate } from "./gate-state";
import { tideHint } from "./tide-inheritance";
import { pupilAt } from "./pupils";
import { lessonAt, lessons, scaleAt } from "./field-lessons";
import { learned, oldSiteScene } from "./old-sites";
import { knownOrchard } from "./state";

// Surface the last opportunity at the action that closes it, even when the
// player has travelled directly from a work site without visiting home.
export function farewellLead(s: State) {
  const offer = lessonAt(s);
  if (!offer?.ready || s.nascentJourney.travel || s.outerSea.location !== "ferry") return;
  const j = s.nascentJourney;
  if (offer.site !== "ruler") {
    if (j.growth.cultivation !== 1799 || !offer.form) return;
    return {
      action: "prepareUnity", leg: offer.site === "lamp" ? "visitSwordyard" : "visitFerry",
      label: "先去看看" + signs[offer.site],
      detail: offer.clue + (offer.site === "shed" ? "到古渡归舟旁寻断潮山水痕。" :
        offer.site === "pear" ? (knownOrchard(j) ? "从古渡循水路回梨园。" : "归舟船尾有封家书。") : "") +
        "合脉收功后，将错过这次传艺。",
    } as const;
  }
  if (j.growth.cultivation !== 2399) return;
  const pupil = pupilAt(s);
  const traces = [
    pupil && pupil.form === offer.form ? pupil.name + (j.oldSites?.lessons?.revisedAt !== undefined ? "的「" + pupil.skill.name + "」" : "留下的招式") :
      offer.form && learned(j, lessons[offer.form].site) ? lessons[offer.form].name : "",
    j.people?.tide ? "陆家的半招" : "",
  ].filter(Boolean);
  return {
    action: "gatherUnity", leg: "returnFerry", label: "先回古渡看天门倒影",
    detail: "古渡捎来一张水签。钟敲了一声，水里却响了两声。" +
      (traces.length ? traces.join("与") + "映在水里。" : "") +
      "归一收念后便不能再悟招。此刻回去，只能悟一招，婴元不再增加。",
  } as const;
}

// The full works can be started as soon as the prototype has been integrated.
export function unfinishedTrail(s: State) {
  const j = s.nascentJourney, v = j.growth.cultivation;
  if (s.realm !== 3 || s.status !== "alive" || s.outerSea.location !== "ferry" ||
      j.location !== "home" || j.travel || j.ending.snapshot || !j.works.complete ||
      v < 1800 || v >= 2399 || j.fullWorks.phase === 3 ||
      (!j.people?.tide && !j.oldSites?.lessons?.first)) return;
  return {
    label: j.fullWorks.revised ? "回古渡接续大阵" : "去古渡看小试底图",
    reading: "古渡捎来一幅湿拓，钟影分成了两重。两岸能自行运转、婴元达到 " + scaleAt +
      "，水中才会现出天门。趁婴元未满去悟招，还能增进修行。",
  };
}

export function nightWatchLead(s: State) {
  const j = s.nascentJourney;
  if (s.realm !== 3 || s.status !== "alive" || j.travel || j.ending.snapshot ||
      !canReachGate(j) || j.gate.opened || j.oldSites?.ward ||
      !j.people?.memories?.includes("watch")) return;
  return "剑院的值夜弟子捎来一截湿绳。「两岸试过船了。趁旧闸还没开，您能回来教我们背人过桩么？」";
}

const signs = {
  lamp: "剑院断桩",
  pear: "药乡的早梨",
  shed: "缺角的蛇蜕",
  ruler: "一钟双响",
};

// A lead follows the physical route. The old trial, including its answer,
// stays in the field. A late visitor can still bring back the missing proof.
export function lessonLead(s: State) {
  const offer = lessonAt(s);
  const j = s.nascentJourney;
  if (!offer || j.travel || s.outerSea.location !== "ferry") return;
  const { site, form } = offer;
  const ruler = site === "ruler";
  const missing =
    ruler && form && !learned(j, lessons[form].site)
      ? lessons[form].site
      : undefined;
  const trail = missing ?? site;
  const orchard = knownOrchard(j);
  const next =
    site === "lamp"
      ? "青岳宗旧剑院"
      : site === "pear"
        ? orchard
          ? "古渡转往旧梨园"
          : "古渡船尾查乡址"
        : site === "shed"
          ? "古渡登归舟，看断潮山水痕"
          : "古渡循天门倒影";
  const clue = learned(j, site)
    ? ruler
      ? "当年两岸的尺差，又出现在天门倒影里。循旧痕即可分念入隙。"
      : oldSiteScene(j, site).landmark + "还留着当年的印记。可回去传艺，一年后再看后辈如何改招。"
    : offer.clue;
  const expiry = ruler ? 2399 : 1799;
  const deadline = ruler ? "归一收念前" : "合脉收功前";
  const timing =
    j.growth.cultivation === expiry
      ? "婴元已满，" + deadline + (ruler ? "仍可悟招。" : "仍可传艺。")
      : "婴元未满 " + expiry + " 时前往，还可增进修行。";
  const direction =
    trail === "lamp"
      ? "青岳宗旧剑院"
      : trail === "pear"
        ? orchard
          ? "药乡旧梨园"
          : "归舟船尾的家书"
        : trail === "shed"
          ? "归舟旁的断潮山水痕"
          : "天门倒影";
  const pupil = pupilAt(s);
  const word =
    (offer.ready
      ? clue
      : "晚钟只敲了一下，门外却响了两声。婴元达 " + scaleAt + " 可分念入隙。") +
    (ruler && pupil?.canLearn
      ? pupil.place + "捎话，" + pupil.name + "留下的改招可回去一试。"
      : "") +
    (ruler ? tideHint(s) : "");
  const kind: "visitSwordyard" | "visitFerry" =
    site === "lamp" ? "visitSwordyard" : "visitFerry";
  return {
    site,
    trail,
    missing,
    ready: offer.ready,
    kind,
    next,
    expiry,
    timing,
    clue: missing
      ? word + " 欲以本门功法参悟，可先访" + direction + "。"
      : word,
    sign: signs[site],
    title: ruler ? "天门倒影" : form ? lessons[form].name : "",
    reading:
      word +
      " " +
      (missing
        ? "欲以本门功法参悟，可先访" + direction + "。"
        : !ruler
          ? "来处 · " + direction + "。"
          : "") +
      timing,
  };
}

// A return visit stays available while the two main lessons are between
// milestones. The destination always names the *first* leg from the room.
export function returnTrails(s: State) {
  const j = s.nascentJourney;
  if (
    s.realm !== 3 ||
    s.status !== "alive" ||
    j.travel ||
    j.ending.snapshot ||
    !j.boat.landed ||
    j.growth.cultivation < 600 ||
    s.outerSea.location !== "ferry"
  )
    return [];
  const pupil = pupilAt(s);
  const roads: {
    kind: "visitSwordyard" | "visitFerry" | "visitPass";
    sign: string;
    label: string;
    reading: string;
    site?: "lamp" | "pear" | "shed";
  }[] = [];
  if (pupil?.canLearn) {
    const site = lessons[pupil.form].site;
    const letter = {
      lamp: [
        "阿砚的木剑",
        "剑院捎来一张拓片。剑脊磨出了一道槽，剑锋却一点没伤。",
        "赴听松，看灯钩下的剑痕",
      ],
      pear: [
        "梨青的听霜签",
        "梨园送来的枯枝上系着白线，剪柄贴上去，里头还有响动。",
        "到古渡，循水路访梨园",
      ],
      shed: [
        "石生的石片",
        "断潮山寄来一片薄石。叩一下，石里还会再响一声。",
        "到古渡，循归舟旁的水痕入山",
      ],
    }[site];
    const note =
      pupil.years >= 80
        ? "落款处已换了几代笔迹。"
        : pupil.years >= 20
          ? "背面还画着几个跟学的孩子。"
          : "背面几个字写得飞快。「请您回来试试。」";
    roads.push({
      kind: site === "lamp" ? "visitSwordyard" : "visitFerry",
      site,
      sign: letter[0],
      reading: letter[1] + note,
      label: letter[2],
    });
  }
  if (!j.people?.tide && tideHint(s)) {
    const pass = !!j.people?.luReply;
    roads.push({
      kind: pass ? "visitPass" : "visitFerry",
      sign: pass ? "青嶂旧拓" : "陆家的封套",
      label: pass ? "赴青嶂关，寻掌尺人" : "到古渡，问掌簿人",
      reading: pass
        ? "旧样的角上有只歪药篓。沿青嶂山道，到药队掌尺棚比一比。"
        : j.people?.memories?.includes("post")
          ? "驿簿还摊在陆家那页。托一封信，或只留来访一笔，掌簿人都肯替你拓下旧样。"
          : "古渡寄来一角旧封，陆迟的名字压在潮纹里。掌簿人还收着原件。",
    });
  }
  return roads;
}
