<script setup lang="ts">
import {inkYears} from "../timeline/ink-years";
import { vaultPrize, vaultNote } from "./reward";
import { computed, ref, inject, onBeforeUnmount } from "vue";
import { heroArt } from "../presentation/art";
import { styleSoundKey } from "../scene2d/combat/style-sound";
import CombatField from "../scene2d/combat/CombatField.vue";
import type { State } from "../world";
import { moves, type Move } from "../combat";
import { pursue, pursuitLead } from "./pursuit";
import { holds, type HallAction } from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{
  back: [];
  cache: [box: "book" | "artifact"];
  finish: [HallAction];
  fight: [boolean];
}>();
const path = ref<Move[]>([]);
const playing = ref(false),
  phase = ref<"track" | "foe" | "duel">("track");
const sound = inject(styleSoundKey, null);
const prize = computed(() => vaultPrize(props.game));
const echo=computed(()=>inkYears(props.game).sealEcho);
const chief=computed(()=>echo.value?"乔砚残念":"乔砚");
const lead = computed(() => pursuitLead(props.game));
const won = computed(
  () => holds(props.game, "judgeInk") || holds(props.game, "cutInk"),
);
const bout = computed(() =>
  phase.value === "duel" && !won.value
    ? pursue(props.game, path.value)
    : undefined,
);
function hit(m: Move) {
  if (playing.value || props.busy || bout.value?.outcome !== "ongoing") return;
  path.value = [...path.value, m];
  sound?.play(m);
}
function finish(choice: "cutInk" | "judgeInk") {
  if (!playing.value && !props.busy)
    emit("finish", { kind: "hall", choice, moves: [...path.value] });
}
onBeforeUnmount(() => {
  if (path.value.length) sound?.stop();
  emit("fight", false);
});
</script>
<template>
  <section class="vault">
    <template v-if="bout">
      <CombatField
        :snapshot="{
          id: 'inkVault',
          turn: bout.battle.turn,
          player: bout.battle.hp,
          playerMax: bout.battle.maxHp,
          enemy: bout.battle.enemy,
          enemyMax: bout.battle.maxEnemy,
          enemyName: chief,
          enemyImage: '/art/review-fixes/chengyuan-envoy-v1.webp',
          effect: bout.previous,
          tell: bout.tell,
          technique: bout.technique,
        }"
        :realm="game.realm"
        :hero="heroArt(game)"
        :hero-name="game.name"
        :equipment="game"
        :scene-speech="null"
        @playing="playing = $event"
      />
      <div class="duel">
        缄山会 · 第 {{ Math.min(bout.battle.turn + 1, 8) }} 合　{{ game.name }}
        {{ bout.battle.hp }}　{{chief}} {{ bout.battle.enemy }}
      </div>
    </template>
    <template v-else>
      <img
        class="self"
        :src="'/art/hero-life/nascent-' + (won ? 'attack' : 'guard') + '.webp'"
        :alt="game.name"
      />
      <img
        v-if="!won && phase === 'foe'"
        class="chief"
        src="/art/review-fixes/chengyuan-envoy-v1.webp"
        :alt="chief" :style="echo?{opacity:.62,filter:'grayscale(.6)'}:{}"
      />
      <img
        v-else
        class="ink"
        :src="
          prize ? '/art/' + prize.art + '.webp' : '/art/items/medicine-tag.webp'
        "
        alt="内山令牌"
      />
    </template>
    <div class="words" aria-live="polite">
      <template v-if="won">
        <strong>{{
          holds(game, "judgeInk")
            ? "三宗会审 · 封尽暗门"
            : echo?"缄山破阵 · 一剑毁印":"缄山伏诛 · 一剑毁印"
        }}</strong>
        <p>
          {{
            holds(game, "judgeInk")
              ? (echo?"你把残念封回母印。三宗碑前，七笔私账随印光一一浮现。":"你废去乔砚修为，押他到三宗碑前逐个认印。掌药人从刻板上剜去七道假印。") +
                (holds(game, "bloodEdge")
                  ? "执事当众撤下桑月的罪榜。"
                  : holds(game, "bloodInk")
                    ? "桑月那页账，刻在碑首。"
                    : "石匠重新刻上遭诬者的姓名。")
              : "一道剑光落下，阵中人影连同母印一并化灰。后山七处暗门轰然塌陷。断壁后，一排弟子走回日光里。"
          }}
        </p>
        <p v-if="prize">石匣已空 · {{ vaultNote(game) }}</p>
        <template v-else>
          <p>
            一根铜簧牵着两匣，只能取其一。残卷中藏追印剑诀或藏峰真诀，宝匣可将镇潮印或定神珠重炼，原御器占用不变。
          </p>
          <button :disabled="busy" @click="emit('cache', 'book')">
            抽取一卷功诀
          </button>
          <button
            :disabled="busy || !game.outerSea.attuned || !game.conclave.attuned"
            @click="emit('cache', 'artifact')"
          >
            开宝匣重炼一件法宝
          </button>
        </template>
      </template>
      <template v-else-if="phase === 'track'">
        <b>问剑台下 · 三峰钉尾都牵着同一根线</b>
        <p>{{ lead.evidence }}{{ lead.witness }}{{ lead.order }}{{echo?"乔砚早已寿尽。阵钉里还响着凿印声，一声连着一声。":""}}</p>
        <button @click="phase = 'foe'">分念循线，撕开后山禁制</button>
      </template>
      <template v-else-if="phase === 'foe'">
        <b
          >{{chief}}　“温蘅一张帖，值一座山。凭它进了外院，我的人就能抄走换阵的时辰。”</b
        >
        <p>
          {{ game.name }}　“{{
            holds(game, "loseWen")
              ? "你的人在药庐放火那夜，我追了七步。今天这七步，你自己走。"
              : "我进山那天，她教我把印朝里折。你手上那七张，全折反了。"
          }}”
        </p>
        <button
          @click="
            phase = 'duel';
            emit('fight', true);
          "
        >
          以元婴入阵，{{echo?"锁住残念":"锁其真身"}}</button
        >　八合内破阵 · 神念被震退可重来
      </template>
      <template v-else-if="bout">
        <b>{{ bout.note }}</b>
        <template v-if="bout.outcome === 'ongoing'">
          <p>{{ bout.clue }}</p>
          <button
            v-for="m in ['guard', 'strike', 'discern'] as const"
            :key="m"
            :disabled="playing || busy"
            @click="hit(m)"
          >
            {{ moves[m] }}
          </button>
        </template>
        <template v-else-if="bout.outcome === 'loss'">
          <p>阵门合拢，神念弹回崖顶。</p>
          <button :disabled="playing" @click="path = []">重入阵门</button>
        </template>
        <template v-else>
          <p>母印开裂。{{echo?"残念缩回印底":"乔砚跌坐在石台上"}}，七处暗门一齐露出缝隙。</p>
          <button :disabled="busy || playing" @click="finish('cutInk')">
            {{echo?"斩残念":"斩乔砚"}}，毁去母印
          </button>
          <button :disabled="busy || playing" @click="finish('judgeInk')">
            {{echo?"封印留证，交三宗会审":"废其修为，押赴三宗会审"}}
          </button>
        </template>
      </template>
      <button :disabled="playing" @click="emit('back')">返回问剑台</button>
    </div>
  </section>
</template>
<style scoped>
.vault {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(#08151a99, transparent, #091e19b3),
    url(/art/secret-pact/zhaoxuan-chamber.webp) center/cover;
}
.duel {
  position: absolute;
  top: 2%;
  width: 100%;
  text-align: center;
  text-shadow: 1px 2px 3px black;
}
.vault > img {
  position: absolute;
  height: 50%;
  width: 27%;
  object-fit: contain;
  bottom: 31%;
}
.self {
  left: 14%;
}
.chief,
.ink {
  right: 15%;
}
.vault > .ink {
  height: 23%;
  bottom: 44%;
}
@media (prefers-reduced-motion: no-preference) {
  .chief {
    animation: arrive 0.65s ease-out;
  }
  @keyframes arrive {
    from {
      opacity: 0;
      translate: 15%;
    }
  }
}
</style>
