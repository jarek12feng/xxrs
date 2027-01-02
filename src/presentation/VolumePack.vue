<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { State } from "../world";
import HeroPortrait from "./HeroPortrait.vue";
import CarriedTools from "../second-volume/CarriedTools.vue";
import VolumeAtlas from "../wayfaring/VolumeAtlas.vue";
import { controlDescription } from "../equipment/control";
import { wallet } from "../economy/holdings";
import { schoolTitle } from "../household/school";
import {
  formatLifeMonths,
  realmStageLabel,
  remainingLifeMonths,
} from "../progression";
import { foundationPower } from "../foundation-journey/power";
import { origins } from "../origin";
import { aptitudes } from "../chapter";
import { readiness } from "../combat/game";
import { techniques } from "../techniques/catalog";
import { lessons } from "../insights/lessons";
import { sites } from "../wayfaring/volume-atlas";

const tabs = { c: "人物属性", k: "功法", e: "装备", b: "行囊", j: "旧事" };
type Tab = keyof typeof tabs;
const props = defineProps<{
  game: State;
  disabled: boolean;
  options: readonly {
    id: string;
    text: string;
    hint?: string;
    blocked?: string;
    months?: number;
    side?: boolean;
    section?: string;
    quoteOnly?: boolean;
  }[];
}>();
const opened = defineModel<boolean>({ required: true });
const emit = defineEmits<{ pause: []; go: [id: string] }>();
const tab = ref<Tab>("b");
const sheet = ref<HTMLDialogElement>();
const body = ref<HTMLElement>();
const j = computed(() => props.game.journey);
const volume = computed(() => props.game.qiJourney.volume!);
const stats = computed(() =>
  props.game.realm === 1
    ? foundationPower(props.game)
    : readiness(props.game, props.game.realm ? undefined : 1),
);
const cultivation = computed(
  () =>
    props.game.high?.power ??
    (props.game.realm === 1
      ? props.game.foundationJourney.cultivation
      : props.game.qi),
);
const history = computed(() =>
  Object.entries(volume.value.trail ?? {})
    .map(([key, month]) => ({ label: sites[key as keyof typeof sites], month }))
    .sort((a, b) => b.month - a.month),
);
const skills = {
  blade: "反击更重，若一剑未决，自己也要多承一分力。",
  spring: "守住来招后，可耗灵草回气。",
  breath: "辨影卸力，炼气时做工也能积攒修为。",
  guard: "守势护体，抢攻后可接叠罡护体。",
  herb: "辨影后可耗草使出引香截脉。",
  lantern: "辨影伤敌更重，守势后可接照夜分影。",
};
const actions = computed(() => {
  const v = volume.value;
  if (v.scene === "duel" || props.game.second?.duel || props.game.high?.duel)
    return [];
  return props.options.filter((a) => {
    if (a.quoteOnly) return false;
    if (a.id === "gear" && v.scene === "home")
      return tab.value !== "c" && tab.value !== "j";
    if (tab.value === "k")
      return (
        /^(main-|support-)/.test(a.id) ||
        (v.scene === "gear" &&
          ["herb", "guard", "lantern", "teach"].includes(a.id)) ||
        (v.scene === "home" && a.id === "learn") ||
        (a.side && a.id === "train")
      );
    if (tab.value === "e")
      return (
        /^(gear.+|bond-|pact-|relic-)/.test(a.id) ||
        (v.scene === "gear" &&
          ["sword", "vial", "castBell", "repair", "wrap"].includes(a.id))
      );
    return false;
  });
});
function show(key: Tab) {
  if (props.disabled) return;
  tab.value = key;
  opened.value = true;
}
watch(
  [opened, tab],
  ([open]) => {
    if (!open) {
      sheet.value?.close();
      tab.value = "b";
      return;
    }
    if (!sheet.value?.open) {
      emit("pause");
      sheet.value?.showModal();
    }
    body.value?.scrollTo?.(0, 0);
    sheet.value
      ?.querySelector<HTMLButtonElement>("nav [aria-pressed=true]")
      ?.focus();
  },
  { flush: "post" },
);
function go(id: string) {
  if (props.disabled) return;
  opened.value = false;
  emit("go", id);
}
function key(e: KeyboardEvent) {
  if (
    e.repeat ||
    e.isComposing ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    props.disabled ||
    (e.target instanceof Element &&
      e.target.closest("input,textarea,select,[contenteditable=true]")) ||
    (!opened.value && document.querySelector("dialog[open],[role=dialog]"))
  )
    return;
  const k = e.key.toLowerCase() as Tab;
  if (!Object.hasOwn(tabs, k)) return;
  e.preventDefault();
  e.stopPropagation();
  if (opened.value && tab.value === k) opened.value = false;
  else show(k);
}
onMounted(() => window.addEventListener("keydown", key, true));
onBeforeUnmount(() => window.removeEventListener("keydown", key, true));
</script>
<template>
  <button
    class="volume-profile"
    aria-label="人物属性"
    title="人物属性（C）"
    aria-keyshortcuts="C"
    :disabled="disabled"
    @click="show('c')"
  >
    <HeroPortrait
      :gender="game.social.gender"
      :realm="game.realm"
      :age="game.age"
    />
    <b>{{ game.name }}</b
    ><small>{{ Math.floor(game.age / 12) }}岁 · 属性</small>
  </button>
  <slot />
  <div class="pack-links">
    <button
      v-for="k in ['k', 'e', 'b', 'j'] as const"
      :key="k"
      :disabled="disabled"
      :aria-keyshortcuts="k.toUpperCase()"
      :title="tabs[k] + '（' + k.toUpperCase() + '）'"
      @click="show(k)"
    >
      {{ tabs[k] }}
    </button>
  </div>
  <Teleport to="body">
    <dialog
      class="volume-pack"
      ref="sheet"
      aria-label="人物与行囊"
      @keydown.stop
      @keydown.esc.prevent="opened = false"
      @cancel.prevent="opened = false"
    >
      <nav>
        <button
          v-for="(name, k) in tabs"
          :key="k"
          :aria-pressed="tab === k"
          @click="show(k)"
        >
          {{ name }} <small>{{ k.toUpperCase() }}</small>
        </button>
        <button aria-label="收起" @click="opened = false">收起</button>
      </nav>
      <section v-if="opened" :key="tab" ref="body" :aria-label="tabs[tab]">
        <template v-if="tab === 'c'">
          <div class="identity">
            <HeroPortrait
              :gender="game.social.gender"
              :realm="game.realm"
              :age="game.age"
            />
            <div>
              <h2>{{ game.name }}　{{ realmStageLabel(game) }}</h2>
              {{ schoolTitle(game) }} · {{ formatLifeMonths(game.age) }}　余寿
              {{ formatLifeMonths(remainingLifeMonths(game)) }}
            </div>
          </div>
          <h3>修行与资质</h3>
          <p>
            {{ aptitudes[game.aptitude].name }} ·
            {{ origins[game.path].name }}　修为 {{ cultivation
            }}<template v-if="j.branch !== 'none'"
              >　宗门贡献 {{ j.contribution }}</template
            >
          </p>
          <dl>
            <div
              v-for="(n, label) in {
                根骨: game.root,
                悟性: game.wisdom,
                神识: game.sense,
                心得: game.study,
                根基: game.foundation,
                剑意: game.mastery,
                伤势: game.injury,
              }"
              :key="label"
            >
              <dt>{{ label }}</dt>
              <dd>{{ n }}</dd>
            </div>
          </dl>
          <h3>交锋</h3>
          <p>
            起手气势 {{ stats.hp }}　破敌 {{ stats.damage }}　护体
            {{ stats.armor }}
          </p>
          <p>{{ controlDescription(game) }}</p>
        </template>
        <template v-else-if="tab === 'k'">
          <h2>功法</h2>
          <p v-if="!j.main">尚未选定主修。</p>
          <article v-for="id in j.known" :key="id">
            <strong
              >{{
                id === j.main ? "主修" : id === j.support ? "辅修" : "已学"
              }}
              · {{ techniques[id].name }}</strong
            >
            <small v-if="game.growth.training[id]"
              >　研修 {{ game.growth.training[id] }} 层</small
            >
            <p>{{ skills[id] }}</p>
          </article>
          <p v-if="volume.mantra">携式 · {{ lessons[volume.mantra]?.name }}</p>
          <slot name="arts" />
        </template>
        <template v-else-if="tab === 'e'">
          <h2>装备</h2>
          <p>{{ controlDescription(game) }}</p>
          <CarriedTools :game="game" />
          <slot name="equipment" />
          <p v-if="!game.realm && !j.equipped && !game.qiJourney.gates">
            过淬脉泉后，可到坊市找裴铸问铸器的事。
          </p>
        </template>
        <template v-else-if="tab === 'b'">
          <h2>行囊</h2>
          <p class="funds">
            灵石 {{ wallet(game) }}　灵草 {{ game.herbs }}　筑基丹
            {{ game.pills }}
          </p>
          <slot name="bag" />
        </template>
        <template v-else>
          <h2>旧事</h2>
          <p v-if="j.main">
            {{ schoolTitle(game) }} · 主修　{{ techniques[j.main].name }}
          </p>
          <p v-if="game.realm">
            筑基 ·
            {{
              game.wayfaring.swordFlight === "learned"
                ? "学会御剑远行"
                : "道基初成"
            }}
          </p>
          <p v-if="game.realm >= 2">结丹 · 金丹初成</p>
          <p v-if="game.realm >= 3">元婴 · 分念千里</p>
          <slot name="events" />
          <details v-if="history.length">
            <summary>初至各地的行迹</summary>
            <p v-for="entry in history" :key="entry.label">
              第 {{ entry.month }} 月　{{ entry.label }}
            </p>
          </details>
          <VolumeAtlas :game="game" :options="options" @go="go" />
        </template>
        <p
          v-if="
            (tab === 'e' || tab === 'k') &&
            !actions.length &&
            j.main &&
            volume.scene !== 'gear'
          "
        >
          {{
            game.realm
              ? "可在歇脚整备时查看能更换的行装。"
              : "回洞府后可去坊市整备，换用已学的辅修、御使辅器。"
          }}
        </p>
        <button
          class="pack-action"
          v-for="a in actions"
          :key="a.id"
          :disabled="disabled || !!a.blocked"
          @click="go(a.id)"
        >
          {{ a.text }}
          <small
            >{{ a.months && game.realm ? a.months + " 月 · " : "" }}{{ a.hint }}
            {{ a.blocked }}</small
          >
        </button>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped>
