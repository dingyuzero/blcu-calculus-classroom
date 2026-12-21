/* Exact integral of a cosine on the centred rectangular observation window. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.FourierWindow = factory();
})(globalThis, function () {
  "use strict";
  const sinc = x => x === 0 ? 1 : Number.isInteger(x) ? 0 : Math.sin(Math.PI*x)/(Math.PI*x);
  function integral(tone, f, T) {
    return T / 2 * (sinc((tone - f) * T) + sinc((tone + f) * T));
  }
  function sample(tone, f, T) {
    const real = integral(tone, f, T);
    return { f, real, strength: 2*Math.abs(real)/T };
  }
  function grid(tone, T, maxFrequency) {
    return Array.from({length:Math.floor(maxFrequency*T)+1}, (_,i)=>sample(tone,i/T,T));
  }
  return {integral, sample, grid};
});
