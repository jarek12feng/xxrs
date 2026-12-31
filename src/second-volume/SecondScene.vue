<script setup lang="ts">
import { useBattlePreferences, useBattleReading } from "../presentation/battle-preferences";
import InsightBook from "../insights/InsightBook.vue";
import WardTargets from "../presentation/WardTargets.vue";
import BattleSign from "../puzzles/BattleSign.vue";
import VolumeLandscape from "../presentation/VolumeLandscape.vue";
import VolumePassage from "../wayfaring/VolumePassage.vue";
import { useVolumePassage } from "../wayfaring/useVolumePassage";
import { epilogue } from "../high-realms/epilogue";
import {remains} from "../household/after";
import {schoolWords,schoolTitle,teacher} from "../household/school";
import { formatLifeMonths } from "../progression/cultivation";
import People from "../relationships/People.vue";
import MountainChart from "../wayfaring/MountainChart.vue";
import VolumeAtlas from "../wayfaring/VolumeAtlas.vue";
import { loadoutNote } from "../equipment/volume-loadout";
import { heroPoseArt } from "../presentation/art";
import { company } from "./company";
import { bySpot, greeting, type Spot } from "../abode/visits";
import Courtyard from "../abode/Courtyard.vue";
import { keepsakes as retreatMail } from "../household/keepsakes";
import RetreatPost from "../household/RetreatPost.vue";
import ThunderScene from "./ThunderScene.vue";
import MeridianFocus from "../ascension/MeridianFocus.vue";
import FirstDivision from "../ascension/FirstDivision.vue";
import SixSeals from "./SixSeals.vue";
import BattleVision from "./visions/BattleVision.vue";
import { encounter } from "./visions/encounter";
import FieldDecisions from "./FieldDecisions.vue";
import LongwindCurrents from "../foundation-journey/LongwindCurrents.vue";
import FurnaceSlip from "./FurnaceSlip.vue";
import FirstFlight from "./FirstFlight.vue";
import { fundingPlans } from "../economy/funding";
import { wallet } from "../economy/holdings";
import {journeys,offerNote} from "../economy/peers/report";
import { saleReport } from "../economy/sales";
import AuctionSlip from "../economy/AuctionSlip.vue";
import { houseNotes } from "../abode/cycles";
import { heirlooms } from "../economy/legacy";
import { opportunity, type Desk } from "../economy/market";
import { computed, ref, watch, nextTick, onBeforeUnmount } from "vue";
import type { State, Intent } from "../world";
import ChamberTrace from "../high-realms/ChamberTrace.vue";
import SluiceWitness from "../high-realms/SluiceWitness.vue";
import SealTrail from "../high-realms/SealTrail.vue";
import TideDial from "../puzzles/TideDial.vue";
import SealRelease from "../puzzles/SealRelease.vue";
import PuzzleBoard from "../puzzles/PuzzleBoard.vue";
import { sceneFigure } from "./attire";
import { letters } from "../high-realms/letters";
import { trailNotes } from "../high-realms/explore";
import { flourishCue, playFlourish } from "../threshold/exchange";
import type { SoundCue } from "../sound-cues";
import { highView } from "../high-realms/rules";
import { controlDescription } from "../equipment/control";
import { realmStageLabel } from "../progression/cultivation";
import { view } from "./rules";
import { paths } from "./opening";
import { people } from "./state";
const props = defineProps<{
  game: State;
  busy: boolean;
  paused: boolean;
  audible: boolean;
  act: (intent: Intent, accent?: SoundCue) => Promise<boolean>;
}>();
const emit = defineEmits<{ panel: [name: string]; sound: []; title: [] }>();
const late = computed(() => props.game.high);
const data = computed(() =>
  late.value ? highView(props.game) : view(props.game),
);
const frame = computed(() => data.value.frame);
const keepsakes=computed(()=>late.value?.scene==="finish"?remains(props.game):[])
const leaf=ref(-1)
const ending=computed(()=>keepsakes.value[leaf.value])
const pages = computed(() => epilogue(props.game));
const pageIndex = ref(0);
const whole = ref(false);
const anthology = computed(() => pages.value.map(p => p.text).join("\n"));
const page = computed(() => ending.value || whole.value ? undefined : pages.value[pageIndex.value]);
const following = computed(() => pages.value[pageIndex.value + 1]);
function turnPage(n: number) {
  if (!pages.value[n]) return;
  pageIndex.value = n;
  whole.value = false;
  leaf.value = -1;
}
function readMove() {
  stop();
  details.value = false;
  reading.value = !reading.value;
}
watch(()=>props.game,()=>{leaf.value=-1})

const route = computed(() => ("route" in frame.value ? frame.value.route : ""));
const v = computed(() => props.game.second!);
const b = computed(() => props.game.qiJourney.volume!);
const report = computed(() => {
  const text = b.value.last;
  if (!late.value || !text.includes("\n末招 · ")) return;
  const [headline, move, ...news] = text.split("\n");
  return { headline, move, news: news.join("\n").trim() };
});
const reportDialog = ref<HTMLDialogElement>();
const archive = computed(() => retreatMail(props.game));
const mail = computed(() => archive.value.filter(item => b.value.last.includes(item.notice)));
const chart = ref<InstanceType<typeof MountainChart>>();
const thunder = computed(() => {
  const h = late.value;
  return h?.scene.startsWith("storm") && !h.trip && !desk.value && !prep.value &&
    (!h.duel ? data.value.list.some(a => a.id === h.scene && !a.blocked) : h.duel.source === h.scene)
    ? h.scene : undefined;
});
const d = computed(() => late.value?.duel ?? v.value.duel);
const reading = useBattleReading(computed(() => !!d.value), () => late.value?.scene ?? props.game.second?.scene);
const backgrounds: Record<string, string> = {
  ...Object.fromEntries(
    "sky-breach cloud-forge ridge-bank ridge-ford half-gate pear-orchard anchor-water spirit-landing springless-valley star-steles trial-quay"
      .split(" ")
      .map((x) => [x, "nascent-journey"]),
  ),
  ...Object.fromEntries(
    "ink-pool blank-stele sunken-palace shuttle infant-mirror sky-fault last-threshold thunder-cleft sea-doors tide-eye hanging-sea under-current night-eye"
      .split(" ")
      .map((x) => [x, "secret-realms"]),
  ),
  "tingsong-gate": "initiation",
  courtyard: "shadow-trail",
  "tingsong-empty-v1": "sect-contest",
  "tribulation-platform-v1": "nascent-tribulation",
  "tribulation-cleared-v1": "nascent-tribulation",
  evergreen: "gate-cinema",
  ferry: "outer-sea",
  inner: "outer-sea",
  ruins: "outer-sea",
  vault: "conclave",
  "lotus-pool": "lizhao",
  hall: "sect-return",
  "qingzhang-pass-v1": "scene2d",
  "covenant-courtyard": "important-scenes",
  chamber: "realm-cinema",
  cliff: "tide-cliff",
  "lamp-room": "companionship",
  "medicine-valley-spring": "qi-progression",
  "forge-terrace": "nascent-journey",
  "market-hall": "auction",
  "golden-hall": "auction",
  "court-empty-v1": "conclave",
  "river-panorama": "wayfaring",
  "tingsong-peaks": "initiation",
  "heaven-river": "secret-realms",
  terrace: "moon-pool",
  "zhaoxuan-chamber": "secret-pact",
  "zhaoxuan-outer-gate-v1": "secret-pact",
};
const desk = ref<Desk>();
const spot = ref<Spot>();
const dial = ref<InstanceType<typeof TideDial>>();
const confirmForce=ref(false)
watch(()=>b.value.step,()=>confirmForce.value=false)
function choose(id:string){
 if(id==="forceSeal"){
  confirmForce.value=!confirmForce.value
  if(confirmForce.value)void nextTick(()=>dock.value?.querySelector<HTMLButtonElement>("[data-force]")?.focus())
  return
 }
 if(late.value?.scene==="navigate"&&id.startsWith("align")){
  dial.value?.tryTick(Number(id.slice(5)));
  return;
 }
 void take(id);
}
watch(desk, () => { spot.value = undefined });
const hasAction=(id:string)=>data.value.list.some(a=>a.id===id);
const courtActions = computed(()=>data.value.list.filter(a=>bySpot(a.id)));
function pickTeacher(){
  if(lesson.value)dock.value?.querySelector<HTMLButtonElement>('[data-step="'+lesson.value.id+'"]')?.focus();
}
function pickSpot(site:Spot) {
  spot.value=spot.value===site?undefined:site;
  dock.value?.scrollTo?.(0,0);
}
const atHall=computed(()=>desk.value==="师门");
const speaker=computed(()=>page.value?.actor || (atHall.value?teacher(props.game):frame.value.actor));
const lesson=computed(()=>atHall.value ? choices.value.find(a=>a.id==="school-guard"||a.id==="school-teach"||a.id==="school-vocation"||a.id==="school-practice"):undefined);
const atHome = computed(() => desk.value === "洞府");
const desks = computed(() => [
  ...new Set(
    data.value.list.flatMap((a) =>
      "section" in a && a.section ? [a.section] : [],
    ),
  ),
]);
const ledger = computed(() => wallet(props.game));
const dwelling = computed(() => houseNotes(props.game));
const relics = computed(() => heirlooms(props.game));
const guide = computed(() => ({
  集市:
    props.game.high?.scene === "auction"
      ? "先看五件小拍。入席竞铜骨后，余物按场中出价落槌。"
      : (props.game.estate?.history?.goal
          ? "所求 · " + props.game.estate.history.goal + "。"
          : "") + "百下品抵一中品。上品与极品须亲自取用。",
  传承: relics.value || "御使已炼纹的法宝，斗法时方能使出那一招。",
  洞府: atHome.value && late.value ? greeting(props.game,spot.value,hasAction) : dwelling.value,
  行装: loadoutNote(props.game),
  师门: schoolWords(props.game),
  旧约: offerNote(props.game) || "说定的炉期和阵资，闭关时也会到期。",
}));
const land = computed(() => {
  if(ending.value)return ending.value.place;
  if(page.value?.place)return page.value.place;
  if (atHall.value) return props.game.journey.branch==="jian"?"/art/sect-contest/tingsong-empty-v1.webp":"/art/sect-return/hall.webp";
  if (atHome.value || late.value?.duel?.source==="homeEcho") return "/art/shadow-trail/courtyard.webp";
  const key = frame.value.background;
  return (
    "/art/" + (backgrounds[key] ?? "foundation-journey") + "/" + key + ".webp"
  );
});
const beasts: Record<string, string> = {
  寒潭鳞蛟: "puppets/pearl-dragon",
  泉底寒蛟: "puppets/pearl-dragon",
  镇潮铜蟹: "puppets/tide-crab",
  吞星鳞蛟: "puppets/pearl-dragon",
  内府守枢鳞蛟: "puppets/pearl-dragon",
  窃阵傀儡: "puppets/star-crane",
  玄鳞螈: "foundation-growth/darkscale-salamander-field",
  霜角鹿: "foundation-growth/frost-antler-deer-field",
  踏罡彪: "bestiary/wind",
  衔月灵虺: "moon-pool/serpent",
  执锚鼍将: "bestiary/sluice",
  吞毒炉蟾: "bestiary/furnace",
  木鹿禁: "puppets/orchid-stag",
};
const person = computed(() => sceneFigure(props.game, speaker.value));
const vision = computed(() => !page.value && !atHall.value && !atHome.value && !person.value
  ? encounter(props.game, speaker.value, frame.value.background) : undefined);
