import { nextTick } from "vue";
import { expect } from "vitest";

export async function skipFinishingStrike(host: HTMLElement) {
  const skip = host.querySelector<HTMLButtonElement>(".combat-skip button");
  expect(skip, "最后一合应保留出招演出").not.toBeNull();
  skip!.click();
  await nextTick();
  expect(host.querySelector(".combat-field")).toBeNull();
}

/** Follow the same visible object -> action path as a player. */
export async function clickSceneAction(host: HTMLElement, label: string) {
  const find = () =>
    [
      ...host.querySelectorAll<HTMLButtonElement>(
        ".narrative-inspector button, .combat-bar button",
      ),
    ].find((button) => button.textContent?.includes(label.split(" · ")[0]!));
  let button = find();
  if (!button) {
    for (const actor of host.querySelectorAll<HTMLButtonElement>(".world-figures [data-hotspot], .person-point")) {
      actor.click();
      await nextTick();
      button = find();
      if (button) break;
    }
  }
  if (!button) {
    // Open the location list before trying individual puzzle props.
    // Selecting a physical clue first can take us out of the scene entirely.
    const menu = () => host.querySelector<HTMLButtonElement>('.narrative-heading [aria-label="人物与去处"]');
    if (menu()) {
      const destinations = [...host.querySelectorAll<HTMLButtonElement>('nav [data-destination]')].map(node=>node.dataset.destination!);
      for (const id of destinations) {
        const list = menu();
        if (!list) break;
        if (list.getAttribute('aria-expanded') !== 'true') list.click();
        await nextTick();
        host.querySelector<HTMLButtonElement>(`.scene-directory [data-destination="${id}"]`)?.click();
        await nextTick();
        button = find();
        if (button) break;
      }
    }
  }
  if (!button) {
    const points = [
      ...host.querySelectorAll<HTMLButtonElement>(".narrative-hotspot:not(.person-point), .scene-task"),
    ];
    for (const point of points) {
      point.click();
      await nextTick();
      button = find();
      if (button) break;
    }
  }
  expect(button, `scene action: ${label}`).toBeTruthy();
  expect(button!.disabled).toBe(false);
  const details = button!.closest("details");
  if (details && !details.open) {
    details.querySelector("summary")?.click();
    await nextTick();
  }
  button!.click();
  await nextTick();
}
export async function openSceneNotes(host: HTMLElement) {
  const button = [...host.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) => (b.getAttribute("aria-label") ?? b.textContent ?? "").replace(/\s+/g, " ").trim() === "此地见闻",
  );
  expect(button, "此地见闻入口应存在").toBeTruthy();
  expect(button!.disabled, "此地见闻入口应可操作").toBe(false);
  button!.click();
  await nextTick();
  expect(host.querySelector('.narrative-notes[aria-label="此地见闻"]'), "点击后应展开此地见闻").not.toBeNull();
}
