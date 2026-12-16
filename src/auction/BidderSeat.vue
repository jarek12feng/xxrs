<script setup lang="ts">
import { computed } from "vue";
import { formatStones } from "../economy";
import { bidderSeat } from "./bidder";
import type { flagOwner } from "../arena/escort-flag";
import type { Auction } from "./model";

const props = defineProps<{ auction: Auction; owner?: ReturnType<typeof flagOwner> }>();
const seat = computed(() => bidderSeat(props.auction, props.owner));
const price = computed(() => props.auction.lots[props.auction.index]?.price);
</script>

<template>
  <details v-if="seat" :key="auction.index" class="opposite-seat">
    <summary>
      <svg :key="price" class="tally" :class="{ raised:seat.raised }" viewBox="0 0 50 72" aria-hidden="true">
        <path d="M19 16Q19 0 25 4T30 16" fill="none" stroke="#cda76e" stroke-width="3"/>
        <path d="M8 19 15 12H35L42 19V59L35 66H15L8 59Z" fill="#663422" stroke="#dfb476" stroke-width="2"/>
        <path d="M12 21 17 16H33L38 21V57L33 62H17L12 57Z" fill="#8e4830" stroke="#deae6f"/>
        <circle cx="25" cy="21" r="3" fill="#352318" stroke="#f1c589"/>
        <text x="25" y="49" text-anchor="middle" fill="#ffe4ac" font-family="serif" font-size="21">{{ seat.seal }}</text>
      </svg>
      <span class="seat-name">对席 · {{ seat.name }}</span>
      <span class="bid-price">{{ seat.raised ? '现价 ' + formatStones(price) + '灵石' : '尚未有人出价' }}</span>
      <span class="gesture" aria-live="polite">{{ seat.action }}</span>
    </summary>
    <p>{{ seat.trade }} · {{ seat.name }}　{{ seat.words }}</p>
  </details>
</template>

<style scoped>
.opposite-seat { margin-block:6px; color:#f0e6cd; background:#071e1844; border-block:1px solid #c7aa6840; }
.opposite-seat summary { display:grid; grid-template-columns:42px auto 1fr auto; column-gap:6px; align-items:center; cursor:pointer; list-style:none; padding:3px 5px; }
.opposite-seat summary::after { content:'▸'; color:#e4c380; }
.opposite-seat[open] summary::after { content:'▾'; }
.tally { grid-area:1 / 1 / 3; width:40px; transform:rotate(-13deg); filter:drop-shadow(0 3px 3px #0007); }
.tally.raised { transform:translateY(-3px) rotate(4deg); }
.seat-name { color:#efcf8b; }
.bid-price { text-align:right; }
.gesture { grid-area:2 / 2 / 3 / -1; line-height:1.55; }
.opposite-seat p { margin:3px 8px 7px; }
@media (prefers-reduced-motion:no-preference) {
  .tally.raised { animation:raise-tally .54s ease-out; }
  @keyframes raise-tally {
    from { transform:translateY(8px) rotate(-24deg); }
    55% { transform:translateY(-9px) rotate(9deg); }
  }
}
</style>