const alone = computed(() => atHome.value || (!speaker.value && !vision.value));
const current = computed(() => !late.value && v.value.scene === "flow" && "current" in frame.value ? frame.value.current : undefined);
const actor = computed(() => {
  const name = speaker.value;
  if (!name || vision.value || name === "六印阵") return "";
  if(name==="门外残念")return heroPoseArt(props.game,"idle");
  if (late.value) {
    if (name === "劫雷")
      return "/art/nascent-tribulation/lightning-strike-v1.webp";
    if (name === "沉钟阵") return "/art/treasures/bell.webp";
  }
  return person.value?.src ?? "/art/" + (beasts[name] || "conclave/spirit-array-stone-v1") + ".webp";
});
const hero = computed(() => {
  if (!late.value && v.value.scene === "crown") return heroPoseArt(props.game, "flight");
  if (
    late.value &&
    [
      "last-threshold",
      "sky-fault",
      "ridge-bank",
      "night-eye",
      "heaven-river",
    ].includes(frame.value.background) &&
    props.game.realm === 3 &&
    !late.value.duel?.effect
  )
    return heroPoseArt(props.game, "flight");
  const pose =
    v.value.scene === "river" &&
    v.value.flags.answered &&
    props.game.daoLineage?.form
      ? props.game.daoLineage.form
      : d.value
        ? d.value.effect === "strike"
          ? "attack"
          : d.value.effect === "guard"
            ? "guard"
            : d.value.effect === "discern"
              ? data.value.main
              : "idle"
        : ["core", "ascend", "stable"].includes(v.value.scene)
          ? "meditate"
          : v.value.scene === "river"
            ? "flight"
            : "idle";
  return heroPoseArt(props.game, pose);
});
// Male school poses are 2×2 sheets, unlike the single attack and guard cutouts.
const formSheet = computed(() => /\/hero-life\/[^/]+-(blade|breath|spring)\.webp$/.test(hero.value));
const details = ref(false),
  auto = ref(false),
  log = ref(false),
  lock = ref(false),
  prep = ref(false),
  dock = ref<HTMLElement>();
const other = computed(() => !desk.value && !prep.value ? company(props.game) : undefined);
const witness = computed(() => other.value && sceneFigure(props.game, other.value.name));
const aside = ref(false);
watch([other, () => b.value.step], () => { aside.value = false; });
const puzzle = computed(() =>
  "puzzle" in frame.value ? frame.value.puzzle : undefined,
);
const chamberTrial = computed(() => late.value?.trip?.detour && !desk.value && !prep.value && data.value.list.find(a=>a.id==="chamberTrace"));
const landmarks = computed(() =>
  late.value && !desk.value && !prep.value
    ? (data.value as ReturnType<typeof highView>).list.filter((x) => x.point)
    : [],
);
const lead = computed(() =>
  late.value && late.value.scene !== "auction" && !desk.value && !prep.value
    ? opportunity(data.value as ReturnType<typeof highView>)
    : undefined,
);
const remedies = computed(()=> !desk.value && !prep.value && !d.value && props.game.injury
  ? data.value.list.filter(a=>a.side && (a.id==="rest" || (["reviewPair","recoverArt"].includes(a.id)&&!a.blocked))) : []);
const prefs = useBattlePreferences();
const swift = prefs?.swift ?? ref(false);
function togglePace() {
  if (prefs) prefs.setPace(!swift.value);
  else swift.value = !swift.value;
}
const choices = computed(() => {
  const selected=spot.value;
  if(atHome.value && selected) return courtActions.value.filter(a=>bySpot(a.id)===selected);
  const visible = data.value.list.filter((a) =>
    a.id.startsWith("consign-") || a.id.startsWith("scout-") || a.id.startsWith("watch-") || a.id === "wardLeft" || a.id === "wardRight" ? false :
    "quoteOnly" in a && a.quoteOnly ? false :
    "section" in a && a.section
      ? a.section === desk.value
      : !desk.value && !!a.side === prep.value,
  );
  if (late.value?.scene === "auction" && desk.value === "集市") {
    const rank = (id: string) => id.startsWith("lot-") ? 0 : id.startsWith("pass-") ? 1 : 2;
    visible.sort((a,b) => rank(a.id) - rank(b.id));
  }
  // Keep the new use of a learned art above the paid alternatives, even
  // when three different ways through the gate are priced on the same page.
  const first = visible.findIndex(a => a.id === "weaveGate" || a.id === "recoverMarrow");
  if (first > 0) visible.unshift(...visible.splice(first, 1));
  return visible;
});
const funding = computed(() => {
  if (!late.value || d.value || puzzle.value) return;
  const { list } = data.value as ReturnType<typeof highView>;
  return fundingPlans(list, new Set(choices.value.map(a => a.id)));
});
let timer: ReturnType<typeof setTimeout>,
  gone = false;
