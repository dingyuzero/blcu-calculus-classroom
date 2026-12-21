"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = name => fs.readFileSync(path.join(__dirname, "../dist", name), "utf8");
const { Lessons, Units } = vm.runInNewContext(read("lessons.js")+"\n;({Lessons,Units})");
const routes = new Set(Array.from(read("classroom.js").matchAll(/^    "([a-z-]+\/[a-z-]+)":/gm),
  m=>m[1].replace(/\/main$/,"")));
test("48 unique lesson routes agree with the experiment finder and 14 units",()=>{
  assert.equal(routes.size,48);
  assert.equal(Lessons.length,48);
  assert.equal(Units.length,14);
  assert.deepEqual(new Set(Lessons.map(x=>x.route)), routes);
  assert.deepEqual(Array.from(Units,(_,i)=>Lessons.filter(r=>r.unit===i+1).length),[3,7,3,3,3,3,3,3,4,2,3,5,3,3]);
});
for (const r of Lessons) test("Learning sequence: "+r.route,()=>{
  for (const key of ["title","prompt","goal","board","derivation","ask","answer","mistake","practice","solution"]) {
    assert.ok(r[key].trim(),key);
  }
  for(const a of [r.choices,r.why,r.steps]){
    assert.equal(a.length,3);
    assert.equal(new Set(a).size,3);
    assert.ok(a.every(x=>x.trim()));
  }
  assert.ok([0,1,2].includes(r.correct));
  assert.notEqual(r.practice,r.prompt);
});
test("Study route renders only selected units and links both books",()=>{
  const disk=new Map([["dinglab.study.1:linear",JSON.stringify({review:true})]]);
  const els={"#main":{}, ".study-summary":{}, ".study-list":{}};
  const ctx=vm.createContext({
    $:x=>x.includes("[aria-pressed")?{focus(){}}:els[x], head:(_,__,___,action)=>action,
    esc:x=>x, localStorage:{getItem:k=>disk.get(k)??null}
  });
  vm.runInContext([read("lessons.js"),read("study.js"),"Study.dashboard()"].join("\n"),ctx);
  const filter=name=>{
    els[".study-summary"].onclick({target:{matches:()=>true,textContent:name}});
    return els[".study-list"].innerHTML.match(/<a href=/g)?.length||0;
  };
  assert.equal(filter("线性代数"),20);
  assert.equal(filter("高等数学"),28);
  assert.equal(filter("待复习"),1);
  assert.equal(filter("全部"),48);
  for(const file of ["books/student.pdf","books/teacher.pdf"]){
    assert.ok(els["#main"].innerHTML.includes(file));
    assert.equal(read(file).slice(0,5),"%PDF-");
  }
});
