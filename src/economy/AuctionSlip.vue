<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import type { State } from "../world";
import { invitation } from "./consignments/notices";
import { consignments } from "./consignments/orders";
import { cash } from "./holdings";
import { wage } from "./livelihood";

type Option = { id: string; hint: string; blocked: string; months: number };
const props = defineProps<{
  game: State;
  options: Option[];
  market?: boolean;
  locked: boolean;
}>();
const emit = defineEmits<{ browse: [id: string]; take: [id: string] }>();
const slip = ref<HTMLDetailsElement>();
const confirming = ref("");
const option = (id: string) => props.options.find((a) => a.id === id);
const bidPrice = (n: number) => (props.game.realm < 2 ? n + "石" : cash(n));
const page = computed(() => invitation(props.game));
const lots = computed(() =>
  consignments(props.game).map((row) => ({
    ...row,
    bid: option("consign-" + row.id),
  })),
);
const rows = computed(() => page.value?.items ?? []);
const next = computed(() =>
  rows.value.find((row) => row.id !== "copper" && !row.owner),
);
const atSale = computed(() => props.game.high?.scene === "auction");
const wish = computed(() => props.game.qiJourney.volume?.fair?.wish);
const fairRoute = computed(() =>
  props.game.realm === 0 && props.game.qiJourney.gates === 1 &&
  props.game.qiJourney.volume?.scene === "home" && option("gear"),
);
const sought = computed(
  () =>
    lots.value.find((r) => r.id === wish.value) ??
    rows.value.find((r) => !r.owner && r.id === wish.value),
);
const reminder = computed(() => {
  const item = sought.value;
  if (!item) return "";
  if ("bid" in item) {
    if (!item.bid) return fairRoute.value && item.blocked ? item.blocked : page.value?.when;
    return (
      item.blocked ||
      (item.months ? "已开拍 · 需" + item.months + "月" : "已开拍") +
        " · " +
        bidPrice(item.price)
    );
  }
  const action = item.action && option(item.action);
  if (action)
    return (
      action.blocked ||
      (item.action === "dose" ? "去探问筑基丹" : "已轮到此物") +
        " · " +
        page.value?.when
    );
  if (atSale.value && next.value)
    return "先看" + next.value.name + "，入席争铜骨前收槌";
  return page.value?.when;
});
const headline = computed(() => {
  if (sought.value) return "心愿 · " + sought.value.name;
  const title = page.value?.title;
  return title + (lots.value.length ? " · " + lots.value[0]!.name : "");
});
watch(
  [() => props.game.qiJourney.volume?.step, () => props.game.qiJourney.volume?.scene],
  async ([, scene], [, previous]) => {
    confirming.value = "";
    if (!slip.value) return;
    if (previous === "home" && scene === "gear" && slip.value.open) {
      await nextTick();
      slip.value?.querySelector("summary")?.focus();
    } else slip.value.open = false;
  },
);
function close() {
  if (!slip.value) return;
  confirming.value = "";
  slip.value.open = false;
  slip.value.querySelector("summary")?.focus();
}
function take(id: string) {
  close();
  emit("take", id);
}
async function confirm(id: string) {
  const previous = confirming.value;
  confirming.value = id;
  await nextTick();
  const selector = id
    ? "[data-confirm-order]"
    : '[data-order="' + previous + '"]';
  slip.value?.querySelector<HTMLButtonElement>(selector)?.focus();
}
const funding = computed(() => {
  const s = props.game;
  const remaining = (s.estate?.auction ?? s.month + 6) - s.month;
  const need = Math.ceil((2400 - s.stones) / wage(s).amount);
  return need > remaining
    ? "只靠委托已赶不及，可看集市或让槌。"
    : "去整备与营生接活，需" + need + "个月。";
});
</script>