function followLead(id = lead.value?.id) {
  const action = (data.value as ReturnType<typeof highView>).list.find(a => a.id === id);
  if (!action?.section) return;
  desk.value = action.section;
  void nextTick(() => {
    const button = dock.value?.querySelector<HTMLButtonElement>(
      action.blocked ? '[data-menu="ledger-back"]' : '[data-step="' + action.id + '"]',
    );
    button?.focus();
    button?.scrollIntoView?.({ block: "nearest" });
  });
}
function inspect() {
  aside.value = false;
  stop();
  details.value = !details.value;
  dock.value
    ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
    ?.focus();
}
function stop() {
  clearTimeout(timer);
  auto.value = false;
}
const effects = ref<HTMLCanvasElement>();
let clearEffect: (() => void) | undefined;
function visitPerson(id:string) {
  desk.value=undefined;
  prep.value=false;
  void take(id);
}
const { passage, firstFlight, act, landed } = useVolumePassage(props, () => land.value, () => frame.value, dock);
async function take(action: string, returnTo?: string) {
  if (props.paused || props.busy || lock.value || log.value || gone) return;
  if (action === "auto" && auto.value) {
    stop();
    return;
  }
  stop();
  lock.value = true;
  let ok = false;
  try {
    clearEffect?.();
    const flair = late.value?.duel && props.game.social.gender==="male"
      ? (data.value as ReturnType<typeof highView>).list.find(a => a.id === action)?.flourish
      : undefined;
    ok = await act(action, flair && flourishCue(flair));
    if (ok && flair && effects.value && d.value && !gone && !props.paused && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      clearEffect = playFlourish(effects.value, flair, swift.value && action==="auto");
  } finally {
    lock.value = false;
  }
  if (ok && !gone && returnTo && !props.paused) {
    await nextTick();
    const target = dock.value?.querySelector<HTMLButtonElement>('[data-step="' + returnTo + '"]:not(:disabled)');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "nearest" });
  }
  if (ok && !gone && (action === "wardLeft" || action === "wardRight")) {
    await nextTick();
    dock.value?.querySelector<HTMLButtonElement>("[data-step]:not([data-step=auto]):not(:disabled)")?.focus();
  }
  if (ok && !gone && atHome.value) {
    if (action === "surveyTogether" || action.startsWith("quench-"))
      spot.value = bySpot(action);
    if (spot.value) {
      await nextTick();
      dock.value?.scrollTo?.(0, 0);
      if (document.activeElement === document.body)
        dock.value?.querySelector<HTMLButtonElement>("[data-court-all]")?.focus();
    }
  }
  if (
    !gone &&
    ok &&
    action === "auto" &&
    !log.value &&
    d.value &&
    !props.paused
  ) {
    auto.value = true;
    timer = setTimeout(
      () => {
        auto.value = false;
        void take("auto");
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches
        ? (swift.value ? 120 : 180)
        : (swift.value ? 430 : 970),
    );
  }
}
onBeforeUnmount(() => {
  gone = true;
  clearEffect?.();
  stop();
});
watch(
  () => props.paused,
  (x) => {
    if (x) { clearEffect?.(); stop(); }
  },
);
watch(
  () =>
    [
      late.value?.council?.visit,
      late.value?.raid,
      late.value?.passage?.step,
      late.value?.trip?.place,
      late.value?.trip?.step,
      late.value?.scene ?? v.value?.scene,
      !!d.value,
      v.value?.round,
    ].join("/"),
  () => {
    details.value = false;
    prep.value = false;
    desk.value = undefined;
    dock.value?.scrollTo?.(0, 0);
  },
);
watch(desks, (items) => {
  if (desk.value && !items.includes(desk.value)) desk.value = undefined;
});
watch(
  [prep, desk],
  () => {
    dock.value?.scrollTo?.(0, 0);
  },
  { flush: "post" },
);
watch(log, async (open) => {
  if (!open) return;
  await nextTick();
  dock.value?.parentElement?.querySelector<HTMLButtonElement>(".notes > button")?.focus();
});
function revealPeer(event: Event) {
  const row = event.currentTarget as HTMLDetailsElement;
  if (row.open) row.scrollIntoView({ block: "nearest" });
}
const peers = computed(() => log.value ? journeys(props.game) : []);
const bag = computed(() => {
  if ("marks" in data.value.v)
    return [
      controlDescription(props.game),
      props.game.treasures.ascendant?.active === "jade"
        ? "山河砚在御"
        : props.game.treasures.ascendant?.active === "sky"
          ? "太虚梭在御"
          : "",
      trailNotes(data.value as ReturnType<typeof highView>),
      props.game.outerSea.method === "clear" ? "澄息守中" : "",
      props.game.conclave.method === "still" ? "抱元守神" : "",
      props.game.nascentSoul.marrow + " 份灵髓",
      props.game.nascentSoul.pills + " 枚凝婴丹",
      late.value?.relic === "ink"
        ? "山河砚"
        : late.value?.relic === "shuttle"
          ? "太虚梭"
          : "",
    ]
      .filter(Boolean)
      .join("　");
  const { s, f, g, j, main, pact, q } = data.value as ReturnType<typeof view>;
  return [
    paths[main] + " · 研修 " + s.growth.training[main] + " 层",
    j.equipped &&
      (j.equipped === "sword" ? "灵剑" : "灵瓶") +
        " " +
        j.relics[j.equipped] +
        " 阶",
    f.free && "秦家炉牌",
    f.chill && "寒髓碎晶",
    f.root && "药田母根",
    f.ore && "器髓",
    f.flame && "地火",
    f.reserve && "护身符",
    f.study && "折潮诀",
    pact.manual && "照玄护脉",
    q.moon?.prize &&
      { edge: "照月锋", bloom: "白莲息", echo: "对影式" }[q.moon.prize],
    "灵蕴草 " + (s.materials?.foundation ?? 0),
    "芝心 " + g.medicine,
    "凝丹丹药 " + g.pills,
  ]
    .filter(Boolean)
    .join("　");
});
const notes = computed(() => {
  if (late.value) {
    const h = late.value,
      has = (m: string) => h.marks.includes(m);
    return [
      h.bond === "qin"
        ? "与秦照晚结契"
        : h.bond === "su"
          ? "与苏婉宁结契"
          : props.game.social.bonded
            ? "与婉宁相许"
            : "",
      has("wen") && "救下温蘅",
      has("lostWen") && "药庐旧针已焦",
      has("proof") && "桑月的七笔旧账",
      has("suLoss") && "婉宁烧图脱身",
      has("suAid") && "归潮互救",
      has("heDead") &&
        (has("cutLamp")
          ? "阮芷收回战帖"
          : has("ambushHe")
            ? "阮芷追查北台伏阵"
            : has("lifeDuel")
              ? "北台生死帖"
              : "阮芷收下血帖"),
      has("paidLetter") && "方砚收到赔罪书",
      has("carved") && "三舟碑已补槐娘",
      has("cable") && "第四舟的红缆",
      has("drugRestored")
        ? "韩砺舟收下赔礼"
        : has("drugStolen")
          ? "韩砺舟断了炉约"
          : has("drugPaid")
            ? "药签已清"
            : has("drugPact")
              ? "欠韩砺舟半盏药汁"
              : "",
      has("scar") && "三峰弟子已废功",
      has("qinHelp") && "与照晚守过地火",
      has("qinThunder") && "听雪得了雷髓",
      has("qinLed") && "照晚已先渡",
      has("firstSu") && "婉宁已先渡",
      has("loneStep") && "两界相隔",
      has("qinCross") && "与照晚同过三关",
      has("suCross") && "与婉宁同过三关",
      has("oldCrystal") && "双盘引晶",
      has("oldSpring") && "蜕影夺泉",
      has("oldAtlas") && "背风取图",
      has("oldBolt") && "侧尺收雷",
      has("oldAnchor") && "回剑托灯",
      h.council?.dispute?.moved &&
        !h.council.dispute.answer &&
        "旧印封闸，有人争先",
      h.wins + " 胜 " + h.losses + " 败",
    ]
      .filter(Boolean)
      .join("　");
  }
  const { v, f, b, s, pact } = data.value as ReturnType<typeof view>;
  return [
    f.pan ? "照水盘已修好" : f.snatch ? "欠苏婉宁一块器髓" : "",
    v.mirror !== "none" &&
      "照隙镜归" + (v.mirror === "me" ? "你" : people[v.mirror]),
    f.flame && f.spent ? "罗砺分了火种" : f.furnace ? "听雪已定火" : f.spent ? "罗砺带走地火" : "",
    b.flags.betray && !b.flags.peiPaid && "欠裴逐风半式",
    b.flags.chiDebt
      ? "欠陆迟一枚筑基丹"
      : b.flags.repaid
        ? "已补给陆迟一丹"
        : b.flags.gift && "曾赠陆迟一丹",
    f.scar ? "贺崇折了右腕" : f.cured ? "贺崇右手已能执剑" : "",
    pact.aggressor !== "none" &&
      !f.duel &&
      (pact.settled
        ? "照玄旧账已清"
        : pact.aggressor === "player"
          ? "照玄先毁约"
          : "贺崇先拔剑"),
    f.saved && "叶照留钉",
    f.passWitness && "古道回营 · 闻岑赠定潮桩",
    f.caughtYe && "曾在外桩与叶照互接归绳",
    f.fourth && "裴逐风第四剑从足下起",
    f.dryBed && "卢雁回标出晴川干涧",
    b.flags.beltKnot && "巩砚的腰带活扣",
    f.sealOutside && "退帖朱印落在折缝外 · 古渡",
    f.visitLu && s.journey.maps.sea < 3 && "陆家旧信 · 回春谷、雾岭、雾海孤灯",
    s.high?.bond==="qin" ? "与照晚结契" : s.foundationJourney.bond==="covenant" ? "与婉宁结契" : s.social.bonded && "与婉宁相许",
    v.holder !== "none" &&
      people[v.holder] +
        (s.month >= v.due ? "已将芝心入炉" : "将在第 " + v.due + " 月开炉"),
  ]
    .filter(Boolean)
    .join("　");
});
</script>
<template>
  <VolumePassage v-if="passage" :game="game" :route="passage" :audible="audible"
    @sound="emit('sound')" @done="landed" />
  <FirstFlight
    v-else-if="firstFlight"
    :game="game"
    :audible="audible"
    @sound="emit('sound')"
    @done="landed"
  />
  <main
    v-else
    class="volume-view second"
    :class="{ fighting: d, company: other }"
    :data-stage="late?.trip?.place ?? late?.scene ?? v.scene"
    :data-high="!!late"
    :data-land="frame.background"
    :data-finale="page?.actor || undefined"
    :data-whole-text="whole && !ending || undefined"
    :data-turn="b.step"
  >
    <VolumeLandscape :image="land" :courtyard="atHome || late?.duel?.source==='homeEcho'" :seed="game.seed" :realm="game.realm" />
    <SluiceWitness v-if="late && frame.background === 'half-gate' && !late.trip && ['note','summit','late'].includes(late.scene)"
      :opened="late.scene !== 'note'" :show-stone="late.scene === 'summit'" :near-dark="late.marks.includes('shame')" />
    <header>
      <b>{{ game.name }}　{{ Math.floor(game.age / 12) }}岁</b
      ><span>第 {{ game.month }} 月</span>
      <span
        >{{
          late
            ? realmStageLabel(game) + " · " + late.power
            : game.realm === 2
              ? "金丹初成"
              : "筑基 · " + data.q.cultivation + "/600"
        }}　{{ paths[data.main] }}　伤 {{ game.injury }}</span
      >
      <span>灵石 {{ ledger }}　草 {{ game.herbs }}</span>
      <MountainChart ref="chart" :game="game" :options="data.list" :disabled="log || busy || lock || paused" @pause="stop" @go="take" />
      <People :game="game" :options="data.list" :disabled="log || busy || lock || paused" @pause="stop" @go="visitPerson" />
      <button
        @click="
          stop();
          log = !log;
        "
      >
        行囊与旧事
      </button>
      <button @click="emit('sound')">{{ audible ? "静音" : "开声" }}</button
      ><button
        @click="
          stop();
          emit('panel', 'system');
        "
      >
        菜单
      </button>
    </header>
    <SealRelease :step="b.step" :board="puzzle" :cue="b.cue" />
    <section :inert="log" class="view-field" :key="land">
      <svg
        v-if="!late && v.scene === 'peak'"
        class="sword-lights"
        viewBox="0 0 300 110"
        aria-hidden="true"
      >
        <path
          v-for="n in 3"
          :key="n"
          :transform="`translate(${(n % 2) * 45},${n * 23})`"
          d="M0 0 Q94 -9 195 15 Q103 -4 0 0"
          fill="#f9ffff"
        />
      </svg>
      <button v-if="ending" class="keepsake" aria-label="合上旧物" @click="leaf=-1">
        <img :src="'/art/items/'+ending.item+'.webp'" alt="" /><span>合卷</span>
      </button>
      <img v-if="page?.item" class="last-token" :src="'/art/items/'+page.item+'.webp'" alt="" />
      <h1>{{ ending?ending.title:pageIndex > 0 && page ? page.title :atHall ? (game.journey.branch==="jian"?"听松 · 试剑坪":"听松 · 丹堂") : desk || frame.title }}</h1>
      <SealTrail v-if="late?.trip && !d && !desk && !prep" :high="late" :actions="data.list" />
      <div
        class="words"
        :class="{ greeting: !late && v.scene === 'ferry' && !details && !desk }"
        aria-live="polite"
        :tabindex="pages.length || ending ? 0 : undefined"
        :key="(page && page.title) || (desk && desk+b.step) || spot || (aside ? 'aside' : details ? 'details' : d ? frame.tell : frame.story)"
      >
        {{
          ending?ending.body:whole ? anthology :page ? page.text :aside && other && !d ? other.name + "　" + other.words : desk
            ? guide[desk]
            : details
              ? d
                ? frame.story
                : notes || "行囊里还留着那枚旧剑穗。"
              : d
                ? frame.tell
                : frame.story
        }}
      </div>
      <div v-if="!desk && !prep && !d && !late?.trip && (late ? late.scene==='afterbolt' : v.scene==='crown')" class="vital">
        {{ late ? '雷尽婴成' : '丹成无须御剑' }}　余寿 {{ formatLifeMonths(game.limit-game.age) }}
      </div>
      <div v-if="d" class="vital">
        第 {{ d.turn + 1 }} 合　气势 {{ d.hp }} / {{ d.maxHp }}　敌
        {{ d.enemy }} / {{ d.maxEnemy }}
        <template v-if="d.rival"
          >　灵力 {{ d.rival.pools.playerMana }} · 敌
          {{ d.rival.pools.mana }}</template
        >
        <BattleSign :game="game" />
      </div>
      <RetreatPost v-if="mail.length && !d && !desk && !prep && !puzzle && !late?.trip && !busy && !lock"
        :key="b.step" :mail="mail" :hall="desks.includes('师门')" @hall="desk='师门'" />
      <TideDial ref="dial" v-if="late?.scene==='navigate' && landmarks.length" :seed="game.seed" :disabled="busy||lock" @move="take" />
      <template v-else-if="landmarks.length && !d && !prep">
        <button
          v-for="a in landmarks"
          :key="a.id"
          class="sign"
          :style="{
            left: a.point![0] + '%',
            top: Math.max(39, Math.min(67, a.point![1])) + '%',
          }"
          :title="a.hint"
          :disabled="lock || busy || !!a.blocked"
          @click="take(a.id)"
        >
          {{ a.text }}
        </button>
      </template>
      <button v-if="late?.trip?.place === 'paths'" class="sign" style="left: 74%; top: 53%"
        :disabled="busy || lock || paused || log" @click="chart?.show()">展卷择路 · M</button>
      <button v-if="lesson" class="sign" style="left:48%;top:55%" :disabled="busy||lock||!!lesson.blocked" @click="lesson.id==='school-guard' ? pickTeacher() : take(lesson.id)">{{ lesson.id==='school-guard' ? "细看旧课" : lesson.text }}</button>
      <Courtyard v-if="late && atHome" :game="game" :spot="spot" :available="hasAction" @pick="pickSpot" @close="spot=undefined" />
      <FieldDecisions v-if="!desk && !prep && !d && !puzzle && !late?.trip && !landmarks.length && !late?.raid && !late?.council?.visit"
        :game="game" :actions="choices" :alone="alone" :locked="!!lock || busy" @take="take"/>
      <LongwindCurrents v-if="current && !atHome" :current="current" />
      <FurnaceSlip v-if="!late && !atHome && game.foundationJourney.epilogue && (v.scene==='core'||v.scene==='ascend')" :core="game.goldenCore" :herbs="game.materials?.foundation ?? 0" :entering="v.scene==='ascend'" />
      <button v-if="other && witness" class="companion-figure" :class="{ mirror: witness.mirror }" type="button" :disabled="!!d || busy || lock" :aria-label="'听' + other.name + '说话'" :aria-pressed="aside" @click="details=false;aside=!aside">
        <img :src="witness.src" alt="" />
        <span>{{other.name}}</span>
      </button>
      <PuzzleBoard v-if="puzzle" :puzzle="puzzle" @move="take" />
      <MeridianFocus v-if="!late && !desk && !prep && v.scene==='ascend' && game.ascension" :game="game"/>
      <FirstDivision v-else-if="late?.scene==='afterbolt' && !late.trip && !desk && !prep && !d" :game="game" :paused="paused"/>
      <span
        v-else-if="(!landmarks.length || (late?.trip?.detour && !alone)) && !puzzle && formSheet"
        :key="hero + b.step"
        class="hero-body school-form"
        :class="{ solo: alone }"
        aria-hidden="true"
      >
        <i :style="{ backgroundImage: 'url(' + hero + ')' }"></i>
      </span>
      <img
        v-else-if="!whole && !page?.item && (!landmarks.length || (late?.trip?.detour && !alone)) && !puzzle"
        :key="hero"
        :src="hero"
        class="hero-body"
        :class="{ solo: alone }"
        alt=""
      />
      <ThunderScene v-if="thunder" :phase="thunder" :battle="late?.duel" :actions="choices"
        :locked="busy || lock || paused" @take="take" @read="readMove"/>
      <SixSeals v-else-if="late && speaker==='六印阵' && !atHome" :battle="late.duel" :actions="data.list"
        :locked="busy || lock || paused || log" :auto="auto" @take="take" @inspect="inspect" />
      <BattleVision v-else-if="vision && !puzzle" v-bind="vision" :game="game"
        :companion="'su' in data && !!data.su" @inspect="inspect" />
      <button
        v-else-if="actor && !atHome"
        class="actor-body"
        :data-actor="speaker"
        :aria-label="page ? following?.action || '回看门外' : '查看' + speaker"
        :class="{
          mirror: person?.mirror ?? frame.actor === '门外残念',
          cultivator: !!person && !!late,
          ember: frame.actor === '秦照晚' && !late && (!!d || v.scene === 'fire'),
        }"
        @click="page ? turnPage(following?.action ? pageIndex+1 : 0) : atHall ? pickTeacher() : inspect()"
      >
        <img :src="actor" alt="" /><i
          v-if="frame.motion&&!atHall"
          :key="b.step"
          :class="frame.motion"
          aria-hidden="true"
        /><span>{{ speaker }}</span>
      </button>
      <img
        v-if="frame.art && !d && !atHome && !atHall"
        class="field-item"
        :src="'/art/' + frame.art + '.webp'"
        alt="照玄玉简"
      />
      <i v-if="late?.scene === 'echo'" class="reflection" aria-hidden="true"
        ><img v-if="actor && !atHome" :src="actor" alt=""
      /></i>
      <canvas v-if="late?.duel" ref="effects" class="flourish" aria-hidden="true" />
      <div v-if="d && d.turn" class="contact" :key="b.step"></div>
      <div
        v-if="!ending && (!page || (!following && pageIndex > 0)) && (b.last || b.feedback)"
        class="response"
        :key="b.step"
        role="status"
      >
          <template v-if="report">
            <template v-if="b.cue !== 'cloth-lift'">{{ report.headline }}</template>
            <button class="report-link" @click="reportDialog?.showModal()">
              {{ report.news ? "战报与后续" : "看末招" }} ›
            </button>
            <Teleport to="body">
              <dialog ref="reportDialog" class="battle-report" aria-label="本场战报" @keydown.stop>
                <button autofocus @click="reportDialog?.close()">合卷 ×</button>
                <h2>本场战报</h2>
                <strong>{{ report.headline }}</strong>
                <p>{{ report.move }}</p>
                <p v-if="report.news">事后 · {{ report.news }}</p>
                <strong>{{ b.feedback }}</strong>
              </dialog>
            </Teleport>
          </template>
          <span v-else>{{ b.last }}</span>
          <strong>{{ b.feedback }}</strong>
      </div>
    </section>
    <aside
      :inert="log"
      ref="dock"
      class="action-bank"
      :class="{ manySeals: puzzle && puzzle.actions.length >= 5 }"
    >
      <button v-if="desk" data-menu="ledger-back" @click="desk = undefined">
        返回 · {{ frame.title }}
      </button>
      <small v-if="atHall">{{ schoolTitle(game) }}</small>
      <small v-else-if="desk">{{ desk }} · {{ ledger }}</small>
      <small v-else-if="route" class="leg">{{ route }}</small>
      <small v-else-if="late?.scene === 'finish'">此卷已终</small>
      <small v-else-if="d">限十二合 <button type="button" class="pace" :aria-pressed="swift" @click="togglePace">{{swift?"自动 · 快":"自动 · 常速"}}</button></small>
      <small v-else-if="prep"
        >神识 {{ game.sense }} · 心得 {{ game.study }} · 灵蕴草
        {{ game.materials?.foundation ?? 0 }}</small
      >
      <small v-else-if="late?.scene === 'crossing'">隔界观劫</small>
      <small v-else>{{
        frame.actor ? "与" + frame.actor + "相对" : "此时此地"
      }}</small>
      <InsightBook :options="data.list" :hide="!!(desk || prep || puzzle || route || d || ending)" :game="game" :locked="lock || busy || paused || log" @take="take" />
      <template v-if="pages.length > 1 && !ending">
        <button v-if="following && !whole" data-next-page @click="turnPage(pageIndex + 1)">
          {{ following.action || "看" + following.title }}<span>{{ pageIndex + 1 }} / {{ pages.length }}　{{ page?.title }}</span>
        </button>
        <button v-if="pageIndex && !whole" data-prev-page @click="turnPage(pageIndex-1)">回看 · {{ pages[pageIndex-1]?.title }}</button>
        <button data-whole @click="whole=!whole">{{ whole ? "逐幕回看" : "通读此生" }}</button>
      </template>
      <button v-for="(row,n) in keepsakes" :key="row.title" :data-after="n" :aria-pressed="leaf===n" @click="leaf=leaf===n?-1:n">{{row.title}}<span>{{leaf===n?"收起旧物":"看后来的事"}}</span></button>
      <button v-if="late?.scene === 'finish'" @click="emit('title')">
        回到卷首<span>保留此生行迹</span>
      </button>
      <button v-if="prep" data-menu="back" @click="prep = false">
        返回 · {{ frame.title }}
      </button>
      <nav v-if="desks.length && !prep" class="estate-nav" aria-label="家业">
        <button
          v-for="x in desks"
          :key="x"
          :data-desk="x"
          :aria-pressed="desk === x"
          @click="desk = x"
        >
          {{ x }}
        </button>
      </nav>
      <AuctionSlip v-if="!d && !prep && !puzzle && (!desk || desk === '集市')"
        :game="game" :options="data.list" :market="!!desk" :locked="busy || lock || paused || log" @take="take" @browse="followLead" />
      <button v-if="lead?.id === 'take-gem'" :data-opportunity="lead.id"
        :disabled="busy || lock || paused" @click="followLead()">
        旧约 · 看归墟晶心的报价<span>闭关前可出价，拍得晶心另立雷契</span>
      </button>
      <template v-if="confirmForce">
        <button data-force @click="take('forceSeal')" :disabled="busy||lock">震碎阵石，强行开阵<span>耗{{game.realm===3?"两上品":"二十四中品"}}，伤一重，耗时一月</span></button>
        <button @click="confirmForce=false">收回掌力</button>
      </template>
      <button v-if="atHome && spot" data-court-all @click="spot=undefined">查看全府</button>
      <div v-if="frame.reading && !desk && !prep" class="read-move">
        <span v-if="d && !reading && frame.outlook">{{ frame.outlook }}</span>
        <span v-if="!d && 'tidings' in frame">{{ frame.tidings }}</span>
        <button data-reading :aria-expanded="reading" @click="readMove">{{ reading ? "收起招解" : d ? "看招解与伤害" : "推看三雷" }}</button>
        <span v-if="reading" role="status">{{ frame.reading }}</span>
      </div>
      <button v-for="a in remedies" :key="a.id" :data-remedy="a.id" :disabled="lock||busy" @click="take(a.id)">
        {{a.text}} · {{a.months}} 月<span>{{a.hint}}</span>
      </button>
      <ChamberTrace v-if="chamberTrial" :key="b.step" :game="game" :hint="chamberTrial.hint" :disabled="lock||busy||paused||log" @move="take" />
      <WardTargets v-if="d && !auto" :choices="data.list" :disabled="busy || lock || paused" @take="take" />
      <template v-for="a in choices" :key="(d ? 'fight' : (late?.scene ?? v.scene)) + a.id">
      <button
        v-show="!puzzle || (!a.id.startsWith('alter') && !a.id.startsWith('tray'))"
        :data-step="a.id"
        :data-school-form="'schoolForm' in a && a.schoolForm || undefined"
        :disabled="busy || lock || !!a.blocked"
        @click="choose(a.id)"
      >
        {{ auto && a.id === "auto" ? "暂停斗法" : a.text
        }}<span
          >{{
            !route &&
            !(a.id==="verify" && late?.scene==="stele" && !late.trip && !late.raid) &&
            a.months &&
            a.practice === undefined &&
            !a.id.startsWith("slip")
              ? (late && a.months >= 120 ? formatLifeMonths(a.months) : a.months + " 月") + " · "
              : ""
          }}{{ reading && a.prediction ? a.prediction : a.hint }}<template v-if="reading && a.advice"> · {{ a.advice }}</template><em v-if="a.blocked">　{{ a.blocked }}</em></span
        >
      </button>
      <template v-for="plan in [funding?.get(a.id)]" :key="b.step">
        <div v-if="plan" class="funding" :data-fund="a.id">
          <button :data-raise="plan.job.id" :disabled="busy || lock" @click="take(plan.job.id, a.id)">
            {{ plan.job.text }} · {{ plan.full ? "筹足灵石" : "先筹一程" }}
            <span>{{ plan.job.months }} 月 · {{ plan.job.hint }}</span>
          </button>
          <details v-if="plan.others.length">
            <summary>其他筹措之法</summary>
            <button v-for="offer in plan.others" :key="offer.id"
              :data-raise="offer.id" :disabled="busy || lock" @click="take(offer.id, a.id)">
              {{ offer.text }} · {{ offer.months ? offer.months + "月" : "不耗年月" }}
              <span>{{ offer.hint }}</span>
            </button>
          </details>
        </div>
      </template>
      </template>
      <button
        v-if="lead && lead.id !== 'take-gem'"
        :data-opportunity="lead.id"
        :disabled="busy || lock"
        @click="followLead()"
      >
        {{ lead.section }} · {{ lead.text }}<span>{{ lead.hint }}</span>
      </button>
      <button
        v-if="!prep && !desk && data.list.some((x) => x.side)"
        data-menu="prepare"
        @click="prep = true"
      >
        {{ game.injury ? "疗伤与整备" : "整备与营生"
        }}<span>赚灵石 · 研修 · 备药</span>
      </button>
    </aside>
    <section
      v-if="log"
      role="dialog"
      class="notes"
      aria-label="行囊与旧事"
      @keydown.esc.stop.prevent="log = false"
    >
      <button @click="log = false">收起</button>
      <h2>随身物</h2>
      <VolumeAtlas :game="game" :options="data.list" @go="id => { log = false; take(id) }" />
      <p>{{ ledger }}</p>
      <details v-for="item in archive" :key="item.title" class="letter-note">
        <summary>{{item.title}} · 第 {{item.month}} 月</summary>
        <p>{{item.text}}</p>
      </details>
      <p v-if="game.abode">{{ dwelling }}</p>
      <p v-if="relics">{{ relics }}</p>
      <p v-if="saleReport(game)">沧澜落槌　{{ saleReport(game) }}</p>
      <p>{{ bag }}</p>
      <p>{{ loadoutNote(game) }}</p>
      <p>{{ notes }}</p>
      <template v-if="game.high?.lives">
        <h3>故人音信</h3>
        <p v-for="line in letters(game)" :key="line">{{ line }}</p>
      </template>
      <h3 v-if="peers.length">同道近况</h3>
      <details v-for="row in peers" :key="row.k" class="peer" @toggle="revealPeer">
        <summary>{{ row.title }}</summary>
        <p>{{ row.story }}</p>
        <p v-if="row.news">{{ row.news }}</p>
        <p>{{ row.cultivation }}</p>
        <p>{{ row.wallet }}</p>
      </details>
      <h3>行迹</h3>
      <p v-for="(e, i) in game.log.slice(0, 50)" :key="i">
        第 {{ e.month }} 月　{{ e.text }}
      </p>
    </section>
  </main>
