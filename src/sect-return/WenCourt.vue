<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import { characterArt, heroArt } from "../presentation/art";
import { wenStory } from "./mentor";
import { wenTitle } from "../recognition/mentors";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { holds, type HallKey } from "./rules";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ take: [HallKey]; back: [] }>();
const tale = computed(() => wenStory(props.game));
const master = computed(() => wenTitle(props.game));
const visiting = computed(() => !!tale.value.saved || props.game.realm === 3);
const checked = ref(false);
const { frame, play } = useActorPlayback<"save" | "loss" | "bow">();
watch(
  () => props.game.proofChronicle?.entries.at(-1)?.fact,
  (f) => {
    if (
      f === "saveWen" ||
      f === "loseWen" ||
      f === "wenIncense" ||
      f === "wenReunion"
    )
      play([
        {
          value: f === "saveWen" ? "save" : f === "loseWen" ? "loss" : "bow",
          durationMs: 1600,
        },
      ]);
  },
);
</script>
<template>
  <section
    class="hermitage"
    :class="{ danger: !visiting && !tale.gone }"
    :data-pose="frame"
  >
    <img
      class="hero"
      :src="
        characterArt(
          heroArt(game),
          frame === 'save'
            ? 'guard'
            : frame === 'loss'
              ? 'attack'
              : frame === 'bow' || tale.gone
                ? 'meditate'
                : 'idle',
        )
      "
      :alt="game.name"
    />
    <img
      v-if="!tale.gone || frame === 'loss'"
      class="mentor"
      src="/art/characters/wenheng.webp"
      alt="温蘅"
    />
    <div v-else class="shrine">温蘅之位</div>
    <div
      v-if="holds(game, 'wenIncense')"
      class="incense"
      aria-hidden="true"
    ></div>
    <button v-if="!checked" class="casket" @click="checked = true">
      <img src="/art/items/family-letter.webp" alt="" />翻开旧引荐帖
    </button>
    <div class="words" :key="frame ?? String(checked)" aria-live="polite">
      <template v-if="frame"
        ><b>{{
          frame === "save"
            ? "你一掌隔开毒焰。青线落回她的手心。"
            : frame === "loss"
              ? "剑锋挑落盗印人的面巾。身后，药庐的灯灭了。"
              : "你在阶下行了当年那一礼。"
        }}</b></template
      >
      <template v-else-if="!checked">
        <b>{{ tale.gone ? "掌药人" : "温蘅" }}</b>
        <p>
          {{
            tale.gone
              ? "“她把这张底稿留给您。说您当年手小，两只手才接得住。”"
              : "“还站在门口做什么？进来。那年请你来青岳宗的引荐帖，我这儿还留着底稿。认得这行字么？”"
          }}
        </p>
      </template>
      <template v-else-if="tale.gone">
        <b>{{ tale.lost ? "血溅针匣" : "后山最后一场雪" }}</b>
        <p>
          {{
            tale.lost
              ? "你追出去七步。回头时，毒焰已经穿过窗纸。她把最后一名学徒推出门，掌心还攥着半截青线。"
              : (tale.saved
                  ? "你挡下那道毒焰后，她又收了一个徒弟。"
                  : "掌药人递来一张旧脉案。末行写着「金丹，寿五百」。") +
                " 寿尽前夜，她还在灯下教人收针。次日雪停，药庐的门再没从里面打开。"
          }}
        </p>
        <p>{{ game.name }}　“{{ master }}，我来还您那一封信。”</p>
        <button
          v-if="!holds(game, 'wenIncense')"
          :disabled="busy"
          @click="emit('take', 'wenIncense')"
        >
          拈香，替山下的孩子写一封引荐帖
        </button>
        <p v-else>
          门外伸进两只小手。你将印朝里折，轻轻放在他手里。“别攥得太紧，墨还没干。”
        </p>
      </template>
      <template v-else-if="visiting">
        <b>温蘅　“瞧，你小时候把‘荐’字抠出了个洞。过来，手给我。”</b>
        <p>
          {{ game.name }}　“{{ master }}，{{
            game.realm === 3
              ? "我结婴了。山下人都叫我" +
                (game.journey.branch === "none" ? "真君" : "老祖") +
                "，只有您还要替我搭脉。"
              : tale.saved?.month === game.month ? "火灭了，我守在这儿。您把这一针缝完吧。"
                : "那年火符缠上的地方，阴雨天还疼么？"
          }}”
        </p>
        <p>
          她搭住你的腕子。<template v-if="tale.cultivation.stage==='金丹'">她结丹时留下的那道针痕，贴着你的脉轻轻一跳。</template>她松开手。“好，好。比头一回来时稳。”
        </p>
        <button
          v-if="game.realm === 3 && !holds(game, 'wenReunion')"
          :disabled="busy"
          @click="emit('take', 'wenReunion')"
        >
          收起法相，双手奉茶
        </button>
        <p v-if="holds(game, 'wenReunion')">
          她把茶推回你手边。杯底多了一粒蜜枣。“喝吧。这回没放黄连。”
        </p>
      </template>
      <template v-else>
        <b>窗棂一响，针匣下的火符突然泛青。盗印人正往后墙翻去。</b>
        <p>温蘅　“拦住那人！他把进山的暗记抄走了！”</p>
        <p>火丝已经缠上她的手腕。追出药庐，她便独自留在阵里。</p>
        <button :disabled="busy" @click="emit('take', 'saveWen')">
          留下护住{{ master }}，以丹火吞毒焰
        </button>
        <button :disabled="busy" @click="emit('take', 'loseWen')">
          舍下药庐，追出门夺印
        </button>
      </template>
      <button v-if="!frame" @click="emit('back')">返回问剑台</button>
    </div>
  </section>
