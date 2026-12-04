export function createRhythmDetector(node, sampleRate) {
  // Positive spectral flux catches drum attacks even when a sustained bass line is louder.
  const hzPerBin = sampleRate / node.fftSize;
  const bins = hz => Math.min(node.frequencyBinCount, Math.max(1, Math.round(hz / hzPerBin)));
  const bands = [[40, 180, 1], [180, 2000, .85], [2000, 8500, .65]].map(([lo, hi, weight]) =>
    ({ lo: bins(lo), hi: bins(hi), weight, mean: 1, deviation: 1 }));
  const spectrum = new Float32Array(node.frequencyBinCount);
  const previous = new Float32Array(node.frequencyBinCount);
  let lastTime = -1, lastHit = -1, pulse = 0;
  return function sample(now) {
    const dt = now - lastTime;
    if (dt < 1 / 90) return pulse;
    node.getFloatFrequencyData(spectrum);
    const prime = lastTime < 0 || dt > .25;
    lastTime = now;
    let strength = 0;
    for (const band of bands) {
      let rise = 0;
      for (let i = band.lo; i < band.hi; i++) {
        const db = Math.max(-72, spectrum[i]);
        rise += Math.max(0, db - previous[i]);
        previous[i] = db;
      }
      if (prime || band.hi <= band.lo) continue;
      // Normalize to a 60 Hz analysis step. Compare each band to its own recent mix.
      rise /= (band.hi - band.lo) * 60 * dt;
      const excess = rise - band.mean;
      strength = Math.max(strength, band.weight * excess / Math.max(.5, band.deviation));
      const adapt = 1 - Math.exp(-dt / .72);
      band.mean += adapt * excess;
      band.deviation += adapt * (Math.abs(excess) - band.deviation);
    }
    pulse = prime ? 0 : pulse * Math.exp(-dt / .115);
    if (strength > 2 && now - lastHit >= .145) {
      pulse = Math.min(1, .42 + strength * .09);
      lastHit = now;
    }
    return pulse;
  };
}
