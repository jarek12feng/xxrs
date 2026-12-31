import type { State } from "../core";
import { formatLifeMonths } from "../progression/cultivation";
import { techniques } from "../techniques/catalog";
import { homeMemory } from "../proof-chronicle/home-years";
import { chronicleFacts, type Fact } from "../proof-chronicle/content";
import { sites } from "../wayfaring/routes";
import { motiveText } from "../qi-journey/narrative";
import { travelLocation, travelQuote } from "../wayfaring/rules";

const moments: Partial<Record<Fact, string>> = {
  pouch: "小周天初成。温蘅咬断青线，把补好的药囊递还给你。",
  foundation: "筑基那夜，案上的药灯一直亮到天明。",
  shelter: "你在案前立下护归之誓，替同行人留一条归路。",
  witness: "你在案前立下留证之誓，要给后来人留下可查的凭据。",
  keeping: "你在案前立下守契之誓，约定的份额，分毫不改。",
};

export function retrospect(game: State, departure: State | null) {
  const records = game.proofChronicle?.entries ?? [];
  const ageAt = (month: number) => {
    const months = game.age - (game.month - month);
    if (months < 0) return "第 " + month + " 月";
    return Math.floor(months / 12) + " 岁" + (months % 12 ? `又 ${months % 12} 月` : "");
  };
  const rows: { when: string; text: string }[] = [];
  const { motive, initiation } = game.qiJourney.narrative;
  const volume = game.qiJourney.volume;
  const landed = volume?.scene === "land";
  if (initiation.arrival === "sensed") {
    const words = motive !== "quiet" && motive !== "unspoken" ? `你记下「${motiveText[motive]}」。` : "第三息，掌心一凉，雨水停在指缝外。";
    const river = landed && volume.flags.boat ? "听松渡上，缆绳断了。你一把拉住了船工。"
      : landed && volume.flags.rope ? "听松渡上，你挑松青线铜扣，护住了药篓。" : "初到听松渡口。";
    rows.push({ when: ageAt(0), text: river + words });
  }
  const later = records.filter(({ fact }) => ["ferryEscort", "ferryBreak", "ferryOpen", "suMap", "suRescue", "pactSeize"].includes(fact)).at(-1);
  const trial = game.qiJourney.preparations[1];
  const memory = trial?.medicine === 3 ? "护泉青蟒伏在水下。你从泉边带回了四株灵草。"
    : trial?.sect === 3 ? "你在听松山场破了刀客的招，取走试帖。"
    : trial?.wander === 3 ? "你独自入阵。阵光熄灭，铜卫的手臂垂了下来。"
    : "";
  for (const entry of records) {
    const home = homeMemory(game, entry);
    const text = home ? (entry.fact === "returnHome" ? "你回乡晒药。" : "你回信说要留在山中。") + home.detail : entry === later ? chronicleFacts[entry.fact][1].replace("{name}", "你") : moments[entry.fact];
    if (text) rows.push({ when: ageAt(entry.month), text });
    if (!landed && entry.fact === "pouch" && memory) rows.push({ when: "凝元前", text: memory });
  }
  // A full-edition import can be many years past the first flight. Only date it with a paired departure.
  const place = sites[travelLocation(game)].name;
  if (landed) {
    rows.push({ when: ageAt(game.month), text: "首次御剑。" + volume.last });
  } else if (departure) {
    const land = travelQuote(departure, travelLocation(game), "land");
    const elapsed = game.month - departure.month;
    const contrast = !land.error && elapsed > 0 && elapsed < land.months
      ? `陆路需 ${land.months} 个月，这一程只用 ${elapsed} 个月。` : "";
    rows.push({ when: ageAt(game.month), text: `首次御剑抵达${place}。${contrast}` });
  } else {
    rows.push({ when: "此刻", text: `你已筑基，掌握御剑术。如今落脚在${place}。` });
  }
  return {
    rows,
    years: formatLifeMonths(game.month),
    main: game.journey.main ? techniques[game.journey.main].name : "",
    echo: records.some(entry => entry.fact === "pouch")
      ? "山风吹起衣袖，囊口那截青线，仍绕着阿禾绣歪的「禾」字。"
      : "长剑归鞘，山风还在袖间。",
  };
}
