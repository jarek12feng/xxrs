<script setup lang="ts">
import type { ArtifactEffect, HandTool } from "./artifact-effects";

defineProps<{ shape: ArtifactEffect["shape"] | HandTool }>();
</script>

<template>
  <!-- The painted mark travels with the actual item. Keep one node across the four beats. -->
  <span class="relic-entrance" :data-shape="shape" aria-hidden="true">
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-linecap="round">
      <g v-if="shape === 'vial'">
        <path class="wash" d="M100 159Q51 163 21 108Q47 107 68 123Q45 96 53 56Q85 79 100 119Q113 79 147 56Q155 96 132 123Q153 107 179 108Q149 163 100 159Z"/>
        <path d="M75 150Q38 133 29 112M124 150Q162 133 171 112M62 111Q52 91 57 72M138 111Q148 91 143 72"/>
        <path class="gold" d="M33 146Q-2 156 58 162T163 152Q171 147 154 145M60 170Q97 177 141 167"/>
        <path class="ink" d="M39 87Q48 103 37 101Q31 100 39 87M162 58Q174 83 161 79Q152 76 162 58M147 36Q154 47 147 46T147 36"/>
      </g>
      <g v-else-if="shape === 'bell'">
        <path class="wash" d="M19 139L55 83L62 97L90 45L130 98L144 72L183 139Q99 122 19 139Z"/>
        <path d="M9 133Q34 129 53 92L61 101M142 93L147 85Q175 132 193 132M165 146C206 138 188 117 173 127C163 135 178 138 178 130M35 146C-6 138 12 117 27 127C37 135 22 138 22 130"/>
        <ellipse class="gold" cx="100" cy="144" rx="78" ry="13"/>
      </g>
      <g v-else-if="shape === 'mirror'">
        <circle class="wash" cx="97" cy="81" r="55"/>
        <circle class="gold" cx="97" cy="81" r="49" stroke-dasharray="66 4 3 4"/>
        <path class="ink" d="M12 85L87 77L40 38L95 71L106 5L104 73L165 20L110 78L193 74L111 85L164 120L100 90L52 153L88 88Z"/>
      </g>
      <g v-else-if="shape === 'cord'">
        <path class="ink" d="M36 133C-34 80 139 13 170 46C118 25 3 96 36 133M168 62C230 119 58 179 31 149C77 164 198 102 168 62"/>
        <path d="M6 109C17 49 182 9 174 60M193 79C186 137 19 184 23 127"/>
        <path class="gold" d="M31 90C38 66 70 47 117 34M116 158Q145 148 171 127"/>
      </g>
      <g v-else-if="shape === 'seal'" transform="translate(100 119) scale(1 .6) rotate(45)">
        <rect class="wash" x="-60" y="-60" width="120" height="120"/>
        <path class="gold" stroke-width="3" d="M-35-54H54V54H-54V-54H-42M-54-33H-65V-66H-32M39 54V42H53M-54 36H-37V54M-24 67H67V27"/>
        <path stroke-width="5" d="M-46-8V-44H-11M46 8V44H11M-24 44H-13V30H-46V-1M10-44H46V-11H35V-32H10"/>
      </g>
      <g v-else-if="shape === 'sword'">
        <path class="wash" d="M4 127C73 138 133 89 136 45Q163 92 125 112Q169 104 185 67C177 143 70 162 4 127Z"/>
        <path class="ink" d="M14 136Q123 162 170 104Q133 171 14 136M68 118Q130 92 134 54Q140 103 68 118"/>
        <path class="gold" d="M45 153Q134 175 175 119M33 116Q94 110 117 70"/>
      </g>
      <g v-else>
        <circle class="wash" cx="100" cy="100" r="62"/>
        <circle cx="100" cy="100" r="69" stroke-dasharray="87 6 9 6"/>
        <path class="gold" d="M30 100Q100 82 100 22Q100 82 170 100Q100 112 100 178Q100 112 30 100Z"/>
        <ellipse cx="100" cy="100" rx="90" ry="27" transform="rotate(-35 100 100)"/>
      </g>
    </svg>
  </span>
</template>

<style scoped>
.relic-entrance {
  position: absolute;
  inset: -50%;
  color: #93ffce;
  background: radial-gradient(closest-side, #fffceca1, currentColor 20%, transparent 75%);
  opacity: .6;
}
[data-shape="bell"] { color: #ffc45b; }
[data-shape="mirror"] { color: #fff3c9; }
[data-shape="cord"] { color: #ceeb9c; }
[data-shape="seal"] { color: #ff9562; }
[data-shape="sword"] { color: #55efe8; }
[data-shape="pearl"] { color: #a3caff; }
svg {
  display: block;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 0 3px currentColor);
  stroke-width: 1.6;
}
.wash { fill: currentColor; fill-opacity: .23; }
.gold { stroke: #ffe6a4; }
.ink { fill: #f5fff2; stroke: none; }
@media (prefers-reduced-motion: no-preference) {
  /* Cross the approach/strike boundary without inheriting a new duration at each beat. */
  .relic-entrance { animation: unveil calc(480ms * var(--duel-scale, 1)) ease-out both; }
  @keyframes unveil {
    from { transform: scale(.35); opacity: 0; }
    28%, 52% { transform: scale(1); opacity: 1; }
    to { transform: scale(1.16); opacity: 0; }
  }
}
</style>
