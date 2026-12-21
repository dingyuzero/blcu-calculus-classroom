(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Fourier = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const tau = 2 * Math.PI;

  // N samples cover [0, N/fs). A component's phase is in degrees.
  function signal(components, fs = 64, seconds = 1) {
    const N = Math.round(fs * seconds);
    const scale = components.reduce((s, { a = 1 }) => s + Math.abs(a), 0);
    const roundoff = 8 * Number.EPSILON * N * scale;
    return Array.from({ length: N }, (_, n) => {
      let x = 0;
      for (const { f, a = 1, phase = 0 } of components)
        x += a * Math.cos(tau * (f * n / fs + phase / 360));
      return Math.abs(x) <= roundoff ? 0 : x;
    });
  }

  // Positive and negative frequencies form a conjugate pair for a real signal.
  // DC and the Nyquist bin each occur just once.
  const weight = (f, fs) => (f === 0 || 2 * f === fs ? 1 : 2);

  function coefficient(samples, fs, f, products) {
    const N = samples.length;
    let re = 0, im = 0, peak = 0;
    for (let n = 0; n < N; n++) {
      const angle = tau * f * n / fs;
      const x = samples[n];
      const r = x * Math.cos(angle), i = -x * Math.sin(angle);
      re += r;
      im += i;
      peak = Math.max(peak, Math.abs(x));
      if (products) {
        products.real.push(r);
        products.imag.push(i);
      }
    }
    re /= N;
    im /= N;
    // Roundoff at an empty bin should not produce a spurious phase reading.
    const roundoff = 8 * Number.EPSILON * N * peak;
    if (Math.abs(re) <= roundoff) re = 0;
    if (Math.abs(im) <= roundoff) im = 0;
    const amp = weight(f, fs) * Math.hypot(re, im);
    const phase = amp === 0 ? null : Math.atan2(im, re) * 360 / tau;
    return { re, im, amp, phase };
  }

  // Evaluate the finite record at any test frequency, including between bins.
  function probe(samples, fs, f) {
    const products = { real: [], imag: [] };
    return { ...products, ...coefficient(samples, fs, f, products) };
  }

  function spectrum(samples, fs = 64) {
    const N = samples.length;
    return Array.from({ length: Math.floor(N / 2) + 1 }, (_, k) => {
      const f = k * fs / N;
      return { k, f, ...coefficient(samples, fs, f) };
    });
  }

  function rebuild(bins, N, keep = () => true) {
    const result = Array(N).fill(0);
    for (const bin of bins) {
      if (!keep(bin)) continue;
      const { k, re, im } = bin;
      for (let n = 0; n < N; n++) {
        const angle = tau * k * n / N;
        result[n] += weight(k, N) * (re * Math.cos(angle) - im * Math.sin(angle));
      }
    }
    return result;
  }
  return { signal, spectrum, probe, rebuild };
});
