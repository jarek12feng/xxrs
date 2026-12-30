<script setup lang="ts">
import {
  computed,
  ref,
  onMounted,
  onBeforeUnmount,
  nextTick,
  watch,
} from "vue";
import type { State } from "../world";
import { currentWorldMap } from "../world-geography";
import { location, mapRoutes, historyRows, type Option } from "./chart";
const props = defineProps<{
  game: State;
  options: readonly Option[];
  disabled: boolean;
}>();
const emit = defineEmits<{ go: [key: string]; pause: [] }>();
const sheet = ref<HTMLDialogElement>(),
  open = ref(false),
  past = ref(false),
  pick = ref(""),
  index = ref<HTMLElement>(),
  detail = ref<HTMLElement>();
const onlyKnown = ref(false);
const origin = computed(() => location(props.game));
const routes = computed(() =>
  open.value ? mapRoutes(props.game, props.options) : [],
);
const records = computed(() => (open.value ? historyRows(props.game) : []));
const rows = computed(() =>
  past.value
    ? records.value
    : routes.value
        .filter((r) => !onlyKnown.value || r.label !== "传闻")
        .map((r) => ({ ...r, name: r.a.text })),
);
const selected = computed(
  () => rows.value.find((x) => x.id === pick.value) ?? rows.value[0],
);
const chosen = computed(() =>
  past.value
    ? undefined
    : routes.value.find((r) => r.id === selected.value?.id),
);
const path = computed(() => {
  const [x, y] = origin.value[1],
    [a, b] = selected.value?.point ?? [x, y];
  return (
    "M" +
    x +
    " " +
    y +
    " Q" +
    (x + a) / 2 +
    " " +
    Math.max(3, (b + y) / 2 - 9) +
    " " +
    a +
    " " +
    b
  );
});
function choose(id: string) {
  pick.value = id;
  if (detail.value) detail.value.scrollTop = 0;
  nextTick(() =>
    index.value
      ?.querySelector("[aria-pressed=true]")
      ?.scrollIntoView({ block: "nearest" }),
  );
}
function section(history: boolean) {
  onlyKnown.value = false;
  past.value = history;
  choose(rows.value[0]?.id ?? "");
}
defineExpose({ show });
function show() {
  if (props.disabled || open.value) return;
  emit("pause");
  open.value = true;
  section(!routes.value.length);
  nextTick(() => sheet.value?.showModal());
}
function close() {
  sheet.value?.close();
  open.value = false;
}
function travel(a: Option) {
  if (props.disabled || a.blocked) return;
  if (a.id === "paths") {
    onlyKnown.value = false;
    choose("");
  } else if (!/^(scout|watch)-/.test(a.id)) close();
  emit("go", a.id);
  nextTick(() => {
    if (detail.value) detail.value.scrollTop = 0;
  });
}
function key(e: KeyboardEvent) {
  if (
    e.code !== "KeyM" ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.repeat ||
    e.isComposing ||
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLTextAreaElement
  )
    return;
  if (
    !open.value &&
    (props.disabled || document.querySelector("[role=dialog],dialog[open]"))
  )
    return;
  e.preventDefault();
  e.stopPropagation();
  if (open.value) close();
  else show();
}
watch(
  () => props.game.status,
  () => close(),
);
onMounted(() => window.addEventListener("keydown", key, true));
onBeforeUnmount(() => window.removeEventListener("keydown", key, true));
</script>
<template>
  <button
    class="chart-open"
    :disabled="disabled"
    aria-keyshortcuts="M"
    title="山河图（M）"
    @click="show"
  >
    山河图
  </button>
  <Teleport to="body">
    <dialog
      ref="sheet"
      aria-label="青玄界山河图"
      class="mountain-chart"
      @cancel.prevent="close"
      @keydown.esc.stop.prevent="close"
    >
      <template v-if="open">
        <div class="mast">
          <strong>青玄界 · 山河图</strong
          ><span>此身 · {{ origin[0] }}　 第 {{ game.month }} 月</span
          ><button @click="close" autofocus>收图　Esc</button>
        </div>
        <div class="map-land">
          <div class="painting">
            <img
              :src="currentWorldMap.image"
              alt="西起听松，北临雪线，向东渡海外出"
            />
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="mist-window">
                  <stop offset="42%" />
                  <stop offset="100%" stop-color="white" />
                </radialGradient>
                <mask id="chart-clouds">
                  <rect width="100" height="100" fill="white" />
                  <circle
                    v-for="r in [...records, ...routes]"
                    :key="r.id + r.label"
                    :cx="r.point[0]"
                    :cy="r.point[1]"
                    r="13"
                    fill="url(#mist-window)"
                    style="mix-blend-mode: multiply"
                  />
                  <circle
                    :cx="origin[1][0]"
                    :cy="origin[1][1]"
                    r="17"
                    fill="url(#mist-window)"
                  />
                </mask>
              </defs>
              <rect
                width="100"
                height="100"
                fill="#e1e0cf"
                opacity=".85"
                mask="url(#chart-clouds)"
              />
              <path
                v-if="!past && selected"
                :d="path"
                fill="none"
                stroke="#402f20"
                stroke-width="0.7"
              />
              <path
                v-if="!past && selected"
                :d="path"
                fill="none"
                stroke="#ffe194"
                stroke-dasharray="1.4 1.2"
                stroke-width=".45"
              />
            </svg>
            <div
              v-if="selected"
              class="ribbon"
              :class="{ high: selected.point[1] > 65 }"
            >
              {{ selected.name }}
            </div>
            <i
              class="here"
              :style="{ left: origin[1][0] + '%', top: origin[1][1] + '%' }"
              :title="origin[0]"
            ></i>
            <button
              v-for="(r, i) in rows"
              :key="r.id"
              class="pin"
              :data-pin="r.id"
              :title="r.name"
              :aria-label="r.name"
              :aria-pressed="r === selected"
              :style="{ left: r.point[0] + '%', top: r.point[1] + '%' }"
              @click="choose(r.id)"
            >
              {{ i + 1 }}
            </button>
          </div>
          <div class="legend">
            ◆ 此身　　{{
              past ? "按初至年月回看旧路" : "点数字查看，选定后再动身"
            }}<span>北 ↑</span>
          </div>
          <section
            class="map-story"
            ref="detail"
            v-if="selected"
            aria-live="polite"
          >
            <strong>{{ selected.name }}</strong
            >　<small
              >{{ selected.label }}　{{
                "month" in selected ? "初至 · 第 " + selected.month + " 月" : ""
              }}</small
            >
            <p v-if="selected.detail !== selected.name">
              {{ selected.detail }}
            </p>
            <template v-if="chosen">
              <p
                v-if="
                  chosen.a.hint &&
                  chosen.a.hint !== chosen.detail &&
                  chosen.a.hint !== '循迹前往 · 山河图可查探'
                "
              >
                {{ chosen.a.hint }}
              </p>
              <p v-for="line in chosen.notes" :key="line">{{ line }}</p>
              <p v-if="chosen.clues.length">
                勘明后可抄近路，别派也会动身争拓片。
              </p>
            </template>
          </section>
          <p v-else class="empty">山中云未开，待亲身踏过再落墨。</p>
        </div>
        <section class="rail">
          <div class="tabs">
            <button :aria-pressed="!past" @click="section(false)">
              可往 · {{ routes.length }}</button
            ><button :aria-pressed="past" @click="section(true)">
              足迹 · {{ records.length }}
            </button>
          </div>
          <button
            class="filter"
            v-if="!past && routes.length > 7"
            :aria-pressed="onlyKnown"
            @click="
              onlyKnown = !onlyKnown;
              choose('');
            "
          >
            {{ onlyKnown ? "展开全部传闻" : "只看已知去处" }}
          </button>
          <div class="register" ref="index">
            <button
              v-for="(r, i) in rows"
              :key="r.id"
              :data-chart="r.id"
              :aria-pressed="r === selected"
              @click="choose(r.id)"
            >
              <b>{{ i + 1 }}</b
              ><span
                >{{ r.name
                }}<small
                  >{{ r.label
                  }}{{
                    "months" in r && r.months ? " · " + r.months + " 月" : ""
                  }}</small
                ></span
              >
            </button>
            <p v-if="!rows.length">
              {{
                onlyKnown && !past
                  ? "此间只有传闻。展开后可循迹探路。"
                  : past
                    ? "尚未留下足迹。"
                    : "眼前的事尚未了，暂不能远行。"
              }}
            </p>
          </div>
          <div class="order" v-if="chosen">
            <template v-for="c in chosen.clues" :key="c.id"
              ><button
                :data-scout="c.id"
                :disabled="disabled || !!c.blocked"
                @click="travel(c)"
              >
                {{ c.text }}<small>{{ c.blocked || c.hint }}</small>
              </button></template
            >
            <p v-if="chosen.months">
              路程 {{ chosen.months }} 月 · 第
              {{ game.month + chosen.months }} 月至
            </p>
            <button
              :disabled="disabled || !!chosen.a.blocked"
              class="depart"
              :data-depart="chosen.a.id"
              @click="travel(chosen.a)"
            >
              {{
                chosen.a.blocked ||
                (chosen.id === "paths"
                  ? "展开游历诸境"
                  : chosen.months
                    ? "启程 · " + chosen.a.text
                    : chosen.a.text)
              }}
            </button>
          </div>
        </section>
      </template>
    </dialog>
  </Teleport>
