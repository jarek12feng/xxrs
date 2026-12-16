<script setup lang="ts">
defineProps<{step:number;later?:boolean}>();
</script>
<template>
  <section class="snow-records" aria-label="旧门文书">
    <h3>{{ step === 0 ? '碑脚压着两卷纸' : step === 1 ? '石案上的两道令' : '从西门带回的绳头' }}</h3>
    <p v-if="step === 0">碑上刻着「全队撤回」。{{ later ? "旧令钤着季衡的印，诊页上还能辨出温蘅的名字。" : "季衡把一卷旧令搁在碑脚，温蘅的诊页还摊在她膝上。" }}</p>
    <template v-else>
      <p v-if="step >= 2">引绳吃得住一个人的分量。你把结霜的绳头放在西门令上，{{ later ? "守门弟子" : "季衡" }}用手压住了它。</p>
      <details :open="step === 1">
        <summary>对读旧令和诊页</summary>
        <dl>
        <dt>主门令</dt><dd>季衡的印。外阵已碎，封主门以挡雪潮。</dd>
        <dt>西门令</dt><dd>韩肃的落款。封西门的另令夹在挪售阵石的仓库副联里。</dd>
        <dt>原诊页</dt><dd>温蘅留下的伤者姓名，比报给山门的多。页边还记着送来证词的人家。</dd>
        </dl>
      </details>
    </template>
  </section>
</template>
<style scoped>
.snow-records {margin:0 0 12px;padding:12px 14px;background:#e7e1cf;color:#343d3b;border-left:3px solid #778c92}
.snow-records h3 {margin:0 0 6px;font:600 1.12em/1.45 'Songti SC',serif;color:#32423f}
.snow-records p,.snow-records dd {margin:0;line-height:1.6}
.snow-records summary {cursor:pointer;margin:5px 0;color:#445753}
.snow-records dl {display:grid;grid-template-columns:max-content 1fr;gap:4px 10px;margin:6px 0 0}
.snow-records dt {color:#794d36;font-weight:600}
</style>
