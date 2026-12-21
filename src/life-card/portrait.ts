import type { State } from "../world";
import { aptitudes } from "../chapter";
import { techniques } from "../techniques/catalog";
import { chronicleView, swornVow } from "../proof-chronicle/rules";
import { vows } from "../proof-chronicle/content";
import { formatLifeMonths } from "../progression/cultivation";
import { daoForms } from "../golden-core/lineage";
import { recall } from "../retreat-rift/close-call";
import { rareRelics } from "../combat";
import { acquaintances } from "../timeline/people";
import { skyLetterReply } from "../nascent-journey/ending-legacy";
import { characterArt, heroArt } from "../presentation/art";

const realms = ["炼气", "筑基", "金丹", "元婴"];
export function years(months: number) {
  return (
    Math.floor(months / 12) +
    "岁" +
    (months % 12 ? "又" + (months % 12) + "月" : "")
  );
}

function memories(s: State) {
  const pages: { title: string; text: string }[] = [];
  const push = (title: string, text: string) => pages.push({ title, text });
  const close = s.rift?.closest;
  if (close) {
    const win = recall(close);
    push("异象险胜", win.line);
  }
  const j = s.nascentJourney;
  const e = j.ending;
  e.rounds.forEach((round, i) => {
    const rescue = round.relicAid
      ? "温养的本命器替你挡下一劫"
      : round.lifeAid
        ? "你折去百年寿元，重辨归标"
        : round.pilotAid
          ? "当年亲授辨潮的渡工前来引路"
          : round.aidMonth !== undefined
            ? "旧闸守约，替你接回失手的一关"
            : "";
    if (rescue) push("天门 · " + ["裂界", "护婴", "定标"][i], rescue + "。");
  });
  const treasures =
    s.treasures.rare?.found.map((id) => rareRelics[id].name) ?? [];
  if (s.fieldPractice?.golden?.choice === "seek") treasures.push("避雷蜕");
  if (
    s.fieldPractice?.foundation?.choice === "seek" ||
    s.tideLetters?.roots?.choice === "medicine"
  )
    treasures.push("凝露芝心");
  if (s.fieldPractice?.qi?.choice === "seek") treasures.push("泉心护脉");
  if (treasures.length) push("曾得机缘", treasures.join(" · "));
  if (s.story.luchi === "distant")
    push("错过的故人", "渡口之约落空，后来只听得陆迟的消息。");

  if (e.legacy.companion === "oldLetter")
    push("故人旧信", "来往的信路已断，接卷人用油纸重裱了早年的旧信。");
  else if (s.foundationJourney.whereabouts === "missing")
    push("错过的故人", "旧日同路人去向不明。");
  else if (e.legacy.companion === "joined")
    push("同渡天门", "双岸航记落了两人的名字。苏婉宁与你同渡。");
  else if (s.foundationJourney.bond === "covenant")
    push("同道之契", "你们曾走到一处，立下道侣之契。");

  if (s.nascentSoul.thunder.lifeWard)
    push("劫前抉择", "你以六十年寿元换了一次雷劫保命的机会。");
  return pages;
}

// Only project facts the save actually retained. Month zero need not be age 14 in a migrated life.
export function portrait(s: State) {
  const e = s.nascentJourney.ending;
  const ascended = e.outcome === "ascend" && e.legacy.witnessed;
  const vow = swornVow(s);
  const birth = s.age - s.month;
  const entries = chronicleView(s).reverse();
  const chart = [{ month: 0, label: realms[0] }];
  for (const row of entries) {
    if (["foundation", "golden", "nascent"].includes(row.fact))
      chart.push({ month: row.month, label: row.title });
  }
  const people = acquaintances(s).map((row) => ({
    title: row.name,
    text: row.status + "。" + row.trace,
  }));
  const episodes = entries.map((row) => ({
    month: row.month,
    text:
      row.fact === "returnHome" || row.fact === "leaveHome"
        ? row.detail
        : row.sentence,
  }));
  const letters = s.tideLetters;
  if (letters?.skiff)
    episodes.push({
      month: letters.skiff.month,
      text:
        letters.skiff.choice === "crew"
          ? "药舟靠岸，船工把半截绳头编成红结交到你手中。"
          : "趁潮水尚低，你拓下了石壁上的旧图。",
    });
  if (letters?.roots)
    episodes.push({
      month: letters.roots.month,
      text:
        letters.roots.choice === "medicine"
          ? "船上送来凝露芝心，你留下了这味主药。"
          : letters.roots.choice === "study"
            ? "潮图上的纹路融进行功，手里的拓本用尽了。"
            : letters.skiff?.choice === "crew"
              ? "你把药交给药行，换来布阵的灵石。"
              : "药行收下了潮图原本。",
    });
  if (letters?.light)
    episodes.push({
      month: letters.light.month,
      text:
        letters.light.choice === "crew"
          ? "雾里灯船返港，岸上灯火一盏接一盏亮起来。"
          : "你潜入潮下，取回了海底阵纹。",
    });
  if (letters?.bell)
    episodes.push({
      month: letters.bell.month,
      text:
        letters.bell.choice === "watch"
          ? "铜灯留在旧闸。守闸人应下了日后的接应。"
          : letters.bell.choice === "study"
            ? "你循海图参透了潮下功诀。"
            : "你从潮下石匣中取出一件灵器。",
    });
  const records = episodes
    .sort((a, b) => a.month - b.month)
    .map((row) => ({
      title:
        birth + row.month >= 0
          ? years(birth + row.month)
          : "第" + row.month + "月",
      text: row.text,
    }));
  const headline =
    s.status === "dead"
      ? "此生落卷"
      : e.outcome === "none"
        ? realms[s.realm] + "行记"
        : { ascend: "飞升传名", teach: "叩门留法", stay: "留界称尊" }[
            e.outcome
          ];
  const quote = ascended
    ? skyLetterReply(s)
    : vow
      ? vows[vow].words
      : (entries.at(-1)?.sentence ?? "听松渡口，山路初开。");
  const main = s.journey.main ? techniques[s.journey.main].name : "";
  return {
    name: s.name,
    seed: s.birthSeed,
    origin: s.path === "sword" ? "听风" : "识草",
    headline,
    ascended,
    quote,
    hero: characterArt(heroArt(s)),
    image: ascended
      ? "/art/nascent-journey/spirit-landing.webp"
      : s.realm >= 2
        ? "/scenes/cloud-frontier.jpg"
        : "/art/cloud-prologue/river.webp",
    path: [
      aptitudes[s.aptitude].name,
      main,
      s.daoLineage ? daoForms[s.daoLineage.form].name : "",
    ]
      .filter(Boolean)
      .join("　·　"),
    age: years(s.age),
    elapsed: formatLifeMonths(s.month),
    left: formatLifeMonths(Math.max(0, s.limit - s.age)),
    ageMonths: s.age,
    limit: s.limit,
    chart: chart.map((row) => ({ ...row, age: birth + row.month })),
    people,
    records,
    chartComplete: chart.length === s.realm + 1,
    memories: memories(s),
    gift: { blade: "黑石舟楔", root: "根须药囊", star: "天舟返标", none: "" }[
      e.legacy.gift
    ],
    prop:
      ascended && e.legacy.gift !== "none"
        ? "/art/nascent-journey/sky-gift-" + e.legacy.gift + ".webp"
        : "",
    gates: e.rounds.map(
      (r, i) => ["裂界", "护婴", "定标"][i] + "  " + r.score.toFixed(1),
    ),
  };
}
export type Portrait = ReturnType<typeof portrait>;
