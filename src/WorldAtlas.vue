<script setup lang="ts">
import { canReachEstate } from "./nascent-journey/fullworks-state";
import {auctionVenues} from "./auction";
import { narrativeAtlasPaths } from "./wayfaring/narrative-map";
import { computed } from "vue";
import { currentWorldMap as worldMap, qingxuanPaths } from "./world-geography";
import { routeNodes, landmarkLabel } from "./landmarks";
import { places, explorationError, type State, type Place } from "./core";
const props = defineProps<{
  game: State;
  selected: Place;
  story?: boolean;
  selectedStory?: string;
}>();
const regions = computed(() => worldMap.regions.slice(0, props.game.realm >= 2 ? 5 : props.game.realm >= 1 ? 4 : props.game.adventure.road.met ? 3 : 1));
const routes = computed(() => routeNodes(props.game));
const paths = computed(() => {
  const byKey = new Map(routes.value.map((n) => [n.key, n]));
  return [...qingxuanPaths, ...narrativeAtlasPaths, ["outer-ferry", "returned-ship"], ["returned-ship", "cloud-forge"], ["returned-ship", "old-orchard"], ["returned-ship", "nascent-valley"], ["returned-ship", "nascent-steles"], ["returned-ship", "trial-bank"], ["returned-ship", "half-gate"], ...(canReachEstate(props.game.nascentJourney) ? [["returned-ship", "inland-estate"]] : [])].filter(([from,to])=>byKey.has(from)&&byKey.has(to)).map(([from, to]) => {
    const a = byKey.get(from)!,
      b = byKey.get(to)!;
    return {
      key: from + to,
      d: `M ${a.x * 10} ${a.y * 5.62} L ${b.x * 10} ${b.y * 5.62}`,
      active: a.active && b.active,
    };
  });
});
const emit = defineEmits<{
  select: [place: Place];
  selectStory: [key: string];
}>();
const points: Record<Place, { x: number; y: number }> = {
  valley: { x: 30, y: 72 },
  peak: { x: 49, y: 50 },
  sea: { x: 76, y: 64 },
};
</script>

