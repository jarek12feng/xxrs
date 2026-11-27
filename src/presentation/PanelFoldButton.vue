<template>
  <button type="button" class="panel-fold-button">收起</button>
</template>

<style scoped>
button.panel-fold-button {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: var(--dialogue-close-width, 40px);
  height: 28px;
  min-height: 0;
  margin: 0;
  padding: 0;
  border: 1px solid #a68149;
  border-radius: 3px;
  background:
    repeating-linear-gradient(4deg, transparent 0 3px, #361b0f38 4px, transparent 5px 8px),
    linear-gradient(#795133, #51331f);
  box-shadow: inset 0 1px #cba37580, inset 0 -2px #362314, 0 1px 2px #24130866;
  color: #fff1cc;
  font: 600 14px/1 "Songti SC", SimSun, serif;
  white-space: nowrap;
  cursor: pointer;
}
button.panel-fold-button:hover {
  border-color: #d6b074;
  filter: brightness(1.12);
}
button.panel-fold-button:active { box-shadow: inset 0 1px 3px #2d180e; }
button.panel-fold-button:focus-visible { outline: 2px solid #c48f45; outline-offset: 2px; }
</style>
