const { test } = require("node:test");
const assert = require("node:assert/strict");
const F = require("../dist/fourier-core.js");
const near = (a, b, tol = 1e-10) =>
  assert.ok(Math.abs(a - b) < tol, `${a} ≠ ${b}`);
const compare = (actual, expected) => {
  assert.equal(actual.length, expected.length);
  expected.forEach((x, i) => near(actual[i], x));
};

test("sample times exclude the right endpoint and phase uses degrees", () => {
  const x = F.signal([{ f: 1, a: 2, phase: -90 }], 4, 2);
  compare(x, [0, 2, 0, -2, 0, 2, 0, -2]);
  assert.equal(F.signal([{ f: 1 }]).length, 64);
});

test("two cosines give two single-sided amplitudes with independent phases", () => {
  const x = F.signal([{ f: 3, a: 2 }, { f: 9, a: 0.5, phase: 90 }]);
  const bins = F.spectrum(x);
  assert.equal(bins.length, 33);
  assert.deepEqual(bins.filter(b => b.amp > 0).map(b => b.f), [3, 9]);
  near(bins[3].re, 1);
  near(bins[3].amp, 2);
  near(bins[3].phase, 0);
  near(bins[9].im, 0.25);
  near(bins[9].amp, 0.5);
  near(bins[9].phase, 90);
  assert.equal(bins[8].phase, null);
});

test("rotating phase leaves the height of an isolated bin unchanged", () => {
  for (const phase of [-180, -135, -30, 45, 90, 180, 240, 360]) {
    const x = F.signal([{ f: 7, a: 1.2, phase }]);
    const b = F.spectrum(x)[7];
    near(b.amp, 1.2);
    near(b.phase, phase === -180 ? 180 : phase > 180 ? phase - 360 : phase);
  }
});

test("opposite phases at equal frequency cancel and have no defined phase", () => {
  const x = F.signal([{ f: 6, a: 1 }, { f: 6, a: 1, phase: 180 }]);
  for (const b of F.spectrum(x)) {
    assert.equal(b.amp, 0);
    assert.equal(b.phase, null);
  }
});

test("DC and Nyquist are counted once and preserve their signs", () => {
  const x = Array.from({ length: 16 }, (_, n) => -2 + 3 * (-1) ** n);
  const bins = F.spectrum(x, 48);
  near(bins[0].amp, 2);
  near(bins[0].phase, 180);
  near(bins[8].f, 24);
  near(bins[8].amp, 3);
  compare(F.rebuild(bins, x.length), x);
});

test("a probe exposes pointwise cosine and negative sine products", () => {
  const p = F.probe([1, 2, 3, 4], 4, 1);
  compare(p.real, [1, 0, -3, 0]);
  compare(p.imag, [0, -2, 0, 4]);
  near(p.re, -0.5);
  near(p.im, 0.5);
  near(p.amp, Math.sqrt(2));
  near(p.phase, 135);
});

test("probe and DFT agree at grid frequencies, including both endpoints", () => {
  const x = F.signal([{ f: 4.5, a: 1.25, phase: -40 }]);
  for (const b of F.spectrum(x)) {
    const p = F.probe(x, 64, b.f);
    for (const key of ["re", "im", "amp", "phase"]) assert.equal(p[key], b[key]);
  }
});

test("a longer observation resolves a half-Hz tone on the frequency grid", () => {
  const components = [{ f: 4.5, a: 1.25, phase: -40 }];
  const short = F.signal(components);
  const p = F.probe(short, 64, 4.5);
  near(p.amp, 1.25);
  near(p.phase, -40);
  const a = F.spectrum(short);
  assert.ok(a[4].amp > 0.6 && a[5].amp > 0.6);
  assert.ok(a[3].amp > 0.01);
  const b = F.spectrum(F.signal(components, 64, 2));
  near(b[1].f, 0.5);
  near(b[9].f, 4.5);
  near(b[9].amp, 1.25);
  assert.equal(b.filter(bin => bin.amp > 0).length, 1);
});

test("reconstruction of arbitrary real samples works for odd and even lengths", () => {
  for (const N of [1, 2, 7, 32, 63, 128]) {
    const x = Array.from({ length: N }, (_, n) => ((n * 17 + 5) % 23) / 11 - 1);
    const bins = F.spectrum(x, 90);
    compare(F.rebuild(bins, N), x);
    compare(F.rebuild(bins, N, () => false), Array(N).fill(0));
  }
});

test("filtering preserves relative amplitudes and phases without changing the bins", () => {
  const first = { f: 2, a: 1.5, phase: 70 };
  const second = { f: 5, a: 0.4, phase: -52 };
  const noise = { f: 15, a: 0.23, phase: 160 };
  const x = F.signal([first, second, noise]);
  const bins = F.spectrum(x);
  compare(F.rebuild(bins, x.length, b => b.f <= 5), F.signal([first, second]));
  compare(F.rebuild(bins, x.length, b => b.f === 15), F.signal([noise]));
  compare(F.rebuild(bins, x.length), x);
});