<template>
  <section class="world-atlas" :aria-label="worldMap.name + '本界地图'">
    <header class="atlas-heading">
      <h3>{{ worldMap.name }} · 本界全图</h3>
      <span v-if="story" class="atlas-key">◉ 你在此处 · ◆ 可前往 · ◇ 暂不可直达</span>
    </header>
    <nav class="atlas-list" aria-label="窄屏地标列表">
      <template v-if="story">
        <button
          v-for="node in routes"
          :key="node.key"
          :aria-pressed="selectedStory === node.key"
          @click="emit('selectStory', node.key)"
        >
          {{ node.label || landmarkLabel(node.title)
          }}<small>{{
            node.current
              ? "你在此处"
              : node.visited
                ? "已探访"
                : node.intent
                  ? "可前往"
                  : "循线索开启"
          }}</small><small v-if="node.auction">{{auctionVenues[node.auction].name}}</small>
        </button>
      </template>
      <template v-else>
        <button
          v-for="(_, id) in points"
          :key="id"
          :aria-pressed="selected === id"
          @click="emit('select', id)"
        >
          {{ places[id].name
          }}<small>{{
            game.journey.maps[id] === 3
              ? "见闻已全"
              : explorationError(game, id) || "可探索"
          }}</small>
        </button>
      </template>
    </nav>
    <div
      class="atlas-scroll"
      tabindex="0"
      aria-label="山海地图，可横向滚动查看"
    >
      <div class="atlas-canvas" :class="{ 'story-atlas': story }">
        <img
          class="atlas-landscape"
          :src="worldMap.image"
          alt="青玄界山河示意：药路、雾岭与海岸，远方可见雪山、古墟和仙岛"
        />
        <svg class="atlas-path" viewBox="0 0 1000 562" aria-hidden="true">
          <template v-if="story">
            <path
              v-for="path in paths"
              :key="path.key"
              :d="path.d"
              :class="{ 'active-route': path.active }"
            />
          </template>
          <path
            v-else
            d="M 145 460 Q 210 440 300 405 T 490 281 Q 620 300 760 360"
          />
        </svg>
        <span v-if="!story" class="atlas-home" style="left: 14.5%; top: 82%"
          >听松山居<small>山门所在</small></span
        >
        <template v-if="!story">
          <button
            v-for="(point, id) in points"
            :key="id"
            class="atlas-pin"
            :class="{
              selected: selected === id,
              sealed: !!explorationError(game, id) && game.journey.maps[id] < 3,
              complete: game.journey.maps[id] === 3,
            }"
            :style="{ left: point.x + '%', top: point.y + '%' }"
            :aria-pressed="selected === id"
            :aria-label="
              places[id].name +
              '，' +
              (game.journey.maps[id] === 3
                ? '见闻已全'
                : explorationError(game, id) || '可探索')
            "
            @click="emit('select', id)"
          >
            <span class="atlas-pin-dot" aria-hidden="true">{{
              game.journey.maps[id] === 3 ? "✓" : "◇"
            }}</span>
            <strong>{{ places[id].name }}</strong>
            <small
              >{{
                game.journey.maps[id] === 3
                  ? "见闻已全"
                  : places[id].realm > game.realm
                    ? "筑基后探访"
                    : explorationError(game, id)
                      ? "待解锁"
                      : "可探索"
              }}
              · {{ game.journey.maps[id] }} / 3</small
            >
          </button>
        </template>
        <template v-else>
          <button
            v-for="node in routes"
            :key="node.key"
            class="atlas-pin"
            :class="{
              selected: selectedStory === node.key,
              sealed: !node.current && !node.intent,
              inactive: !node.active,
            }"
            :style="{ left: node.x + '%', top: node.y + '%' }"
            :aria-pressed="selectedStory === node.key"
            :title="node.label || landmarkLabel(node.title)"
            :aria-label="
              (node.label || landmarkLabel(node.title)) +
              '，' +
              (node.current
                ? '你在此处'
                : node.intent
                  ? '可前往'
                  : node.visited
                    ? '已探访'
                    : '循线索开启')
            "
            @click="emit('selectStory', node.key)"
          >
            <span class="atlas-pin-dot" aria-hidden="true">{{
              node.current ? "◉" : node.intent ? "◆" : "◇"
            }}</span>
            <strong v-if="selectedStory === node.key" class="atlas-selection">{{ node.label || landmarkLabel(node.title) }}</strong>
          </button>
        </template>
      </div>
    </div>
    <footer v-if="!story" class="atlas-legend">
      <span>◆ 可探索</span
      ><span>✓ 见闻已全</span><span class="unseen">◇ 待解锁 / 待探险</span
      ><small>循地标查看条件 · 地标位置固定，亮线即当前行程</small>
    </footer>
    <details class="atlas-scope atlas-regions">
      <summary>查看本界地域</summary>
      <p class="atlas-scope-note">此图只作地域示意，距离与时日以行程为准。</p>
      <div class="atlas-region-grid">
        <article v-for="region in regions" :key="region.name">
          <strong>{{ region.name }}</strong><small>{{ region.status }}</small>
          <p>{{ region.detail }}</p>
        </article>
      </div>
    </details>
  </section>
</template>

<style>
.world-atlas {
  border: 1px solid #a38e64;
  border-radius: 10px;
  overflow: hidden;
  background: #142c27;
  margin-bottom: 20px;
}
.atlas-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  padding: 10px 16px;
  height: auto;
  min-height: 0;
  gap: 12px;
}
.atlas-key { font-size: var(--scene-panel-detail, 14px); }
.modal[data-panel] .atlas-heading h3 {
  font-family: serif;
  font-size: 25px;
  letter-spacing: 0.15em;
  margin: 0;
}
.atlas-scroll {
  overflow-x: auto;
}
.atlas-canvas {
  position: relative;
  aspect-ratio: 16/9;
  min-width: 640px;
  isolation: isolate;
}
.atlas-landscape {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.atlas-path {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: #916632;
  stroke-width: 2;
  stroke-dasharray: 5 6;
  opacity: 0.7;
}
.modal[data-panel] .atlas-pin,
.atlas-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  width: max-content;
  min-width: 110px;
  margin: 0;
  padding: 7px 12px;
  color: #fff0c6;
  background: #173d32ed;
  border: 1px solid #bba371;
  border-radius: 5px;
  box-shadow: 0 3px 12px #122e3040;
  font-family: inherit;
}
.atlas-pin strong {
  font-family: serif;
  font-size: var(--scene-panel-text, 16px);
  letter-spacing: 0.1em;
}
.modal[data-panel] .atlas-pin small {
  font-size: var(--scene-panel-detail, 14px);
  color: #e0d3af;
  line-height: 1.5;
}
.atlas-pin-dot {
  line-height: 1;
  font-size: 17px;
  color: #eec97a;
}
.modal[data-panel] .atlas-pin.selected {
  outline: 2px solid #f9d786;
  outline-offset: 3px;
  background: #335446;
}
.modal[data-panel] .atlas-pin.sealed {
  background: #454e4ae8;
  border-color: #a4a99d;
  color: #e1e4d9;
}
.modal[data-panel] .atlas-pin.distant {
  background: #707876c9;
  color: #e2e5df;
  border-color: #afb5ac;
  box-shadow: none;
}
.modal[data-panel] .atlas-pin.distant small,
.atlas-pin.distant .atlas-pin-dot {
  color: #d9ded8;
}
.atlas-home {
  position: absolute;
  transform: translate(-50%, -50%);
  color: #293e33;
  font-weight: 700;
  font-family: serif;
  text-align: center;
  text-shadow: 0 0 6px #fff9dc;
}
.atlas-home small {
  display: block;
  font-size: var(--scene-panel-detail, 14px);
}
.atlas-legend {
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
  padding: 12px 18px;
  color: #ddc794;
  font-size: var(--scene-panel-detail, 14px);
}
.atlas-legend .unseen {
  color: #a6afa8;
}
.atlas-legend small {
  margin-left: auto;
}
.modal[data-panel="world"] {
  width: min(1140px, calc(100vw - 40px));
}
@media (max-width: 650px) {
  .atlas-heading {
    padding: 12px;
  }
  .atlas-legend {
    gap: 9px;
  }
  .atlas-legend small {
    width: 100%;
    margin: 0;
  }
  .modal[data-panel="world"] {
    padding: 16px;
    width: calc(100vw - 20px);
  }
}
@media (min-width: 901px) {
  .story-atlas-layout .story-atlas { width: min(100%, 89dvh); min-width: 0; margin-inline: auto; }
}
</style>

