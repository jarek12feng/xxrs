<script setup lang="ts">
import { flagOwner } from "../arena/escort-flag";
import { lotMark } from "./lot-mark";
import { settledBidder } from "./bidder";
import BidderSeat from "./BidderSeat.vue";
import { marketEcho } from "../proof-chronicle/settlement";
import { formatStones, validStoneAmount } from "../economy";
import { computed, ref, watch } from "vue";
import type { State, Intent } from "../world";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import ItemArt from "../presentation/ItemArt.vue";
import WoodenArrow from "../presentation/WoodenArrow.vue";
import { goldenGoods, lotInfo, type Venue } from "./catalog";
import { auctionDeskSpeech, auctionRostrumSpeech } from "./dialogue";
import {
  auctionVenues,
  auctionQuote,
  auctionNotice,
  venueAuction,
  type AuctionAction,
} from "./index";
import { formatLifeMonths } from "../progression";
const props = defineProps<{ game: State; busy: boolean; venue: Venue }>();
const emit = defineEmits<{ act: [intent: Intent]; close: [] }>();
const active = ref(""),
  budget = ref(0);
const def = computed(() => auctionVenues[props.venue]);
const notice = computed(() => auctionNotice(props.game, props.venue));
const auction = computed(() => venueAuction(props.game, props.venue));
const selected = computed(() => !!auction.value && props.game.treasures.auction === auction.value);
const live = computed(
  () => selected.value && auction.value?.entered && !auction.value.closed,
);
const lot = computed(() =>
  auction.value && !auction.value.closed
    ? auction.value.lots[auction.value.index]
    : null,
);
const wonLots = computed(() => auction.value?.lots.filter(entry => entry.result === "won") ?? []);
const traces = computed(() => auction.value?.lots.map(entry => settledBidder(props.venue, entry)));
const totalPaid = computed(() => wonLots.value.reduce((sum, entry) => sum + entry.paid, 0));
const art = (item: string) =>
  Object.hasOwn(goldenGoods, item)
    ? goldenGoods[item as keyof typeof goldenGoods].art
    : item;
const reason = (a: AuctionAction) => auctionQuote(props.game, a).error;
const currentCatalog = computed(
  () => auction.value?.number === notice.value.number,
);
const pastSession = computed(() => !!auction.value && props.game.month >= auction.value.closes);
const catalogError = computed(() =>
  currentCatalog.value && selected.value
    ? ""
    : reason({ kind: "catalog", venue: props.venue }),
);
function openCatalog() {
  if (props.busy || catalogError.value) return;
  if (!currentCatalog.value || !selected.value)
    act({ kind: "catalog", venue: props.venue });
  active.value = "catalog";
}

function act(a: AuctionAction) {
  if (!props.busy && !reason(a)) emit("act", { type: "treasure", action: a });
}
watch(
  () => auction.value?.budget,
  (b) => (budget.value = b ?? 0),
  { immediate: true },
);
// Fractions of the original hall paintings. Align the cover crop on the
// platform itself so its centre stays at the same field percentage on resize.
const platforms = {
  market: { x: 45, y: 49, width: 25, height: 16, desk: 18, auctioneer: 67 },
  foundation: { x: 36, y: 57, width: 41, height: 23, desk: 15, auctioneer: 66 },
  golden: { x: 44, y: 56, width: 44, height: 20, desk: 15, auctioneer: 74 },
} as const;
const platform = computed(() => platforms[props.venue]);
const stewardX = computed(() => live.value ? platform.value.auctioneer : platform.value.desk);
const exhibit = computed(() => lot.value && (live.value || currentCatalog.value) ? lot.value : null);
const hint = computed(() => {
  if (live.value && lot.value) return `台上正拍${lotInfo(lot.value.item).name}，可先近看再决定是否叫价。`;
  if (pastSession.value) return `第 ${auction.value!.number} 届会期已过，管事处可问下届会期。`;
  if (auction.value?.closed) return "拍槌已经搁下，本届拍品的去向都记在台前的拍单上。";
  if (auction.value && !currentCatalog.value) return "这届已过入场时辰，管事处可问下届会期。";
  if (exhibit.value) return `首拍的${lotInfo(exhibit.value.item).name}已列在目录上，可到拍台前细看。`;
  return notice.value.announced ? "向管事领过本届目录，便可到拍台前看货。" : "拍台尚待陈货，管事在厅中候着来问会期的客人。";
});
const mark = computed(() => exhibit.value ? lotMark(props.game, exhibit.value.item) : "");
const rostrumLabel = computed(() => live.value && lot.value && auction.value
  ? `第 ${auction.value.index + 1} / ${auction.value.lots.length} 拍 · ${lotInfo(lot.value.item).name}`
  : auction.value?.closed ? (pastSession.value ? "拍台 · 旧拍单" : "拍台 · 本届去向") : "拍台 · 查看拍品");
