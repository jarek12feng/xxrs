<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { auctionMapInfo } from "./map";
const props = defineProps<{ game: State; place: string; months?: number; compact?: boolean }>();
const info = computed(() =>
  auctionMapInfo(props.game, props.place, props.months),
);
</script>
<template>
  <component :is="compact ? 'details' : 'section'"
    v-if="info"
    class="auction-destination"
    aria-label="当地拍卖与赴会行程"
  >
    <summary v-if="compact">{{ info.name }} · 会期</summary>
    <h4 v-else>{{ info.name }}</h4>
    <p>{{ info.cadence }}</p>
    <p>{{ info.timing }}</p>
    <p v-if="info.arrival || info.arrivalOpportunity" role="status">{{ info.arrivalOpportunity || info.arrival }}</p>
    <p v-if="info.admission">{{ info.admission }}</p>
    <details><summary>如何进入会场</summary><p>
      {{
        info.here ? "已到当地，可回现场进入拍卖行。" : info.directions
      }}
      厅内走动不另扣年月。
    </p></details>
  </component>
</template>
<style scoped>
.auction-destination {
  padding: 12px;
  border: 1px solid #9b845c;
  background: #163029;
  color: #eee2c9;
  margin: 12px 0;
}
.auction-destination:is(details) { padding:4px 0; border:0; background:transparent; }
.auction-destination summary { cursor:pointer; }
.auction-destination h4 {
  margin: 0 0 8px;
}
.auction-destination p {
  margin: 6px 0;
  line-height: 1.6;
}
</style>
