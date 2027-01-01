<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { lostUse } from "../economy/fortune";
import { treasureIds } from "../equipment/catalog";
import { artifactIds } from "../equipment/control";
import { inspectEquipment } from "../equipment/operations";
import { inventoryArtId } from "../presentation/art";
import ItemArt from "../presentation/ItemArt.vue";

const props = defineProps<{ game: State }>();
const tools = computed(() => {
  const s = props.game;
  const owned = artifactIds.filter(id => !lostUse(s, id));
  return (["sword", "vial", ...treasureIds, ...owned] as const).flatMap(id => {
    const { rank, active, definition } = inspectEquipment(s, id);
    if (!rank) return [];
    const art = inventoryArtId(s, id);
    const name = art === "tide-embryo" ? "潮纹剑胚" : definition.name;
    return [{ id, art, rank, active, name }];
  });
});
</script>
<template>
  <ul v-if="tools.length" class="carried-tools" aria-label="随身器物">
    <li v-for="tool in tools" :key="tool.id">
      <ItemArt :id="tool.art" :tier="tool.rank" :size="46" />
      {{ tool.name }}<small v-if="tool.active">出战</small>
    </li>
  </ul>
</template>
<style scoped>
.carried-tools {display:flex;flex-wrap:wrap;gap:.55em 1em;padding:0;list-style:none}
.carried-tools li {display:flex;gap:.4em;align-items:center;color:#ffedc6}
.carried-tools small {color:#9be4d2}
</style>