.volume-profile {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  column-gap: 0.55em;
  line-height: 1.25 !important;
  text-align: left;
  padding: 0.2em 0.55em !important;
}
.volume-profile .hero-portrait {
  grid-row: span 2;
  width: 2.6em;
  border-radius: 50%;
}
.volume-profile b,
.volume-pack strong,
.volume-pack h2,
.volume-pack h3,
.funds {
  color: #ffe3a8;
}
.volume-profile small,
.volume-pack small {
  color: #c9dccc;
}
.pack-links,
nav,
.identity {
  display: flex;
  gap: 0.45em;
  align-items: center;
}
.volume-profile,
.pack-links button,
.volume-pack button {
  border: 1px solid #b99f6877;
  background: #123632;
  color: #fff2da;
  cursor: pointer;
  font: inherit;
  padding: 0.32em 0.68em;
  border-radius: 4px;
}
.volume-pack {
  width: min(46em, 94vw);
  max-height: 88vh;
  padding: 0;
  margin: auto;
  border: 1px solid #c6a268;
  background: #0d2524;
  color: #faefda;
  font:
    clamp(16px, 1.15vw, 22px)/1.65 "SimSun",
    serif;
  box-shadow: 0 10px 42px #0008;
}
.volume-pack::backdrop {
  background: #021413bb;
}
nav {
  background: #112f2c;
  border-bottom: 1px solid #b99f6855;
  padding: 0.8em 1.3em;
  flex-wrap: wrap;
}
nav button:last-child {
  margin-left: auto;
}
.volume-profile:enabled:hover,
.volume-pack button[aria-pressed="true"],
.volume-pack button:enabled:hover,
.pack-links button:enabled:hover {
  color: #ffe5ae;
  background: #4b3e24;
  border-color: #f8d999;
}
.volume-profile:focus-visible,
.volume-pack button:focus-visible,
.pack-links button:focus-visible {
  outline: 2px solid #ffdb89;
  outline-offset: 2px;
}
.volume-pack button:disabled,
.pack-links button:disabled {
  opacity: 0.65;
  cursor: default;
}
.volume-pack section {
  max-height: 66vh;
  padding: 1em 1.6em;
  overflow: auto;
}
.identity {
  gap: 1em;
}
.identity .hero-portrait {
  width: 4em;
  border-radius: 50%;
}
h2,
h3,
p,
article {
  margin: 0.45em 0;
}
h2 {
  font-size: 1.35em;
}
h3 {
  font-size: 1.1em;
}
article,
details {
  border-top: 1px solid #bbac7655;
  padding: 0.6em 0;
}
summary {
  color: #ffdf9c;
  cursor: pointer;
}
dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(8em, 1fr));
  gap: 0.5em;
  margin: 0.6em 0;
}
dl div,
.pack-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5em;
  background: #193734;
  padding: 0.35em 0.7em;
}
dd {
  color: #ffdd91;
  margin: 0;
}
.pack-action {
  width: 100%;
  margin: 0.45em 0;
  text-align: left;
}
@media (max-width: 760px) {
  nav small {
    display: none;
  }
  nav {
    padding: 0.5em;
    gap: 0.25em;
  }
  nav button {
    padding: 0.25em 0.4em !important;
  }
}
</style>
