<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../world';
import { sideClosure } from './side-closure';
const props=defineProps<{game:State}>();
const closure=computed(()=>sideClosure(props.game));
</script>
<template>
  <svg v-if="closure" class="closure-props" viewBox="0 0 240 150" role="img" :aria-label="closure.scene" :data-outcome="closure.outcome" :data-side="closure.side">
    <ellipse cx="120" cy="139" rx="103" ry="9" fill="#10271c" opacity=".45"/>
    <g v-if="closure.side==='estate' && closure.outcome==='shared'">
      <path d="M14 129L68 94 198 112 153 147Z" fill="#584f35" stroke="#a99864"/>
      <path d="M60 139L103 104M108 144L150 109" stroke="#acc3ba" stroke-width="4"/>
      <g v-for="x in [58,108,159]" :key="x" :transform="`translate(${x} 0)`">
        <path d="M0 126v-19m0 10q-20-12-14-17 15 0 14 17m0-5q18-16 20-7-7 12-20 7" fill="#698865" stroke="#a6b886"/>
        <path d="M7 114V57" stroke="#a18a5b" stroke-width="4"/><path d="M-2 51h24v34H-2z" fill="#c0ab78" stroke="#675235"/>
        <path d="M5 59h10m-10 8h10m-10 8h8" stroke="#65553c"/>
      </g>
    </g>
    <g v-else-if="closure.side==='estate' && closure.outcome==='split'">
      <path d="M34 91h92v47H34zM45 67h71v24H45zM133 103h73v35h-73z" fill="#8d7049" stroke="#d4bc81" stroke-width="3"/>
      <path d="M51 91v46m57-46v46m40-34v34m42-34v34" stroke="#4c4434" stroke-width="5"/>
      <path v-if="closure.done" d="M39 94h82v10H39zM49 70h63v10H49zM138 106h63v8h-63z" fill="#302d23"/>
      <path d="M57 108h46v18H57z" fill="#d1c39d"/><text x="80" y="122" text-anchor="middle" font-size="12" fill="#493c2e">{{closure.done ? '已收讫' : '交接药材'}}</text>
    </g>
    <g v-else-if="closure.side==='snow' && closure.outcome==='public'">
      <path d="M62 136V35Q120 10 178 35v101Z" fill="#818d86" stroke="#c5ccc0" stroke-width="3"/>
      <path d="M81 50h78m-78 13h78m-78 13h78m-78 13h78m-78 13h60" stroke="#424e48" stroke-width="3"/>
      <path d="M35 135l12-28m-7 20l-9-6m162 16l-9-29" stroke="#899767" stroke-width="3"/>
      <circle cx="47" cy="107" r="5" fill="#e2dac4"/><circle cx="184" cy="108" r="5" fill="#e2dac4"/>
    </g>
    <g v-else-if="closure.side==='snow'">
      <path d="M32 132l18-34 38-8 28 43z" fill="#7e8c87" stroke="#b5c5be"/>
      <path d="M82 130V53m104 79V46" stroke="#776044" stroke-width="8"/>
      <path d="M80 65Q132 102 187 57M80 75Q132 110 187 67" fill="none" stroke="#cfb98a" stroke-width="4"/>
      <circle cx="84" cy="72" r="9" fill="none" stroke="#d9c89e" stroke-width="3"/>
    </g>
    <g v-else-if="closure.side==='inn' && closure.outcome==='roof'">
      <path d="M14 79L182 30 231 74 59 125Z" fill="#796d4e" stroke="#b5a07b" stroke-width="2"/>
      <path v-for="n in 12" :key="n" :d="`M${17+n*13} ${78-n*3.7}l44 43`" stroke="#c2ac7e" stroke-width="3" opacity=".75"/>
      <path d="M30 91L197 44M45 107L213 59" stroke="#6c5940" stroke-width="5"/>
      <path d="M30 89L197 42M45 105L213 57" stroke="#aa916a" stroke-width="2"/>
    </g>
    <g v-else>
      <path d="M99 140V40m45 100V40" stroke="#705f43" stroke-width="7"/>
      <path d="M52 36h137v57H52z" fill="#a88e61" stroke="#d7c493" stroke-width="3"/>
      <text x="120" y="71" text-anchor="middle" font-size="17" fill="#342f23">{{closure.side==='inn'?'旅亭歇脚':'逐筐验药'}}</text>

    </g>
  </svg>
</template>
<style scoped>
.closure-props[data-side="inn"][data-outcome="roof"]{left:68%;bottom:54%;width:14%;opacity:.72;filter:drop-shadow(0 3px 2px #201f1990)}
.closure-props{position:absolute;width:clamp(150px,19vw,260px);height:auto;left:17%;bottom:16%;pointer-events:none;filter:drop-shadow(0 5px 4px #09120b88);animation:closure-appear .65s ease-out}
@keyframes closure-appear{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.closure-props{animation:none}}
</style>
