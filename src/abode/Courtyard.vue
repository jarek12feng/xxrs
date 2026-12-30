<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { active, tier } from "../economy/peers/house";
import { doorName } from "./inscriptions";
import { plantAge, needsGuard } from "./garden";
import type { Spot } from "./visits";
import { uses } from "./state";
const props = defineProps<{
  game: State;
  spot?: Spot;
  available: (key: string) => boolean;
}>();
defineEmits<{ pick: [site: Spot]; close: [] }>();
const v = computed(() => props.game.high!);
const a = computed(() => props.game.abode);
const age = computed(() => plantAge(props.game));
const lotus = computed(() => !!props.game.estate?.history?.planted);
const last = computed(() => v.value.inscriptions?.at(-1));
const visitor = computed(() => {
  const k = v.value.bond;
  if (
    k === "none" ||
    !active(props.game, k) ||
    !(props.spot === "mat" || (k === "qin" && props.spot === "forge"))
  )
    return;
  const realm = tier(props.game, k) === 3 ? "nascent" : "golden";
  return (
    "/art/peer-realms/" + k + "-" + realm + (k === "su" ? "-tea" : "") + ".webp"
  );
});
</script>
<template>
  <div class="court" @keydown.esc.stop="$emit('close')">
    <img
      v-if="visitor"
      class="visitor"
      :class="{
        projection: v.bond === 'qin' && !v.marks.includes('stoveHome'),
      }"
      :src="visitor"
      :alt="v.bond === 'su' ? '苏婉宁' : '秦照晚'"
    />
    <button
      class="pool"
      :aria-pressed="spot === 'pool'"
      @click="$emit('pick', 'pool')"
    >
      <svg viewBox="0 0 270 172" aria-hidden="true">
        <defs>
          <linearGradient id="jade-rim" x2="0" y2="1">
            <stop stop-color="#b8ac85" />
            <stop offset=".44" stop-color="#716954" />
            <stop offset="1" stop-color="#293530" />
          </linearGradient>
          <radialGradient id="jade-well">
            <stop stop-color="#62aa99" />
            <stop offset="1" stop-color="#164146" />
          </radialGradient>
        </defs>
        <ellipse cx="135" cy="145" rx="122" ry="26" fill="#13201dcc" />
        <path
          d="M14 126Q16 171 135 171Q254 171 256 126"
          fill="url(#jade-rim)"
          stroke="#383b32"
          stroke-width="3"
        />
        <ellipse
          cx="135"
          cy="126"
          rx="121"
          ry="31"
          fill="url(#jade-rim)"
          stroke="#b6b098"
          stroke-width="2"
        />
        <ellipse cx="135" cy="126" rx="110" ry="24" fill="url(#jade-well)" />
        <ellipse
          v-for="i in 3"
          :key="i"
          cx="135"
          cy="126"
          :rx="33 + i * 24"
          :ry="4 + i * 6"
          stroke="#adeeea"
          stroke-width="1"
          fill="#3a868747"
        />
        <g v-if="lotus">
          <path
            d="M135 135 Q158 104 135 76"
            stroke="#8faf72"
            stroke-width="4"
            fill="none"
          />
          <ellipse
            v-for="i in age >= 30 ? 5 : age >= 10 ? 3 : 1"
            :key="i"
            :cx="40 + i * 32"
            :cy="121 + (i % 2) * 19"
            rx="29"
            ry="10"
            fill="#3c806c"
            stroke="#e9e9b9"
          />
          <g v-if="age >= 30">
            <path
              v-for="angle in [-70, -40, 0, 40, 70]"
              :key="angle"
              :transform="'rotate(' + angle + ' 135 95)'"
              d="M135 95 Q108 74 135 31 Q162 74 135 95"
              fill="#ffededdf"
              stroke="#ffd5af"
            />
            <ellipse
              v-if="age >= 100"
              cx="135"
              cy="87"
              rx="20"
              ry="8"
              fill="#f9d271"
            />
          </g>
        </g>
        <image
          v-if="a?.mode === 'sword' || a?.mode === 'star'"
          :href="
            a.mode === 'sword'
              ? '/art/items/sword-refined.webp'
              : '/art/items/spirit-lantern.webp'
          "
          x="68"
          width="134"
          height="134"
        />
      </svg>
      <span>{{
        lotus
          ? (needsGuard(game) ? "鹿蹄印 · " : "还神莲 · ") + age + "年药力"
          : a?.built.length
            ? "泉眼 · " + uses[a.mode] + (a.charge ? "已成" : "")
            : "引泉处"
      }}</span>
    </button>
    <button
      class="mat"
      :aria-pressed="spot === 'mat'"
      @click="$emit('pick', 'mat')"
    >
      <img
        v-if="v.bond !== 'none'"
        class="teaset"
        src="/art/nascent-crossing/ceremony-tea-v1.webp"
        alt=""
      />
      <i v-else />
      <img
        v-if="v.lives?.student && v.bond === 'none'"
        src="/art/items/manual-breath.webp"
        alt=""
      />
      <span
        >{{ v.lives?.student ? "砚舟的旧席" : v.bond === "none" ? "空蒲团" : ""
        }}{{
          v.bond !== "none" ? (v.lives?.student ? " · " : "") + "茶盏" : ""
        }}</span
      >
    </button>
    <button
      class="arch"
      :aria-pressed="spot === 'arch'"
      @click="$emit('pick', 'arch')"
    >
      <span
        >府门 ·
        {{
          available("listenDoor")
            ? "叩门声"
            : available("homeEcho")
              ? "石下影"
              : available("home-stranger")
                ? "墨脚印"
                : last
                  ? doorName(last) + (last.spent ? "" : "护行")
                  : "未刻"
        }}</span
      >
    </button>
    <button
      class="hearth"
      v-if="
        available('home-forgeEcho') ||
        available('wakeSoul') ||
        a?.built.includes('forge') ||
        available('fixFire')
      "
      :aria-pressed="spot === 'forge'"
      @click="$emit('pick', 'forge')"
    >
      <img src="/art/golden-core/herbal-furnace-v1.webp" alt="" />
      <span>{{
        available("fixFire")
          ? "炉裂"
          : available("wakeSoul")
            ? "器影应声"
            : available("home-forgeEcho")
              ? "匣底雷鸣"
              : "地火炉"
      }}</span>
    </button>
  </div>
