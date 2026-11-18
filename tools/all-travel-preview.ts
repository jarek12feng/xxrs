import { createApp, computed, h, ref } from "vue";
import TravelJourneyScene from "../src/wayfaring/TravelJourneyScene.vue";
import { travelScenery } from "../src/wayfaring/travel-scenery";
import { journeyCheckpoint } from "./foundation-journey-checkpoint";
import { travelPreviewCases } from "./all-travel-cases";
import { routeBetween, sites, type TravelDestination } from "../src/wayfaring/routes";
import { coastalPassagePath, storyMapSites } from "../src/wayfaring/story-routes";
import "../src/style.css";
import "../src/scene.css";
import "../src/immersive.css";
import "../src/readability.css";

// This page never dispatches commands or accesses browser saves. Realm and mode
// overrides are visual comparisons only, and do not assert travel eligibility.
const checkpoint = journeyCheckpoint();
const index = ref(0),
  realm = ref(1),
  override = ref("route"),
  reverse = ref(false),
  playing = ref(false),
  serial = ref(0);
const selected = computed(() => travelPreviewCases[index.value]!);
const trip = computed(() => {
  const source = selected.value;
  return {
    ...source,
    ...(reverse.value
      ? {
          from: source.to,
          to: source.from,
          fromName: source.toName,
          toName: source.fromName,
        }
      : {}),
    mode: override.value === "route" ? source.mode : override.value,
  };
});
const scenery = computed(() => travelScenery(trip.value));
const routePoints = computed(() => {
  const { domain, from, to, fromName, toName, viaName } = selected.value;
  if (domain === "inland") {
    const itinerary = trip.value;
    return routeBetween(itinerary.from as TravelDestination, itinerary.to as TravelDestination,
      itinerary.mode === "flight" ? "flight" : itinerary.mode === "sail" ? (selected.value.mode === "flight" ? "flight" : "land") : "land")
      .path.map(id => sites[id]);
  }
  const atlas = domain === "golden" ? (to === "wall" ? storyMapSites.sea : storyMapSites.dew)
    : domain === "sea" || domain === "conclave" || domain === "opening" || domain === "road" || domain === "mist" ? storyMapSites[domain] : null;
  const ids = domain === "sea" ? coastalPassagePath(from, to) : [from, to];
  const points = atlas ? ids.map(id => atlas.find(site => site.id === id)!) : [
    { name: fromName, x: 160, y: 380 },
    ...(viaName ? [{ name: viaName, x: 790, y: 190 }] : []),
    { name: toName, x: viaName ? 160 : 780, y: viaName ? 380 : 190 },
  ];
  return reverse.value ? points.reverse() : points;
});
const game = computed(() => ({ ...checkpoint, realm: realm.value }));
const select = (
  label: string,
  value: string,
  options: { value: string; label: string }[],
  change: (value: string) => void,
) =>
  h("label", { style: "display:grid;gap:8px" }, [
    label,
    h(
      "select",
      {
        value,
        onChange: (e: Event) => change((e.target as HTMLSelectElement).value),
        style: "padding:10px;max-width:100%;",
      },
      options.map((o) => h("option", { value: o.value }, o.label)),
    ),
  ]);
createApp({
  setup: () => () =>
    h(
      "main",
      {
        style:
          "max-width:1100px;margin:4vh auto;padding:28px;color:#e8e1ce;background:#153338;border-radius:12px",
      },
      [
        playing.value
          ? h(TravelJourneyScene, {
              key: serial.value,
              game: game.value,
              scenery: scenery.value,
              routePoints: routePoints.value,
              fromName: trip.value.fromName,
              toName: trip.value.toName,
              onClose: () => (playing.value = false),
            })
          : null,
        playing.value
          ? h(
              "button",
              {
                onClick: () => (playing.value = false),
                style:
                  "position:fixed;left:50%;transform:translateX(-50%);top:4px;z-index:90;padding:5px 10px;background:#18383b;color:white",
              },
              "结束预览 · 返回路线列表",
            )
          : null,
        h("div", { inert: playing.value }, [
          h("h1", "全路线旅行演出检查"),
          h(
            "p",
            "隔离表现预览：不读写玩家存档，不执行旅行命令。境界和方式选择仅检查画面，不代表角色拥有通行资格。",
          ),
          h(
            "div",
            {
              style: "display:grid;grid-template-columns:2fr 1fr 1fr;gap:18px",
            },
            [
              select(
                "路线",
                String(index.value),
                travelPreviewCases.map((c, i) => ({
                  value: String(i),
                  label: `${i + 1}. [${c.domain}] ${c.label}`,
                })),
                (v) => (index.value = Number(v)),
              ),
              select(
                "人物境界",
                String(realm.value),
                [
                  { value: "0", label: "炼气" },
                  { value: "1", label: "筑基" },
                  { value: "2", label: "金丹" },
                  { value: "3", label: "元婴" },
                ],
                (v) => (realm.value = Number(v)),
              ),
              select(
                "行路方式",
                override.value,
                [
                  { value: "route", label: "按原路线方式" },
                  { value: "walk", label: "步行（视觉检查）" },
                  { value: "flight", label: "飞行（视觉检查）" },
                  { value: "sail", label: "行舟（视觉检查）" },
                ],
                (v) => (override.value = v),
              ),
            ],
          ),
          h("label", { style: "display:block;margin:20px 0" }, [
            h("input", {
              type: "checkbox",
              checked: reverse.value,
              onChange: (e: Event) =>
                (reverse.value = (e.target as HTMLInputElement).checked),
            }),
            " 反向检查起终点（视觉检查）",
          ]),
          h(
            "p",
            `${trip.value.fromName} → ${trip.value.toName} · ${scenery.value.mode} · ${scenery.value.terrain} · 演出 ${scenery.value.duration / 1000} 秒`,
          ),
          h(
            "button",
            {
              onClick: () => {
                serial.value++;
                playing.value = true;
              },
              style: "padding:12px 28px",
            },
            "播放完整行程",
          ),
          h("details", { style: "margin-top:24px" }, [
            h("summary", "覆盖范围与验证边界"),
            h(
              "p",
              `列表含 ${travelPreviewCases.length} 个代表案例，涵盖实际路线适配器的 ${new Set(travelPreviewCases.map((c) => c.domain)).size} 个活动域。内陆、序章、青嶂、雾岭、炼气试炼、金丹云壁、海上古渡/遗迹/拍卖、离照、诸宗会/归潮及旧事、同行、擂台、差事均可选择。`,
            ),
            h(
              "p",
              "pact 是旧类型保留域，实际照玄与断碑旅行归 inland。元婴护渡是主动护持玩法，NPC独立行程不是主角旅行，局部走近对象也不属于这里的路途动画。此工具不证明全路线规则或正常存档可达。",
            ),
          ]),
        ]),
      ],
    ),
}).mount("#app");
