<script setup lang="ts">
import {inkYears} from "../timeline/ink-years";
import { authority, settledInk } from "./records";
import { mountainLetters } from "./homecoming";
import InkVault from "./InkVault.vue";
import WenCourt from "./WenCourt.vue";
import { wenStory } from "./mentor";
import { computed, nextTick, ref, watch } from "vue";
import { useCinema } from "../presentation/cinema";
import type { State, Intent } from "../world";
import type { SoundCue } from "../sound-cues";
import { standing } from "../recognition/standing";
import { characterArt, heroArt } from "../presentation/art";
import { useSceneScore } from "../presentation/scene-score";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { atHall, holds, wardKey, type HallKey } from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [Intent]; sound: [SoundCue] }>();
const box = ref<HTMLDialogElement>();
const open = ref(false);
const here = computed(() => atHall(props.game));
const soul = computed(() => props.game.realm === 3);
const member = computed(() => props.game.journey.branch !== "none");
const rank = computed(() => standing(props.game));
const defended = computed(() => holds(props.game, wardKey(props.game)));
const fighting = ref(false);
const office = computed(() => authority(props.game));
const solved = computed(() => settledInk(props.game));
const letters = computed(() => mountainLetters(props.game));
const scene = ref<"arrival" | "ward" | "court" | "mentor" | "vault" | "office" | "letters">(
  "arrival",
);
const hint = ref("");
const { play, frame, stop } = useActorPlayback<"bow" | "cut" | "echo">();
const welcome = computed(() =>
  soul.value ? "grand-assembly" : "grand-golden",
);
useSceneScore(
  () =>
    open.value
      ? {
          chapter: "practice",
          music:
            scene.value === "office"
              ? "grand-assembly"
              : scene.value === "vault"
                ? solved.value
                  ? "vista"
                  : fighting.value
                    ? "crossing-blades"
                    : "grand-ruins"
                : scene.value === "mentor"
                  ? wenStory(props.game).gone
                    ? "one-brush"
                    : "home"
                  : scene.value === "ward"
                    ? "trial"
                    : scene.value === "arrival"
                      ? welcome.value
                      : "grand-mountains",
          dialogue: !frame.value && !fighting.value,
        }
      : undefined,
  "panel",
);
const screen = useCinema();
let welcomed: State["life"] | undefined;
function show() {
  if (!here.value || props.busy || open.value) return;
  const life = props.game.life;
  // A visit is optional. Only the player's later response to the ward is saved.
  if (!soul.value && !defended.value && welcomed !== life && screen?.({ kind: "homecoming" }, () => {
    nextTick(() => {
      if (box.value && here.value && props.game.life === life) enter(true);
    });
  })) {
    welcomed = life;
    return;
  }
  enter(false);
}
function enter(afterFilm: boolean) {
  scene.value = defended.value ? "court" : "arrival";
  hint.value = "";
  open.value = true;
  box.value?.showModal();
  if (!defended.value && !afterFilm) {
    emit("sound", "vault-bronze");
    play([{ value: "bow", durationMs: 1800 }]);
  }
}
function close() {
  stop();
  open.value = false;
  box.value?.close();
}
watch(here, (ok) => {
  if (!ok) close();
});
function take(choice: HallKey, useWard?: boolean) {
  if (!props.busy)
    emit("act", { type: "proofChronicle", action: { kind: "hall", choice, useWard } });
}
watch(defended, (yes) => {
  if (!open.value || !yes) return;
  play([{ value: soul.value ? "echo" : "cut", durationMs: 1800 }]);
  scene.value = "court";
  hint.value = "";
});
watch(office, (now, old) => {
  if (!open.value || scene.value !== "office") return;
  if ((now.command && !old.command) || (now.head && !old.head)) {
    play([{ value: "bow", durationMs: 1600 }]);
  }
  if (now.raider !== old.raider || now.defender !== old.defender) {

    play([{ value: "cut", durationMs: 1450 }]);
  }
});
function breakWard(right: boolean) {
  if (right) take(wardKey(props.game));
  else {
    hint.value = soul.value
      ? "北峰刚静，另两峰又起剑鸣。须同一刻按住三处。"
      : "剑符一触剑气，反将锋尖调向了山门。符脚怕火。";
    emit("sound", "stone-echo");
  }
}
</script>
<template>
  <button v-if="here" :disabled="busy" @click="show">
    {{ defended ? "青岳宗山门" : soul ? "万剑迎归" : "归山 · 听松金钟" }}
  </button>
  <Teleport to="body">
    <dialog
      ref="box"
      class="mountain-court"
      aria-label="青岳宗山门"
      @cancel.prevent="close"
      @keydown.stop
    >
      <section v-if="open" :data-frame="frame" class="grounds">
        <InkVault
          v-if="scene === 'vault'"
          :game="game"
          :busy="busy"
          @fight="fighting = $event"
          @finish="emit('act', { type: 'proofChronicle', action: $event })"
          @cache="
            emit('act', {
              type: 'proofChronicle',
              action: { kind: 'cache', box: $event },
            })
          "
          @back="scene = 'court'"
        />
        <WenCourt
          v-else-if="scene === 'mentor'"
          :game="game"
          :busy="busy"
          @take="take"
          @sound="emit('sound', $event)"
          @back="scene = 'court'"
        />
        <template v-else>
          <header>
            <b
              >听松山 ·
              {{
                scene === "ward"
                  ? "护山剑阵"
                  : scene === "office"
                    ? "掌令台"
                    : scene === "letters" ? "山门信架"
                    : "问剑台"
              }}</b
            ><small>{{ rank.status }}</small
            ><button @click="close">离开山门 ×</button>
          </header>
          <img
            class="player"
            :src="
              characterArt(
                heroArt(game),
                frame === 'cut'
                  ? 'attack'
                  : frame === 'echo' || scene === 'ward'
                    ? 'guard'
                    : 'idle',
              )
            "
            :alt="game.name"
          />
          <template v-if="frame === 'echo'"
            ><img
              v-for="x in [9, 52]"
              :key="x"
              class="echo"
              :style="{ left: x + '%' }"
              :src="characterArt(heroArt(game), 'attack')"
              alt=""
          /></template>
          <img
            class="head"
            :src="
              soul
                ? '/art/foundation-journey/frontier-mentor.webp'
                : '/art/review-fixes/duty-envoy.webp'
            "
            :style="{ scale: soul ? '1' : '-1 1' }"
            alt="青岳宗掌门"
          />
          <img
            v-for="(pic, i) in [
              'ferry-guard',
              'healer-sister',
              'rank-jiangwenhe',
              'rank-luoli',
            ]"
            :key="pic"
            class="junior"
            :src="'/art/foundation-journey/' + pic + '.webp'"
            :style="{ right: i * 9 + '%', height: 31 + (i % 2) * 2 + '%' }"
            alt="青岳宗弟子"
          />
          <img
            v-if="scene === 'office'"
            class="edict"
            src="/art/treasures/seal.webp"
            alt="护山令"
          />
          <svg
            v-if="
              scene === 'ward' ||
              scene === 'arrival' ||
              (scene === 'court' && frame)
            "
            viewBox="0 0 1000 500"
            aria-hidden="true"
            class="array"
          >
            <g
              v-for="(x, i) in soul ? [116, 369, 835] : [368]"
              :key="i"
              :transform="
                'translate(' + x + ' ' + (i === 1 ? 128 : 144) + ') scale(.66)'
              "
            >
              <circle r="76" />
              <circle r="85" stroke-dasharray="12 8" />
              <path
                v-for="n in 7"
                :key="n"
                :transform="'rotate(' + (n * 360) / 7 + ')'"
                d="M0 -96L5 -58L2 -36H10V-33H2V-20H-2V-33H-10V-36H-2L-5 -58Z"
              />
            </g>
          </svg>
          <div :key="[scene, hint, office.command, office.head, office.defender, office.raider].join('-')" class="words" aria-live="polite">
            <template v-if="scene === 'letters'">
              <b>药乡旧信　{{ letters.home }}</b>
              <p>{{ letters.ji }}</p>
              <p>{{ letters.lu }}</p>
              <button @click="scene = 'court'">收好旧信，回问剑台</button>
            </template>
            <template v-else-if="scene === 'office'">
              <template v-if="!office.command">
                <b
                  >掌门　“山下再递新帖，谁来查验，谁来守阵？这枚印，请您收下。”</b
                >
                <p>
                  接令可调丹堂、剑院弟子。三宗争渡时奉不奉太上长老印，仍由你决定。
                </p>
                <button :disabled="busy" @click="take('takeSeat')">
                  接任{{ office.title }}
                </button>
              </template>
              <template v-else>
                <b
                  >执事　“{{ rank.address }}，{{
                    solved ? "山门新印已换好" : "两院弟子听令"
                  }}。”</b
                >
                <p v-if="holds(game, 'inkGrave')">三峰阵钉已经拔净。乔砚墓前，断钉埋进了土里。</p>
                <p v-else-if="solved">
                  缄山会已破。门内换了印信，新入门的弟子须亲至药坪验帖。
                </p>
                <p v-else-if="office.defender">
                  青旗一落，灵脉断流。缄山会主攻势减弱，三宗争地首合减伤 5。
                </p>
                <p v-else-if="office.raider">
                  山腰火光乍起，剑院弟子带回七张印版。会主气势减六万，三宗争地首合增伤
                  7。
                </p>

                <template v-else>
                  <p>
                    两院只够合成一阵。封脉可减轻敌方攻势，夜袭可先破其护体。调令发出无法改派。
                  </p>
                  <button :disabled="busy" @click="take('sendGuard')">
                    调弟子封山截脉
                  </button>
                  <button :disabled="busy" @click="take('sendSword')">
                    命剑院夜袭印坊
                  </button>
                </template>
                <button
                  v-if="!soul && member && !office.head && game.conclave.stage"
                  :disabled="busy"
                  @click="take('leadHall')"
                >
                  接掌{{ game.journey.branch === "dan" ? "丹堂" : "剑院" }}
                </button>
              </template>
              <button
                @click="
                  stop();
                  scene = 'court';
                "
              >
                {{ office.command ? "返回问剑台" : "暂不领职" }}
              </button>
            </template>
            <template v-else-if="scene === 'arrival'">
              <p v-if="!soul">{{ letters.shop }}守门执事从案后起身，让开正中的石阶。</p>
              <strong
                >门下弟子　“恭迎{{ rank.address
                }}{{ member ? "回山" : "莅临青岳宗" }}！”</strong
              >
              <p>
                掌门　“{{
                  soul
                    ? "青岳宗开山以来，三峰的剑从未一同出鞘。今日这第一礼，由我来行。"
                    : member ? "先前你站在阶下等人唱名。今日这口钟，为你一人而鸣。"
                    : "道友，别在石阶下候着了。今日青岳宗鸣钟，迎的是你这位山外客。"
                }}”
              </p>
              <button
                @click="
                  scene = 'ward';
                  stop();
                  emit('sound', 'stone-echo');
                "
              >
                还礼，抬头看剑阵
              </button>
            </template>
            <template v-else-if="scene === 'ward'">
              <strong
                >执剑弟子　“{{
                  soul
                    ? "三座峰头同时落剑！再有一息，山门就要塌了！"
                    : "七道符全贴反了！剑一出鞘，它们就往人身上扑。方才师姐拿火折子一照，符脚倒缩了一寸！"
                }}”</strong
              >
              <p>
                {{
                  hint ||
                  (soul
                    ? "东峰先起一声长吟。北、西两峰随之转锋，剑尖齐指台下。"
                    : "阵心里藏着一缕黑烟。台下新弟子还没跑过石桥。")
                }}
              </p>
              <button @click="breakWard(false)">
                {{ soul ? "先封北峰" : "拔剑震符" }}
              </button>
              <button :disabled="busy" @click="breakWard(true)">
                {{ soul ? "元婴分念，同镇三峰" : "放出丹火，焚尽逆符" }}
              </button>
            </template>
            <template v-else>
              <strong>{{
                frame
                  ? soul
                    ? "一念分三，万剑归鞘"
                    : "七符化灰，护山阵反转"
                  : "掌门"
              }}</strong>
              <p v-if="holds(game, 'inkGrave')">掌门收起旧图。“断钉就留在那里吧。今后新帖，由我亲验。”</p>
              <p v-else-if="solved">
                执剑弟子将七枚新印放在案上。“按您的吩咐，旧印都收回了。山下来的孩子，见过掌药人才能进外院。”
              </p>
              <p v-else>
                {{
                  soul
                    ? "三枚窃阵钉落在阶前。掌门双手捧起断钉。“三峰弟子都在。请您发落。”"
                    : "执剑弟子从灰里拾起七枚铜屑。掌门捻起一片。“倒刻的松针……有人拿到了内山的阵图。”"
                }}
              </p>
              <button @click="stop(); scene = 'letters'; emit('sound', 'map-brush')">翻看山门旧信</button>
              <button
                @click="
                  stop();
                  scene = 'office';
                "
              >
                {{ office.command ? "持印发令" : "掌门授印" }}
              </button>
              <button
                @click="
                  scene = 'mentor';
                  stop();
                  emit('sound', 'apothecary-bell');
                "
              >
                后山药庐 ·
                {{ wenStory(game).gone ? "温蘅留下的旧帖" : "见温蘅" }}
              </button>
              <button
                v-if="soul && game.nascentJourney.growth.cultivation >= 600"
                @click="
                  stop();
                  scene = 'vault';
                "
              >
                {{ holds(game, 'inkGrave') ? '乔砚墓前' : solved ? "后山断印" : "缄山会 · 追查幕后主使" }}
              </button>
              <small v-else>{{
                soul
                  ? "元婴中期可分念循钉追凶。"
                  : holds(game, "bloodEdge") || holds(game, "bloodInk") || holds(game, "bloodHand")
                    ? "元婴中期回听松，循母印追查买帖人。"
                    : inkYears(game).archived?"外海古渡案房还封着桑月留下的血帖。":"外海古渡传来消息，有人冒用温蘅的印信。"
              }}</small>
              <button @click="close">离开问剑台</button>
            </template>
          </div>
        </template>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped>
