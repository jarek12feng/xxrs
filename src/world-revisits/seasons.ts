import type { State } from "../world";
import type { RevisitSite } from "./projection";

// The opening rescue takes place in the same month as landing.
export function shrineSeasons(s: State) {
  const years = Math.floor(s.month / 12);
  if (s.adventure.rescueChoice === "roots") {
    if (years < 1) return "你留下的老根还贴着墙，断茎旁多了两片小叶。";
    if (years < 20) return "老根旁添了几丛新苗。竹签上刻着分株的日子，末尾一笔青墨还没干。";
    return "半面石墙都爬满了药藤。白发药工掀起藤叶，教小徒弟摸最底下那截老根。";
  }
  if (s.adventure.rescueChoice === "supplies") {
    if (years < 1) return "取走四株成药的地方，四个浅坑都填上了新泥。";
    if (years < 20) return "当年取走四株成药的地方，竹篱围着一畦新苗。篱上挂着领药的木签。";
    return "旧篱只剩两根桩。新药圃的头一页还抄着「四株」，往下已经换过三种笔迹。";
  }
  return "";
}

export function siteSeasons(s: State, site: RevisitSite) {
  const entry = (fact: string) => s.proofChronicle?.entries.find(e => e.fact === fact)?.month;
  const month = site === "estate" ? entry("foundation")
    : site === "ferry" ? s.outerSea.notice : entry("lizhaoShare") ?? entry("lizhaoSeize");
  if (month == null || month > s.month) return null;
  const years = Math.floor((s.month - month) / 12);
  const age = years < 1 ? 0 : years < 20 ? 1 : 2;
  const scenes = {
    estate: {
      since: "筑基", item: "herbs", lines: [
        "药童把木尺搁上石沿，蹲下来一株株数苗。",
        "木尺添了几道刀刻的高低线。药童踮起脚，把今年那一划刻在最上头。",
        "那根木尺已经够不着量身了。掌案人卷起袖口，替新来的药童在尺脚刻下一道。",
      ],
    },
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
  return { years, label: scene.since + (years ? "已过" + years + "年" : "未满一年"),
    image: "/art/items/" + scene.item + ".webp", text: scene.lines[age] };
}