</template>
<style scoped>
.court {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}
.court button {
  position: absolute;
  display: grid;
  justify-items: center;
  pointer-events: auto;
  cursor: pointer;
  background: none;
  border: 0;
  padding: 0;
  color: #feecc3;
  font-size: clamp(14px, 1.15vw, 20px);
}
.court button span {
  padding: 0.46em 0.9em;
  background: #0d2725ec;
  border-radius: 1.5em;
  border: 1px solid #b59d70;
  white-space: nowrap;
}
.court button:hover span,
.court button[aria-pressed="true"] span {
  background: #705330;
}
.pool {
  width: 26%;
  left: 67%;
  bottom: 21%;
}
.pool svg {
  width: 100%;
  height: 21vh;
  filter: drop-shadow(0 0 9px #93eee4a8);
}
.arch {
  left: 63%;
  top: 35%;
}
.mat {
  left: 40%;
  bottom: 21%;
}
.mat:before {
  content: "";
  position: absolute;
  z-index: -1;
  top: -0.7vh;
  width: 14vw;
  height: 7vh;
  background: radial-gradient(
    ellipse,
    #918c79,
    #5d6157 61%,
    #292f2f 66%,
    transparent 70%
  );
  filter: drop-shadow(0 8px 5px #031218aa);
}
.mat i {
  display: block;
  width: 10vw;
  height: 4.5vh;
  border-radius: 50%;
  background: repeating-radial-gradient(
    ellipse,
    #907548,
    #b49c67 6px,
    #705f40 8px
  );
  box-shadow:
    0 5px 0 #523d29,
    0 8px 12px #091914bd;
  margin-bottom: 0.5em;
}
.mat img {
  position: absolute;
  width: 5vw;
  bottom: 50%;
  rotate: 15deg;
}
.mat img.teaset {
  position: static;
  rotate: 0deg;
  width: clamp(85px, 11vw, 200px);
  max-height: 11vh;
  object-fit: contain;
}
.mat:has(.teaset):before {
  display: none;
}
.hearth {
  left: 30%;
  bottom: 32%;
}
.hearth img {
  height: 11vh;
  margin: auto;
  filter: drop-shadow(1px 5px 3px #0a120fb5);
}
.visitor {
  position: absolute;
  bottom: 22%;
  left: 48%;
  height: 44%;
  object-fit: contain;
  filter: drop-shadow(0 4px 4px #00161285);
}
.visitor.projection {
  opacity: 0.72;
  mask-image: linear-gradient(black 65%, transparent);
}
.court:has(.visitor) .arch {
  top: 32%;
  left: 35%;
}
.court:has(.visitor) .mat {
  left: 33%;
  bottom: 20%;
}
.court:has(.visitor) .hearth {
  left: 29%;
  bottom: 40%;
}
.court button[aria-pressed="true"] span {
  background: #634820;
  border-color: #ffd881;
}
@media (prefers-reduced-motion: no-preference) {
  .visitor {
    animation: arrive 0.26s ease-out;
  }
  @keyframes arrive {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
}
</style>
