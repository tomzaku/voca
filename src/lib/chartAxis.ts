/** Round axis marks that cover `min`..`max`, about five steps of 1, 2, 2.5 or 5 × a power of ten. */
export function axisTicks(min: number, max: number): number[] {
  const rough = (max - min || 1) / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5].find((m) => m * power >= rough) ?? 10) * power;
  const from = Math.floor(min / step + 1e-9);
  const to = Math.ceil(max / step - 1e-9);
  // Rounded, so 0.1-sized steps don't read 0.30000000000000004.
  return Array.from({ length: Math.max(1, to - from) + 1 }, (_, i) => Number(((from + i) * step).toPrecision(10)));
}