<template>
  <div
    v-if="page && (lots.length || rows.length)"
    class="auction-slip"
    :class="{ marked: sought }"
  >
    <details
      ref="slip"
      @keydown.esc.stop.prevent="close"
      @toggle="!slip?.open && (confirming = '')"
    >
      <summary>
        {{ headline }}<small v-if="sought">{{ reminder }}</small>
      </summary>
      <p v-if="!reminder?.includes(page.when)">{{ page.when }}</p>
      <template v-if="lots.length">
        <button v-if="fairRoute" data-go-fair :disabled="locked || !!fairRoute.blocked" @click="emit('take', 'gear')">
          去坊市看拍品 · 不耗年月
        </button>
        <p>客商寄拍 · 每人限取一件</p>
        <section
          v-for="row in lots"
          :key="row.id"
          :class="{ chosen: row.id === wish }"
        >
          <strong>{{ row.name }}</strong>
          <button
            class="follow"
            :data-wish="row.id"
            :aria-pressed="wish === row.id"
            :disabled="locked"
            @click="take('wish-' + (wish === row.id ? 'off' : row.id))"
          >
            {{ wish === row.id ? "取消留意" : sought ? "改为留意" : "留意" }}
          </button>
          <small>{{ row.use }}{{ row.fit }}</small>
          <small
            >{{ row.months ? row.months + "月 · " : ""
            }}{{ row.bid?.hint || row.quote }}</small
          >
          <small v-if="row.blocked" class="reason">{{ row.blocked }}</small>
          <template v-else-if="row.bid">
            <template v-if="confirming === row.id">
              <small
                >得手后，另一件寄拍便让给旁人。{{
                  row.months === 6 && atSale
                    ? "届时正逢末月，不能再接委托。"
                    : ""
                }}</small
              >
              <button
                data-confirm-order
                :disabled="locked"
                @click="take(row.bid.id)"
              >
                落槌 · {{ bidPrice(row.price) }}
              </button>
              <button :disabled="locked" @click="confirm('')">再想想</button>
            </template>
            <button
              v-else
              :data-order="row.id"
              :disabled="locked"
              @click="confirm(row.id)"
            >
              举牌 · {{ row.name }}
            </button>
          </template>
        </section>
      </template>
      <p v-if="game.realm === 2">
        小拍九中品起。前三匣只藏一道雷篆，渡劫可借雷还击。神识三十六或留有逆符，能辨三匣。
      </p>
      <section
        v-for="row in rows"
        :key="row.id"
        :class="{ chosen: row.id === wish }"
      >
        <strong>{{ row.name }}</strong> {{ row.owner }}
        <button
          v-if="!row.owner"
          :data-wish="row.id"
          class="follow"
          :disabled="locked"
          :aria-pressed="wish === row.id"
          @click="take('wish-' + (wish === row.id ? 'off' : row.id))"
        >
          {{ wish === row.id ? "取消留意" : sought ? "改为留意" : "留意" }}
        </button>
        <small>{{ row.note }}</small>
      </section>
      <button @click="close">收起拍帖</button>
    </details>
    <button
      v-if="atSale && next && !market && next.action"
      type="button"
      data-auction
      :disabled="locked"
      @click="$emit('browse', next.action)"
    >
      看小拍 · {{ next.name }}
      <span>{{ next.note }}</span>
    </button>
    <small v-if="atSale && !market && game.stones < 2400">
      离铜骨首价还差{{ cash(2400 - game.stones) }}。{{ funding }}
    </small>
  </div>
</template>

<style scoped>
.auction-slip {
  color: #f1dcaf;
  font-size: 0.95em;
  line-height: 1.5;
}
.auction-slip summary {
  cursor: pointer;
  padding: 0.42em 0.5em;
  color: #ffdb91;
  border-block: 1px solid #c5a76770;
}
.auction-slip summary:focus-visible {
  outline: 2px solid #ffe4ad;
}
.auction-slip p {
  margin: 0.5em 0.35em;
}
.auction-slip section {
  padding: 0.55em 0.4em;
  border-top: 1px solid #c5a76758;
}
.auction-slip section.chosen,
.auction-slip.marked summary {
  background: #56432277;
}
.auction-slip button {
  padding: 0.25em 0.5em;
  font: inherit;
  color: #f7dfab;
  background: #183932;
  border: 1px solid #927c55;
  border-radius: 3px;
  cursor: pointer;
}
.auction-slip button:disabled {
  opacity: 0.6;
}
.auction-slip button:focus-visible {
  outline: 2px solid #ffe4ad;
}
.auction-slip button.follow {
  float: right;
  font-size: 0.88em;
  padding: 0.1em 0.4em;
}
.auction-slip section strong {
  line-height: 1.8;
}
.auction-slip small.reason {
  color: #efbf99;
}
.auction-slip strong {
  color: #ffda91;
}
.auction-slip small {
  display: block;
  color: #c8dfd2;
  line-height: 1.45;
  letter-spacing: normal;
  margin: 0.1em 0 0.5em;
}
.auction-slip button[data-auction] {
  width: 100%;
  margin-top: 0.5em;
  padding: 0.55em 0.7em;
  border: 1px solid #cca965;
  border-radius: 4px;
  color: #ffe4a8;
  background: #233e38;
  font: inherit;
  text-align: left;
  font-weight: 700;
  cursor: pointer;
}
.auction-slip button[data-auction] span {
  display: block;
  margin-top: 0.2em;
  font-weight: 400;
  font-size: 0.91em;
  color: #e3ecdb;
}
.auction-slip button[data-auction]:is(:hover, :focus-visible) {
  background: #31554c;
  outline: 2px solid #ffdf9a;
}
</style>
