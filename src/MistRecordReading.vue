<script setup lang="ts">
import type { Mist } from "./mist";
import { archiveMargin } from "./mist-return";
import ShrineLetter from "./scene2d/ShrineLetter.vue";
defineProps<{ mist: Mist; oldCut?: boolean }>();
</script>
<template>
  <figure class="mist-reading">
    <template v-if="mist.stage === 'archive'">
      <figcaption>陈渡留存 · 护送册</figcaption>
      <p>{{ archiveMargin(mist) }}</p>
      <div class="register"><span>最后一队</span><strong>陆氏随行</strong><span>归期</span><i aria-label="未填写"></i></div>
    </template>
    <template v-else-if="mist.stage === 'home'">
      <figcaption>灯下的护送册</figcaption>
      <p>陆迟父亲的名字在护送人一栏。归期空着，墨线底下也没有被涂掉的字。</p>
    </template>
    <template v-else>
      <figcaption>{{ mist.revisited ? "避难室外 · 石壁拓文" : "旧山祠 · 门侧石缝" }}</figcaption>
      <template v-if="mist.revisited">
        <ShrineLetter v-if="oldCut" rubbing />
        <blockquote>若我未归，先带其他人下山。</blockquote>
        <p v-if="oldCut">当年伏肩劲石刻下那一竖，落在了句末。</p>
      </template>
      <p v-else>{{ mist.lamp ? "灯举得正，墙上只见灰。稍往旁边挪一寸，细凹里便积起一点金光。" : "门侧的灰泥断了一小截，指腹摸得到凹痕，顺着往下，却辨不出字。" }}</p>
    </template>
  </figure>
</template>
<style scoped>
.mist-reading { margin:0 0 12px; padding:14px 17px; color:#342e22; background:linear-gradient(110deg,#e4d8bb,#efe7d3 66%,#ddd1b3); border-left:3px double #986b45; }
.mist-reading figcaption { color:#65533c; font-size:.85em; letter-spacing:.08em; }
.mist-reading p,.mist-reading blockquote { color:#332f24; margin:.7em 0 0; line-height:1.7; font-family:"Songti SC",serif; }
.mist-reading blockquote { color:#493c27; font-size:1.18em; }
.register { display:grid; grid-template-columns:auto 1fr auto 1fr; align-items:center; gap:6px; margin-top:.8em; padding-top:.5em; border-top:1px solid #a78d66; }
.register span { color:#736042; font-size:.81em; }
.register i { min-height:.9em; border-bottom:1px solid #a69375; }
</style>