const hotspots = computed(() => [
  {
    id: "desk", kind: "person" as const, actorControl: true,
    label: live.value ? "司拍 · 拍卖管事" : "拍卖管事", speaker: live.value ? "司拍" : "拍卖管事",
    speech: live.value ? auctionRostrumSpeech(props.venue, auction.value, props.game.month) : auctionDeskSpeech(props.venue, notice.value.announced, props.game.month >= notice.value.opens, currentCatalog.value && !auction.value?.closed),
    x: stewardX.value, y: 58, speechAnchor: { x: stewardX.value, y: props.venue === "market" ? 59 : 46 },
  },
  {
    id: "rostrum",
    speechFrom: "desk",
    speech: auctionRostrumSpeech(props.venue, auction.value, props.game.month),
    label: rostrumLabel.value,
    x: platform.value.x,
    y: platform.value.y,
  },
  {
    id: "catalog", label: "拍品陈列",
    x: platform.value.x + platform.value.width * 0.34,
    y: platform.value.y - platform.value.height * 0.2,
  },
  { id: "exit", label: "厅门", x: 86, y: 77 },
]);
</script>
<template>
  <section class="auction-world" :class="{ bidding: live && active === 'rostrum' }" :data-venue="venue" aria-label="拍卖会场">
    <NarrativeStage
      compact-inspector
      :style="{
        '--landscape-position': platform.x + '% ' + platform.y + '%',
        '--platform-width': `max(${platform.width}cqw, ${platform.width * 16 / 9}cqh)`,
        '--platform-height': `max(${platform.height}cqh, ${platform.height * 9 / 16}cqw)`,
      }"
      :image="def.image"
      :title="def.place + ' · ' + def.name"
      :goal="hint"
      :body="def.detail"
      :stage-key="'auction-' + venue"
      :hotspots="hotspots"
      :active="active"
      @select="active = $event"
      @close="active = ''"
    >
      <template #world="{ choose }">
        <button class="auction-steward" type="button" data-hotspot="desk"
          :aria-label="live ? '司拍 · 拍卖管事' : '拍卖管事'" :aria-pressed="active === 'desk'"
          :style="{left: stewardX + '%'}" @click="choose('desk')">
          <img src="/art/characters/market-steward.webp" alt="" /><span>{{ live ? '司拍' : '拍卖管事' }}</span>
        </button>
      </template>
      <template #prop-rostrum>
        <span class="painted-platform" aria-hidden="true">
          <ItemArt v-if="exhibit" :id="art(exhibit.item)" :size="52" />
        </span>
      </template>
      <template #prop-catalog><img class="auction-catalog" src="/art/items/manual-herb.webp" alt="" /></template>
      <template #prop-exit><WoodenArrow signpost /></template>
      <template v-if="active" #status
        ><span v-if="!live || active !== 'rostrum'"
          >灵石 {{ formatStones(game.stones) }} · 当前第 {{ game.month }} 月</span
        ></template
      >
      <template v-if="active === 'desk'">
        <button v-if="live" @click="active = 'rostrum'">查看台上拍品</button>
        <p>
          第 {{ notice.number }} 届可于第 {{ notice.opens }} 至 {{ notice.closes - 1 }} 月入场。
        </p>
        <div class="desk-actions">
          <button
            v-if="auction && selected && !auction.closed && game.month < auction.opens"
            :disabled="busy || !!reason({ kind: 'wait' })"
            @click="act({ kind: 'wait' })"
          >
            在当地候会 · {{ formatLifeMonths(auction.opens - game.month) }}
          </button>
          <button :disabled="busy || !!catalogError" @click="openCatalog">
            {{ auction?.number === notice.number ? "展开本届目录" : "向管事领取目录" }}
          </button>
        </div>
        <p v-if="catalogError">{{ catalogError }}</p>
        <p v-if="auction && selected && !auction.closed && game.month < auction.opens && reason({ kind: 'wait' })">{{ reason({ kind: 'wait' }) }}</p>
        <p v-if="auction && game.month < auction.opens">
          候会消耗寿元，遇事或寿尽即停。也可先离开筹资。
        </p>
        <details>
          <summary>查看会期规则</summary>
          <p>每{{ formatLifeMonths(def.period) }}一届，提前{{ formatLifeMonths(def.notice) }}公布目录，入场窗口{{ formatLifeMonths(def.window) }}。</p>
        </details>
        <p v-if="marketEcho(game)">席间听闻 · {{ marketEcho(game) }}</p>
      </template>
      <template v-if="active === 'catalog'">
        <h3>{{ auction ? `第 ${auction.number} 届拍品目录` : "拍品目录" }}</h3>
        <p v-if="!auction">先到管事处询问本届目录。</p>
        <p v-else-if="game.month >= auction.closes">
          这份目录的会期已过，可询问下一届。
        </p>
        <button v-else-if="selected && !auction.closed && !live" @click="active = game.month < auction.opens ? 'desk' : 'rostrum'">
          {{ game.month < auction.opens ? "回管事处候会" : "去拍台入席" }}
        </button>
        <article v-for="(entry, i) in auction?.lots" :key="i" class="lot-card">
          <ItemArt :id="art(entry.item)" :size="56" />
          <div>
            <h4>{{ lotInfo(entry.item).name }}</h4>
            <p>{{ lotInfo(entry.item).hint }}</p>
            <small
              >起价 {{ formatStones(entry.opening) }} · 每口加 {{ formatStones(entry.step) }}灵石 ·
              {{ venue === "golden" ? "会馆估价" : "常规来源参考价" }}
              {{ formatStones(lotInfo(entry.item).price) }}灵石</small
            >
            <p>
              {{
                entry.result === "won"
                  ? `已竞得 · ${formatStones(entry.paid)}灵石`
                  : entry.result === "passed"
                    ? "已放弃"
                    : "候拍"
              }}
            </p>
          </div>
        </article>
      </template>
      <template v-if="active === 'rostrum'">
        <div v-if="exhibit" class="lot-preview">
          <ItemArt :id="art(exhibit.item)" :size="48" />
          <div>
            <h4>{{ lotInfo(exhibit.item).name }}</h4>
            <small v-if="mark && (venue !== 'golden' || !live)" class="lot-mark">{{ mark }}</small>
            <p>{{ lotInfo(exhibit.item).hint }}</p>
            <small v-if="!live">起价 {{ formatStones(exhibit.opening) }}灵石 · 每口加 {{ formatStones(exhibit.step) }}灵石</small>
          </div>
        </div>
        <h3 v-if="auction?.closed">{{ pastSession ? `第 ${auction.number} 届旧拍单` : "本届已散场" }}</h3>
        <p v-if="auction?.closed" class="auction-receipt" role="status">
          {{ wonLots.length ? `竞得 ${wonLots.length} 拍，共付 ${formatStones(totalPaid)}灵石。` : (pastSession ? "该届" : "本届") + "三拍均已让过，未付灵石。" }}
        </p>
        <ul v-if="auction?.closed" class="settled-lots" :aria-label="pastSession ? '旧拍单去向' : '本届拍品去向'">
          <li v-for="(entry, index) in auction.lots" :key="index">
            {{ lotInfo(entry.item).name }} · {{ entry.result === 'won' ? '竞得，实付 ' + formatStones(entry.paid) + '灵石' : '已让过' }}
            <small v-if="entry.item === 'cultivationNotes' && entry.result === 'won'">心得 +2 已记下，可在功法页研修。</small>
            <small v-if="traces?.[index]" class="seat-trace">{{ traces[index] }}</small>
          </li>
        </ul>
        <p v-if="pastSession">这份拍单已过会期，管事处可问下届会期。</p>
        <p v-else-if="!auction || !selected">先到管事处领取或展开本届目录。</p>
        <template v-else-if="!auction.closed">
          <button
            v-if="!live"
            :disabled="busy || !!reason({ kind: 'enter' })"
            @click="act({ kind: 'enter' })"
          >
            入席参拍
          </button>
          <p v-if="!live && reason({ kind: 'enter' })">{{ reason({ kind: "enter" }) }}</p>
          <template v-if="live && lot">
            <BidderSeat :auction="auction" :owner="flagOwner(game)" />
            <small v-if="reason({ kind: 'bid' })" class="action-reason">{{ reason({ kind: "bid" }) }}</small>
            <div class="bid-controls">
              <button :disabled="busy || !!reason({ kind: 'bid' })" @click="act({ kind: 'bid' })">
                出价 {{ formatStones(lot.price + lot.step) }}灵石
              </button>
              <button :disabled="busy || !!reason({ kind: 'pass' })" @click="act({ kind: 'pass' })">
                放弃本拍
              </button>
            </div>
            <small>可用 {{ formatStones(game.stones) }}灵石 · 落槌竞得才付款</small>
          </template>
          <details :open="!live" class="budget-settings"><summary>出价上限 {{ formatStones(auction.budget) }}灵石 · 调整</summary>
          <div class="budget-controls">
          <label for="auction-budget">每口出价上限（下品灵石等值）</label><input id="auction-budget"
              v-model.number="budget"
              type="number"
              min="0"
              max="1000000000"
          />
          <button
            :disabled="busy || !!reason({ kind: 'budget', value: budget })"
            @click="act({ kind: 'budget', value: budget })"
          >
            设定上限
          </button>
          </div>
          <p v-if="reason({ kind: 'budget', value: budget })" class="action-reason">{{ reason({ kind: 'budget', value: budget }) }}</p>
          <p v-if="validStoneAmount(budget)">拟设上限 {{ formatStones(budget) }}灵石。</p>
          <p>可填 0 至 1,000,000,000 的整数。设定上限不扣灵石。</p>
          </details>
          <p v-if="!live">领取目录、入席与竞价不耗月份；落槌竞得时才付灵石。</p>
          <template v-if="live && lot">
            <p v-if="reason({ kind: 'pass' })">{{ reason({ kind: 'pass' }) }}</p>
            <small v-if="mark && venue === 'golden'" class="lot-mark">{{ mark }}</small>
            <p v-if="lot.item === 'cultivationNotes' && game.study <= 2">
              落槌即得 · 心得 {{ game.study }} → {{ game.study + 2 }}。研修功法另备灵石与灵草，心得保留。
            </p>
            <p v-if="auction.index > 0 && lot.price < lot.opening" class="bid-reply" role="status">{{ game.treasures.last }}</p>
          </template>
        </template>
      </template>
      <template v-if="active === 'exit'">
        <h3>厅门</h3>
        <p v-if="live">
          暂离无妨，出价仍为你留着；若正式退出，本届余下的拍品便都让过。
        </p>
        <p v-else-if="pastSession">第 {{ auction?.number }} 届会期已过，可向管事打听下届会期。</p>
        <p v-else-if="auction?.closed">
          {{ wonLots.length ? "本届已散场，已得拍品保留。" : "本届已散场，三拍均未付款。" }}下一届按会期开放。
        </p>
        <p v-else>开场前可离开筹资。再次来访，本届目录不变。</p>
        <button
          v-if="auction && !auction.closed && selected && !pastSession"
          :disabled="busy || !!reason({ kind: 'leave' })"
          @click="act({ kind: 'leave' })"
        >
          正式退出本届 · {{ wonLots.length ? "保留已得拍品" : "让过余下拍品" }}
        </button>
        <p v-if="auction && !auction.closed && selected && !pastSession && reason({ kind: 'leave' })">{{ reason({ kind: 'leave' }) }}</p>
        <button :disabled="busy" @click="live ? (active = '') : emit('close')">
          {{ live ? "暂离席位" : "返回当地场景" }}
        </button>
      </template>
      <p v-if="active && selected && auction && (auction.entered || game.month < auction.closes) && !(active === 'rostrum' && auction?.entered)" class="auction-receipt" role="status">
        {{ game.treasures.last }}
      </p>
    </NarrativeStage>
  </section>
