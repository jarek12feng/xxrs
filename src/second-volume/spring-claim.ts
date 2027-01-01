import type { Page } from "./page";
import type { Second } from "./state";

const sites = {
  blade: ["落剑崖", "cliff", "悟回锋，攻后转守借力"],
  spring: ["百药谷", "root", "养母根，分季收药"],
  breath: ["回风涧", "wind", "借回流行功，日后省阵石"],
} as const;
type Site = keyof typeof sites;
export type Claim = {
  site: Site;
  genuine: boolean;
  deal: "open" | "shared" | "bought" | "exposed" | "won" | "left";
};
export function validClaim(v: Second, version: number) {
  if (!Object.hasOwn(v, "claim")) return true;
  const c = v.claim;
  if (
    version < 185 ||
    !c ||
    Object.keys(c).length !== 3 ||
    !Object.hasOwn(sites, c.site) ||
    typeof c.genuine !== "boolean"
  )
    return false;
  if (c.deal === "open")
    return (
      v.home === "plain" &&
      v.scene === "spring" &&
      (!v.duel || v.duel.source === c.site)
    );
  if (["peak", "spring"].includes(v.scene)) return false;
  if (c.deal === "left") return v.home === "plain";
  return (
    c.site === v.home &&
    (c.site === "spring"
      ? v.flags.root || v.flags.cave
      : v.flags[c.site === "blade" ? "sword" : "wind"]) === true &&
    (c.deal === "won" ||
      (c.genuine
        ? ["bought", "shared"].includes(c.deal)
        : c.deal === "exposed"))
  );
}

export function springClaim(p: Page) {
  const { v, f, go, show, fight, add, roll, cost, pay } = p;
  const c = v.claim;
  const clue = c?.genuine
    ? "苔根穿透旗脚。抽旗半寸，石缝里的泉水就断了。"
    : "苔皮一碰就掉。旗脚还沾着新泥，水从阵外流过。";
  show(
    c ? sites[c.site][0] + " · 苔下的旗" : "半山 · 洞府择脉",
    c
      ? clue +
          (c.genuine
            ? "“我引了三十年水。要独用，得给我另辟泉眼的钱。”"
            : "老妪伸手来夺旗。“我在此修行三十年，你还想白占？”")
      : "剑鸣、草香、回风从三道石隙透出来。一位老妪扯出一面覆苔的旗。“先看清楚，这一脉早有主了。”",
    "estate-root-channel-v1",
    "执旗修士",
  );
  const leave = () => {
    if (c) c.deal = "left";
    go("oath", "山下还有一间静室。你收剑转身，三道剑光尚未走远。");
  };
  for (const site of Object.keys(sites) as Site[]) {
    if (c && c.site !== site) continue;
    const [name, foe, hint] = sites[site];
    const take = (deal: Claim["deal"], line: string) => {
      if (c) c.deal = deal;
      v.home = site;
      f[site === "blade" ? "sword" : site === "spring" ? "root" : "wind"] =
        true;
      go("oath", line + name + "的灵气绕上了指尖。", "water-drop");
    };
    if (!c)
      add(
        "inspect-" + site,
        "探" + name + "的旗脚",
        hint + " · 验后只谈此脉",
        () => {
          v.claim = { site, genuine: roll() < 50, deal: "open" };
          p.b.cue = "water-drop";
          p.b.last = "神识沿水脉探入石下。";
        },
      );
    else if (c.genuine) {
      add(
        "buySpring",
        "付石换下旧旗",
        "交晴川行一百二十下品立契 · 独用此泉",
        () => {
          pay(120);
          take("bought", "她在晴川行的契上落了印，把阵图和旗一起交给你。");
        },
        cost(120),
      );
      add(
        "shareSpring",
        "一人用一月",
        "不花灵石 · 逢双月借脉，单月在静室行功",
        () => take("shared", "她将旗撕作两半。“双月你来。单月，替我留门。”"),
      );
    } else
      add("liftFlag", "揭下苔皮，拔旗验水", "水不断便可收回无主灵脉", () =>
        take("exposed", "水线穿旗而过。老妪卷了苔皮，头也不回地下了山。"),
      );
    fight(site, "争" + name, (site === "blade" ? "崖缝里剑匣自鸣 · " : "") + hint + " · 败退住普通静室", foe, (win) => {
      if (win) take("won", site === "blade" ? "三剑归匣，空甲散落。她撤走了旗。" : "禁制已破，她撤走了旗。");
      else leave();
    });
  }
  add("skip", "回听松静室", "不与人争", leave);
}
