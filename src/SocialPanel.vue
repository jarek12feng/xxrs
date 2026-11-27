<script setup lang="ts">
import SpiritOrderPicker from "./scene2d/combat/SpiritOrderPicker.vue";
import CombatField from "./scene2d/combat/CombatField.vue";
import ArenaBuildGuide from "./arena/ArenaBuildGuide.vue";
import ArenaOutcome from "./arena/ArenaOutcome.vue";
import ArenaForecast from "./arena/ArenaForecast.vue";
import type { CombatArt, SpiritOrder } from "./combat";
import { arenaArts, arenaMove as arenaResponse, artStance } from "./social";
import {useActorPlayback} from "./presentation/actor-action/use-actor-playback";
import { qiPeople, personReply } from "./qi-journey/people";
import type { CombatFeedback } from "./foundation-journey/feedback";
import { realmPressure, opponentRealmName } from "./realm-pressure";
import FoundationPanel from "./foundation-journey/FoundationPanel.vue";
import { companionPresent } from "./foundation-journey/progression";
import CompanionshipPanel from "./companionship/CompanionshipPanel.vue";
import OriginNotes from "./OriginNotes.vue";
import { trialBoard } from "./world-ambition";
import CharacterSprite from "./presentation/CharacterSprite.vue";
import { characterArt, heroArt, rivalArt } from "./presentation/art";
import { mainlineRomanceReady } from "./foundation-journey/heroine";
import { computed, ref, watch, nextTick } from "vue";
import { socialConversation } from "./social-conversation";
import SceneBackdrop from "./SceneBackdrop.vue";
import {
  companion,
  relationship,
  relationshipGoal,
  outingError,
  rivals,
  stances,
  duelIntent,
  turnPreview,
  arenaError,
  type State,
  type Intent,
  type Stance,
} from "./core";
const props = defineProps<{
  game: State;
  combatFeedback?: CombatFeedback | null;
  busy: boolean;
  running: boolean;
  mode: "relationship" | "arena";
}>();
const emit = defineEmits<{ act: [intent: Intent]; equipment: [] }>();
const artsOpen=ref(false);
const spiritOrder=ref<SpiritOrder>("rest");
watch(()=>props.game.social.arena.duel?.turn,()=>spiritOrder.value="rest");
const activeArts=computed(()=>arenaArts(props.game).map(a=>({...a,preview:turnPreview(props.game,artStance(a.move),a.id,spiritOrder.value)})));
const stanceChoices = computed(() =>
  (Object.entries(stances) as [Stance, string][]).map(([stance, label]) => ({
    stance,
    label,
    preview: turnPreview(props.game, stance,undefined,spiritOrder.value),
  })),
);
const ranking = computed(() => trialBoard(props.game));
const conversation = computed(() => socialConversation(props.game));
const who = computed(() => companion(props.game));
const patternLabel = (pattern: Stance[]) =>
  pattern.map((p) => stances[p]).join(" → ");
const locked = computed(
  () =>
    props.busy ||
    props.running ||
    props.game.status !== "alive" ||
    !!props.game.pending ||
    !!props.game.social.scene ||
    !!props.game.foundationJourney.duel,
);
const boardRealm = ref(
  props.game.social.arena.duel || props.game.realm === 0 ? "qi" : "foundation",
);
watch(
  () => props.game.foundationJourney.duel,
  (d) => {
    if (d) boardRealm.value = "foundation";
  },
);
const duel = computed(() => props.game.social.arena.duel);
const requestedArt=ref<CombatArt>(),lastArt=ref<CombatArt>();
watch(()=>duel.value?.turn,()=>{lastArt.value=requestedArt.value;requestedArt.value=undefined;});
function arenaMove(stance:Stance,art?:CombatArt){if(locked.value || resolving.value)return;requestedArt.value=art;emit('act',{type:'arenaTurn',stance,...(props.game.social.arena.duel?.spirit?{order:spiritOrder.value}:{}),...(art?{art}:{})});}
const arenaSnapshot=computed(()=>{
 const d=duel.value;if(!d)return null;
 const name=rivals[d.opponent].name,actor=rivalArt[name];
 return {id:`arena-${d.opponent}-${props.game.social.arena.losses}`,turn:d.turn,player:d.hp,enemy:d.enemyHp,enemyName:name,tell:arenaResponse(duelIntent(props.game)!),enemyImage:actor?characterArt(actor):undefined,effect:d.previous??'none'};
});
const arrival = ref<{ foe: string; result: "win" | "loss" | "withdraw" }>();
watch(() => props.game, (next, before) => {
  const current = next.social.arena, previous = before.social.arena;
  if (previous.duel && !current.duel && (current.wins > previous.wins || current.losses > previous.losses)) {
    arrival.value = {
      foe: rivals[previous.duel.opponent].name,
      result: current.wins > previous.wins ? "win" : next.injury > before.injury ? "loss" : "withdraw",
    };
  } else if (current.duel || !current.last) arrival.value = undefined;
});
const board = ref<HTMLElement>();
const playback=useActorPlayback<boolean>();
const resolving=computed(()=>playback.frame.value===true);
watch(
  () => duel.value?.turn,
  async (turn) => {
    playback.stop();
    if (turn === undefined) return;
    playback.play([{value:true,durationMs:650}]);
    await nextTick();
    board.value?.scrollIntoView({ block: "start", behavior: "instant" });
  },
);

