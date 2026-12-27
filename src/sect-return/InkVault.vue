<script setup lang="ts">
import {inkYears} from "../timeline/ink-years";
import { vaultPrize, vaultNote, vaultOptions, treasures } from "./reward";
import { computed, ref, inject, onBeforeUnmount, watch } from "vue";
import { heroArt, characterArt } from "../presentation/art";
import { masterEvidence, settledInk } from "./records";
import { returnFacts, type InkVerdict } from "./facts";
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
const won = computed(() => settledInk(props.game));
const proof = computed(() => masterEvidence(key => holds(props.game, key)));
const verdict = computed(() => holds(props.game, "inkMaster") ? returnFacts.inkMaster :
  holds(props.game, "inkSpare") ? returnFacts.inkSpare : undefined);
const choices = computed(() => (["book", "artifact"] as const).map(box => ({
  box, names: vaultOptions(props.game, box).map(key => treasures[key].name).join("或"),
  locked: box === "artifact" && (!props.game.outerSea.attuned || !props.game.conclave.attuned),
})));
watch(won, done => { if (done) emit("fight", false); });
const bout = computed(() =>
  phase.value === "duel" && !won.value
    ? pursue(props.game, path.value)
    : undefined,
);
function hit(m: Move) {
  if (playing.value || props.busy || bout.value?.outcome !== "ongoing") return;
  path.value = [...path.value, m];
}
function finish(choice: "cutInk" | "judgeInk", verdict?: InkVerdict) {
  if (!playing.value && !props.busy)
    emit("finish", { kind: "hall", choice, verdict, moves: [...path.value] });
}
function track() {
  phase.value = "foe";
  sound?.play("bronze-crack");
}
onBeforeUnmount(() => {
  if (phase.value !== "track") sound?.stop();
  emit("fight", false);
});
</script>
<template>
  <section class="vault">
    <template v-if="bout">
      <CombatField terrain="seal"
        practice-sound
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
        :src="characterArt(heroArt(game), won ? 'idle' : 'guard')"
        :alt="game.name"
      />
      <img
        v-if="!won && phase === 'foe'"
        class="chief"
        src="/art/review-fixes/chengyuan-envoy-v1.webp"
        :alt="chief" :style="echo?{opacity:.62,filter:'grayscale(.6)'}:{}"
      />
      <img
        v-else-if="!holds(game, 'inkGrave')"
        class="ink"
        :src="
          prize ? '/art/' + prize.art + '.webp' : '/art/items/medicine-tag.webp'
        "
        :alt="prize?.name ?? '内山令牌'"
      />
      <div v-else class="grave">乔砚之墓</div>
    </template>
    <div class="words" :key="prize?.name || (won ? 'won' : phase)" aria-live="polite">
      <template v-if="holds(game, 'inkGrave')">
        <b>断钉埋进荒草。碑上「乔砚」二字，已看不清了。</b>
        <p>你拍去膝上的土。身后石门合拢，母印与两只石匣都留在山腹。</p>
      </template>
      <template v-else-if="won">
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
                  : holds(game, "bloodHand")
                    ? "古渡案房依你当年的手书重开旧卷，划去桑月的罪名。"
                  : holds(game, "bloodInk")
                    ? "桑月那页账，刻在碑首。"
                    : "石匠重新刻上遭诬者的姓名。")
              : "一道剑光落下，阵中人影连同母印一并化灰。后山七处暗门轰然塌陷。断壁后，一排弟子走回日光里。"
          }}
        </p>
        <p v-if="verdict">{{ verdict[0] }} · {{ verdict[2] }}</p>
        <p v-if="holds(game, 'cutInk') && (holds(game, 'bloodEdge') || holds(game, 'bloodHand'))">私账也随印烧了。桑月的名字留在了罪榜上。</p>
        <p v-if="prize">石匣已空 · {{ vaultNote(game) }}</p>
        <template v-else>
          <p>一根铜簧牵着两匣，只能取其一。{{ verdict ? "匣上已留取物的刻记。" : "匣内二物随机取其一。" }}<template v-if="!game.outerSea.attuned || !game.conclave.attuned">重炼须已温养镇潮印与定神珠。</template></p>
          <button v-for="item in choices" :key="item.box"
            :disabled="busy || item.locked"
            @click="emit('cache', item.box)">
            {{ item.box === "book" ? "取诀" : "重炼" }} · {{ item.names }}
          </button>
        </template>
      </template>
      <template v-else-if="phase === 'track'">
        <b>问剑台下 · 三峰钉尾都牵着同一根线</b>
        <p>{{ lead.evidence }}{{ lead.witness }}{{ lead.order }}{{echo?"乔砚早已寿尽。阵钉里还响着凿印声，一声连着一声。":""}}</p>
        <button @click="track">分念循线，撕开后山禁制</button>
        <button v-if="echo" :disabled="busy" @click="emit('finish', {kind:'hall', choice:'inkGrave'})">在乔砚墓前折钉 · 放下旧仇，永弃会审与秘藏</button>
      </template>
      <template v-else-if="phase === 'foe'">
        <b>石壁裂开。七个穿青岳弟子服的少年被铜钉锁在针谱下。每运一周天，谱上便多一行血字。</b>
        <p>{{chief}}　“拜师帖是我印的，针经是我拿的。没这几个徒弟试针，你敢练最后一页么？”</p>
        <p>
          {{ game.name }}　“{{
            holds(game, "loseWen")
              ? "你的人在药庐放火那夜，我追了七步。今天这七步，你自己走。"
              : holds(game, "wenSeal") ? "那一夜，你的印我取了，人我也救了。今日这七人，我照样带得走。"
              : "你换了他们的名字。现在，把锁脉钉交出来。"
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
          <p>阵门合拢，神念弹回崖顶。看水中倒影辨真身，印沉时先护体，等他托印再出手。</p>
          <button :disabled="playing" @click="path = []">重入阵门</button>
        </template>
        <template v-else>
          <p>母印开裂。{{echo?"残念缩回印底":"乔砚跌坐在石台上"}}。毁印立救七人，私账尽毁。{{ echo ? "封印" : "废去乔砚修为" }}会审可为受诬者正名。</p>
          <button :disabled="busy || playing" @click="finish('cutInk')">
            {{echo?"斩残念":"斩乔砚"}}，毁去母印
          </button>
          <button :disabled="busy || playing" @click="finish('judgeInk')">
            {{echo?"封印留证，交三宗会审":"废其修为，押赴三宗会审"}}
          </button>
          <button :disabled="busy || playing || !proof" @click="finish('judgeInk','inkMaster')">
            会审追查买主 · 认出剑诀与印心
          </button>
          <button :disabled="busy || playing" @click="finish('judgeInk','inkSpare')">
            会审放归试法学徒 · 认出护诀与珠髓
          </button>
          <small v-if="!proof">追查买主须有古渡暗账、药庐铜印或剑院缴回的印版。</small>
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
    url(/art/secret-realms/ink-vault.webp) center/cover;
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
  bottom: 37%;
  object-position: bottom;
}
.vault > .combat-field { bottom: 10%; }
.vault :deep(.combat-name) { bottom: -30px; }
.grave {
  position: absolute;
  bottom: 38%;
  left: 66%;
  writing-mode: vertical-rl;
  font-size: 1.6em;
  letter-spacing: .3em;
  padding: 1.1em .5em;
  border: 3px double #a1aa93;
  background: #233130eb;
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
