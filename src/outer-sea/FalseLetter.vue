<script setup lang="ts">
import {inkYears} from "../timeline/ink-years";
import { computed, inject, ref, watch, onBeforeUnmount } from "vue";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { heroArt, characterArt } from "../presentation/art";
import { useSceneScore } from "../presentation/scene-score";
import { useSceneBackdrop } from "../presentation/scene-backdrop";
import { styleSoundKey } from "../scene2d/combat/style-sound";
import CombatField from "../scene2d/combat/CombatField.vue";
import {
  challengeInk,
  bloodRecord,
  bloodLimit,
  type BloodAction,
} from "./false-letter";
import { moves, type Move } from "../combat";
import type { State, Intent } from "../world";
import { earnedArts, prizeHint } from "../techniques/earned";
const props = defineProps<{ game: State; busy: boolean }>();
useSceneBackdrop(() => "/art/outer-sea/ferry.webp");
const emit = defineEmits<{ act: [Intent]; close: [] }>();
const years=computed(()=>inkYears(props.game));
const enemy=computed(()=>years.value.bladeEcho?"俞枭刀意":"俞枭");
const record = computed(() => bloodRecord(props.game));
const { frame, play } = useActorPlayback<"attack" | "guard">();
watch(record, (won) => {
  if (!won) return;
  const strike = won === "bloodEdge";
  sound?.play(strike ? "blade-pass" : "breath-cut");
  play([{ value: strike ? "attack" : "guard", durationMs: 1050 }]);
});
const stage = ref<"paper" | "seal" | "witness" | "fight">("paper");
const actions = ref<Move[]>([]);
const playing = ref(false);
const sound = inject(styleSoundKey, null);
onBeforeUnmount(() => {
  if (actions.value.length) sound?.stop();
});
const run = computed(() =>
  stage.value === "fight" && !record.value
    ? challengeInk(props.game, actions.value)
    : undefined,
);
const foe = computed(
  () => stage.value === "witness" || stage.value === "fight",
);
const relation = computed(() =>
  props.game.journey.branch === "none" ? "当年替散修抄路引的桑月" : "同门桑月",
);
const name = computed(() =>
  props.game.journey.branch === "none" ? "道友" : "师兄",
);
useSceneScore(() => ({
  chapter: "sea",
  music: record.value ? "one-brush" : run.value ? "crossing-blades" : "trial",
  dialogue: !run.value,
}));
function hit(m: Move) {
  if (playing.value || props.busy || run.value?.outcome !== "ongoing") return;
  actions.value = [...actions.value, m];
  sound?.play(m);
}
function finish(choice: BloodAction["choice"]) {
  if (!props.busy && !playing.value && run.value?.outcome === "win")
    emit("act", {
      type: "proofChronicle",
      action: { kind: "blood", moves: [...actions.value], choice },
    });
}
</script>
<template>
  <section class="writ" :data-verdict="frame" aria-label="外海古渡 · 伪帖案">
    <header>
      <h2>古渡 · {{ record ? "桑月的腰牌" : "血染的引荐纸" }}</h2>
      <button :disabled="busy || playing" @click="emit('close')">
        {{ run && !record ? "收回神念，暂离" : "回到古渡" }} ×
      </button>
    </header>
    <template v-if="run">
      <CombatField
        class="case-field"
        :scene-speech="null"
        :hero="heroArt(game)"
        :hero-name="game.name"
        :equipment="game"
        :realm="game.realm"
        :snapshot="{
          id: 'blood',
          turn: run.battle.turn,
          player: run.battle.hp,
          playerMax: run.battle.maxHp,
          enemy: run.battle.enemy,
          enemyMax: run.battle.maxEnemy,
          enemyName: enemy,
          enemyImage: '/art/characters/raider.webp',
          effect: run.previous,
          tell: run.tell,
          technique: run.technique,
        }"
        @playing="playing = $event"
      />
      <div class="meters">
        {{ game.name }}　{{ run.battle.hp }} /
        {{ run.battle.maxHp }}　　{{ enemy }}　{{ run.battle.enemy }} /
        {{ run.battle.maxEnemy }}
      </div>
    </template>
    <template v-else>
      <img
        class="hero"
        :src="
          characterArt(
            heroArt(game),
            frame ?? (foe && !record ? 'guard' : undefined),
          )
        "
        :alt="game.name"
      />
      <img
        v-if="(!record && foe) || frame"
        class="thief"
        :src="characterArt('raider', frame ? 'hurt' : undefined)"
        :alt="enemy" :style="years.bladeEcho?{opacity:.68}:{}"
      />
      <button
        v-else
        class="letter"
        :disabled="!!record || stage === 'seal'"
        @click="stage = 'seal'"
      >
        <img
          :src="
            record
              ? '/art/items/medicine-tag.webp'
              : '/art/items/family-letter.webp'
          "
          alt=""
        />{{ record ? "桑月" : stage === "seal" ? "印在折缝外" : "揭开血印" }}
      </button>
    </template>
    <article :key="frame || record || stage" aria-live="polite">
      <p v-if="frame">
        {{
          frame === "attack"
            ? "剑光横过石阶，半枚铜印坠入水中。"
            : "袖风卷走火符，刀背一沉，寸寸碎裂。"
        }}
      </p>
      <template v-else-if="record">
        <p v-if="years.bladeEcho">{{record==="bloodEdge"?"你一剑劈碎印中刀意，抽出断刀里的绢谱。火符烧尽了暗账。":"刀影散去。你抢下账册，执事对着封印里的口供，当堂勾销了桑月的罪名。"}}</p>
        <p v-else>
          {{
            record === "bloodEdge"
              ? "短刀落地，俞枭倒在石阶上。火舌舔过暗账，买帖人的姓名卷成了灰。你从断刀夹层抽出半幅绢谱。"
              : "你反折刀背，震断俞枭的刀脉，押他在堂前落了手印。执事用朱笔划掉桑月名下的罪状。血印遇水，浮起一行行细字。"
          }}
        </p>
        <b
          >已领悟{{
            prizeHint(
              record === "bloodEdge"
                ? earnedArts.bloodEdge
                : earnedArts.bloodInk,
              100,
            )
          }}</b
        >
        <p>{{ game.name }}　“桑月，腰牌我给你擦干净了。”</p>
        <small>铜印背面刻着倒松针。元婴中期，从古渡循归山海路到听松山问剑台，以分念循印寻出买帖人。</small>
      </template>
      <template v-else-if="stage === 'paper'">
        <p>
          {{years.archived?"案房启封。验状落款距你离乡整九十年，卷底压着一张海捕文书。":"渡头张着海捕文书。"}}{{
            relation
          }}，罪名是私卖温蘅署名的引荐帖。凭帖能过外院的第一道门，入门还须执事评议。文书下压着半张血纸。
        </p>
        <p>
          「{{
            name
          }}，还记得温执事折纸的手法么？你那一张，我替她磨的墨。带上原帖，来古渡认我。」
        </p>
        <button @click="stage = 'seal'">取出囊底旧帖，对一对折痕</button>
      </template>
      <template v-else-if="stage === 'seal'">
        <p>
          两张纸迎光一合。原帖的印泥藏在折缝里，伪帖却盖在折缝外。血印底下，桑月用指甲划出两个字，俞枭。
        </p>
        <p v-if="years.archived">仵作的验状里夹着半枚铜印。「死者右手紧握，掰开时，指缝里全是铜屑。」{{years.bladeEcho?"俞枭早已寿尽。你将印嵌回案底的断刀，三道白光映在水面。":"你放出收购残印的消息。夜里，案房外一声刀响。另一半印，正嵌在来人的刀镡上。"}}</p>
        <p v-else>
          仵作揭开白布。桑月手里还攥着半枚铜印。石阶上有人往袖中缩手，另一半铜印磕在刀镡上。
        </p>
        <button @click="stage = 'witness'">{{years.bladeEcho?"循断刀，唤出印中刀意":"截住佩刀人，合拢两枚残印"}}</button>
      </template>
      <template v-else-if="stage === 'witness'">
        <p>{{years.bladeEcho?"铜印里传来俞枭的声音":"俞枭"}}　“我刻温蘅的假印，每张收十块灵石。买帖的只问剑阵几时换岗。桑月偏要掰断我的印……让她认个罪，她也不肯。”</p>
        <p>{{ game.name }}　“她拿不到了。我替她拿。”</p>
        <button @click="stage = 'fight'">以神念锁住他的刀势</button
        >　六合内破势。神念交锋不耗灵草，失手可重试。
      </template>
      <template v-else-if="run">
        <b>{{ run.note }}</b>
        <template v-if="run.outcome === 'ongoing'">
          <p>
            第 {{ run.battle.turn + 1 }} / {{ bloodLimit }} 合　{{ run.clue }}
          </p>
          <button
            v-for="m in ['guard', 'strike', 'discern'] as const"
            :key="m"
            :disabled="busy || playing"
            @click="hit(m)"
          >
            {{ moves[m] }}
          </button>
        </template>
        <template v-else-if="run.outcome === 'loss'">
          <p>刀意荡开神念。你退到灯下。看清湿靴，再去封他退路。</p>
          <button :disabled="playing" @click="actions = []">
            重新锁住刀势
          </button>
        </template>
        <template v-else>
          <p>
            {{years.bladeEcho?"印中刀意扑向账册，封皮上的火符亮了。":"俞枭跪倒，袖里火符已经点着了账册。"}}{{years.bladeEcho?"":"“你要我的命，还是要替她翻案？”"}}
          </p>
          <button :disabled="busy || playing" @click="finish('bloodEdge')">
            {{years.bladeEcho?"斩刀意":"斩俞枭"}}，取断刀 · 守转攻增伤
          </button>
          <button :disabled="busy || playing" @click="finish('bloodInk')">
            灭火夺账，{{years.bladeEcho?"留下口供":"废其刀脉"}} · 攻转辨护身
          </button>
        </template>
      </template>
    </article>
  </section>
