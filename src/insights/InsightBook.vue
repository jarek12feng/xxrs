<script setup lang="ts">
import { computed, ref, watch, nextTick } from "vue";
import type { State } from "../world";
import { place } from "../wayfaring/volume-atlas";
import { learned, lessons } from "./lessons";
import { waterTeaching } from "../puzzles/water-legacy";
import {
  battleHint,
  guide,
  posture,
  trigger,
  vesselName,
  gifts,
  strengths,
  carried,
} from "./combat";
import { leadText, missed, visibleLead } from "./trail";
import { affinityHint } from "./affinity";
import { vesselTrail } from "./treasures";
import { challenges, compareForms, counsel, onward, type Approach } from "./bearings";
import { signatureHint } from "./turning";
import { lasting, requiresSequence } from "./encounter";
import { canPrepare } from "./prepare";
import { openingBeat } from "./scouting";

const props = defineProps<{
  game: State;
  locked: boolean;
  hide: boolean;
  options?: readonly Approach[];
}>();
const emit = defineEmits<{ take: [action: string] }>();
const book = ref<HTMLDialogElement>(),
  choice = ref(""),
  filter = ref(""),
  leads = ref(false);
const entries = Object.keys(lessons);
const selected = computed(() => props.game.qiJourney.volume?.mantra);
const nextMove = computed(() => {
  const s = props.game,
    d = s.high?.duel || s.second?.duel;
  const v = s.qiJourney.volume!;
  return battleHint(s, d?.turn ?? v.turn, d?.effect ?? v.prev);
});
const available = computed(() => canPrepare(props.game));
const known = computed(
  () => new Set(entries.filter((k) => learned(props.game, k))),
);
const targets = computed(() =>
  available.value && !props.hide ? challenges(props.game, props.options) : [],
);
const opponent = ref(0);
const target = computed(() => targets.value[opponent.value]);
const opening = computed(() => {
  const beat = target.value && openingBeat(props.game, target.value.id);
  return beat?.sequence;
});
const advice = computed(() =>
  choice.value && target.value
    ? counsel(props.game, target.value, known.value)
    : undefined,
);
const condition = computed(() =>
  target.value && requiresSequence(props.game.realm, target.value.id)
    ? "依兆蓄势再破招"
    : "前三合破招或依兆拆阵",
);
const comparison = computed(() => choice.value && known.value.has(choice.value)
  ? compareForms(props.game, choice.value, target.value) : undefined);
