import { expect, it, vi } from "vitest";
import { randomCharacterName } from "../src/character-name";

it("offers 500 distinct three-character names and skips the current name", () => {
  const random = vi.spyOn(crypto, "getRandomValues");
  function choices(current: string, count: number) {
    return Array.from({ length: count }, (_, i) => {
      // Sample the middle of each equal interval, independent of chance.
      const sample = Math.floor(((i + 0.5) / count) * 0x100000000);
      random.mockReturnValueOnce(new Uint32Array([sample]));
      return randomCharacterName(current);
    });
  }

  try {
    const names = choices("", 500);
    expect(new Set(names).size).toBe(500);
    for (const name of names) expect(name).toMatch(/^\p{Script=Han}{3}$/u);
    for (const current of [names[0], names[250], names[499]]) {
      expect(choices(` ${current} `, 499)).toEqual(names.filter((name) => name !== current));
    }
  } finally {
    random.mockRestore();
  }
});