<style>
@media (max-width: 650px) {
  .atlas-scroll {
    overflow-x: auto;
    overscroll-behavior-x: contain;
  }
  .atlas-canvas {
    min-width: 760px;
  }
}
</style>

<style>
.world-panel nav.atlas-list,
.atlas-list {
  display: none;
}
@media (max-width: 650px) {
  .world-panel nav.atlas-list,
  .atlas-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
    padding: 8px;
  }
  .modal[data-panel] .atlas-list button {
    width: 100%;
    min-width: 0;
    padding: 8px 5px;
    font-size: var(--scene-panel-text, 16px);
    background: #1b392e;
    color: #f3e4be;
    border: 1px solid #ad9869;
  }
  .atlas-list button[aria-pressed="true"] {
    outline: 2px solid #e2c57e;
  }
  .atlas-list small {
    display: block;
    font-size: var(--scene-panel-detail, 14px);
    margin-top: 4px;
  }
  .atlas-scroll {
    max-height: 200px;
  }
}
</style>

<style>
.atlas-scope {
  padding: 0 18px 14px;
  color: #eee2c5;
  font-size: var(--scene-panel-detail, 14px);
  line-height: 1.7;
}
.atlas-scope p {
  margin: 0 0 8px;
}
.atlas-scope .atlas-scope-note,
.atlas-region-grid small {
  color: #d0c4aa;
}
.atlas-regions summary {
  cursor: pointer;
  padding: 8px 0;
  color: #f2daa2;
}
.atlas-region-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 8px;
}
.atlas-region-grid article {
  background: #1b392e;
  border: 1px solid #7d8b72;
  border-radius: 6px;
  padding: 10px;
}
.atlas-region-grid small {
  display: block;
  margin: 4px 0;
}
@media (max-width: 650px) {
  .atlas-region-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<style>
.story-atlas {
  min-width: 1400px;
}
.story-atlas .atlas-path {
  stroke: #294a3d;
  opacity: 0.8;
}
.story-atlas .atlas-path .active-route {
  stroke: #f9db89;
  stroke-width: 3;
}
.world-atlas .atlas-pin.inactive {
  background: #243b32ed;
  border-style: dashed;
}
.world-atlas .story-atlas .atlas-pin {
  width: 30px;
  min-width: 30px;
  min-height: 30px;
  justify-content: center;
  padding: 0;
  border-radius: 50%;
}
.story-atlas .atlas-pin.selected { z-index: 1; }
.atlas-selection {
  position: absolute;
  inset: auto auto calc(100% + 7px) 50%;
  transform: translateX(-50%);
  width: max-content;
  padding: 3px 8px;
  color: #fff0c6;
  background: #173d32;
  border: 1px solid #bba371;
  border-radius: 5px;
  pointer-events: none;
}
@media (max-width: 650px) {
  .story-atlas {
    min-width: 1400px;
  }
}
</style>
