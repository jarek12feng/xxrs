<script setup lang="ts">
import { inkYears } from "../timeline/ink-years";
import { lives, lifeAt } from "../timeline/cultivators";
import { holds } from "../sect-return/records";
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
const copied = computed(() => holds(props.game, "sangCopy"));
const blade = computed(() => lifeAt(lives.xiao, props.game.month));
const record = computed(() => bloodRecord(props.game));
const { frame, play } = useActorPlayback<"attack" | "guard">();
watch(record, (won) => {
  if (!won || won === "bloodHand") return;
  const strike = won === "bloodEdge";
  play([{ value: strike ? "attack" : "guard", durationMs: 1050 }]);
});
const stage = ref<"paper" | "seal" | "witness" | "fight">("paper");
const actions = ref<Move[]>([]);
const playing = ref(false);
const sound = inject(styleSoundKey, null);
onBeforeUnmount(() => { if (stage.value !== "paper") sound?.stop(); });
function overlay() {
  stage.value = "seal";
  sound?.play("map-brush");
}
function match() {
  stage.value = "witness";
  sound?.play("vault-bronze");
}
const run = computed(() =>
  stage.value === "fight" && !record.value
    ? challengeInk(props.game, actions.value)
    : undefined,
);
const foe = computed(
  () => stage.value === "witness" || stage.value === "fight",
);
const relation = computed(() =>
  copied.value ? "当年替你抄帖的桑月" : "青岳宗抄帖人桑月",
);
useSceneScore(() => ({
  chapter: "sea",
  music: record.value ? "one-brush" : run.value ? "crossing-blades" : "trial",
  dialogue: !run.value,
}));
function hit(m: Move) {
  if (playing.value || props.busy || run.value?.outcome !== "ongoing") return;
  actions.value = [...actions.value, m];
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
        practice-sound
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
      <div v-else-if="!record && stage === 'seal'" class="overlay" aria-label="原帖与伪帖迎光相叠">
        <span>原帖 <i>印</i> 折缝内</span>
        <span>伪帖 <i>印</i> 折缝外</span>
      </div>
      <button
        v-else
        class="letter"
        :disabled="!!record"
        @click="overlay"
      >
        <img
          :src="
            record
              ? '/art/items/medicine-tag.webp'
              : '/art/items/family-letter.webp'
          "
          alt=""
        />{{ record ? "桑月" : "揭开血印" }}
      </button>
    </template>
    <article :key="frame || record || stage" aria-live="polite">
      <p v-if="frame">
        {{
          frame === "attack"
            ? "一声金铁交击，断刀落在石阶上。铜印在火光里滚了两圈。"
            : "袖风掠过，火星尽灭。你一掌按住账册。"
        }}
      </p>
      <template v-else-if="record === 'bloodHand'">
        <b>案房收讫 · 桑月的腰牌</b>
        <p>执事将你验过的两张帖拓成一副，留一副印样送往听松。你接过腰牌，桑月的名字还在罪榜上。</p>
        <small>没有绢谱与暗账。元婴中期回听松山，可凭拓片削弱母印，在三宗会审时翻案。</small>
      </template>
      <template v-else-if="record">
        <p v-if="years.bladeEcho">{{record==="bloodEdge"?"印中刀意已散。你从断刀里抽出一幅绢谱，账册却烧得只剩一截线头。":"刀影散去。执事对过账册和印中口供，提笔勾销了桑月的罪名。你拂去纸灰，水印里显出一篇小字。"}}</p>
        <p v-else>
          {{
            record === "bloodEdge"
              ? "俞枭的手伸向断刀，指尖离刀柄还差半寸。「这回……怕是修不好了。」火舌舔过暗账，买帖人的姓名卷成了灰。你从断刀夹层抽出半幅绢谱。"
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
        <p>{{ record === "bloodEdge" ? "你领回桑月的腰牌，擦净牌上的积灰。堂前罪榜上，她的名字还在。" : "执事把桑月的腰牌交还给你。你将改过的判牍折好，和腰牌收在一处。" }}</p>
        <small>{{ record === "bloodEdge" ? "断刀背上还留着半个字。" : "账册上有七笔入山钱。" }}元婴中期，可从古渡循归山海路回听松山问剑台，以分念循阵钉追查幕后之人。</small>
      </template>
      <template v-else-if="stage === 'paper'">
        <p>
          {{years.archived?"案卷上的年款是你离乡后的第九十年。卷底的海捕文书早已泛黄。":"渡头张着海捕文书。"}}{{
            relation
          }}，罪名是私卖温蘅署名的引荐帖。文书下压着半张染血的伪帖，背面是桑月的字。
        </p>
        <p v-if="game.second?.flags.sealOutside">桌角那张退帖上的朱印，也是这样露在折缝外头。</p>
        <p>{{ copied ? "「你那张帖是我抄的。还记得温执事把印藏在哪儿么？把两张纸迎着光，叠起来。」" : "「请持温执事亲授的原帖，迎着光，对一对两张纸的折痕。」" }}</p>
        <button @click="overlay">取出旧帖，迎光重叠</button>
      </template>
      <template v-else-if="stage === 'seal'">
        <p>
          两张纸迎光一合。原帖的印泥藏在折缝里，伪帖却盖在折缝外。血印底下，桑月用指甲划出两个字，俞枭。
        </p>
        <p v-if="years.archived">仵作的验状里夹着半枚铜印。「死者右手紧握，掰开时，指缝里全是铜屑。」{{years.bladeEcho?"俞枭早已寿尽。你将印嵌回案底的断刀，三道白光映在水面。":"你放出收购残印的消息。夜里，案房外一声刀响。另一半印，正嵌在来人的刀镡上。"}}</p>
        <p v-else>
          仵作揭开白布。桑月手里还攥着半枚铜印。石阶上有人往袖中缩手，另一半铜印磕在刀镡上。
        </p>
        <button @click="match">{{years.bladeEcho?"循断刀，唤出印中刀意":"截住佩刀人，合拢两枚残印"}}</button>
        <button :disabled="busy" @click="emit('act',{ type: 'proofChronicle', action: {kind:'blood',choice:'bloodHand',moves:[]} })">
          转交案房 · 放弃亲审与功诀，留待三宗翻案
        </button>
      </template>
      <template v-else-if="stage === 'witness'">
        <p>两半铜印严丝合缝。{{ years.bladeEcho ? "刀意从印中醒来。" : "俞枭 · " + blade.label + "。" }}<template v-if="game.second?.flags.askedQin">刀镡上那个「晚」字露了出来。秦照晚说过，俞枭替她挡过一回火。</template><template v-else-if="holds(game,'qinOre') || holds(game,'qinLesson')">刀镡下的「晚」字，和那年炉边见过的一样。</template>印里响起一段旧日的争执。</p>
        <p>桑月　“俞枭！凭帖只能过外院头一道门。那些人买了你的假帖，又打听剑阵几时换岗……把账册给我！”</p>
        <p>俞枭　“十块灵石一张，钱货两清。他们问什么，关我什么事？松手！再不松手，我连人带账一块儿烧了！”</p>
        <p>{{years.bladeEcho?"断刀的刀镡弹开，露出一本缠着火符的薄册。刀影迎面劈来。":"俞枭按住刀镡，缝里露出裹着火符的账册一角。他猛地抽刀。"}}{{ game.name }}　“桑月要的这本账，今日我来取。”</p>
        <button @click="stage = 'fight'">以神念锁住刀势</button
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
            {{years.bladeEcho?"斩刀意":"斩俞枭"}}，取断刀，任账册烧尽 · 守转攻增伤
          </button>
          <button :disabled="busy || playing" @click="finish('bloodInk')">
            灭火夺账，{{years.bladeEcho?"留口供":"废其刀脉"}}，替桑月翻案 · 攻转辨护身
          </button>
        </template>
      </template>
      <small v-if="record && !frame && game.social.gender==='male' && game.month+3<lives.qin.end && game.proofChronicle?.entries.some(e=>e.fact===record && e.month===game.month)">渡口有人留话，三个月后，有位红衣刀客来问旧刀的下落。</small>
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
  top: 12%;
  left: 25%;
  width: 50%;
  text-align: center;
  background: #091b1ba6;
  padding: 0.35em;
}
.hero,
.thief {
  position: absolute;
  bottom: 40%;
  height: 44%;
  width: 28%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 9px 6px #021314a6);
}
.hero {
  left: 13%;
}
.thief {
  right: 16%;
}
.writ > .case-field { bottom: 18%; }
.overlay {
  position: absolute;
  top: 21%;
  right: 12%;
  width: 39%;
  height: 30%;
  display: grid;
  align-content: center;
  color: #442b1a;
  background: #ebdfbaa8;
  box-shadow: 0 0 25px #ffdf96a1;
  font: clamp(14px, 1.35vw, 24px) serif;
}
.overlay span {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: .7em 6%;
  border-block: 1px solid #63491a88;
  background: linear-gradient(90deg,#f6e6bc 49.6%, #88653d 50%,#e6d2a3 50.4%);
}
.overlay i {
  color: #a42116;
  border: 3px double currentColor;
  padding: .15em;
  font-style: normal;
  transform: rotate(-8deg);
}
.overlay span + span i { transform: translateX(175%) rotate(5deg); }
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
  top: 20%;
  background: #162827cf;
  transform: rotate(-6deg);
}
.letter img {
  display: block;
  width: clamp(78px, min(11vw, 21vh), 190px);
  max-height: 19vh;
  object-fit: contain;
}
article {
  background: #0c2825f5;
  bottom: 4%;
  left: 7%;
  width: 86%;
  max-height: 36%;
  overflow: auto;
  padding: 12px 22px;
  box-sizing: border-box;
  border-block: 1px solid #ddc790;
  line-height: 1.5;
  text-wrap: pretty;
  scrollbar-width: thin;
}
article p {
  margin: 0 0 .5em;
}
@media (max-width: 960px) {
  .meters {
    top: 14%;
    left: 4%;
    width: 92%;
    box-sizing: border-box;
  }
  article {
    left: 3%;
    width: 94%;
    padding: 10px 14px;
    line-height: 1.55;
  }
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
  .overlay span + span { animation: align-seal .55s ease-out both; }
  @keyframes align-seal {
    from { opacity: .45; transform: translate(12%, -25%) rotate(7deg); }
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
