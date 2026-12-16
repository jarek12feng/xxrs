import type { State } from "../world";
import type { RevisitSite } from "./projection";

const shrineNotes = {
  roots: [
    "你留下的老根还贴着墙，护根的绳结旁冒出两片小叶。",
    "老根旁添了几丛新苗。竹签上刻着分株的日子，末尾一笔青墨还没干。",
    "药藤攀上石墙，沿着砖缝分了几杈。根上缠了新绳，打的还是守祠妖修教你的那个结。",
    "老藤把石缝撑宽了两指。藤梢垂下一串小花，底下的竹签上写着「第七圃，分自祠根」。",
  ],
  supplies: [
    "取走四株成药的地方，四个浅坑都填上了新泥。",
    "当年取走四株成药的地方，竹篱围着一畦新苗。篱上挂着领药的木签。",
    "旧篱只剩两根桩。新药圃的头一页还抄着「四株」，往下已经换过三种笔迹。",
    "旧木桩早换成了石桩。拨开青苔，依稀能认出「余四株，赠送药人」。桩间的麻绳上又穿了几枚新药签。",
  ],
};

// The opening rescue takes place in the same month as landing.
export function shrineBed(s: State) {
  const choice = s.adventure.rescueChoice;
  if (choice !== "roots" && choice !== "supplies") return null;
  const era = s.month < 12 ? 0 : s.month < 240 ? 1 : s.month < 1200 ? 2 : 3;
  return { choice, era, text: shrineNotes[choice][era] };
}

export function shrineSeasons(s: State) {
  return shrineBed(s)?.text ?? "";
}

function estateStage(years: number) {
  if (years < 5) return { stage: "seedlings" as const, frame: "225 102 350 362",
    text: "药童蹲在田埂上，数一株，往笸箩里拨一株。数到一半，又从头数起。" };
  if (years < 20) return { stage: "measure" as const, frame: "992 0 214 475",
    text: "少年把木尺立在脚边，摸了摸去年的刻痕，在上头又添了一道。" };
  if (years < 60) return { stage: "teach" as const, frame: "106 490 492 530",
    text: "当年数苗的药童蹲在田埂上，拿木尺比了比小徒弟的个头。「脚跟落地。瞧，又长了半寸。」" };
  return { stage: "successors" as const, frame: "850 478 578 546",
    text: "旧尺上的刻痕挤作一团。掌案把笸箩凑到小徒弟鼻尖。「闭上眼，闻闻看。哪株是苦辛草？」" };
}

function foundationMonth(s: State) {
  return s.proofChronicle?.entries.find(e => e.fact === "foundation")?.month;
}

export function estateGeneration(s: State, at = s.month) {
  const month = foundationMonth(s);
  if (month == null || month > at) return null;
  const months = at - month;
  return { ...estateStage(Math.floor(months / 12)), months };
}

export function siteSeasons(s: State, site: RevisitSite) {
  const entry = (fact: string) => s.proofChronicle?.entries.find(e => e.fact === fact)?.month;
  const month = site === "estate" ? foundationMonth(s)
    : site === "ferry" ? s.outerSea.notice : entry("lizhaoShare") ?? entry("lizhaoSeize");
  if (month == null || month > s.month) return null;
  const years = Math.floor((s.month - month) / 12);
  const label = (since: string) => since + (years ? "已过" + years + "年" : "未满一年");
  if (site === "estate") return { years, label: label("筑基"), image: "/art/items/herbs.webp", text: estateStage(years).text };
  const age = years < 1 ? 0 : years < 20 ? 1 : 2;
  const scenes = {
    ferry: {
      since: "古渡交接", item: "route-map", lines: [
        "船娘把新水尺钉上木桩，潮头才打湿第一格。",
        "潮水把尺上的墨冲淡了。船娘拿块蚌壳，沿旧刻一格格剔去青苔。",
        "两代水尺钉在一起。掌舵的姑娘一抬手，老人便把那根磨白的篙递到她手里。",
      ],
    },
    lizhao: {
      since: "分药", item: "medicine-tag", lines: [
        "柜上新印的封蜡还软，药工往印旁撒了一撮细灰。",
        "旧封蜡硬得发白，木柜上多了一排挂药签的细钉。",
        "柜门换成了新木。小伙计拿出磨亮的旧印，转了半圈才对上簿里的缺口。",
      ],
    },
  } as const;
  const scene = scenes[site];
  return { years, label: label(scene.since),
    image: "/art/items/" + scene.item + ".webp", text: scene.lines[age] };
}
