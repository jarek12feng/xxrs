import { nextTick } from 'vue';

/** Read each turn using the same text control as the player. */
export async function readDialogue(root: ParentNode = document) {
  const line = root.querySelector<HTMLButtonElement>('.spoken-line');
  if (!line) throw new Error('Expected an open dialogue');
  const turns: string[] = [];
  while (true) {
    if (line.getAttribute('aria-label') === '立即显示本句') {
      line.click();
      await nextTick();
    }
    turns.push(line.querySelector('.spoken-visible')!.textContent ?? '');
    if (line.disabled) return turns.join('\n');
    line.click();
    await nextTick();
  }
}
