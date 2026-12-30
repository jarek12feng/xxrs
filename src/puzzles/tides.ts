// Three lights turn every 3, 4 and 5 beats. Each decoy fits exactly two.
export function tidalClock(seed: number) {
  const periods = [3, 4, 5];
  const exact = (seed % 60) + 1;
  const hand = (n: number) => periods.map((period) => n % period);
  const target = hand(exact);
  // Rotate the true star through all five places. Every decoy still matches two lights.
  const band = Math.floor(seed / 60);
  const slot = ((exact - 1) * 7 + Math.floor((exact - 1) / 5) + band) % 5;
  const choices = [12, 15, 20, 24].map(
    (d, i) => ((exact + 59 + ((band + exact + i) % 2 ? d : -d)) % 60) + 1,
  );
  choices.splice(slot, 0, exact);
  return { periods, target, choices, hand };
}
