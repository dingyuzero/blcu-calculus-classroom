const test = require("node:test");
const assert = require("node:assert/strict");
const W = require("../dist/fourier-window.js");
test("Exact Fourier integral agrees with independent midpoint quadrature",()=>{
  for(const tone of [4,4.5]) for (const T of [1,2]) for(const f of [-4,0,2.7,4,4.5,5,9.9]){
    const N=16384;
    let sum=0;
    for(let n=0;n<N;n++){
      const t=((n+.5)/N-.5)*T;
      sum+=Math.cos(2*Math.PI*tone*t)*Math.cos(2*Math.PI*f*t);
    }
    assert.ok(Math.abs(W.integral(tone,f,T)-T*sum/N)<1e-7);
  }
});
test("Matching and off-grid projections at 4 and 4.5 Hz",()=>{
  assert.equal(W.sample(4,4,1).strength,1);
  assert.equal(W.sample(4,5,1).strength,0);
  assert.equal(W.sample(4,4,2).real,1);
  const bins=W.grid(4.5,1,10);
  assert.ok(bins[4].strength>.6 && bins[5].strength>.6);
  assert.ok(bins[6].real<0);
  assert.deepEqual(W.grid(4.5,2,10).filter(b=>b.strength>0),[{f:4.5,real:1,strength:1}]);
});
