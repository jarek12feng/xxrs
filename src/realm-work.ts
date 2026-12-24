// Paid array work is performed at the current residence. No journey or new office is implied.
const arrays = [
  { name: "疏引地脉", task: "灵田的引水阵淤住了。循阵盘引开地下暗流，让泉水浸透末畦。", beats: ["探清灵田下的滞流", "引筑基灵元贯通水阵", "清泉越过石渠，浸透末畦"] },
  { name: "丹元镇潮", task: "海底灵脉倒灌。以丹元锁住潮眼，用丹火炼尽浊气。", beats: ["循阵盘探入海底灵脉", "铺开丹元压住潮头", "丹火掠过，灵脉重归澄澈"] },
  { name: "镇守界隙", task: "守阵人传来裂隙方位。以元婴神识探清薄处，稳住护界阵。", beats: ["循阵纹探入界隙", "婴元沿裂口结成屏障", "两界之间的罡风止住了"] },
] as const;
export const arrayWork = (realm = 0) => arrays[realm - 1];
export const workName = (realm: number) => arrayWork(realm)?.name ?? "劳作";

// These are local exercises. A distant view through the formation is not travel.
const harvests = [
  {
    name: "循脉采药", site: "泉眼药畦", image: "/art/realm-actions/vein.webp",
    task: "以筑基真元探入土层，沿根辨出灵蕴草。留下母根，只取旁生的新株。",
    moments: ["探土","辨根","分株"],
    beats: ["指下有两股细流，深处那股绕着老根走", "真元顺着细根托起一片新芽", "灵蕴草离土，母根仍含着一滴泉水"],
  },
  {
    name: "丹火凝露", site: "临潮药阵", image: "/art/golden-core/cloud-survey-ledge-v1.webp",
    task: "隔阵引潮气，以丹火逼出盐霜。待露珠凝在叶尖，再收凝露灵草。",
    moments: ["引潮","化雾","凝露"],
    beats: ["潮气隔阵漫来，叶缘泛出一线白霜", "丹火掠过叶背，细盐簌簌落下", "露珠落入玉盏，凝露灵草舒展开来"],
  },
  {
    name: "神游采紫", site: "云上药境", image: "/art/nascent-journey/springless-valley.webp",
    task: "神识循药阵入云，寻朝霞照不到的紫气。只取气足的紫蕴灵草。",
    moments: ["出神","辨霞","引归"],
    beats: ["神识掠过山脊，草间尽是朝霞", "山阴一带不见日光，叶脉却泛着紫气", "心念一收，紫蕴灵草落在座前，山中尚余满坡幼芽"],
  },
] as const;
export const realmHarvest = (realm = 0) => harvests[realm - 1];
export function activityName(realm: number, activity: string, fallback: string) {
  if (activity === "work") return workName(realm);
  if (activity === "gather") return realmHarvest(realm)?.name ?? fallback;
  return fallback;
}
