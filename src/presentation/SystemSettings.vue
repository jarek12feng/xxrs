<script setup lang="ts">
import { ref } from "vue";
import type { SoundSettings } from "../audio";
import DesktopDisplaySettings from "./DesktopDisplaySettings.vue";
import { useBattlePreferences } from "./battle-preferences";

const props = defineProps<{
  large: boolean;
  readingNotice: string;
  volumeStory: boolean;
  sound: SoundSettings;
  music: number;
  track: string;
  playing: string;
  audioNotice: string;
}>();
const emit = defineEmits<{
  size: [large: boolean];
  toggle: [];
  reset: [];
  volume: [channel: "music" | "ambience" | "effects", value: number];
  back: [];
}>();
const { hints, swift, setPace, setHints, notice } = useBattlePreferences()!;
const restored = ref(false);
const channels = [
  ["music", "剧情配乐"],
  ["ambience", "环境声"],
  ["effects", "行动音效"],
] as const;
function percent(channel: typeof channels[number][0]) {
  return Math.round(100 * (channel === "music" ? props.music : props.sound[channel]));
}
</script>

<template>
  <div class="settings-grid">
    <section aria-label="画面与阅读">
      <h3>画面与阅读</h3>
      <DesktopDisplaySettings />
      <div class="setting-line" role="group" aria-label="阅读字号">
        <span>阅读字号</span>
        <button :aria-pressed="!large" @click="emit('size', false)">标准</button>
        <button :aria-pressed="large" @click="emit('size', true)">大字</button>
      </div>
      <p class="sample" :class="{ large }">江上雾散，远山露出一线青色。</p>
      <p v-if="readingNotice" role="status">{{ readingNotice }}</p>
      <template v-if="volumeStory">
        <h3>斗法</h3>
        <div class="setting-line" role="group" aria-label="自动斗法速度">
          <span>自动斗法速度</span>
          <button :aria-pressed="!swift" @click="setPace(false)">常速</button>
          <button :aria-pressed="swift" @click="setPace(true)">快速</button>
        </div>
        <div class="setting-line">
          <span>开战时展开招解</span>
          <button aria-label="开战时展开招解" :aria-pressed="hints" @click="setHints(!hints)">{{ hints ? "已开启" : "已关闭" }}</button>
        </div>
        <p>交手时仍可展开或收起招解。快速斗法只缩短出招间隔。</p>
        <p v-if="notice" role="status">{{ notice }}</p>
      </template>
      <slot v-else />
    </section>
    <section aria-label="声音">
      <div class="setting-line">
        <h3>声音</h3>
        <button :aria-pressed="sound.enabled" @click="emit('toggle')">{{ sound.enabled ? "静音" : "开启声音" }}</button>
      </div>
      <p role="status">{{ !sound.enabled ? "已静音 · 调整音量后仍保持静音" : !music ? "剧情配乐已静音" : playing ? "正在播放 · " + playing : track ? "场景配乐 · " + track : "声音已开启" }}</p>
      <label v-for="[id, label] in channels" :key="id" class="volume-row">
        {{ label }} <span>{{ percent(id) }}%</span>
        <input type="range" :aria-label="label" :aria-valuetext="percent(id) + '%'" min="0" max="1" step="0.05"
          :value="percent(id) / 100" @input="restored = false; emit('volume', id, ($event.target as HTMLInputElement).valueAsNumber)" />
      </label>
      <button @click="emit('reset'); restored = true">恢复默认音量</button>
      <p v-if="audioNotice" role="status">{{ audioNotice }}</p>
      <p v-else-if="restored" role="status">已恢复默认音量。</p>
      <p v-else>切到后台时暂停播放。</p>
    </section>
    <footer class="setting-line">
      <span>调整立即生效，动效跟随系统偏好。</span>
      <button @click="emit('back')">返回菜单</button>
    </footer>
  </div>
</template>

<style scoped>
.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 0;
  font-size: 16px;
}
.settings-grid section:first-child { padding-right: 28px; }
.settings-grid section + section { padding-left: 28px; border-left: 1px solid #c1a36866; }
.modal[data-panel] .settings-grid h3 {
  margin: 0;
  font-size: 20px;
  letter-spacing: .12em;
  line-height: 40px;
  color: #f6d89e;
}
.modal[data-panel] .settings-grid p { font-size: 14px; line-height: 1.6; margin: 6px 0 12px; }
.modal[data-panel] .settings-grid .sample {
  margin: 12px 0 18px;
  padding: 12px;
  background: #0b201ed6;
  border-left: 2px solid #c7a669;
  color: #fff4d6;
  font-size: 16px;
}
.modal[data-panel] .settings-grid .sample.large { font-size: 19px; }
.setting-line { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-height: 44px; }
.modal[data-panel] .settings-grid .setting-line > :first-child { margin-right: auto; }
.modal[data-panel] .settings-grid button { margin: 0; padding: 8px 14px; min-height: 38px; font-size: 15px; }
.modal[data-panel] .settings-grid button[aria-pressed=true] {
  color: #192c23;
  border-color: #f4daa0;
  background: #ebce92;
  font-weight: bold;
}
.settings-grid :is(button, input):focus-visible { outline: 2px solid #fff3c8; outline-offset: 3px; }
.volume-row { display: grid; grid-template-columns: 1fr auto; gap: 3px; margin: 14px 0; }
.volume-row span { color: #f5da9f; font-variant-numeric: tabular-nums; }
.volume-row input { grid-column: 1/-1; width: 100%; margin: 0; padding: 0; height: 24px; cursor: pointer; accent-color: #e4c289; }
footer { border-top: 1px solid #c1a36866; grid-column: 1/-1; margin: 0; padding: 14px 0 0; color: #d3c9b1; font-size: 14px; }
@media (max-width: 760px) {
  .settings-grid { grid-template-columns: minmax(0, 1fr); }
  .settings-grid section:first-child { padding: 0; }
  .settings-grid section + section { padding: 12px 0 0; border: 0; border-top: 1px solid #c1a36866; }
}
</style>
