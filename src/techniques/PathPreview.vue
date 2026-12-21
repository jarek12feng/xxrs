<script setup lang="ts">
import { ref } from "vue";
import { techniques } from "./catalog";

// Browsing the books must never select an aptitude or equip a technique.
const paths = {
  blade: {
    manner: "争先",
    life: "练剑积剑意，反击更重。若一剑未能退敌，自己也会多挨一下。",
    scene: "两车将撞，抢进车辙挑开缠绳。冒险抢得一瞬，也磨出一分剑意。",
  },
  spring: {
    manner: "护生",
    life: "采药养气，吐纳更快。守势撑过一击，能借灵草回气。",
    scene: "车篓翻了，你用湿苔护着散根。慢走一月，换回两株活药。",
  },
  breath: {
    manner: "静观",
    life: "劳作也能积修为。交手时辨影卸力，遇上傀儡还能窥见阵核。",
    scene: "花一枚灵石引出车轴的回响。听准风声歇下的半息，两车错身，心有所得。",
  },
} as const;
const current = ref<keyof typeof paths>("blade");
</script>

<template>
  <details class="path-preview" aria-label="入门功法预览">
    <summary class="path-heading">翻阅功法见闻 · 到药坪求学后再选</summary>
    <div class="path-books">
      <button
        v-for="(path, id) in paths"
        :key="id"
        type="button"
        :aria-pressed="id === current"
        @click="current = id"
      >
        <img :src="'/art/items/manual-' + id + '.webp'" alt="" />
        <span
          >{{ path.manner }}<strong>{{ techniques[id].name }}</strong></span
        >
      </button>
    </div>
    <div :key="current" class="path-reading" aria-live="polite">
      <div>{{ paths[current].life }}</div>
      <div class="path-scene"><b>若遇药车</b>　{{ paths[current].scene }}</div>
    </div>
    <slot />
  </details>
</template>

<style scoped>
.path-preview {
  box-sizing: border-box;
  width: 100%;
  margin-top: 14px;
  color: #f7ecd2;
  font-size: 15px;
  line-height: 1.6;
}
.path-heading {
  cursor: pointer;
  width: fit-content;
  padding: 6px 0;
  font-size: 14px;
  letter-spacing: 0.1em;
  color: #f1d398;
  margin-bottom: 8px;
}
.path-books {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 7px;
}
.creation .path-books button {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  padding: 7px 5px;
  line-height: 1.5;
  font-size: 13px;
  color: #f2d6a6;
  text-align: left;
  border: 1px solid #dfca954f;
  background: #102724d9;
  border-radius: 4px;
}
.creation .path-books button:is(:hover, :focus-visible) {
  border-color: #edd5a2;
}
.creation .path-books button[aria-pressed="true"] {
  background: #365448;
  border-color: #ead095;
  box-shadow: inset 0 -2px #e9ca88;
}
.creation .path-books img {
  position: static;
  width: 32px;
  height: 44px;
  object-fit: contain;
}
.path-books strong {
  display: block;
  font-size: 16px;
  color: #fff1cd;
}
.path-reading {
  margin-top: 12px;
  min-height: 6.7em;
  text-wrap: pretty;
}
.path-scene {
  margin-top: 6px;
  color: #e5dabe;
  font-size: 14px;
}
.path-scene b {
  color: #eed09a;
}
@media (prefers-reduced-motion: no-preference) {
  .path-reading {
    animation: unfold 0.22s ease-out;
  }
  @keyframes unfold {
    from {
      opacity: 0.25;
      transform: translateY(3px);
    }
  }
}
@media (max-width: 1100px) {
  .creation .path-books img {
    width: 23px;
    height: 36px;
  }
  .creation .path-books button {
    gap: 4px;
  }
  .path-books strong {
    font-size: 14px;
  }
}
@media (max-width: 540px) {
  .creation .path-books img {
    display: none;
  }
}
</style>