const facing = computed(() => advice.value?.notes.get(choice.value));
const best = computed(() => advice.value?.best);
const path = computed(() => onward(props.game, choice.value));
const just = ref("");
let previous = known.value;
watch(
  () => props.game,
  () => {
    if (!available.value) return;
    const now = known.value;
    just.value = [...now].reverse().find((k) => !previous.has(k)) || "";
    previous = now;
  },
);
const here = computed(() => {
  const s = props.game;
  const scene = s.high?.scene || s.second?.scene || s.qiJourney.volume!.scene;
  const alias: Record<string, string> = s.high
    ? {
        imprint: "seal",
        forgeRace: "blade",
        pool: "lotus",
        test: "storm",
        heart: "clearSky",
      }
    : s.second
      ? {
          threshold: "probe",
          split: "cliff",
          commission: "mirror",
          fire: "forge",
          outer: "array",
          core: "golden",
        }
      : { gear: "home", dose: "founding" };
  return place(s) || alias[scene] || scene;
});
const current = computed(
  () => just.value || selected.value || [...known.value].at(-1),
);
const nearby = computed(() => {
  const s = props.game;
  const k = here.value === "outer" ? "array" : here.value;
  return Object.hasOwn(lessons, k) &&
    !known.value.has(k) &&
    !missed(s, k) &&
    lessons[k]!.realm <= s.realm + 1
    ? k
    : "";
});
const missedKeys = computed(
  () => new Set(entries.filter((k) => !!missed(props.game, k))),
);
const owned = computed(() => carried(props.game, a.value.tool));
const closed = computed(() =>
  choice.value ? missed(props.game, choice.value) : "",
);
const a = computed(() => lessons[choice.value]!);
const waterArt = computed(() => waterTeaching(props.game, choice.value));
const signature = computed(() => signatureHint(a.value.tool));
const bond = computed(() => lessons[a.value.pair]!);
const revealed = computed(
  () => known.value.has(choice.value) || !!closed.value,
);
const boost = computed(() => strengths(props.game, choice.value));
const route = computed(() => guide(choice.value, boost.value));
const links = computed(() => {
  const map = new Map<string, string>();
  if (choice.value && !leads.value) {
    for (const k of known.value) {
      const link = strengths(props.game, k);
      const combo = guide(k, link).finish;
      const text = combo
        ? link.pair
          ? "合参御器"
          : "御器"
        : link.armed
          ? "在御"
          : link.pair
            ? "合参"
            : "";
      const match = advice.value?.notes.get(k);
      const edge = match?.local ? "就地" : match?.counters ? "克敌" : "";
      if (text || edge) map.set(k, [edge, text].filter(Boolean).join(" · "));
    }
  }
  return map;
});
const results = computed(() =>
  entries
    .filter((k) => {
      const x = lessons[k]!;
      return (
        known.value.has(k) !== leads.value &&
        (known.value.has(k) ||
          visibleLead(props.game, k) ||
          k === choice.value) &&
        (
          (links.value.get(k) || "") +
          x.site +
          vesselName(x.tool) +
          x.gift +
          (known.value.has(k) ? x.name + trigger(k) : "")
        ).includes(filter.value.trim())
      );
    })
    .reverse()
    .sort(
      (a, b) =>
        Number(missedKeys.value.has(a)) - Number(missedKeys.value.has(b)) ||
        (advice.value?.notes.get(b)?.rank ?? 0) -
          (advice.value?.notes.get(a)?.rank ?? 0),
    ),
);
function select(k: string) {
  choice.value = k;
  leads.value = !known.value.has(k);
  filter.value = "";
  nextTick(() =>
    book.value
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest" }),
  );
}
function bestKnown() {
  leads.value = false;
  filter.value = "";
  if (best.value) select(best.value);
}
function open() {
  opponent.value = 0;
  if (target.value && (!just.value || props.game.injury)) {
    choice.value = current.value!;
    bestKnown();
  } else select(just.value || nearby.value || current.value!);
  book.value!.showModal();
}
function tab(unknown: boolean) {
  leads.value = unknown;
  filter.value = "";
  if (results.value[0]) choice.value = results.value[0];
}
function take() {
  book.value?.close();
  emit(
    "take",
    "insight-" + (choice.value === selected.value ? "off" : choice.value),
  );
}
</script>
<template>
  <small
    v-if="
      selected &&
      (game.high?.duel ||
        game.second?.duel ||
        game.qiJourney.volume?.scene === 'duel')
    "
    class="active-form"
    >{{ lessons[selected]!.name }} · {{ nextMove }}</small
  >
  <button
    v-if="!hide && available && current"
    class="ink"
    :class="{ ready: targets.length && !selected, retry: targets.length && game.injury }"
    data-insights
    :disabled="locked"
    @click="open"
  >
    {{
      game.injury && targets.length
        ? "再战选式"
        : just
        ? "新悟"
        : targets.length
          ? "应战选式"
          : nearby
            ? "寻迹"
            : selected
              ? "携式"
              : "参悟"
    }}
    ·
    {{
      (!just || game.injury) && targets.length
        ? targets[0]!.name
        : !just && nearby
          ? lessons[nearby]!.site
          : lessons[current]!.name
    }}　›
    <span v-if="targets.length && (game.injury || !game.realm)">
      {{ selected ? "已携「" + lessons[selected]!.name + "」" : "选一式" }} · 不耗灵石和年月
    </span>
  </button>
  <Teleport to="body">
    <dialog
      ref="book"
      class="ink-book"
      aria-label="山河参悟"
      @keydown.stop
      @close="choice = ''"
    >
      <template v-if="choice">
        <header>
          <strong>山 河 参 悟</strong
          ><span>只携一式 · 入战前改换</span
          ><button @click="book?.close()">合卷　×</button>
        </header>
        <div class="spread">
          <section>
            <div v-if="advice && target" class="contest">
              <select
                v-if="targets.length > 1"
                v-model="opponent"
                aria-label="选择对手"
                @change="bestKnown"
              >
                <option v-for="(foe, i) in targets" :key="foe.id" :value="i">
                  {{ foe.name }}
                </option>
              </select>
              <strong v-else>{{ target.name }}</strong>
              <small>克制之法 · {{ advice.hint }}</small>
              <small v-if="target.id.startsWith('storm')"
                >三雷连渡，途中不能换式。</small
              >
              <button v-if="known.size" @click="bestKnown">看推荐招式 ›</button>
            </div>
            <div class="tabs">
              <button :aria-pressed="!leads" @click="tab(false)">
                已悟 {{ known.size }}</button
              ><button :aria-pressed="leads" @click="tab(true)">寻迹</button>
            </div>
            <input
              v-model="filter"
              type="search"
              placeholder="地名、器物、合参或御器"
              aria-label="查找参悟"
            />
            <nav>
              <button
                v-for="k in results"
                :key="k"
                :data-lesson="k"
                :aria-current="choice === k"
                @click="choice = k"
              >
                {{ selected === k ? "◆ " : ""
                }}{{
                  known.has(k) || missedKeys.has(k)
                    ? lessons[k]!.name
                    : lessons[k]!.site
                }}
                <small>{{
                  missedKeys.has(k)
                    ? "已错过"
                    : known.has(k)
                      ? links.get(k) || lessons[k]!.site
                      : lessons[k]!.gift
                }}</small>
              </button>
              <p v-if="!results.length">卷内未见匹配的招式。</p>
            </nav>
          </section>
          <div class="detail">
            <article :key="choice">
              <small
                >{{ ["炼气", "筑基", "金丹", "元婴"][a.realm] }}　／　{{
                  a.site
                }}
                ·
                {{
                  known.has(choice) ? "已悟" : closed ? "已错过" : "线索"
                }}</small
              >
              <h2>{{ revealed ? a.name : a.site }}</h2>
              <small v-if="waterArt" class="affinity">无需携式 · {{ waterArt }}</small>
              <div v-if="known.has(choice)" class="recipe">
                <strong>{{ choice === best ? "推荐 · " : "" }}{{ gifts[a.gift] }}。</strong>
                <p v-if="facing?.local || facing?.counters">
                  {{ facing.local ? "此地的阵势与你所悟相通，能多削敌势、少受反震。" : a.gift + "能克制此敌。" }}
                  {{ boost.armed ? "正御" + vesselName(a.tool) + "，此式更强。" : "" }}
                </p>
                <p v-if="opening" class="beat">破阵起手 · {{ opening }}</p>
                <p v-else>用式时机 · {{ trigger(choice) }}破招</p>
                <span v-if="facing?.local || facing?.counters">{{ condition }}，可再借一分力。</span>
                <span v-if="boost.pair && boost.armed">已与「{{ bond.name }}」合参。</span>
              </div>
              <div v-if="comparison" class="recipe" data-compare>
                <strong>同招试演 · {{ comparison.move }}</strong>
                <p v-for="(line,i) in comparison.lines" :key="line.key">
                  {{ i ? "改携" : "正携" }}「{{ line.name }}」{{ line.when }} · {{ line.effect }}{{ line.tool ? " · 在御" + line.tool : "" }}
                </p>
                <small>双方满势，按破招推演。只计招式加成，实战减伤不超过来势。</small>
              </div>
              <small v-if="lasting[choice] && !closed" class="affinity"
                >破境后无须携式 · {{ lasting[choice] }}</small
              >
              <details :key="choice" :open="!known.has(choice)">
              <summary>用式时机、来历与御器</summary>
              <p v-if="opening && known.has(choice)">寻常交锋 · {{ trigger(choice) }}破招</p>
              <p>
                {{
                  closed ||
                  (revealed
                    ? a.clue
                    : leadText(game, choice, choice === nearby))
                }}
              </p>
              <template v-if="!closed">
                <small v-if="path.shortcut" class="affinity">{{
                  path.shortcut
                }}</small>
                <button
                  class="link"
                  v-if="path.door"
                  @click="select(path.door)"
                >
                  正门另有 {{ lessons[path.door]!.gift }}之法 ·
                  {{ vesselName(lessons[path.door]!.tool) }}　›
                </button>
                <button
                  class="link"
                  v-if="path.other"
                  @click="select(path.other)"
                >
                  {{ lessons[path.other]!.site }}另有一式，携它可合参此法　›
                </button>
              </template>
              <template v-if="revealed">
                <template v-if="!known.has(choice)">
                <b>{{ trigger(choice) }}破招 · {{ a.gift }}</b>
                <p>{{ gifts[a.gift] }}。</p>
                </template>
                <div v-if="known.has(choice)" class="recipe">
                  <strong v-if="route.finish"
                    >{{ route.finish }}破招　{{ route.effect }}</strong
                  >
                  <span
                    >以{{
                      route.start
                    }}引式，下合换招破敌可借力，主修或辅修破招更强。照征兆蓄势再破招，或每三合末换招破敌，也可借力。{{
                      a.gift === "留命" ? "唯有正招或心法合击能留命。" : ""
                    }}</span
                  >
                </div>
                <button class="link" @click="select(a.pair)">
                  {{
                    boost.pair
                      ? "已合参"
                      : missedKeys.has(a.pair)
                        ? "未得"
                        : "可合参"
                  }}
                  · {{ bond.site
                  }}{{ boost.pair ? "「" + bond.name + "」" : "" }}　›
                </button>
                <small>{{
                  missed(game, a.pair) || "悟得两式，所携此式威力更强。"
                }}</small>
              </template>
              <b v-else
                >{{ a.gift }}之法{{
                  boost.pair ? " · 可合参「" + bond.name + "」" : ""
                }}</b
              >
              <button
                class="link"
                v-if="
                  !revealed &&
                  !boost.pair &&
                  visibleLead(game, a.pair) &&
                  !missedKeys.has(a.pair)
                "
                @click="select(a.pair)"
              >
                欲合参此式，先寻{{ bond.site }}　›
              </button>
              <h3>
                {{ boost.armed ? "在御" : owned ? "在囊" : "相合" }} ·
                {{ vesselName(a.tool) }}
              </h3>
              <p>
                {{
                  boost.armed
                    ? "御器增力。"
                    : owned
                      ? "此器已得，须出战才可增力。"
                      : closed
                        ? ""
                        : vesselTrail(game, a.tool)
                }}
                {{
                  boost.main
                    ? "御器时，" +
                      {
                        blade: "听松增伤",
                        spring: "长春回气",
                        breath: "归元卸力",
                      }[boost.main] +
                      "。"
                    : boost.method === "clear"
                      ? "守中须以守势引式，辨影破招。"
                      : "守神须以辨影引式，守势破招。"
                }}
              </p>
              <small v-if="signature && !closed" class="affinity">{{
                signature
              }}</small>
              <small v-if="revealed" class="affinity">{{
                affinityHint(a.tool)
              }}</small>
              <small
                v-if="selected && choice !== selected && !known.has(choice)"
                >正携「{{ lessons[selected]!.name }}」·
                {{ trigger(selected) }}破招</small
              >
              <small v-if="known.has(choice)" class="risk"
                >首合「{{ posture(choice) }}」。合参或御器后，第四、七合等以{{
                  { guard: "守势", strike: "反击", discern: "辨影" }[a.move]
                }}再起势。御器时，起手或换招引式，破敌即可借力。</small
              >
              </details>
            </article>
            <button
              v-if="known.has(choice)"
              :data-prepare="choice"
              :disabled="!available || locked"
              @click="take"
            >
              {{
                selected === choice
                  ? "收起此式"
                  : selected
                    ? "改携「" + a.name + "」 · 换下「" + lessons[selected]!.name + "」"
                    : "携此式入战"
              }}
            </button>
          </div>
        </div>
      </template>
    </dialog>
  </Teleport>
