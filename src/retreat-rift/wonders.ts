import { realmFactor } from "../economy/realm";
import { formatStones } from "../economy/stones";
import { gameArtContext } from "../combat/game";
import { combatArts, knownCombatArts, draw, rareRelics, type Rare } from "../combat";
import type { State } from "../world";
import type { Realm } from "./encounter";

// The same scene can hide a different snare on a later visit. Inspecting never advances the seed.
const scenes = {
  1: [
    ["拾起井铃", "绳结松开，一只青铜铃沉进倒影。井下传来第二声。", "铃下系着旧井工的竹筒，筒底还干着。"],
    ["放下空篓", "崖壁有人凿过半道石梯。最下一级搁着一只倒扣的药篓。", "药篓升上来时，篾缝里淌出一线碎金。"],
    ["接住白鼬", "白鼬咬着一角旧布，后爪陷在两块浮石之间。", "白鼬抖落水珠，钻回石缝，把一只布包拱到你脚下。"],
  ],
  2: [
    ["捞起夜网", "沉船的桅杆斜刺海床。一张旧网逆着潮水，越拉越紧。", "网底压着一只螺匣，海沙从缝里簌簌落下。"],
    ["叩开巨蚌", "一片礁石忽然合拢。合缝前，你看见了半枚铜扣。", "蚌壳翻开，铜扣下压着一层细密的珠砂。"],
    [
      "追逐灯鱼",
      "三尾小鱼绕着你游了两圈。每逢潮落，鱼腹便照出一道船门。",
      "船门开了，灯鱼散去，舱底躺着一只漆盒。",
    ],
  ],
  3: [
    ["扶起雷木", "焦黑的树干上，三片叶子正朝着雷光生长。", "新叶舒展，树心吐出一团裹着电芒的琥珀。"],
    [
      "踏上断桥",
      "断桥的另一端悬在云外。每次雷鸣，缺口便短一寸。",
      "落脚处压着一块松砖。砖下的石龛刚够容下一只手。",
    ],
    [
      "接回纸鹤",
      "纸鹤顶着疾风，翅尖的朱砂已经烧到了最后一笔。",
      "纸鹤落掌，慢慢展开，一枚小囊从折痕里滑了出来。",
    ],
  ],
} as const;
const risks = ["toll", "rush", "fury", "herbs"] as const;
export function wonder(realm: Realm, seed: number) {
  const roll = draw((seed ^ 0xbe92b67f) >>> 0).seed;
  const [action, clue, found] = scenes[realm][roll % 3];
  const risk = risks[Math.floor(roll / 3) % risks.length];
  return { action, clue, found, risk };
}
// Wager the first layer's unclaimed stones, never the player's wallet.
// The path already records the choice, including through a third layer or reload.
export function ventureStake(realm: Realm, risk: ReturnType<typeof wonder>["risk"], rules?: number) {
  return (rules ?? 0) >= 9 && realm >= 2 && risk === "herbs" ? 2 * realmFactor(realm) : 0;
}
export function ventureTerms(realm: Realm, seed: number, hp: number, max: number, herbs: number, rules?: number) {
  const event = wonder(realm, seed);
  const { risk } = event;
  const toll = risk === "toll" ? Math.ceil(max / 8) : 0;
  const stake = ventureStake(realm, risk, rules);
  const fee = risk === "herbs" && !stake ? 2 : 0;
  const limit = risk === "rush" ? 4 : 6;
  const force = risk === "fury" ? 6 : 0;
  const price = stake
    ? "以首重灵石护路，收功少得 " + formatStones(stake)
    : toll
    ? "渡过裂隙，损失气势 " + toll
    : fee
      ? realm === 3 ? "耗灵草 2 株引走余雷" : "耗灵草 2 株压住毒雾"
      : force
        ? "惊动守卫，第二重每合攻势更重"
        : "退路将合，第二重限四合";
  const error = hp <= toll ? "气势不足" : herbs < fee ? "灵草不足" : "";
  return { ...event, price, error, fee, toll, limit, force };
}

export function hiddenCache(s: State, realm: Realm, seed: number) {
  const collection = s.treasures.rare;
  const event = wonder(realm, seed);
  const available = (Object.keys(rareRelics) as Rare[]).filter((id) => !collection?.found.includes(id));
  const roll = draw((seed ^ 0x5381a092) >>> 0);
  const ctx = gameArtContext(s, { previous: "none", opponent: "human", tell: "guard" });
  const moves = new Set(knownCombatArts(ctx).map((a) => combatArts[a].move));
  const matching = available.filter((id) =>
    moves.has(rareRelics[id].move),
  );
  const pool = matching.length ? matching : available;
  const prize =
    pool.length && (roll.value < 0.3 || collection?.misses === 2)
      ? pool[draw(roll.seed).seed % pool.length]
      : undefined;
  return { ...event, prize, bonus: prize ? 0 : 2 + (roll.seed % 4) };
}