</template>
<style scoped>
.hermitage {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(#04151877, transparent 40%, #031d1fc9),
    url(/scenes/apothecary.jpg) center/cover;
}
.hermitage > img {
  position: absolute;
  width: 25%;
  height: 54%;
  bottom: 32%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 6px 6px #112b26);
}
.hero {
  left: 20%;
}
.mentor {
  right: 19%;
  transform: scaleX(-1);
}
.casket,
.shrine {
  position: absolute;
  bottom: 37%;
  left: 46%;
  background: #231906be;
}
.casket img {
  width: 7vw;
  display: block;
  margin: auto;
}
.shrine {
  left: 65%;
  writing-mode: vertical-rl;
  font-size: 1.6em;
  letter-spacing: 0.2em;
  padding: 1em 0.5em;
  border: 3px double #dbc585;
}
.incense {
  position: absolute;
  bottom: 36%;
  left: 63%;
  width: 3px;
  height: 6%;
  background: #dfb874;
  box-shadow: 0 -4px 5px #ff8920;
}
.incense:before {
  content: "";
  position: absolute;
  bottom: 100%;
  height: 180%;
  width: 12px;
  background: #ffe7b8;
  filter: blur(6px);
  border-radius: 50%;
}
@media (prefers-reduced-motion: no-preference) {
  .incense:before {
    animation: drift 3s infinite ease-out;
  }
  [data-pose="bow"] .hero {
    animation: bow 1.6s ease-out;
  }
  @keyframes drift {
    from {
      translate: 0 20%;
      opacity: 0;
    }
    35% {
      opacity: 0.9;
    }
    to {
      translate: -20px -70%;
      opacity: 0;
    }
  }
  @keyframes bow {
    40%,
    75% {
      transform: translate(12%, 6%) rotate(9deg);
    }
  }
}
.danger .mentor {
  filter: drop-shadow(0 0 18px #8cfff4);
}
@media (prefers-reduced-motion: no-preference) {
  [data-pose="save"] .hero {
    animation: shield 1.6s both;
  }
  [data-pose="loss"] .mentor {
    animation: fade 1.6s both;
  }
  [data-pose="loss"] .hero {
    animation: chase 1.6s both;
  }
  @keyframes shield {
    30%,
    80% {
      translate: 70%;
      filter: drop-shadow(0 0 32px #ffcc6d);
    }
  }
  @keyframes chase {
    to {
      translate: 300%;
    }
  }
  @keyframes fade {
    to {
      opacity: 0;
      translate: 0 12%;
    }
  }
}
</style>
