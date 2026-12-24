<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../world";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import WalkingActor from "../scene2d/WalkingActor.vue";
import { heroArt } from "../presentation/art";
import ItemArt from "../presentation/ItemArt.vue";
import WoodenArrow from "../presentation/WoodenArrow.vue";
import { tideRubbing } from "./rubbing";
import StoneCasket from "./StoneCasket.vue";
import {
  itemGrowthQuote,
  cachePreview,
  cachePhases,
  type ItemGrowthAction,
} from "./rules";
import { storageProfile } from "./state";
import { cacheCues, cacheInscription } from "./cache-cues";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const selected = ref(props.game.itemGrowth.trial ? "cache" : "");
const p = computed(() => props.game.itemGrowth),
  storage = computed(() => storageProfile(p.value));
const reforge = computed(() =>
  itemGrowthQuote(props.game, { kind: "reforge", relic: "sword" }),
);
const remaining = computed(() => 2 - p.value.collected);
const hint = computed(() => {
  if (!p.value.discovered) return "石匣盖上刻着一行字，两块青纹石压在匣旁。";
  if (!remaining.value) return "匣旁只剩两道湿痕，匣盖上的刻字依然清晰。";
  return remaining.value === 1
    ? "石匣旁还压着一块器髓，青纹从石缝里透出来。"
    : "石匣旁的两块器髓浸在浅水里，石面透出细细的青纹。";
});
const rubbing = computed(() => tideRubbing(props.game));
const revealed = ref(false);
const showReceipt = ref(false);
watch(p, (current, previous) => {
  revealed.value = !!previous.trial && !previous.ring && current.ring === 1;
  if (current.last !== previous.last) showReceipt.value = previous.discovered;
});
const rows = computed(() => {
  const list: { label: string; action: ItemGrowthAction; effect?: string; forecast?: string }[] =
    [];
  if (p.value.trial) {
    for (const [move, label] of [
      ["observe", "辨读外环"],
      ["brace", "托住阵脚"],
      ["reach", "探入取戒"],
    ] as const) {
      const v = cachePreview(props.game, move)!;
      list.push({
        label,
        action: { kind: "move", move },
        effect: !v.stability || (p.value.trial.turn === 2 && p.value.trial.progress + v.progress < 6)
          ? "此举会伤退"
          : undefined,
        forecast: `解禁 +${v.progress}，余稳定度 ${v.stability}`,
      });
    }
    list.push({
      label: "收念撤回",
      action: { kind: "withdraw" },
      effect: "不新增伤势；准备投入不退，之后可重试",
    });
  } else if (selected.value === "cache" && !p.value.discovered) {
    list.push({ label: "辨读匣盖刻字", action: { kind: "inspect" } });
  } else if (selected.value === "cache" && !p.value.ring) {
    if (rubbing.value?.complete) list.push({
      label: rubbing.value.label,
      action: { kind: "enter", preparation: "rubbing" },
      effect: "起始稳定度 7（通常 6）· 不耗玄铁料，不限神识",
    });
    list.push(
      {
        label: "以神识定阵",
        action: { kind: "enter", preparation: "sense" },
        effect: "需有效神识12",
      },
      {
        label: "以玄铁稳阵",
        action: { kind: "enter", preparation: "iron" },
        effect: "消耗玄铁料1，无神识门槛",
      },
    );
  } else if (selected.value === "ore" && p.value.discovered && remaining.value > 0) {
    list.push(
      {
        label: "将一块器髓收入容器",
        action: { kind: "collect", method: "carry" },
        effect: "占大件载荷2",
      },
      {
        label: "请渡工分匣封装一块",
        action: { kind: "collect", method: "pack" },
        effect: "不占大件载荷，仍可用于重铸",
      },
    );
  }
  return list.map((row) => ({
    ...row,
    quote: itemGrowthQuote(props.game, row.action),
  }));
});
function act(action: ItemGrowthAction) {
  if (!props.busy && !itemGrowthQuote(props.game, action).error)
    emit("act", { type: "itemGrowth", action });
}
function select(id: string) {
  if (id === "exit") return emit("close");
  revealed.value = false;
  selected.value = id;
  showReceipt.value = false;
  if (id === "cache" && !p.value.discovered) act({ kind: "inspect" });
}
import {useTraining} from "../scene2d/combat/training";
const training=useTraining();
</script>
<template>
  <NarrativeStage
    image="/art/foundation-journey/inheritance-room.webp"
    title="沉井侧室 · 前人遗物"
    stage-key="relic-cache"
    :goal="hint"
    :hotspots="
      p.trial
        ? []
        : [
            {
              id: 'cache',
              label: '查看石匣铭文',
              x: 47,
              y: 64,
            },
            {
              id: 'ore',
              label: remaining ? `沉纹器髓 · 余${remaining}块` : '器髓留下的凹痕',
              x: 70,
              y: 74,
            },
            { id: 'exit', label: '回沉井传承室', x: 13, y: 57 },
          ]
    "
    :active="selected"
    :battle="!!p.trial"
    activity-title="石匣解禁"
    @select="select"
    @close="selected = ''"
  >
    <template #prop-cache><StoneCasket :open="!!p.ring" /></template>
    <template #prop-ore>
      <span class="marrow-bed prop-art" aria-hidden="true">
        <i v-for="n in remaining" :key="n" class="marrow-piece"></i>
      </span>
    </template>
    <template #prop-exit><WoodenArrow signpost class="return-post" /></template>
    <template #world
      ><WalkingActor
        class="cache-player"
        :character="heroArt(game)"
        :label="game.name"
        :position="{ x: 28, y: 87 }"
        :moving="false"
        :frame="0"
        :facing="1"
      />
      <figure v-if="revealed && selected === 'cache'" class="ring-reveal" role="status">
        <ItemArt id="relic-ring" :size="88" />
        <figcaption>栖尘戒 · 外层已开</figcaption>
      </figure>
      <div v-if="p.trial" class="cache-progress" role="status">
        {{ cachePhases[p.trial.turn] }} · 第{{
          p.trial.turn + 1
        }}/3段<br />稳定度 {{ p.trial.stability }} · 解禁
        {{ p.trial.progress }}/6
      </div></template
    >
    <template v-if="p.trial || selected === 'cache' || selected === 'ore'">
      <img
        v-if="!p.trial && !p.ring && selected === 'cache'"
        class="cache-detail"
        src="/art/item-growth/sealed-cache.webp"
        alt="潮痕石匣内的暗银古戒"
      />
      <template v-if="p.trial">
        <p class="cache-tell">{{ cacheCues[p.trial.turn]?.tell }}</p>
        <p>三段内解开六重纹路。稳定度耗尽或未能解开都会伤退，伤势 +1。</p>
      </template>
      <p v-else-if="selected === 'ore' && !p.discovered">
        两块石料上都带着青纹，石匣盖上似乎刻着它们的来历。
      </p>
      <p v-else-if="selected === 'ore' && !remaining">两块器髓都已取走，浅水里只剩空凹痕。</p>
      <p v-else-if="selected === 'ore'">
        {{ storage.name }} · 大件载荷 {{ storage.used }} / {{ storage.capacity }}。每次取一块。
      </p>
      <p v-else>匣盖上刻着：「{{ cacheInscription }}」</p>
      <aside v-if="!p.trial && selected === 'cache' && rubbing?.complete && !p.ring" class="joined-page">
        <strong>青嶂半拓 · {{ rubbing.name }}</strong>
        <p>拓纸贴上匣盖，断口恰好接住下一行。「{{ rubbing.second }}」</p>
      </aside>
      <p v-if="!p.trial && selected === 'cache' && p.ring">
        <ItemArt
          id="relic-ring"
        />{{ p.ring === 1 ? "栖尘戒外层已开，能一次收下两块器髓。研修分念诀、有效神识18后，可在听松修复内层。" : "栖尘戒内外两层均已打开。" }}
      </p>
      <p v-else-if="!p.trial && selected === 'cache' && p.discovered">
        水留下的潮痕从外环一直绕进匣底，栖尘戒还嵌在内沿。戒的外层可容大件载荷4。
      </p>
      <p v-if="(p.trial || showReceipt) && p.last" class="cache-receipt" role="status">{{ p.last }}</p>
      <button
        v-for="row in rows"
        :key="JSON.stringify(row.action)"
        :disabled="busy || !!row.quote.error"
        @click="act(row.action)"
      >
        {{ row.label
        }}<small
          ><template v-if="row.quote.stones"
            >灵石{{ row.quote.stones }} · </template
          >{{ row.effect
          }}<template v-if="row.quote.months">
            · 准备{{ row.quote.months }}月</template
          ></small
        ><small v-if="row.quote.error">{{ row.quote.error }}</small>
      </button>
      <details v-if="!p.trial && selected === 'ore' && p.discovered && remaining">
        <summary>器髓能重铸什么？</summary>
        <p>二阶听松灵剑或归元灵瓶各需器髓一块、玄铁料{{ reforge.iron }}、灵石{{ reforge.stones }}、{{ reforge.months }}月，保留原精炼和器纹。井中器髓共两块，取尽便无。</p>
      </details>
      <details v-if="p.trial && training">
        <summary>本段推演</summary>
        <p v-for="row in rows.filter(row => row.forecast)" :key="row.label">{{ row.label }} · {{ row.forecast }}</p>
      </details>
      <button v-if="!p.trial" @click="emit('close')">回沉井传承室</button>
    </template>
    <template #notes
      ><p>
        {{ p.last || "这条侧室通向一份额外机缘；不会代替沉井主法与分念诀。" }}
      </p>
      <p>
        普通补给收纳照旧；大件载荷只计算未封装器髓。满载不能收取，可扩容、取戒或分匣封装。
      </p></template
    >
  </NarrativeStage>