</template>
<style scoped src="../first-volume/volume.css"></style>
<style scoped>
.report-link, .battle-report button {
  color: #ffdc97;
  background: #183631;
  border: 1px solid #b99c61;
  padding: .08em .48em;
  margin-left: .55em;
  border-radius: 4px;
  font: inherit;
  white-space: nowrap;
}
.battle-report { width:min(32em,90vw); max-height:78vh; overflow:auto; background:#122f2c; color:#ede9d7;
  border:1px solid #be9a55; border-radius:8px; padding:1.5em; line-height:1.8; }
.battle-report::backdrop {background:#010e11b8}
.battle-report button {float:right}
.battle-report h2 {margin:0 0 .6em}
.battle-report strong {color:#ffdf9c}
</style>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .second .words,
  .second .response {
    animation: quiet-in 0.22s ease-out;
  }
  @keyframes quiet-in {
    from {
      opacity: 0.25;
      transform: translateY(3px);
    }
  }
}
.funding { color: #ecd19a; font-size: .9em; }
.funding summary { cursor: pointer; padding: .2em .5em; }
.funding button { width: 100%; margin-top: .4em; }
.peer { clear: both; padding: .45em 0; border-bottom: 1px solid #ddc39644; }
.peer summary { color: #ebd4a6; cursor: pointer; padding: .35em 0; }
.peer p { margin: .3em 0; line-height: 1.55; }
.estate-nav {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.estate-nav button {
  flex: 1;
  white-space: nowrap;
  text-align: center;
  padding: 7px 3px;
  font-size: 0.83em;
  color: #ead598;
  border-color: #ab956455;
}
.estate-nav button[aria-pressed="true"] {
  background: #ae8856;
  color: #0d231f;
}
</style>
<style scoped>
.second[data-high="true"][data-land="thunder-cleft"] .hero-body {
  height: 29%;
  left: 7%;
  bottom: 46%;
}
.second[data-high="true"][data-land="thunder-cleft"]
  .actor-body:not([data-actor="劫雷"], [data-actor="双岸雷潮"]) {
  height: 29%;
  right: -4%;
  bottom: 47%;
}
.second[data-high="true"][data-land="thunder-cleft"] .actor-body span {
  bottom: -21%;
}
.second[data-stage="surrender"] .actor-body[data-actor="秦照晚"] img {
  scale: 0.8;
  transform-origin: bottom;
}
/* Share a height limit when the side panel leaves little width for two figures. */
@media (min-width: 851px) and (max-aspect-ratio: 8/5) {
  .second[data-high="true"] .view-field:has(.cultivator) {
    container-type: inline-size;
  }
  .second[data-high="true"] .view-field:has(.cultivator) :is(.hero-body, .actor-body) {
    max-height: 38cqw;
  }
  .second[data-high="true"]:not(.company) .view-field .actor-body.cultivator {
    width: 36%;
    right: 5.5%;
  }
  .second[data-high="true"][data-land="thunder-cleft"]:not(.company) .view-field .actor-body.cultivator {
    right: 0;
  }
}
@media (max-width: 1100px) {
  .second[data-high="true"] .actor-body.cultivator span {
    bottom: auto;
    top: 100%;
  }
}
.second[data-high="true"][data-land="thunder-cleft"] .view-land {
  background-position: right center;
}
.second[data-high="true"][data-land="cloud-forge"] .hero-body {
  left: 5%;
  bottom: 18%;
  height: 40%;
}
.second[data-high="true"][data-land="lotus-pool"] .hero-body {
  left: 6%;
  bottom: 22%;
}
.sign {
  position: absolute;
  z-index: 4;
  transform: translate(-50%, -50%);
  background: #102621eb;
  color: #ffecb5;
  border: 1px solid #e0c988;
  border-radius: 1.5rem;
  padding: 0.55rem 1rem;
  font-size: clamp(14px, 1.1vw, 21px);
  cursor: pointer;
  box-shadow: 0 0 18px #ffdc812e;
}
.sign:hover,
.sign:focus-visible {
  background: #335449;
  outline: 2px solid #f7db9c;
}
.second[data-high="true"][data-land="last-threshold"] .actor-body {
  bottom: 19%;
}
.second.fighting[data-high="true"][data-land="last-threshold"] .hero-body {
  bottom: 20%;
}
.second .keepsake {position:absolute;left:50%;transform:translateX(-50%);bottom:19%;z-index:3;background:transparent;display:grid;justify-items:center;border:0;gap:1vh;color:#ffedc6}
.keepsake img{height:34vh;filter:drop-shadow(0 2vh 1vh #0a1419aa)}
.keepsake span{background:#12211fe6;border:1px solid #bba876;padding:.45em 1.4em}
.second .view-field:has(.keepsake) .hero-body {visibility:hidden}
.second .action-bank [data-after][aria-pressed=true]{border-color:#efca76;background:#534229}
.second[data-high="true"][data-stage="finish"] .words {
  max-height: 26%;
  overflow: auto;
  white-space: pre-line;
}
.second[data-high="true"][data-stage="finish"][data-whole-text] .words {max-height: 62%}
.second[data-high="true"][data-stage="finish"] .hero-body {
  bottom: 16%;
  height: 43%;
}
.second[data-high="true"][data-land="half-gate"] :is(.hero-body, .actor-body) {
  bottom: 17%;
}
.second[data-high="true"] .actor-body[data-actor="劫雷"] img {
  scale: 1.8;
  translate: 0 -24%;
  filter: drop-shadow(0 0 14px #89ceff);
}
.second[data-high="true"][data-stage="summit"] .actor-body,
.second[data-high="true"][data-stage="note"] .actor-body {
  width: 36%;
  right: 6%;
}
.second[data-high="true"]:is(
    [data-stage="storm1"],
    [data-stage="storm2"],
    [data-stage="storm3"],
    [data-stage="test"]
  )
  :is(.actor-body, .hero-body) {
  bottom: 20%;
}
.second[data-high="true"]:is(
    [data-stage="rescue"],
    [data-stage="echo"],
    [data-stage="mirror"],
    [data-stage="fourth"]
  )
  :is(.hero-body, .actor-body) {
  filter: drop-shadow(0 5px 6px #74deddaa);
}
.reflection {
  pointer-events: none;
  position: absolute;
  bottom: 7%;
  right: 9%;
  width: 29%;
  height: 14%;
  overflow: hidden;
  opacity: 0.35;
  mask-image: linear-gradient(#fff, transparent);
}
.reflection img {
  width: 100%;
  height: 170%;
  object-fit: contain;
  object-position: bottom;
  transform: scaleY(-1);
}
.second.company .hero-body {left:6%;width:28%;}
.second.company .actor-body {right:6%;width:26%;}
.second.company .field-item {left:32%;width:12%;height:14%;bottom:23%;}
.second .companion-figure {
  position:absolute; left:42%; width:19%; bottom:29%; height:40%;
  padding:0; border:none; background:transparent !important; outline:none; filter:drop-shadow(2px 6px 4px #011b1fa6);
}
.companion-figure img {height:100%; width:100%; object-fit:contain; object-position:bottom;}
.second .companion-figure:disabled { opacity:.85; cursor:default; pointer-events:none; }
.second .companion-figure:is(:hover,:focus-visible,[aria-pressed=true]):enabled {
  filter:drop-shadow(0 0 7px #ffe7ac);
  outline:none;
}
.second .companion-figure:focus-visible span {outline:2px solid #ffdd9c;outline-offset:2px;}
.second[data-stage="core"] .action-bank:has(button:nth-of-type(6)) {
  padding:.75em;
  gap:5px;
}
.second[data-stage="core"] .action-bank:has(button:nth-of-type(6)) button {padding:.32em .65em;}
.second.company.fighting .companion-figure { bottom:35%; height:32%; left:38%; }
.second[data-stage="forge"][data-high="false"] .companion-figure {
  bottom: 22%;
  height: 44%;
  width: 23%;
  left: 39%;
}
.second[data-stage="forge"][data-high="false"] .companion-figure span { bottom: -9%; }
@media (max-height: 720px) {
  .second[data-high="false"]:is([data-stage="forge"],[data-stage="fire"],[data-stage="commission"]) .response {
    padding: .3em .85em;
    line-height: 1.35;
    max-height: 14%;
  }
}
.second.company.fighting .actor-body {right:3%;width:36%;}
.second[data-stage="flow"] .hero-body.solo {left:13%;}
.second[data-stage="flow"] .longwind {z-index:1;left:44%;top:41%;width:52%;height:25%;}
.second .companion-figure span,
.second .actor-body span {
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  padding: 0.1em 0.65em;
  background: #081f21de;
  border: 1px solid #f4d99773;
  border-radius: 2px;
  color: #ffe6ab;
  white-space: nowrap;
}
.sword-lights {
  position: absolute;
  width: 28%;
  top: 20%;
  left: 63%;
  filter: drop-shadow(0 0 4px #55ebff) drop-shadow(0 0 9px #fff);
}
@media (prefers-reduced-motion: no-preference) {
  .sword-lights {
    animation: turn-east 1.8s ease-out both;
  }
}
@keyframes turn-east {
  from {
    opacity: 0;
    transform: translate(-95%, 30%) rotate(-30deg);
  }
  30% {
    opacity: 1;
  }
}
.second:is([data-stage="peak"], [data-stage="oath"]) .hero-body.solo {
  left: 26%;
  bottom: 20%;
}
.second[data-stage="river"] .hero-body.solo {
  bottom: 31%;
  left: 28%;
}
.second .solo {
  left: 35%;
}
.second .actor-body span {
  bottom: -9%;
}
.second[data-land="golden-hall"] :is(.hero-body, .actor-body) {
  bottom: 26%;
}
.second[data-land="golden-hall"] .actor-body span {
  top: 100%;
  bottom: auto;
}
.second[data-stage="seals"]:not(.fighting) .view-field:has(.report-link) .actor-body span {
  bottom: 1%;
}
.second[data-high="true"][data-stage="promise"] :is(.hero-body, .actor-body) {
  bottom: 17%;
}
.second .response:has(.report-link) {
  text-wrap: balance;
  line-height: 1.45;
  padding: .45em 1em;
}
.second:is(
    [data-stage="verdict"],
    [data-stage="father"],
    [data-stage="oldForge"]
  )
  :is(.hero-body, .actor-body) {
  bottom: 16%;
}
.second[data-stage="oldForge"] .actor-body {
  height: 46%;
}
.second[data-stage="needle"] .actor-body {
  left: 52%;
  bottom: 22%;
  height: 45%;
}
.second[data-stage="stake"] :is(.hero-body, .actor-body) {
  bottom: 25%;
}
.second[data-stage="stake"] .hero-body {
  left: 32%;
}
.second[data-stage="pool"] .actor-body[data-actor="苏婉宁"]::before {
  content: "";
  position: absolute;
  bottom: -1%;
  left: 12%;
  width: 76%;
  height: 6%;
  border-radius: 50%;
  border: 1px solid #b2faff9c;
  box-shadow:
    0 0 16px #83fafa95,
    inset 0 0 12px #83fff998;
}
.second[data-stage="ceremony"] .hero-body {
  left: 25%;
}
.second[data-stage="ceremony"] .actor-body {
  right: 15%;
}
.second[data-stage="chart"] .hero-body,
.second[data-stage="invite"] .hero-body {
  bottom: 19%;
}
.second .actor-body[data-actor="苏婉宁"] img {
  transform-origin: 50% 100%;
  scale: 0.94;
}
.second:is([data-stage="cliff"], [data-stage="threshold"], [data-stage="split"])
  .hero-body {
  left: 24%;
  bottom: 20%;
}
.second:is([data-stage="cliff"], [data-stage="threshold"], [data-stage="split"])
  .actor-body {
  bottom: 22%;
  right: 8%;
}
.second[data-stage="invite"] .hero-body,
.second[data-stage="chart"] .hero-body {
  left: 25%;
}
.second[data-stage="pool"] .hero-body {
  left: 10%;
  bottom: 21%;
}
.second[data-stage="pool"] .actor-body {
  bottom: 25%;
}
.second .view-field { isolation: isolate; }
.second .view-field:has([data-field=manual]) .hero-body.solo { left:10% }
.second .view-field:has(.prop.vista) .hero-body.solo { left:3% }
.second .view-field:has(.prop.relic) .hero-body.solo { left:12% }
.second .view-field:has(.division) .field {z-index:1}
.second .view-field:has(.division,.meridian) :is(.words,.vital,.furnace-slip) { z-index:1 }
.second .view-field:has(.battle-vision) :is(.words, .vital, h1) {z-index:1}
.second[data-stage="trial"] .view-field:has(.battle-vision) .hero-body {left:18%}
.second .action-bank { position: relative; z-index: 1; }
.second > .notes { z-index: 3; }
.second[data-high="true"] .view-field:has(.court) .hero-body.solo {left: 5%;bottom:22%;height:45%;}
.second .view-land.courtyard {background-position:right center;right:clamp(292px,25vw,420px);mask-image:linear-gradient(to right,black 95%,transparent);}
.second[data-stage="spring"]:not(.fighting) .hero-body {left:6%;bottom:20%;}
.second[data-stage="spring"]:not(.fighting) .actor-body {right:5%;bottom:21%;height:45%;}
.second .actor-body[data-actor="门外残念"] img {opacity:.76;filter:brightness(.72) saturate(.45) drop-shadow(0 0 12px #abecff);}
.second[data-high="false"][data-stage="split"] .hero-body { left: 4%; }
.second[data-high="false"][data-stage="split"] .actor-body { right: 3%; }
.second[data-high="true"]:not(.fighting):is([data-stage="release"],[data-stage="verdict"],[data-stage="heart"],[data-stage="afterbolt"],[data-stage="test"],[data-stage="seals"],[data-stage="one"],[data-stage="oldCourt"],[data-stage="oldHome"],[data-stage="oldFerry"]) .hero-body.solo { left: 13%; }
.second .view-field:has([data-commit]) .response { visibility:hidden; }
.second .response {
  z-index: 2;
}
.second[data-high="true"] .actor-body:is([data-actor="秦照晚"], [data-actor="阮芷"], [data-actor="阙行舟"]),
.second.fighting .actor-body[data-actor="贺崇"] {
  width: 33%;
}
.second .actor-body.ember img {
  filter: drop-shadow(0 0 1em #ef731990);
}
.actor-body i:is(.riverSeal, .moonMirror, .sevenPins) {
  position: absolute;
  left: 0;
  top: 49%;
  width: 31%;
  aspect-ratio: 1;
  box-sizing: border-box;
  pointer-events: none;
  animation: release 0.8s ease-out both;
}
.actor-body .riverSeal {
  border: 4px double #dec6ff;
  box-shadow:
    0 0 1em #c39dff,
    inset 0 0 1em #b495ff;
  rotate: 45deg;
}
.actor-body .moonMirror {
  border-radius: 50%;
  box-shadow:
    inset 7px 0 #cbfaff,
    0 0 0.85em #6fe8ef,
    1.2em 0 0 -0.2em #bdfffa75;
}
.actor-body .sevenPins {
  background: repeating-conic-gradient(
    from 4deg,
    #fff4ac 0 4deg,
    transparent 6deg 51.43deg
  );
  border-radius: 50%;
  filter: drop-shadow(0 0 4px #f6ce57);
}
@keyframes release {
  from {
    opacity: 0.2;
    scale: 0.3;
  }
  35% {
    opacity: 1;
  }
  to {
    opacity: 0.55;
    scale: 1.1;
    translate: -23% 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .actor-body i:is(.riverSeal, .moonMirror, .sevenPins) {
    animation: none;
    opacity: 0.75;
  }
}
.action-bank.manySeals {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px;
  padding: 0.75em;
}
.action-bank.manySeals > :not([data-step^="set"]) {
  grid-column: 1/-1;
}
.action-bank.manySeals [data-step^="set"] {
  text-align: center;
  padding: 0.35em 0.15em;
  font-size: clamp(14px, 1.1vw, 19px);
}
.action-bank.manySeals [data-step^="set"] span {
  margin-top: 0;
}
.action-bank em {
  font-style: normal;
  color: #ffcd97;
}
.action-bank button[data-menu] {
  border-color: #81baa699;
  color: #d0f0df;
}
.action-bank .pace {float:right;font-size:.9em;padding:.1em .55em;border-color:#bbad87}
.action-bank [data-remedy] {border-color:#a5cab8;color:#c0f1d9}
.action-bank button[data-step="auto"] {
  color: #ffe6a4;
  border-color: #f2ce81;
}
.action-bank button[data-school-form] {
  border-color: #d6b575;
  background-image: linear-gradient(100deg, #c8944326, transparent 85%);
  color: #ffe4a8;
}
.action-bank small {
  letter-spacing: 0.08em;
}
.flourish {
  position: absolute;
  inset: 0;
  pointer-events: none;
  width: 100%;
  height: 100%;
  z-index: 4;
}
.second .school-form {
  pointer-events: none;
  container-type: size;
}
.second .school-form > i {
  position: absolute;
  bottom: 0;
  left: 50%;
  translate: -50% 0;
  height: min(100cqh, 156cqw);
  aspect-ratio: 2;
  background: no-repeat 0 100% / 200% 200%;
}
@media (prefers-reduced-motion: no-preference) {
  .second .school-form > i {
    animation: volume-release 320ms step-end both;
  }
}
@keyframes volume-release {
  0% { background-position: 0 0; }
  32% { background-position: 100% 0; }
  65%, 100% { background-position: 0 100%; }
}
.second.fighting .actor-body,
.second.fighting .hero-body {
  bottom: 23%;
  height: 43%;
}
.second .response {
  max-height: 17%;
  box-sizing: border-box;
}
.second .view-field:has(.actor-body) .response {
  max-width: 72%;
}
.second .words {
  overflow-y: auto;
  max-height: 17%;
  box-sizing: border-box;
}
@media (min-width: 981px) and (min-height: 620px) {
  .second .words.greeting {
    position: absolute;
    bottom: 68%;
    right: 5%;
    max-width: min(78%, 32em);
    overflow: visible;
    max-height: none;
    text-wrap: balance;
  }
  .greeting::after {
    content: "";
    position: absolute;
    right: 28%;
    top: 100%;
    border: .55em solid transparent;
    border-top-color: #0a2221df;
  }
}
@media (max-width: 850px) {
  .second:is([data-stage="oath"],[data-stage="peak"],[data-stage="ferry"]) .view-land {
    bottom:31%;
  }
  .second .action-bank {
    grid-auto-rows: max-content;
  }
  .second .action-bank .leg {
    display:block;
    grid-column:1 / -1;
    text-align:center;
    letter-spacing:.08em;
  }
}
@media (max-width: 980px) {
  .second .words {
    font-size: 15px;
    padding: 0.35em 0.7em;
    max-width: 97%;
  }
  .second .response {
    font-size: 14px;
    padding: 0.35em 0.6em;
  }
  .second .vital {
    font-size: 14px;
  }
  .second .view-field h1 {
    margin: 1.8vh 0 1vh;
  }
}
</style>

<style scoped>
.second .last-token { position:absolute; bottom:22%; width:25%; height:34%; object-fit:contain; filter:drop-shadow(0 1em 1em #0a14199c) }
.second[data-stage="finish"][data-finale] .actor-body {height:43%;bottom:16%;right:15%}
.second[data-stage="finish"][data-finale] .hero-body {left:15%;bottom:16%}
.second .action-bank [data-next-page] {border-color:#eac578;color:#ffdf97}
.second .read-move {font-size:.94em;color:#ffe4ab; text-wrap:balance}
.second .read-move button {font-size:.93em;color:#9fe4da;padding:.22em .65em}
.second .read-move span {margin:0 0 .25em}
.second .read-move span[role] {color:#ffdf9f;margin:.35em 0 0}
@media(prefers-reduced-motion:no-preference){
  .last-token {animation:quiet-in .65s ease both}
}
</style>
