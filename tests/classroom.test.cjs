const test = require("node:test");
const assert = require("node:assert/strict");
const Kit = require("../dist/classroom.js");
const catalog = [
  {
    topic: "linear",
    chapter: "线性代数",
    title: "矩阵运算工作台",
    keywords: "乘法 AB BA",
  },
  {
    topic: "linear",
    chapter: "线性代数",
    title: "基础解系与通解",
    keywords: "nullspace 齐次 自由参数",
  },
  {
    topic: "trig",
    chapter: "三角函数",
    title: "六函数图像",
    keywords: "cos 余弦",
  },
];
test("classroom search matches Chinese concepts, case, full-width input and topic filters", () => {
  assert.equal(Kit.search(catalog, "矩阵")[0].title, "矩阵运算工作台");
  assert.equal(Kit.search(catalog, "ａｂ 乘法").length, 1);
  assert.equal(Kit.search(catalog, "COS")[0].topic, "trig");
  assert.equal(Kit.search(catalog, "", "linear").length, 2);
  assert.equal(Kit.search(catalog, "余弦", "linear").length, 0);
  assert.equal(Kit.search(catalog, "没有这个实验").length, 0);
});
test("saved classroom settings retain matrix fractions, multiline input and large slider positions", () => {
  const params = { "la-a": "1/2 2\n3 4", "la-step": "8", "la-term": "120" };
  const packed = Kit.pack("linear/elimination", "逐步消元", params);
  assert.deepEqual(
    Kit.unpack(JSON.stringify(packed), ["linear/elimination"]).parameters,
    params,
  );
});
test("settings import identifies malformed files and unknown experiments", () => {
  assert.throws(() => Kit.unpack("不是JSON", ["linear"]), /设置文件/);
  assert.throws(
    () =>
      Kit.unpack(JSON.stringify(Kit.pack("unknown", "未知", {})), ["linear"]),
    /设置文件/,
  );
  assert.throws(
    () =>
      Kit.unpack(JSON.stringify(Kit.pack("linear", "行列式", { "la-a": 4 })), [
        "linear",
      ]),
    /参数格式/,
  );
});
