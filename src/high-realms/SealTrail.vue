<script setup lang="ts">
import { computed } from "vue";
import type { High } from "./state";
import { sealTrail } from "./seal-trail";

const props = defineProps<{ high: High; actions: readonly { id: string }[] }>();
const trail = computed(() => sealTrail(props.high, props.actions));
</script>
<template>
  <div v-if="trail" class="seal-trail" role="status" aria-label="秘境行迹">
    <span
      v-if="trail.side"
      class="branch"
      :class="{ taken: trail.taken, here: trail.index < 0 }"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3H22V6H6ZM4 5H6V20H4ZM6 6H20V18H6M6 18H22V21H6" />
        <path v-if="trail.taken" d="M9 12L12 15L17 9" stroke-width="2" />
        <path v-else d="M9 10H17M9 13H14" />
      </svg>
      {{ trail.side }}
    </span>
    <span
      v-for="(name, i) in trail.nodes"
      :key="name"
      class="gate"
      :class="{ passed: i < trail.index, here: i === trail.index }"
      :aria-current="i === trail.index ? 'step' : undefined"
    >
      <i v-if="i" aria-hidden="true"></i>
      <svg
        :key="i === 0 ? trail.step : i"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M12 1L23 12L12 23L1 12Z" />
        <path v-if="i < trail.index" d="M6 12L11 16L18 8" stroke-width="2.3" />
        <path
          v-else-if="i === trail.index"
          d="M12 4L14 10L20 12L14 14L12 20L10 14L4 12L10 10Z"
          fill="currentColor"
        />
      </svg>
      {{ name }}
    </span>
  </div>
</template>
<style scoped>
.seal-trail {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.65vh;
  font-size: clamp(14px, 1.1vw, 20px);
  line-height: 1.6;
  white-space: nowrap;
  color: #cfcbc0;
  padding: 0.12em 2.4em;
  background: linear-gradient(
    90deg,
    transparent,
    #092324ec 8%,
    #071c1eee 92%,
    transparent
  );
  pointer-events: none;
}
:global(.second .view-field:has(.seal-trail) h1) {
  margin-block: 1.2vh 0.5vh;
}
.seal-trail span {
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
}
.branch {
  padding-right: 0.9em;
  margin-right: 0.85em;
  border-right: 1px solid #ae925a;
}
.passed,
.taken {
  color: #98eed8;
}
.here {
  color: #ffe1a1;
  text-shadow: 0 0 0.6em #e89b29;
}
svg {
  width: 1.25em;
  height: 1.25em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.3;
}
.gate i {
  position: relative;
  height: 1px;
  width: clamp(20px, 3vw, 64px);
  margin-left: 0.5em;
  background: currentColor;
  opacity: 0.6;
}
.here i::after {
  content: "";
  position: absolute;
  right: 0;
  top: -0.15em;
  width: 0.3em;
  height: 0.3em;
  background: #fff8cd;
  box-shadow: 0 0 6px 2px #ffce71;
  rotate: 45deg;
}
@media (prefers-reduced-motion: no-preference) {
  .here svg,
  .taken svg {
    animation: reveal 0.55s ease-out;
  }
  .here i::after {
    animation: thread 0.45s ease-out;
  }
}
@keyframes reveal {
  0% {
    opacity: 0.4;
    transform: scale(0.55);
  }
  65% {
    transform: scale(1.2);
    filter: drop-shadow(0 0 5px currentColor);
  }
}
@keyframes thread {
  from {
    right: 100%;
  }
}
@media (max-width: 760px) {
  .seal-trail {
    padding-inline: 0.4em;
    background: #092324ec;
  }
  .branch {
    margin-right: 0.4em;
    padding-right: 0.4em;
  }
  .seal-trail span {
    gap: 0.15em;
  }
  .gate i {
    width: 0.6em;
    margin-left: 0.24em;
  }
}
@media (max-width: 450px) {
  .seal-trail {
    max-width: 96%;
    flex-wrap: wrap;
  }
  .branch svg {
    display: none;
  }
}
</style>