</template>
<style scoped>
.action-bank .active-form {
  color: #95deca;
  font-size: 0.84em;
  letter-spacing: 0.035em;
}
.action-bank button.ink {
  padding: 0.32em 0.72em;
  color: #ffdc94;
  border: 1px solid #b7a46670;
  font-size: 0.89em;
  background: linear-gradient(100deg, #54422866, #102724);
  letter-spacing: 0.06em;
}
.action-bank button.ready,
.action-bank button.retry {
  background: linear-gradient(105deg, #62482088, #123932);
  border-color: #e3be75;
  color: #ffe6ad;
  font-size: 1em;
}
.ink span, .recipe span { display:block; color:#c6e8da; font-size:.9em; }
.recipe .beat { color: #a2e9da; }
summary { cursor:pointer; color:#ffda91; padding:.45em 0; }
summary:focus-visible, .ink-book button:focus-visible { outline:2px solid #f4cf80; outline-offset:-2px; }
.ink-book {
  color: #f9ebcc;
  background: linear-gradient(120deg, #173533, #0a1b1e);
  border: 1px solid #a69868;
  border-radius: 6px;
  width: min(820px, 92vw);
  padding: 1.3em;
  font: clamp(14px, 1.12vw, 18px)/1.55 system-ui;
  box-shadow: 0 12px 64px #000a;
}
.ink-book::backdrop {
  background: #020c10bb;
}
header,
.tabs,
.link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5em;
}
header {
  padding-bottom: 0.8em;
  border-bottom: 1px solid #ddc07a55;
}
header strong,
h2,
b,
h3 {
  color: #ffda91;
  font-family: serif;
}
header strong {
  font-size: 1.35em;
}
header span,
small {
  color: #b6ccc0;
  font-size: 0.87em;
}
.spread {
  display: grid;
  grid-template-columns: 38% 1fr;
  gap: 1.35em;
  height: min(33em, 70vh);
  padding-top: 1em;
}
section,
.detail {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}
.detail article {flex:1}
.contest select {max-width:100%}
.contest {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2em 0.5em;
  align-items: center;
  padding: 0 0 0.55em;
  color: #ffda91;
  font-size: 0.92em;
}
.contest button {
  width: 100%;
  padding: 0.18em;
  color: #b2e4d3;
}
.ink-book button,
select,
input {
  font: inherit;
  padding: 0.4em 0.65em;
  background: #0b2525;
  border: 1px solid #a699674d;
  color: inherit;
  border-radius: 4px;
}
.tabs button {
  flex: 1;
}
.ink-book button:hover,
.ink-book [aria-current="true"],
.ink-book [aria-pressed="true"] {
  background: #415043;
  color: #ffe4aa;
  border-color: #c7ac6c;
}
input {
  margin: 0.45em 0;
  width: 100%;
}
nav,
article {
  overflow: auto;
  scrollbar-color: #92815d transparent;
  padding-right: 0.4em;
}
nav button,
.link {
  display: block;
  width: 100%;
  text-align: left;
  margin-bottom: 0.3em;
}
nav small {
  float: right;
  font-size: 0.8em;
}
h2,
h3,
p {
  margin: 0.38em 0 0.66em;
}
.affinity,
.risk {
  display: block;
  color: #e3bf89;
  margin: 0.35em 0;
}
.affinity {
  color: #a8d8d2;
}
.recipe {
  border-left: 2px solid #bdac78;
  background: #0c2628;
  padding: 0.45em 0.65em;
  margin-bottom: 0.65em;
  font-size: 0.9em;
}
.recipe strong {
  display: block;
  color: #ffe29b;
}
.recipe span {
  color: #b7d6d0;
}
article > small {
  display: block;
}
h2 {
  font-size: 1.7em;
  letter-spacing: 0.13em;
}
h3 {
  font-size: 1.07em;
  margin-top: 0.85em;
}
.ink-book [data-prepare] {
  color: #2a2314;
  margin-top: 0.45em;
  background: #ecc47e;
  border: 1px solid #fae2b0;
  width: 100%;
  font-weight: bold;
}
.ink-book [data-prepare]:hover {
  background: #ffe5ae;
}
@media (max-width: 650px) {
  .ink-book {padding:.65em; width:96vw; max-height:90dvh}
  header span {display:none}
  .spread {grid-template-columns:1fr; grid-template-rows: 48% 1fr; height:72dvh; gap:.7em}
  section {overflow:auto}
  .contest {padding:0}
  .ink-book :is(select,input,button) {padding:.25em .45em; font-size:14px}
  .contest select {max-width:45%}
  .contest small {font-size:12px}
  .tabs {margin-top:.2em}
  input {margin:.25em 0}
  .contest button {width:auto}
  nav {min-height:4.5em}
  h2 {font-size:1.25em}
}
</style>