</template>
<style scoped>
.joined-page { padding: .6rem .85rem; background:linear-gradient(105deg,#ddd1ae,#f2e7c9); color:#42311f; border-left:3px double #936d43; }
.joined-page p { margin:.25em 0 0; color:inherit; }
.ring-reveal {
  position:absolute; left:44%; bottom:40%; transform:translateX(-50%);
  margin:0; padding:1rem; display:grid; justify-items:center; gap:.3rem;
  pointer-events:none; color:#fff1bb; text-shadow:0 2px 3px #061711,0 0 6px #061711;
  background:radial-gradient(ellipse,#ffefaa70,transparent 70%);
  animation:surface-ring 1.35s ease-out both;
}
.ring-reveal::before {
  content:""; position:absolute; inset:6% 18% 21%;
  border:1px solid #ffe8a4aa; border-radius:50%; box-shadow:0 0 15px #ffc96b60;
}
@keyframes surface-ring {
  from { opacity:0; transform:translate(-50%,50%) scale(.5); }
  65% { opacity:1; transform:translate(-50%,-6%) scale(1.05); }
  to { transform:translate(-50%,0); }
}
@media (prefers-reduced-motion:reduce) { .ring-reveal { animation:none; } }
.return-post { transform: scaleX(-1); }
.marrow-bed {
  position: relative;
  display: block;
  width: clamp(62px, 8vw, 108px);
  aspect-ratio: 1.9;
  background: radial-gradient(ellipse at 26% 72%, #192a27 0%, #94a39888 14%, transparent 27%),
    radial-gradient(ellipse at 73% 57%, #192a27 0%, #94a39888 14%, transparent 28%);
}
.marrow-piece {
  position: absolute;
  width: 52%; height: 76%; left: 0; bottom: 15%;
  clip-path: polygon(0 67%, 19% 27%, 60% 2%, 79% 16%, 96% 58%, 82% 82%, 32% 99%, 9% 91%);
  background: linear-gradient(121deg, transparent 36%, #bbd4b3 38%, #7d9f8f 40%, transparent 44%),
    linear-gradient(149deg, transparent 48%, #91b3a6 49%, transparent 53%),
    conic-gradient(from -34deg at 38% 47%, #64847b, #acc0a8 22%, #526c60 24%, #283f3a 60%, #688579 62%, #47544e);
}
.marrow-piece:nth-child(2) { left: 48%; bottom: 25%; transform: rotate(18deg) scale(.91); }
.cache-player {
  height: clamp(260px, 32vh, 380px);
  width: calc(clamp(260px, 32vh, 380px) * 0.75);
}
button {
  display: block;
  width: 100%;
  text-align: left;
  margin: 10px 0;
}
small {
  display: block;
  line-height: 1.6;
}
.cache-detail {
  width: 100%;
  max-height: 180px;
  object-fit: cover;
  border-radius: 4px;
}
.cache-progress {
  position: absolute;
  left: 36%;
  top: 35%;
  padding: 20px;
  background: #102a25ed;
  color: #f7e8c7;
  border: 1px solid #b7a173;
  font-size: 20px;
  line-height: 1.8;
}
.cache-receipt {
  border-left: 2px solid #b7a173;
  padding-left: 12px;
}
</style>
