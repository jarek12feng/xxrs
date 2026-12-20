<script setup lang="ts">
defineProps<{ open: boolean }>();
defineEmits<{ inspect: [] }>();
</script>

<template>
  <button
    type="button"
    class="signal-flag"
    :aria-pressed="open"
    @click="$emit('inspect')"
  >
    <svg viewBox="0 0 100 154" aria-hidden="true">
      <path stroke="#372616" stroke-width="6" d="M23 7L31 153" />
      <path stroke="#bf9966" stroke-width="2" d="M22 7L30 153" />
      <path fill="#c6aa67" d="M22 1l6 12-5 5-6-5z" />
      <path
        fill="#225951"
        stroke="#c4a66b"
        stroke-width="1.7"
        d="M24 19C47 6 65 34 97 20L77 40l21 14C70 73 42 42 26 57Z"
      />
      <path
        stroke="#ddc581"
        stroke-width="2"
        fill="none"
        d="M29 26q10-6 32 1t23 1M31 48q8-5 30 2t25 2M41 36l9-6 10 10-10 5z"
      />
      <path
        stroke="#e2d8b4"
        stroke-width="5"
        fill="none"
        d="M21 65l10 3-10 3 10-1q18 14 23 10M28 70q5 20 18 27"
      />
    </svg>
    <span>{{ open ? "回望门前" : "看青旗上的结" }}</span>
  </button>
</template>

<style scoped>
button.signal-flag {
  position: absolute;
  left: 16%;
  bottom: 51%;
  height: 32%;
  width: 21%;
  transform: translateX(-50%);
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  justify-items: center;
  padding: 0;
  border: none;
  background: none;
  box-shadow: none;
}
svg {
  height: 100%;
  max-width: 100%;
  filter: drop-shadow(0 2px 3px #0009);
}
span {
  font-size: 0.9em;
  white-space: nowrap;
  color: #ffe8bb;
  padding: 0.24em 0.65em;
  border-radius: 0.3em;
  background: #102b28ee;
  border: 1px solid #cea661;
}
button:hover span,
button:focus-visible span {
  background: #674e24;
}
</style>
