// Three lights turn every 3, 4 and 5 beats. Each decoy fits exactly two.
export function tidalClock(seed: number) {
  const periods = [3, 4, 5];
  const exact = (seed % 60) + 1;
  const hand = (n: number) => periods.map((period) => n % period);
  const target = hand(exact);
  const choices = [0, 12, 15, 20, 24]
    .map((d) => ((exact - 1 + d) % 60) + 1)
    .sort((a, b) => a - b);
  return { periods, target, choices, hand };
}
