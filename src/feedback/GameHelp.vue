<script setup lang="ts">
import type { State } from "../world";
import { foundationGoal } from "../foundation";
import { build, playableScope } from "./build";
defineProps<{ game: State | null }>();
</script>
<template>
  <article class="help-book">
    <p>{{ playableScope }}</p>
    <p v-if="build.edition === 'demo'">筑基后，到听松行前居的试剑坡学御剑。走通青嶂归路并问到无名渡后，可在路图选择御剑。驾剑抵达目的地后完成试玩，结尾可导出存档。</p>
    <p v-else>此篇写罢，角色仍随你行事。可回访旧地、补完未竟之事，也可在试剑榜上再会群雄。</p>
    <h3>场景操作</h3>
    <p>点击人物、器物或道路的标记查看。也可按 <kbd>Tab</kbd> 切换焦点，再按 <kbd>Enter</kbd> 打开。</p>
    <div class="help-keys">
      <span><kbd>C</kbd>人物属性</span><span><kbd>M</kbd>地图</span><span><kbd>J</kbd>回看见闻</span><span><kbd>Esc</kbd>关闭面板</span>
    </div>
    <p>领到入道物资后，还可使用以下快捷键。</p>
    <div class="help-keys">
      <span><kbd>B</kbd>储物袋</span><span><kbd>E</kbd>更换装备</span><span><kbd>K</kbd>查看功法</span>
    </div>
    <h3>修行要诀</h3>
    <details>
      <summary>如何突破筑基</summary>
      <p>先完成药谷淬脉与内府凝元。炼气修为达到 360，根基至少 12，伤势清零，且持有一枚筑基丹，才能尝试突破。</p>
      <p>青石遗府<template v-if="game">第 {{ game.story.deadline }} 月</template>开府。备足 180 修为和一种破阵手段，便可入府寻丹、拓下丹方。失约后仍可独自重返。</p>
      <p>每次尝试耗一月，消耗一枚筑基丹。根基、剑意和护法会影响突破把握，行动前可查看。</p>
      <p>失败后先养伤、补足修为并循内府药图探采玉髓芝主药，再依方自炼或委托丹师，不必重闯遗府。自行炼丹须心得 4、神识 8。普通辅药可在坊市购买。</p>
      <p v-if="game?.realm === 0">当前准备：{{ foundationGoal(game) }}</p>
    </details>
    <details>
      <summary>修行与交锋</summary>
      <p>少时所长随身保留。识草，学完第一册就能采药。进药谷能循根引路，往后也能少守几个月丹炉。听风，在古阵能听出转机，日后修灵地也更快。入山后自选首册，换主修不会丢掉旧本事。</p>
      <p>炼气交手时，识草先辨后守，听风守后反击。点开人物属性看接招门槛。</p>
      <p>凝元后留意洞府案上的路引，十八年内出发。闭关、劳作和旅行都会耗掉这段时间。卖掉路引可立即换灵石，亲赴旧约则会改变筑基后的行程。错过也可照常筑基。</p>
    </details>
    <details>
      <summary>静修与破关</summary>
      <p>炼气后期、金丹后期和元婴养成都需静修多年。小周天贯通后，蒲团上可选清修或聚灵阵。清修不耗灵石。布阵按实际行功月数付费，出关即停。</p>
      <p>识草看根基，听风看剑意，悟性、心得与有效神识都能提高阵效。筑基失手后旧脉尚通，补回后期修为会快些。</p>
      <p>前期以吐纳和基础功法为主。中期进入药谷取凝露草。后期进入青石内府取凝元晶髓，炼化后才能继续晋升。师门护脉、自行炼化与坊市匠师各有成本。</p>
      <p>灵石来自劳作、差事与探索，闭关不会自行生财。炼气寿元基准一百年，筑基二百年。</p>
    </details>
    <details>
      <summary>神识与御器</summary>
      <p>根骨影响吐纳，悟性影响研读与炼丹，神识影响识阵、控火与御器容量。常规上限为炼气 12、筑基 24、金丹 48。沉井回声取法、研修分念诀是筑基中期前必要历练，上限永久+6。归潮后的古渡潮隙可选取澄神玉髓，再破限 6。</p>
      <p>每 3 点神识增加 1 点容量，最高 22，已出战器物共用容量。取得并温养法宝后，还需于宝物中择器出战。有效神识达到 18 后仅驾驭一器可专御，多器则按招式相互配合。</p>
      <p>识海创伤不扣永久神识，可于人物处免费调息或用养神药疗复。神识影响圆满与凝婴心神储备。普通主辅修功法需装配才生效。炼气和筑基的积累分别计算。寿元所余不足二十年时，吐纳收益逐步降低，可在闭关前查看预计时间。</p>
    </details>
    <details>
      <summary>洞府筹资与闭关</summary>
      <p>洞府筹资随境界变化，炼气时劳作，筑基疏引地脉，金丹用丹元镇潮，元婴镇守界隙。日常安排一次最多十二月，长关筹资可按所需年月另行确认。</p>
      <p>闭关时长随境界变化，元婴长关最长五十年，遇到瓶颈会提前出关。闭关固本可能跨过开府旧约，确认前请留意提醒。</p>
    </details>
    <details>
      <summary>出招与战后所得</summary>
      <p>看准来招再使功法招式，根骨能稳住守势，剑意能加重反击，悟性、心得和神识能助你辨影。在人物页可查看各档收益。</p>
      <p>战斗中既要看本合来招，也要看上一招的蓄势、探阵和换招收益。不必每场都沿用同一套连招。收势越干净，所得越厚。在半程之内了结、且气势尚余六成，可多得心得一点。心得已满，便不再多记。</p>
      <p>打得久些、伤得重些，只要过得了这一关，仍算过关，只是没有这份额外所得。败退后成果保留，可静养、补给、研修或精炼后再试。</p>
    </details>
    <details>
      <summary>保存与继续</summary>
      <p>每次行动保存成功后才显示结果。没有离线收益，切到后台会暂停。寿尽后可读取此前存档或另建独立角色，新角色不继承奖励与关系。请在“备份与迁移”定期导出。网页版清理站点数据或更换地址后可能看不到原存档，请只开一个游戏标签页。</p>
    </details>
  </article>
</template>

<style scoped>
.help-book { margin: 0 auto 1em; }
.modal .help-book p {
  line-height: 1.9;
  margin: .65em 0;
  text-wrap: pretty;
}
.modal .help-book h3 {
  display: flex;
  align-items: center;
  gap: .85em;
  margin: 1.35em 0 .5em;
  letter-spacing: .12em;
}
h3::after {
  content: "";
  height: 1px;
  flex: 1;
  background: linear-gradient(90deg,#bf9f60a6,transparent);
}
.help-keys { display: flex; flex-wrap: wrap; gap: .6em 1.6em; }
.help-keys span { display: flex; align-items: center; gap: .55em; }
kbd {
  display: inline-block;
  min-width: 2em;
  padding: 0 .45em;
  line-height: 1.6;
  text-align: center;
  color: #f6db9f;
  background: #071f1bcc;
  border: 1px solid #bda46b99;
  border-bottom-width: 2px;
  border-radius: 4px;
  font-size: .95em;
}
details { border-bottom: 1px solid #b0945d55; }
summary {
  cursor: pointer;
  padding: .7em .3em;
  line-height: 1.6;
  letter-spacing: .06em;
}
summary::marker, summary:hover, details[open] summary { color: #ffdb95; }
.modal .help-book details p { margin: 0 .5em .9em 1.5em; }
</style>