.mountain-court {
  width: min(96vw, 167vh);
  height: min(93vh, 62vw);
  max-width: none;
  max-height: none;
  overflow: hidden;
  padding: 0;
  border: 1px solid #dda;
  color: #fff2cd;
  background: #122b29;
  font: clamp(15px, 1.32vw, 22px)/1.5 serif;
}
.mountain-court::backdrop {
  background: #061514de;
}
.grounds {
  position: relative;
  overflow: hidden;
  height: 100%;
  background:
    linear-gradient(#05212bbd, transparent 30%, #06111122 68%, #061f24da),
    url(/art/sect-contest/tingsong-empty-v1.webp) center/cover;
}
header,
:deep(.words) {
  position: absolute;
  z-index: 6;
  left: 4%;
  right: 4%;
}
header {
  top: 4%;
  display: flex;
  align-items: center;
  gap: 1em;
  text-shadow: 0 2px 6px #000;
}
header b {
  font-size: 1.45em;
}
header button {
  margin-left: auto;
}
:deep(.words) {
  display: block;
  font: inherit;
  text-align: left;
  bottom: 3%;
  padding: 1% 2%;
  background: #092824f2;
  border-block: 1px solid #d7bf83;
  max-height: 34%;
  box-sizing: border-box;
  overflow: auto;
}
:deep(p) {
  margin: 0.3em 0;
}
:deep(button) {
  cursor: pointer;
  color: inherit;
  font: inherit;
  background: #23443c;
  padding: 0.42em 0.88em;
  border: 1px solid #cbae73;
  margin-right: 0.4em;
}
:deep(button:hover) {
  background: #45624c;
}
.grounds > img {
  position: absolute;
  bottom: 37%;
  object-fit: contain;
  object-position: bottom;
  width: 20%;
  filter: drop-shadow(0 6px 4px #0c1416ad);
}
.grounds > .edict {
  left: 35%;
  bottom: 41%;
  height: 14%;
  width: 10%;
  filter: drop-shadow(0 0 16px gold);
}
.grounds > .player {
  left: 12%;
  width: 24%;
  height: 45%;
  z-index: 3;
}
.head {
  left: 40%;
  height: 44%;
}
.grounds > .junior {
  bottom: 45%;
  height: 32%;
  width: 10% !important;
  transform-origin: 50% 84%;
}
@media (max-width: 900px) {
  .mountain-court {
    height: min(93dvh, 115vw);
    font-size: 14px;
  }
  header { gap: .4em; }
  header b { font-size: 1.05em; }
  header small { display: none; }
  :deep(.words) { line-height: 1.35; }
}
.grounds > .echo {
  height: 47%;
  opacity: 0.66;
  filter: drop-shadow(0 0 10px cyan);
}
.array {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  stroke: #fff1ab;
  stroke-width: 2;
  fill: none;
  filter: drop-shadow(0 0 5px #eea732);
  pointer-events: none;
}
.array path {
  fill: #ffa83b66;
}
@media (prefers-reduced-motion: no-preference) {
  :deep(.words) {
    animation: court-words .28s ease-out both;
  }
  @keyframes court-words {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  [data-frame="bow"] .junior,
  [data-frame="bow"] .head {
    animation: bow 1.7s both;
    transform-origin: 50% 98%;
  }
  [data-frame="cut"] .player {
    animation: step 1.7s both;
  }
  [data-frame="echo"] .echo {
    animation: split 1.75s both;
  }
  [data-frame="cut"] .array,
  [data-frame="echo"] .array {
    animation: seal 1.7s both;
  }
  @keyframes bow {
    25%,
    70% {
      rotate: -16deg;
      translate: -4% 5%;
    }
  }
  @keyframes step {
    35%,
    68% {
      translate: 48%;
    }
  }
  @keyframes split {
    from {
      opacity: 0;
      left: 14%;
    }
    38%,
    75% {
      opacity: 0.75;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes seal {
    36% {
      filter: drop-shadow(0 0 15px gold);
      scale: 1.09;
    }
    to {
      scale: 0.25;
      opacity: 0;
    }
  }
}
</style>