const mood = computed(() =>
  props.mode === "arena"
    ? "arena"
    : props.game.social.memories.includes("night") || props.game.social.bonded
      ? "moon"
      : "day",
);
const backdrop = computed(() =>
  mood.value === "arena"
    ? "/scenes/sect-arena.png"
    : mood.value === "moon"
      ? "/scenes/moon-terrace.png"
      : "/scenes/mist-path.jpg",
);
const intentText: Record<Stance, string> = {
  break: "对手沉肩收势，护住中路，正在等你先动。",
  endure: "对手气息上扬，剑尖逼近，连攻后的换气很短。",
  discern: "对手脚下阵纹游走，身形与影子错开了半步。",
};
</script>
<template>
  <div class="social-content desktop-scene" :data-mood="mood">
    <nav v-if="mode === 'arena' && !duel" aria-label="试剑榜境界分组">
      <button :aria-pressed="boardRealm === 'qi'" @click="boardRealm = 'qi'">
        炼气组</button
      ><button
        :aria-pressed="boardRealm === 'foundation'"
        @click="boardRealm = 'foundation'"
      >
        筑基组</button
      ><button
        :aria-pressed="boardRealm === 'gold'"
        @click="boardRealm = 'gold'"
      >
        金丹组 · 诸宗会
      </button>
    </nav>
    <FoundationPanel
      :combat-feedback="combatFeedback"
      v-if="mode === 'arena' && boardRealm === 'foundation'"
      mode="board"
      :game="game"
      :busy="busy || running"
      @act="emit('act', $event)"
      @equipment="emit('equipment')"
    />
    <p v-else-if="mode === 'arena' && boardRealm === 'gold'">
      炼气、筑基分榜记名；金丹组另设于诸宗会。
    </p>
    <template v-else>
      <div v-if="mode === 'arena' && duel" class="arena-field" aria-label="擂台上的交锋">
        <CombatField :realm="game.realm" :snapshot="arenaSnapshot" :art="lastArt" :hero="heroArt(game.social.gender,game.realm)" :hero-name="game.name" />
        <p v-if="!duel.turn" class="arena-opening">{{ rivals[duel.opponent].name }}：“{{ rivals[duel.opponent].opening }}”</p>
      </div>
      <SceneBackdrop
        v-else-if="mode === 'arena' || companionPresent(game)"
        :key="mood"
        :image="backdrop"
        :title="
          mode === 'arena'
            ? '听松试剑榜'
            : mood === 'moon'
              ? '灯下，有人等你'
              : '山路上的相逢'
        "
        :eyebrow="
          mode === 'arena' ? '擂台交锋 · 胜负之外' : '一段缘分 · 一起走过的路'
        "
        :body="
          mode === 'arena'
            ? '松声越过擂台，台边有人低声议论上一场的剑势。你可以先观摩，也可以准备好之后，再报上自己的名字。'
            : who?.goal ||
              '暮色沿着山路落下。旅人的故事，往往从一次愿意停下来的相逢开始。'
        "
        :speaker="
          mode === 'relationship'
            ? who?.name
            : undefined
        "
        :portrait="mode === 'relationship' ? who?.portrait : undefined"
        :speech-turns="mode === 'relationship' ? conversation : undefined"
        :live-speech="mode === 'relationship' && conversation.length > 0"
      >
        <p
          v-if="
            mode === 'relationship' &&
            game.adventure.mist.settled &&
            game.adventure.mist.partner === 'companion'
          "
          class="scene-result"
        >
          雾海同行 ·
          {{
            game.adventure.mist.vow === "steady"
              ? "那一次，你先系好大家的归绳，才决定往前走。"
              : "那一次，你追查来信，也记得回应约好的撤退信号。"
          }}
          {{ who?.name }}记得你们一起走过的路；下一次的远行，也想与你一起商量。
        </p>
        <p
          v-if="mode === 'arena' && !duel && game.social.arena.last"
          class="scene-result"
          role="status"
        >
          {{ game.social.arena.last }}
        </p>
      </SceneBackdrop>
      <section
        class="scene-controls"
        :aria-label="mode === 'arena' ? '擂台操作区' : '人物互动操作区'"
      >
        <h3 v-if="mode !== 'arena' || !duel" class="controls-heading">
          {{ mode === "arena" ? "观摩与交锋" : "相识与相处" }}
        </h3>
        <template v-if="mode === 'relationship'">
          <template v-for="(npc, key) in qiPeople" :key="key">
            <details v-if="game.qiJourney.people[key]" class="qi-contact">
              <summary>{{ npc.name }} · {{ npc.role }}</summary>
              <img
                :src="npc.image"
                :alt="npc.name"
                width="90"
                height="120"
                loading="lazy"
              />
              <p>{{ personReply(game, key) }}</p>
              <p>前往洞府的“山下故人”，可练习或交付战利品。</p>
            </details>
          </template>
          <FoundationPanel
            :combat-feedback="combatFeedback"
            v-if="
              game.social.met &&
              game.realm >= 1 &&
              game.companionship.stage === 'done'
            "
            mode="relationship"
            :game="game"
            :busy="busy || running"
            @act="emit('act', $event)"
            @equipment="emit('equipment')"
          />
          <p v-if="companionPresent(game)" class="next-goal">
            {{ relationshipGoal(game) }}
          </p>
          <CompanionshipPanel
            v-if="game.social.gender !== 'male' && game.social.met && game.realm >= 1 && companionPresent(game)"
            :game="game"
            :busy="locked || !!duel"
            @act="emit('act', $event)"
            @equipment="emit('equipment')"
          />
          <details v-if="game.social.origins.length"><summary>旧日见闻 · {{ game.social.origins.length }} 则</summary>
          <OriginNotes
            :game="game"
            :busy="locked || !!duel"
            journal
            @act="emit('act', $event)"
          /></details>
          <div v-if="!game.social.gender" class="identity-choice">
            <template v-if="!game.foundationJourney.ferry">
              <p>此卷尚未记下身份。当前开放男修，可在此补记。</p>
              <button :disabled="locked || !!duel" @click="emit('act', { type: 'identity', gender: 'male' })">
                补记为男修
              </button>
            </template>
            <p v-else>此卷沿用原有渡口经历，可以继续修行。</p>
          </div>
          <template v-else-if="who && companionPresent(game)">
            <article>
              <span class="eyebrow"
                >{{ who.gender }}修 · 相识时 {{ who.age }} 岁</span
              >
              <strong
                >{{ relationship(game) }} · 好感 {{ game.social.affection }} /
                100</strong
              >
              <p class="muted">
                共同历险与相处可增进好感，同一段经历只增加一次。相处与结契均可自选，不影响突破。
              </p>
            </article>
            <button
              v-if="!game.social.met && game.social.gender !== 'male'"
              :disabled="locked || !!duel || game.age < 216 || game.realm < 1"
              @click="emit('act', { type: 'visit' })"
            >
              去山门外相识 · 一月 / 成年且筑基后开放
            </button>
            <p v-else-if="!game.social.met">筑基后沿山河地图的主线前往青嶂，和苏婉宁共同开路。</p>
            <div v-else class="relationship-steps">
              <button
                :disabled="locked || !!duel"
                @click="emit('act', { type: 'background' })"
              >
                聊聊家人与学艺的经历 · 不耗月份
              </button>
              <article
                v-for="(label, outing) in {
                  walk: '共勘旧路',
                  night: '灯下谈心',
                  watch: '赛后相叙',
                }"
                :key="outing"
              >
                <h4>{{ label }}</h4>
                <p class="muted">
                  {{
                    outingError(game, outing) ||
                    "对方愿意赴约；交谈中的选择会影响彼此的了解。"
                  }}
                </p>
                <button
                  :disabled="locked || !!duel || !!outingError(game, outing)"
                  @click="emit('act', { type: 'outing', outing })"
                >
                  {{
                    game.social.memories.includes(outing)
                      ? "已珍藏"
                      : "赴约 · 一月"
                  }}
                </button>
              </article>
              <button
                class="pledge-button"
                :disabled="
                  locked ||
                  !!duel ||
                  game.age < 216 ||
                  (game.social.gender === 'male' ? !mainlineRomanceReady(game) : (game.social.memories.length !== 3 || game.social.affection < 50)) ||
                  game.social.bonded
                "
                @click="emit('act', { type: 'confess' })"
              >
                {{
                  game.social.bonded
                    ? "两心相许 · 已定情"
                    : game.social.gender === "male" ? "表明心意" : "月下表明心意"
                }}
              </button>
              <small v-if="!game.social.bonded">{{ locked || duel ? '先处理眼前的事情，再来交谈。' : game.age < 216 ? '成年后可表明心意。' : game.social.gender === 'male' && !mainlineRomanceReady(game) ? '共同历险并重逢后，可再谈心意。' : game.social.gender !== 'male' && (game.social.memories.length !== 3 || game.social.affection < 50) ? '需三段共同经历、好感 50。' : '不耗月份或物资；交谈后仍可选择暂不定情。' }}</small>
            </div>
            <div v-if="game.social.bonded" class="keepsake">
              <h3>珍藏：{{ who.keepsake }}</h3>
              <p>{{ game.social.gender === "male" ? "“下次出关，记得先来找我。”" : "“夜里回来也无妨，灯给你留着。”" }}</p>
              <p class="muted">
                {{
                  game.foundationJourney.bond === "covenant"
                    ? "已结为道侣。"
                    : "已定情；同行历险、约好联络后，可再商议结契。"
                }}
              </p>
            </div>
            <details v-if="game.social.met" class="memory-review">
              <summary>回看共同记忆</summary>
              <p v-if="game.social.answers.meet">
                山门初逢：{{
                  {
                    bridge: "你与苏婉宁在青嶂共同开路，交换姓名。",
                    help: "你用灵草帮忙辨路。",
                    share: "你分享了识路心得。",
                    listen: "你认真听完了对方的故事。",
                  }[game.social.answers.meet as "bridge" | "help" | "share" | "listen"]
                }}
              </p>
              <p v-if="game.social.answers.walk">
                雨中旧路：{{
                  {
                    care: "你照料受伤药工，让对方安心记路。",
                    mark: "你与对方标出安全通路。",
                    stay: "你留下来陪大家走回去。",
                  }[game.social.answers.walk as "care" | "mark" | "stay"]
                }}
              </p>
              <p v-if="game.social.answers.night">
                灯下谈心：你们说出了各自的心愿与担忧。
              </p>
              <p v-if="game.social.answers.watch">
                胜负之外：你愿让对方看到认真准备、也会失误的自己。
              </p>
            </details>
          </template>
        </template>
        <template v-else>
          <p v-if="!duel" class="muted">
            本届试剑榜上有三位道友，散修也可报名。每场一月、灵石
            4，最多交锋六合；第四合起对手承接上一轮招式、伤害
            +2。先将对手气势归零且自身仍站稳才获胜，同归或六合未破均判负。
          </p>
          <ArenaOutcome v-if="!duel && game.social.arena.last" :receipt="game.social.arena.last"
            :hero="heroArt(game.social.gender,game.realm)" :name="game.name" :arrival="arrival" />
          <section v-if="!duel" class="trial-board" aria-label="本届试剑榜">
            <h3>{{ game.name }} · {{ ranking.title }}</h3>
            <p>听松山本届炼气组试剑记名。</p>
            <p>{{ ranking.response }}</p>
            <p v-if="ranking.next">
              下一位对手：{{ ranking.next }} · {{ ranking.requirement }}
            </p>
            <p v-else>{{ ranking.requirement }}</p>
          </section>
          <p v-if="!duel">
            胜场 {{ game.social.arena.wins }} / 3 · 败场
            {{ game.social.arena.losses }}
            <strong v-if="game.social.arena.wins === 3"
              >· 听松炼气组魁首</strong
            >
          </p>
          <div
            v-if="duel"
            ref="board"
            class="duel-board"
            :class="{ 'duel-resolving': resolving }"
            aria-live="polite"
          >
            <span class="eyebrow"
              >随身灵草 {{ game.herbs }}</span
            >
            <h3>
              {{ rivals[duel.opponent].name }} ·
              {{ opponentRealmName(rivals[duel.opponent]!) }} · 第
              {{ duel.turn + 1 }} 合 / 六合
            </h3>
            <div class="combatants">
              <div>
                <span
                  >你的气势
                  <strong>{{ duel.hp }} / {{ duel.maxHp }}</strong></span
                >
                <div
                  class="vital-track"
                  role="meter"
                  aria-label="你的气势"
                  :aria-valuenow="duel.hp"
                  :aria-valuemax="duel.maxHp"
                  aria-valuemin="0"
                >
                  <i :style="{ width: (100 * duel.hp) / duel.maxHp + '%' }"></i>
                </div>
              </div>
              <b class="clash-mark" aria-hidden="true">交锋</b>
              <div>
                <span
                  >对手气势
                  <strong
                    >{{ duel.enemyHp }} / {{ rivals[duel.opponent].hp }}</strong
                  ></span
                >
                <div
                  class="vital-track enemy"
                  role="meter"
                  aria-label="对手气势"
                  :aria-valuenow="duel.enemyHp"
                  :aria-valuemax="rivals[duel.opponent].hp"
                  aria-valuemin="0"
                >
                  <i
                    :style="{
                      width:
                        (100 * duel.enemyHp) / rivals[duel.opponent].hp + '%',
                    }"
                  ></i>
                </div>
              </div>
            </div>
            <p class="combat-intent" aria-live="polite">{{ intentText[duelIntent(game)!] }}</p>
            <small>{{ duel.turn >= 3 ? "对手已提劲，伤害 +2" : "第四合起，对手伤害 +2" }} · 六合未胜或双方同时倒下，均记负</small>
            <p class="combat-phase">
              {{ resolving ? "招式落定，稳住气息……" : "轮到你 · 选择应对" }}
            </p>
            <SpiritOrderPicker v-if="duel.spirit" v-model="spiritOrder" :pool="duel.spirit" :growth="game.nascentJourney.growth.cultivation" :site="false" :disabled="locked || resolving"/>
            <div v-if="activeArts.length" class="combat-tabs"><button :aria-pressed="!artsOpen" @click="artsOpen=false">基础攻守</button><button :aria-pressed="artsOpen" @click="artsOpen=true">功法与御器 · {{activeArts.length}}</button></div>
            <div v-if="artsOpen" class="stance-options">
              <button v-for="a in activeArts" :key="a.id" :disabled="locked || resolving || !!a.error || !a.preview" @click="arenaMove(artStance(a.move),a.id)"><strong>{{a.name}}</strong><small>{{a.error || a.hint}}</small><ArenaForecast v-if="a.preview" :preview="a.preview" /></button>
            </div>
            <div v-else class="stance-options">
              <button
                v-for="{ stance, label, preview } in stanceChoices"
                :key="stance"
                :disabled="locked || resolving"
                @click="arenaMove(stance)"
              >
                <strong>{{ label }}</strong>
                <ArenaForecast v-if="preview" :preview="preview" />
              </button>
            </div>
            <p v-if="duel.turn && duel.log.length" :key="duel.turn" class="combat-receipt" :class="{ 'combat-impact': resolving }" role="status">{{ duel.log.at(-1) }}</p>
            <details v-if="duel.log.length > 1">
              <summary>回看本场交锋</summary>
              <p v-for="(line, index) in duel.log" :key="index">{{ line }}</p>
            </details>
            <button
              :disabled="locked || resolving"
              @click="emit('act', { type: 'arenaWithdraw' })"
            >
              主动认负 · 免受伤，报名费不退
            </button>
          </div>
          <template v-else
            ><article
              v-for="(rival, index) in rivals"
              :key="rival.name"
              class="rival-card"
              :class="{ 'rival-current': game.social.arena.wins === index }"
            >
              <div class="panel-heading">
                <h3>{{ rival.name }} · {{ opponentRealmName(rival) }}</h3>
                <span>{{
                  index < game.social.arena.wins
                    ? "已胜"
                    : index === game.social.arena.wins
                      ? "当前对手"
                      : "后续对手"
                }}</span>
              </div>
              <CharacterSprite
                v-if="rivalArt[rival.name]"
                style="height: 180px"
                :character="rivalArt[rival.name]!"
                :label="rival.name"
              />
              <p>{{ rival.style }} · {{ rival.story }}</p>
              <p>{{ realmPressure(game, rival).description }} 本场独自应战。</p>
              <small>首次胜利：{{ rival.prize }}</small
              ><template v-if="game.social.arena.wins === index"
                ><button
                  :disabled="
                    locked || game.social.arena.scouted.includes(index)
                  "
                  @click="emit('act', { type: 'arenaScout' })"
                >
                  {{
                    game.social.arena.scouted.includes(index)
                      ? "已观摩"
                      : "观摩招式 · 不耗时间"
                  }}
                </button>
                <p
                  v-if="game.social.arena.scouted.includes(index)"
                  class="intent-hint"
                >
                  来招循环：{{
                    patternLabel(rival.pattern)
                  }}。胜负还取决于气势与装配，开战前准备好。
                </p>
                <p class="muted">
                  {{
                    arenaError(game) ||
                    "可登台。气势不足时，先凝神、研读、固本或准备灵器。"
                  }}
                </p>
                <button
                  :disabled="locked || !!arenaError(game)"
                  @click="emit('act', { type: 'arenaStart' })"
                >
                  登台挑战 · 一月 / 灵石 4
                </button></template
              >
            </article></template
          >
          <ArenaBuildGuide v-if="!duel" />
          <p
            v-if="
              game.social.arena.invited &&
              !game.social.memories.includes('watch')
            "
            class="next-goal"
          >
            {{
              who?.name
            }}在台下等你。完成前面的相处后，可在「人物缘分」赴赛后邀约。
          </p>
        </template>
      </section>
    </template>
  </div>
