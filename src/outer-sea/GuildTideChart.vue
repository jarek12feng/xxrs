<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { formatLifeMonths } from "../progression";
import { seaQuote } from "./rules";

const props = defineProps<{ game: State; busy: boolean }>();
defineEmits<{ read: []; sail: [] }>();

const learned = computed(() => !!props.game.outerSea.guildChart);
const completed = computed(() => props.game.outerSea.cleared === 2);
const read = computed(() => seaQuote(props.game, { kind: "readGuildChart" }));
const direct = computed(() => seaQuote(props.game, { kind: "guildToRuins" }));
</script>

<template>
  <div class="guild-chart">
    <template v-if="!learned">
      <p>潮尺下压着一张商船旧图。两刻水纹夹着外礁的水口，另一端接上古渡东侧露出水面的石槽。</p>
      <button type="button" :disabled="busy || !!read.error" @click="$emit('read')">对照潮尺，记下两条近路</button>
      <small v-if="read.error">{{ read.error }}</small>
      <p v-if="!completed" class="chart-detail">备妥避潮行装后，从会馆能直接登船赴遗迹，从古渡走石槽可少候一月。</p>
    </template>
    <template v-else>
      <p role="status">潮图已抄入行囊。{{ completed ? "图上标着古渡东侧的石槽和会馆外礁的水口。" : "古渡东侧的石槽，可少候一月。" }}</p>
      <template v-if="!completed">
        <button type="button" :disabled="busy || !!direct.error" @click="$emit('sail')">循外礁直航退潮遗迹</button>
        <small v-if="direct.error">{{ direct.error }}</small>
        <p v-else class="chart-detail">行舟{{ formatLifeMonths(direct.months) }}，在外府石台登岸。</p>
      </template>
    </template>
    <p v-if="completed" class="chart-detail">外府和内府都已走通。</p>
  </div>
</template>

<style scoped>
.guild-chart { display: grid; gap: 4px; }
.guild-chart p { margin: 0 0 8px; }
.guild-chart small { color: #eeddb8; }
.guild-chart .chart-detail { color: #ecdcbf; }
</style>
