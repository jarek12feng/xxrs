<script setup lang="ts">
defineProps<{ lifting: boolean }>();
</script>

<template>
  <svg
    class="hanging-case"
    viewBox="0 0 1000 600"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      d="M650 399 Q536 365 470 397"
      stroke="#392416"
      stroke-width="5"
      fill="none"
    />
    <path
      d="M650 399 Q536 365 470 397"
      stroke="#cba76a"
      stroke-width="2"
      fill="none"
    />
    <g transform="translate(415 347)">
      <g :class="lifting ? 'swing' : 'slip'">
        <path
          d="M22 74 55 50 88 74"
          stroke="#362314"
          stroke-width="6"
          fill="none"
        />
        <path
          d="M22 74 55 50 88 74"
          stroke="#cba76a"
          stroke-width="3"
          fill="none"
        />
        <path
          d="M48 49 63 50 52 57"
          fill="none"
          stroke="#a23827"
          stroke-width="5"
        />
        <rect
          x="17"
          y="62"
          width="76"
          height="41"
          rx="4"
          fill="#744728"
          stroke="#38241a"
          stroke-width="3"
        />
        <path
          d="M16 63h78v10H16z"
          fill="#a57342"
          stroke="#49311e"
          stroke-width="2"
        />
        <path d="M27 62v40 M83 62v40" stroke="#d3b178" stroke-width="6" />
        <rect x="41" y="70" width="28" height="28" fill="#e1cf9f" />
        <text
          x="44"
          y="91"
          fill="#852717"
          font-family="serif"
          font-weight="bold"
          font-size="22"
        >
          药
        </text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.hanging-case {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  filter: drop-shadow(0 4px 3px #20180f66);
}
@media (prefers-reduced-motion: no-preference) {
  .swing {
    transform-origin: 55px 50px;
    animation: swing 2.5s ease-in-out infinite alternate;
  }
  .slip {
    transform-origin: 55px 50px;
    animation: slip 2.6s ease-in-out infinite;
  }
}
@keyframes swing {
  from {
    transform: rotate(-9deg);
  }
  to {
    transform: rotate(13deg);
  }
}
@keyframes slip {
  50% {
    transform: scaleY(1.2);
  }
}
</style>