</template>
<style>
.duel-board {
  color: #f4eedc;
  background: #172923;
  scroll-margin-top: 64px;
}
.combatants {
  display: grid;
  grid-template-columns: 1fr 36px 1fr;
  gap: 8px;
  align-items: center;
  margin: 18px 0;
}
.combatants > div {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
  text-align: center;
}
.fighter-seal {
  display: grid;
  place-items: center;
  align-self: center;
  border: 1px solid #5e8272;
  border-radius: 50%;
  width: 52px;
  height: 52px;
  background: #284d41;
  color: #f1e5c4;
  font: 28px serif;
}
.fighter-seal.enemy {
  background: #664439;
  border-color: #9d705a;
}
.clash-mark {
  font: 12px serif;
  color: #8d7a53;
  text-align: center;
}
.combatants > div > span:not(.fighter-seal) {
  font-size: 12px;
}
.combatants strong {
  display: block;
  margin-top: 4px;
  font-size: 17px;
}
.vital-track {
  height: 8px;
  border-radius: 9px;
  background: #284d4120;
  overflow: hidden;
}
.vital-track i {
  display: block;
  height: 100%;
  background: #52775b;
  transition: width 0.6s ease-out;
}
.vital-track.enemy i {
  background: #ab7860;
}
.combat-receipt {
  padding: 12px;
  background: #263b30;
  color: #f4eedc;
  border-left: 3px solid #6c8464;
  line-height: 1.8;
  font-size: 14px;
}
.combat-intent {
  padding: 12px;
  border: 1px solid #c5c5ab;
  background: #26352e;
  color: #f4eedc;
  line-height: 1.7;
  font-size: 14px;
}
.combat-intent strong {
  display: block;
  color: #cbe0b8;
  margin-bottom: 6px;
}
.combat-phase {
  font-size: 12px;
  color: #cbe0b8;
}
.combat-impact {
  animation: combat-impact 0.6s ease-out;
}
.duel-resolving .fighter-seal {
  animation: combat-lunge 0.6s ease-out;
}
.duel-resolving .fighter-seal.enemy {
  animation-direction: reverse;
}
.duel-board .stance-options button {
  min-height: 58px;
}
.duel-board .stance-options {
  gap: 8px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.duel-board .stance-options button {
  padding: 12px 6px;
  min-height: 88px;
  min-width: 0;
  font-size: 15px;
}
.duel-board .stance-options small {
  font-size: 12px;
  line-height: 1.5;
  display: block;
  margin-top: 6px;
}
@keyframes combat-impact {
  from {
    box-shadow: 0 0 0 4px #c3ad7655;
    opacity: 0.4;
  }
  to {
    box-shadow: 0 0 0 0 transparent;
    opacity: 1;
  }
}
@keyframes combat-lunge {
  35% {
    transform: translateX(7px);
  }
  70% {
    transform: translateX(-3px);
  }
  to {
    transform: translateX(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .combat-impact,
  .duel-resolving .fighter-seal {
    animation: none;
  }
  .vital-track i {
    transition: none;
  }
}
</style>

<style>
.social-content .duel-board {
  color: #f4eedc;
  background: #172923;
}
@media (max-width: 650px) {
  .social-content .duel-board {
    padding: 10px;
    margin: 8px 0;
  }
  .social-content .duel-board .stance-options {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .social-content .duel-board .stance-options button {
    padding: 8px 3px;
    min-height: 90px;
    font-size: 13px;
  }
  .social-content .duel-board .combatants {
    margin: 8px 0;
  }
  .social-content .duel-board .fighter-seal {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }
  .social-content .duel-board .combat-intent,
  .social-content .duel-board .combat-receipt {
    padding: 8px;
    line-height: 1.5;
  }
}
</style>

<style scoped>
.social-content > nav,
.social-content > .foundation-panel {
  grid-column: 1 / -1;
}
.social-content > nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px;
  background: #e5e7db;
}
.social-content > nav button {
  min-height: 44px;
  padding: 8px 16px;
  border-radius: 6px;
  color: #18372e;
  background: #f7f6ed;
}
.social-content > nav button[aria-pressed="true"] {
  background: #234e41;
  color: #fff9e9;
}
</style>

<style scoped>
.duel-board .combat-tabs { display: flex; gap: 8px; margin: 8px 0; }
.duel-board .combat-tabs [aria-pressed="true"] { border-color: #dfc385; }
.duel-board .combat-numbers > span { display: block; }
.arena-opening{position:absolute;top:12px;left:5%;right:5%;margin:0;padding:8px 12px;color:#f4e8cb;background:#15271fe6;}
@media(min-width:901px){.social-content > .arena-field{height:clamp(340px,60vh,620px);position:sticky;top:12px;}}
.arena-field{position:relative;height:240px;background:linear-gradient(#132b1f66,#132b1faa),url(/scenes/sect-arena.png) center/cover}.arena-field :deep(.combat-player),.arena-field :deep(.combat-enemy){height:85%;bottom:5%}.arena-field :deep(.combat-name){bottom:15%}</style>

<style scoped>
.relationship-steps > article {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 2px 12px;
  padding: 10px 14px;
  margin: 10px 0;
  border: 1px solid #d9ddcf;
  border-radius: 7px;
}
.relationship-steps h4 {
  margin: 0;
}
.relationship-steps > article > p {
  grid-column: 1 / -1;
}
.relationship-steps > article > button {
  grid-area: 1 / 2;
  min-width: 104px;
  min-height: 36px;
  margin: 0;
  padding: 4px 12px;
  white-space: nowrap;
}
.relationship-steps > small { display:block; margin:8px 0; line-height:1.6; }
</style>