</template>
<style scoped>
.chart-open {
  margin-left: auto;
  background: #173732;
  border: 1px solid #b59764;
  border-radius: 4px;
  color: #ffe5a3;
  cursor: pointer;
  padding: 0.32em 0.8em;
  font: inherit;
}
.chart-open:focus-visible,
.chart-open:hover {
  outline: 1px solid #edca89;
  background: #335449;
}

.mountain-chart {
  width: min(95vw, 156vh, 1650px);
  height: min(92vh, 1000px);
  padding: 0;
  max-width: 98vw;
  max-height: 96vh;
  box-sizing: border-box;
  color: #f9f0d7;
  background: linear-gradient(140deg, #193f39, #091e20 70%);
  border: 1px solid #b99a62;
  box-shadow: 0 18px 100px #000b;
  font:
    clamp(15px, 1.14vw, 21px)/1.55 "Songti SC",
    serif;
  overflow: auto;
  text-align: left;
}
.mountain-chart[open] {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(258px, 26%, 380px);
  grid-template-rows: auto minmax(0, 1fr);
}
.mountain-chart::backdrop {
  background: #001116c9;
}
.mountain-chart button {
  font: inherit;
  color: inherit;
  background: #123733;
  cursor: pointer;
  box-shadow: none;
  border: 1px solid #d7b26969;
  border-radius: 3px;
  padding: 0.35em 0.65em;
  text-align: center;
}
.mountain-chart button:is(:hover, :focus-visible, [aria-pressed="true"]) {
  border-color: #ffe1a2;
  background: #355647;
  color: #fff1b8;
  outline: 1px solid #e3c08b;
}
.mountain-chart button:disabled {
  opacity: 0.58;
  cursor: default;
}
.mast,
.legend,
.tabs,
.order {
  display: flex;
  align-items: center;
  gap: 1em;
}
.mast {
  grid-column: 1/-1;
  padding: 0.6em 1.1em;
  border-bottom: 1px solid #d5bb7255;
}
strong,
.legend,
.order p {
  color: #f1d297;
}
strong {
  font-size: 1.22em;
  letter-spacing: 0.09em;
}
.mast button,
.legend span {
  margin-left: auto;
}
.map-land {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 1em;
}
.painting {
  position: relative;
  aspect-ratio: 16/9;
  width: 100%;
  max-width: calc(80vh - 1.5em);
  margin: auto;
  flex-shrink: 0;
  align-self: center;
  box-shadow:
    0 0 0 1px #e7cb85,
    0 6px 15px #06160f;
}
.painting img,
.painting svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.painting svg {
  pointer-events: none;
}
.ribbon {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  padding: 0.18em 0.96em;
  background: #122f2df0;
  color: #ffe6ac;
  border: 1px solid #f2d699;
  text-align: center;
  pointer-events: none;
  bottom: 3%;
  max-width: 70%;
  box-shadow: 0 1px 7px #38271766;
}
.ribbon.high {
  bottom: auto;
  top: 3%;
}
.mountain-chart .pin,
.here {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 1.75em;
  height: 1.75em;
  display: grid;
  place-items: center;
  background: #123635;
  border: 1.5px solid #fff0b9;
  color: #ffe9af;
  box-shadow: 0 2px 4px #0009;
  border-radius: 50%;
  padding: 0;
  line-height: 1;
}
.mountain-chart .pin[aria-pressed="true"] {
  background: #993b25;
  z-index: 2;
  color: white;
  box-shadow: 0 0 0 0.27em #f9d58087;
}
.here {
  border-radius: 0;
  transform: translate(-50%, -50%) rotate(45deg);
  background: #f9cb6b;
  width: 1em;
  height: 1em;
  border-color: #4c2716;
  pointer-events: none;
}
.legend {
  font-size: 0.9em;
  margin: 0.65em 0;
}
.map-story {
  background: #05191894;
  padding: 0.6em 1em;
  overflow: auto;
  min-height: 4em;
  flex: 1;
  border-top: 1px solid #b99a6280;
}
.mountain-chart p {
  margin: 0.27em 0;
}
.rail {
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #05181670;
  border-left: 1px solid #c1a56d66;
}
.tabs,
.order {
  padding: 0.65em;
  gap: 0.5em;
}
.tabs button {
  flex: 1;
}
.filter {
  margin: 0 0.65em 0.4em;
}
.register {
  overflow: auto;
  flex: 1;
  padding: 2px 0.65em;
}
.register button {
  display: flex;
  width: 100%;
  gap: 0.7em;
  margin-bottom: 0.3em;
  align-items: center;
  text-align: left;
}
.register b {
  color: #f7d490;
  min-width: 1.35em;
  text-align: center;
}
.mountain-chart small {
  color: #b7cfc2;
  font-size: 0.87em;
}
.register small,
.order small {
  display: block;
}
.order {
  flex-direction: column;
  align-items: stretch;
  border-top: 1px solid #d1b97a55;
}
.order p {
  text-align: center;
}
.order .depart {
  background: #82422d;
  border-color: #f7cc94;
}
@media (max-width: 720px) {
  .mountain-chart[open] {
    display: block;
  }
  .rail {
    height: 56vh;
  }
  .mountain-chart .pin {
    font-size: 12px;
  }
  .map-story {
    max-height: 22vh;
  }
}
</style>
