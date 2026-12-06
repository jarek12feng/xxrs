<template>
  <div class="forest-clues">
    <div class="mud-trail" aria-hidden="true">
      <i v-for="step in 4" :key="step" class="sole" />
    </div>
    <slot />
  </div>
</template>

<style scoped>
/* Markers and prints use the same centered cover crop as the painted trail. */
:global(.stage-world:has(> .forest-clues)) { container-type: size; }
.forest-clues {
  position: absolute;
  width: max(100cqw, 177.68cqh);
  height: max(56.28cqw, 100cqh);
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  pointer-events: none;
}
.forest-clues :slotted(button) { pointer-events: auto; }
.mud-trail {
  position: absolute;
  left: 47.4%;
  top: 48%;
  width: 4.5%;
  height: 9.2%;
  transform: rotate(4deg);
}
.forest-clues:has([data-object="prints"]:focus-visible) .mud-trail {
  filter: drop-shadow(0 0 2px #fff3ca) drop-shadow(0 1px 3px #201c14);
}
.sole {
  position: absolute;
  width: 20%;
  height: 41%;
  /* Wet earth shows the rounded toe and flat heel of a cloth shoe. */
  border-radius: 52% 46% 26% 29%;
  background: linear-gradient(105deg, #514a389e, #26291ee3 42%, #403c2dde 80%, #a69b78a8);
  box-shadow: inset .8px 1px 2px #151a14aa, 1px 1px 1px #b6aa8780;
  transform: rotate(25deg) skewX(-8deg);
}
.sole:nth-child(1) { left: 8%; bottom: 0; }
.sole:nth-child(2) { left: 48%; bottom: 22%; transform: rotate(31deg) scale(.91); }
.sole:nth-child(3) { left: 42%; bottom: 48%; transform: rotate(25deg) scale(.77); }
.sole:nth-child(4) { left: 76%; bottom: 63%; transform: rotate(31deg) scale(.62); }
.sole:nth-child(odd) {
  clip-path: polygon(0 0,100% 0,100% 100%,26% 100%,26% 80%,0 77%);
}
.sole:nth-child(odd)::after {
  content: '';
  position: absolute;
  left: 10%;
  top: 59%;
  width: 83%;
  height: 1px;
  background: #baa77b;
  transform: rotate(-23deg);
}
</style>