</template>
<style scoped>
.writ.writ {
  position: relative;
  height: calc(100dvh - 154px);
  width: 100%;
  min-height: 480px;
  flex: none;
  overflow: hidden;
  isolation: isolate;
  color: #fbeaca;
  background:
    linear-gradient(#07171bbb, #0a202738 40%, #031517de),
    url(/art/outer-sea/ferry.webp) center/cover;
}
header,
.meters,
article {
  position: absolute;
  z-index: 5;
  text-shadow: 0 2px 4px #000;
}
header {
  top: 3%;
  left: 4%;
  right: 4%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
h2 {
  margin: 0;
  font: 24px serif;
}
.meters {
  top: 3%;
  left: 30%;
  width: 40%;
  text-align: center;
  background: #091b1ba6;
  padding: 0.35em;
}
.hero,
.thief {
  position: absolute;
  bottom: 28%;
  height: 56%;
  width: 28%;
  object-fit: contain;
  filter: drop-shadow(0 9px 6px #021314a6);
}
.hero {
  left: 13%;
}
.thief {
  right: 16%;
}
.writ button {
  font: inherit;
  background: #1a4039;
  color: #f9eac8;
  padding: 0.45em 0.9em;
  cursor: pointer;
  border: 1px solid #c8a76b;
  margin: 0.16em;
}
.writ button:hover {
  background: #346146;
}
.writ button:disabled {
  opacity: 0.68;
}
.writ .letter {
  position: absolute;
  left: 57%;
  top: 27%;
  background: #162827cf;
  transform: rotate(-6deg);
}
.letter img {
  display: block;
  width: clamp(100px, 11vw, 190px);
}
article {
  background: #0c2825f5;
  bottom: 4%;
  left: 7%;
  width: 86%;
  max-height: 40%;
  overflow: auto;
  padding: 12px 22px;
  box-sizing: border-box;
  border-block: 1px solid #ddc790;
  line-height: 1.8;
  text-wrap: pretty;
  scrollbar-width: thin;
}
article p {
  margin: 0 0 .5em;
}
@media (prefers-reduced-motion: no-preference) {
  article {
    animation: read-letter .26s ease-out backwards;
  }
  @keyframes read-letter {
    from { opacity: 0; translate: 0 6px; }
  }
  .letter {
    animation: unfold 0.4s ease-out;
  }
  [data-verdict] .hero {
    animation: close-in 1.05s ease-out both;
  }
  [data-verdict] .thief {
    animation: fall 0.8s 0.24s ease-in forwards;
    transform-origin: bottom center;
  }
  @keyframes close-in {
    0% {
      translate: 0;
    }
    30%,
    100% {
      translate: 92%;
    }
  }
  @keyframes fall {
    to {
      translate: 8% 15%;
      rotate: 20deg;
      opacity: 0;
    }
  }
  @keyframes unfold {
    from {
      opacity: 0;
      translate: 0 10%;
    }
  }
}
</style>
