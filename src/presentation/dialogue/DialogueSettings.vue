<script setup lang="ts">
import { ref } from 'vue';
import { dialogueSpeed, setDialogueSpeed, type DialogueSpeed } from './preferences';
const notice = ref('');
function change(event: Event) {
  const saved = setDialogueSpeed((event.target as HTMLSelectElement).value as DialogueSpeed);
  notice.value = saved ? '' : '本次已生效，但未能记住设置。';
}
</script>

<template>
  <section class="dialogue-settings" aria-label="对白设置">
    <label>对白文字速度
      <select :value="dialogueSpeed" aria-label="对白文字速度" @change="change">
        <option value="normal">正常</option><option value="fast">快速</option><option value="instant">即时显示</option>
      </select>
    </label>
    <p>点击对白或按空格补全本句，再按一次读下一句。即时显示会展开全部对白。</p>
    <p v-if="notice" role="status">{{ notice }}</p>
  </section>
</template>

<style scoped>
.dialogue-settings { margin-top:16px; }
.dialogue-settings label { display:flex; align-items:center; gap:12px; white-space:nowrap; }
.dialogue-settings select { width:auto; margin:0; }
</style>