</template>
<style scoped>
.auction-world {
  height: 100%;
  min-height: 440px;
  width: 100%;
}
.auction-world :deep(.narrative-stage) {
  height: 100%;
  min-height: 440px;
}
.auction-world :deep(.narrative-world) { container-type: size; }
.auction-world :deep(.world-figures) { z-index: 1; }
.painted-platform {
  display: block;
  position: relative;
  width: var(--platform-width);
  height: var(--platform-height);
}
.painted-platform .item-art {
  position: absolute;
  left: var(--exhibit-left, 50%);
  bottom: 62%;
  transform: translateX(-50%);
  width: clamp(28px, 4vw, 52px);
  height: auto;
  filter: drop-shadow(0 2px 2px #28201d99);
}
.auction-world[data-venue="market"] { --exhibit-left: 24%; }
.auction-catalog {
  display: block;
  width: clamp(44px, 4vw, 54px);
  transform: perspective(140px) rotateX(52deg) rotateZ(-12deg);
}
.lot-preview { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.lot-preview h4, .lot-preview p { margin: 0; }
.lot-card {
  display: flex;
  gap: 12px;
  border-bottom: 1px solid #b4986655;
  padding: 12px 0;
}
.lot-card h4,
.lot-card p {
  margin: 4px 0;
}
.auction-world button {
  padding: 10px 14px;
  margin: 6px 8px 6px 0;
  border: 1px solid #b99e68;
  background: #18372e;
  color: #f1e6ca;
  cursor: pointer;
}
.auction-world button:disabled {
  color: #b5b8ae;
  background: #26332c;
  cursor: default;
}
.auction-world input {
  width: 110px;
  margin-left: 8px;
  padding: 8px;
}
.auction-world p {
  line-height: 1.65;
}
.desk-actions {
  display: grid;
  gap: 8px;
}
.desk-actions button {
  margin: 0;
}
.auction-receipt {
  border-top: 1px solid #b4986655;
  padding-top: 10px;
}
</style>

<style scoped>
.auction-world button.auction-steward {position:absolute;bottom:13%;height:41%;transform:translateX(-50%);padding:0;margin:0;border:0;background:transparent;pointer-events:auto;filter:drop-shadow(0 8px 6px #0007)}
.auction-steward img {display:block;height:100%;width:auto}
.auction-steward span {position:absolute;bottom:0;left:50%;transform:translateX(-50%);white-space:nowrap;background:#142c25;color:#f4e6be;opacity:0;pointer-events:none}
.auction-steward:is(:hover,:focus-visible) span {opacity:1}
.auction-world button.auction-steward:focus-visible,
.auction-world :deep(.prop-point[data-hotspot="rostrum"]:focus-visible) {
  outline: none;
}
.auction-steward:focus-visible img,
.auction-world :deep([data-hotspot="rostrum"]:focus-visible .item-art) {
  filter: drop-shadow(0 0 2px #fff3ca) drop-shadow(0 1px 3px #201c14);
}
.auction-steward:focus-visible span,
.auction-world :deep([data-hotspot="rostrum"]:focus-visible .hotspot-label) {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>

<style scoped>
.auction-world[data-venue="market"] button.auction-steward { bottom: 8%; height: 33%; }
.bid-reply { border-left: 2px solid #b99e68; padding-left: 9px; color: #efdcac; }
.budget-controls{display:grid;grid-template-columns:minmax(120px,1fr) auto;gap:8px;align-items:stretch}.budget-controls label{grid-column:1/-1;line-height:1.6}.budget-controls input{box-sizing:border-box;width:100%;min-width:0;margin:0}.budget-controls button,.bid-controls button{margin:0;white-space:nowrap}.bid-controls{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.lot-card>div{min-width:0}.lot-card :deep(img){flex-shrink:0}.auction-world button{max-width:100%;line-height:1.5;word-break:normal}.action-reason{color:#edc78e}
</style>

<style scoped>.budget-settings summary{cursor:pointer;line-height:1.6;margin:8px 0}.budget-settings[open] .budget-controls{margin-top:12px}</style>

<style scoped>
@media (min-width: 901px) {
  /* With the auctioneer above the choices, keep both bids on screen at 720p. */
  .auction-world.bidding:not([data-venue="market"]) { --story-aside-width:clamp(340px,36%,480px); }
  .auction-world.bidding:not([data-venue="market"]) .lot-preview { order:1; }
  .auction-world.bidding:not([data-venue="market"]) .bid-controls { grid-template-columns: 3fr 2fr; }
  .auction-world.bidding[data-venue="market"] :deep(.narrative-inspector:not(.conversation-dock)) {
    left: 22px;
    right: auto;
  }
}
.auction-world.bidding .lot-preview { margin-block: 0 4px; }
.auction-world.bidding :deep(.inspector-actions) { gap:5px; }
.auction-world.bidding .budget-settings summary { margin-block:4px; }
.auction-world.bidding .lot-preview :is(h4, p) { margin-block: 2px; }
.seat-trace { display:block; color:#efcf8b; }
.auction-world.bidding :deep(.inspector-status) {
  display: none;
}
.auction-world .bid-controls {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
}
.auction-world .bid-controls button {
  width: auto;
  white-space: normal;
}
</style>
