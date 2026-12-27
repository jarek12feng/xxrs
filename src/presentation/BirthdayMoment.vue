<script setup lang="ts">
import { useCinema } from "./cinema";

defineProps<{ reduced: boolean }>();
const emit = defineEmits<{ close: [] }>();
const show = useCinema();
function watchReflection() {
  if (show?.({ kind: "comingOfAge" })) emit("close");
}
</script>

<template>
  <section class="birthday" aria-label="年满十八">
    <strong>年满十八</strong>
    <p>你端起茶盏，水面映出一双眉眼。还没看清，茶水就晃开了。屋外，溪水潺潺。</p>
    <button v-if="show && !reduced" @click="watchReflection">去溪边照影</button>
    <button @click="emit('close')">收起</button>
  </section>
</template>

<style scoped>
.birthday { margin: 10px 0; padding: 10px 0; border-block: 1px solid #c7b48655; }
.birthday strong { color: #efd49f; letter-spacing: .12em; }
.birthday p { margin: 6px 0 10px; line-height: 1.6; font-size: 15px; }
.birthday button { padding: 7px 12px; background: #294c40; border: 1px solid #ae904e; color: #ffe2a4; cursor: pointer; }
.birthday button:last-child { background: transparent; border-color: transparent; color: inherit; }
.birthday button:last-child:hover { color: #ffe2a4; }
.birthday button:hover { background: #376052; }
</style>
