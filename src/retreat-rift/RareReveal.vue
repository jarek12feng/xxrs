<script setup lang="ts">
import { computed } from "vue";
import { rareRelics, type Rare } from "../combat";
const props = defineProps<{ prize: Rare; status: string }>();
const rare = computed(() => rareRelics[props.prize]);
</script>
<template>
  <section class="rare" aria-live="polite">
    <img :src="'/art/' + rare.art + '.webp'" alt="" />
    <div>
      <small>稀有灵器 · {{ status }}</small>
      <h3>{{ rare.name }}</h3>
      <p>{{ rare.story }}</p>
      <p>{{ rare.hint }}</p>
    </div>
  </section>
</template>
<style scoped>
.rare {
  position: absolute;
  z-index: 1;
  top: 19%;
  width: min(62%, 660px);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 24px;
  background: radial-gradient(ellipse at 12% 50%, #745625eb, #101f20f7 48%);
  border-block: 1px solid #f6dba2;
  box-shadow: 0 12px 30px #0006;
  text-shadow: 0 1px 3px black;
}
img {
  width: clamp(64px, 10vw, 116px);
  aspect-ratio: 1;
  object-fit: contain;
  border-radius: 50%;
  box-shadow:
    0 0 0 1px #f4cd7a,
    0 0 0 6px #ecc86c26,
    0 0 32px #fcc65c60;
}
h3,
small {
  color: #ffe2a0;
  letter-spacing: 0.15em;
}
h3 {
  margin: 1px 0;
  font-size: 26px;
}
p {
  margin: 0;
  font-size: 15px;
}
p + p {
  color: #fee4ae;
  margin-top: 6px;
}
@media (prefers-reduced-motion: no-preference) {
  img {
    animation: rise 0.8s ease-out;
  }
  @keyframes rise {
    0% {
      transform: scale(0.55) translateY(16px);
      filter: brightness(3);
    }
    60% {
      filter: brightness(1.6);
    }
  }
}
@media (max-width: 850px), (max-height: 615px) {
  .rare {
    width: 82%;
    padding: 6px 12px;
  }
  h3 {
    font-size: 20px;
  }
  p {
    font-size: 13px;
  }
  p:first-of-type {
    display: none;
  }
}
</style>
