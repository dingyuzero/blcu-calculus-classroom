"use strict";
const trigInfo = {
  sin: {
    cn: "正弦",
    formula: "sin θ = y",
    ratio: "对边 / 斜边",
    domain: "ℝ",
    range: "[−1,1]",
    period: "2π",
    parity: "奇函数",
    inverse: "arcsin",
    iDomain: "[−1,1]",
    iRange: "[−π/2,π/2]",
    sine: "sin θ",
    derivative: "cos x",
    iDerivative: "1 / √(1−x²)",
    color: "#7454bd",
  },
  cos: {
    cn: "余弦",
    formula: "cos θ = x",
    ratio: "邻边 / 斜边",
    domain: "ℝ",
    range: "[−1,1]",
    period: "2π",
    parity: "偶函数",
    inverse: "arccos",
    iDomain: "[−1,1]",
    iRange: "[0,π]",
    sine: "sin(θ+π/2)",
    derivative: "−sin x",
    iDerivative: "−1 / √(1−x²)",
    color: "#d88d51",
  },
  tan: {
    cn: "正切",
    formula: "tan θ = sin θ / cos θ",
    ratio: "对边 / 邻边",
    domain: "θ ≠ π/2+kπ",
    range: "ℝ",
    period: "π",
    parity: "奇函数",
    inverse: "arctan",
    iDomain: "ℝ",
    iRange: "(−π/2,π/2)",
    sine: "sin θ / sin(θ+π/2)",
    derivative: "sec² x",
    iDerivative: "1 / (1+x²)",
    color: "#389c96",
  },
  cot: {
    cn: "余切",
    formula: "cot θ = cos θ / sin θ",
    ratio: "邻边 / 对边",
    domain: "θ ≠ kπ",
    range: "ℝ",
    period: "π",
    parity: "奇函数",
    inverse: "arccot",
    iDomain: "ℝ",
    iRange: "(0,π)",
    sine: "sin(θ+π/2) / sin θ",
    derivative: "−csc² x",
    iDerivative: "−1 / (1+x²)",
    color: "#b65d85",
  },
  sec: {
    cn: "正割",
    formula: "sec θ = 1 / cos θ",
    ratio: "斜边 / 邻边",
    domain: "θ ≠ π/2+kπ",
    range: "(−∞,−1] ∪ [1,+∞)",
    period: "2π",
    parity: "偶函数",
    inverse: "arcsec",
    iDomain: "(−∞,−1] ∪ [1,+∞)",
    iRange: "[0,π/2) ∪ (π/2,π]",
    sine: "1 / sin(θ+π/2)",
    derivative: "sec x · tan x",
    iDerivative: "1 / (|x|√(x²−1))",
    color: "#497bad",
  },
  csc: {
    cn: "余割",
    formula: "csc θ = 1 / sin θ",
    ratio: "斜边 / 对边",
    domain: "θ ≠ kπ",
    range: "(−∞,−1] ∪ [1,+∞)",
    period: "2π",
    parity: "奇函数",
    inverse: "arccsc",
    iDomain: "(−∞,−1] ∪ [1,+∞)",
    iRange: "[−π/2,0) ∪ (0,π/2]",
    sine: "1 / sin θ",
    derivative: "−csc x · cot x",
    iDerivative: "−1 / (|x|√(x²−1))",
    color: "#7b8b3d",
  },
};
const trigModules = [
  { id: "main", title: "单位圆与六种函数", render: trigCircle },
  { id: "graphs", title: "六函数图像对照", render: trigGraphs },
  { id: "sine", title: "从 sin 出发", render: trigSine },
  { id: "identities", title: "恒等式的几何", render: trigIdentities },
  { id: "inverse", title: "六种反函数", render: trigInverse },
  { id: "compose", title: "角度如何映射", render: trigCompose },
  { id: "calculus", title: "导数与切线", render: trigCalculus },
];
function installTrig() {
  topics.splice(1, 0, {
    id: "trig",
    title: "三角函数与反函数",
    en: "TRIGONOMETRY · SEE THE CONNECTIONS",
    symbol: "θ",
    desc: "从单位圆认识六种三角函数，走向反函数与微积分。",
    tags: "单位圆 · 六函数 · 反函数",
    time: "按需探索",
    hint: "转动一个角，把几何、函数与公式连起来。",
  });
  chapterModules.trig = trigModules;
}
const trigOptions = () => Trig.keys.map((k) => [k, `${k} · ${trigInfo[k].cn}`]);
function trigSelect(selected = "sin") {
  return select("trig-kind", "观察的函数", trigOptions()).replace(
    `value="${selected}"`,
    `value="${selected}" selected`,
  );
}
function trigAngle(value = 30, min = -180, max = 360) {
  return (
    range("theta", "角度 θ（度）", value, min, max, 1) +
    `<div class="trig-presets" aria-label="常用角">${[
      0, 30, 45, 60, 90, 120, 180, 270,
    ]
      .filter((d) => d >= min && d <= max)
      .map(
        (d) => `<button class="button small" data-angle="${d}">${d}°</button>`,
      )
      .join("")}</div>`
  );
}
function trigSetup(fields, legend, steps, question, answer) {
  scaffold(
    "trig",
    fields + metric("当前观察"),
    legend,
    steps,
    question,
    answer,
  );
  $("#plot").classList.add("trig-canvas");
  $(".notes-grid").remove();
  $(".page-head p").textContent = question;
  $(".source-note").innerHTML =
    '六种函数，一条学习路线：<a href="#trig">单位圆</a> → <a href="#trig/graphs">图像</a> → <a href="#trig/inverse">反函数</a> → <a href="#trig/calculus">导数</a> · <a href="docs/三角函数学习说明.md" download>下载学习说明</a>';
  $("#plot").insertAdjacentHTML(
    "afterend",
    '<div id="trig-explanation" class="trig-teaching"></div>',
  );
  $("#view-reset").textContent = "刷新图形";
  $("#view-reset").hidden = true;
}
function trigBind(draw) {
  const update = () => {
    stopAnimation();
    draw();
    saveControls();
  };
  $$(".control-panel input,.control-panel select").forEach((e) =>
    e.addEventListener(e.tagName === "SELECT" ? "change" : "input", update),
  );
  $$("[data-angle]").forEach(
    (b) =>
      (b.onclick = () => {
        $("#theta").value = b.dataset.angle;
        update();
      }),
  );
  $("#view-reset").onclick = update;
  renderPlot = draw;
  draw();
  return update;
}
function trigSync() {
  for (const e of $$(".control-panel input[type=range]"))
    $("#" + e.id + "-value").textContent = e.value;
}
function trigMetrics(html) {
  $("#trig-explanation").innerHTML = html;
}
function trigReference(inverted = false) {
  return `<details class="trig-reference"><summary>${inverted ? "查阅六种反函数的范围与公式" : "查阅六种函数的名称、范围与公式"}</summary><div class="trig-reference-grid">${Trig.keys
    .map((k) => {
      const m = trigInfo[k];
      return `<article style="--trig-color:${m.color}"><div class="trig-name"><strong>${inverted ? m.inverse : k}</strong><span>${inverted ? "反" : ""}${m.cn}</span></div><p class="trig-equation">${inverted ? `${m.inverse}(u)=θ ⇔ ${k}(θ)=u` : m.formula}</p><dl><dt>${inverted ? "输入 u" : "定义域"}</dt><dd>${inverted ? m.iDomain : m.domain}</dd><dt>${inverted ? "输出角 θ" : "值域"}</dt><dd>${inverted ? m.iRange : m.range}</dd>${inverted ? "" : `<dt>周期 · 对称</dt><dd>${m.period} · ${m.parity}</dd><dt>锐角直角三角形</dt><dd>${m.ratio}</dd>`}</dl></article>`;
    })
    .join(
      "",
    )}</div><p>${inverted ? "反函数返回的角称为主值，本页六种主值范围如上。" : "单位圆半径为 1，点 P=(x,y)=(cos θ,sin θ)。表中 k 为任意整数；π 弧度=180°。"}</p></details>`;
}
function trigTeachingPhase(theta, shift) {
  const height = Trig.value("sin", theta);
  return { source: [theta, height], target: [theta - shift, height] };
}
function trigTeachingPeriod(key, theta, lo, hi) {
  const period = ["tan", "cot"].includes(key) ? Math.PI : 2 * Math.PI;
  return {
    period,
    other:
      theta + period <= hi + 1e-10
        ? theta + period
        : theta - period >= lo - 1e-10
          ? theta - period
          : NaN,
  };
}
function trigTeachingReflection(theta, u, progress) {
  return [
    (1 - progress) * theta + progress * u,
    (1 - progress) * u + progress * theta,
  ];
}
function trigTeachingTangent(key, inverted, x) {
  const value = inverted ? Trig.inverse(key, x) : Trig.value(key, x),
    slope = Trig.derivative(key, x, inverted),
    limit = inverted && ["sin", "cos"].includes(key) ? 1.15 : 4,
    step = Number.isFinite(slope)
      ? Math.min(0.5, 1.5 / Math.max(1, Math.abs(slope)))
      : 0,
    dx = x + step > limit ? -step : step,
    dy = Number.isFinite(slope) ? slope * dx : 0;
  return {
    value,
    slope,
    limit,
    dx,
    dy,
    valueExtent: Number.isFinite(value) ? Math.max(4, Math.abs(value) + 2) : 4,
    slopeExtent: Number.isFinite(slope)
      ? Math.max(4, Math.abs(slope) * 1.25)
      : 4,
  };
}
function trigTeachingCards(items) {
  return `<div class="trig-comparison-values">${items.map(([label, value, color]) => `<div style="--trig-color:${color || purple}"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("")}</div>`;
}
function trigAxisTicks(lo, hi, pixels) {
  const count = Math.max(3, Math.min(8, Math.floor(pixels / 65))),
    rawStep = (hi - lo) / count,
    power = 10 ** Math.floor(Math.log10(rawStep)),
    step = [1, 2, 2.5, 5, 10].find((n) => n >= rawStep / power) * power,
    first = Math.ceil(lo / step - 1e-10),
    last = Math.floor(hi / step + 1e-10);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => {
    const value = Number(((first + i) * step).toPrecision(13));
    return {
      value,
      label:
        value !== 0 && (Math.abs(value) >= 1e5 || Math.abs(value) < 0.001)
          ? value.toExponential(2).replace(/\.?(0+)e/, "e")
          : fmt(value, Math.max(2, 1 - Math.floor(Math.log10(step)))),
    };
  });
}
// SVG panels share coordinates for geometry, sampling and reflected inverse graphs.
function trigDrawing(W, H) {
  let parts = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(activeTitle())}" style="display:block;width:100%;height:auto;background:#fff"><title>${esc(activeTitle())}</title>`,
    ],
    index = 0;
  const text = (x, y, t, color = "#526273", size = 16, anchor = "start") =>
    parts.push(
      `<text x="${x}" y="${y}" fill="${color}" font-family="Arial,Microsoft YaHei,sans-serif" font-size="${size}" text-anchor="${anchor}">${esc(t)}</text>`,
    );
  function frame(x, y, w, h, lo, hi, bottom, top, title = "", ticks = true) {
    const id = `trig-clip-${index++}`,
      X = (v) => x + ((v - lo) / (hi - lo)) * w,
      Y = (v) => y + h - ((v - bottom) / (top - bottom)) * h;
    parts.push(
      `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#fcfcff" stroke="#e2e6ef"/>`,
    );
    if (title) text(x, y - 13, title, "#354158", 18);
    const screenLine = (a, b, c, d, color = "#dfe4ec", dash = "", width = 1) =>
      parts.push(
        `<path d="M${a},${b}L${c},${d}" fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ""} clip-path="url(#${id})"/>`,
      );
    const ln = (a, b, color = "#7454bd", dash = "", width = 2) => {
      if ([...a, ...b].every(Number.isFinite))
        screenLine(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), color, dash, width);
    };
    if (ticks) {
      for (const { value: v, label } of trigAxisTicks(lo, hi, w)) {
        ln([v, bottom], [v, top], "#edf0f6");
        if (v !== 0) text(X(v), y + h + 20, label, "#798390", 12, "middle");
      }
      for (const { value: v, label } of trigAxisTicks(bottom, top, h)) {
        ln([lo, v], [hi, v], "#edf0f6");
        if (v !== 0) text(x - 7, Y(v) + 4, label, "#798390", 12, "end");
      }
    }
    ln([lo, 0], [hi, 0], "#aab3c2");
    ln([0, bottom], [0, top], "#aab3c2");
    const path = (
      points,
      color = "#7454bd",
      width = 2.5,
      dash = "",
      fill = "none",
    ) => {
      let d = "",
        pen = false;
      for (const [px, py] of points) {
        const nx = (px - lo) / (hi - lo),
          ny = (py - bottom) / (top - bottom);
        if (
          !Number.isFinite(nx) ||
          !Number.isFinite(ny) ||
          Math.abs(nx) > 1e4 ||
          Math.abs(ny) > 1e4
        ) {
          pen = false;
          continue;
        }
        d += (pen ? "L" : "M") + X(px).toFixed(3) + "," + Y(py).toFixed(3);
        pen = true;
      }
      parts.push(
        `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ""} clip-path="url(#${id})"/>`,
      );
    };
    const pt = (a, b, color = "#7454bd", open = false, label = "") => {
      if (
        Number.isFinite(a) &&
        Number.isFinite(b) &&
        a >= lo &&
        a <= hi &&
        b >= bottom &&
        b <= top
      ) {
        parts.push(
          `<circle cx="${X(a)}" cy="${Y(b)}" r="4.8" fill="${open ? "white" : color}" stroke="${color}" stroke-width="2"/>`,
        );
        if (label) text(X(a) + 8, Y(b) - 10, label, color, 15);
      }
    };
    return {
      X,
      Y,
      line: ln,
      path,
      point: pt,
      label: (a, b, t, color, size = 16) => text(X(a), Y(b), t, color, size),
      shade: (a, b, color) =>
        parts.push(
          `<rect x="${X(a)}" y="${y}" width="${X(b) - X(a)}" height="${h}" fill="${color}" opacity=".07" clip-path="url(#${id})"/>`,
        ),
    };
  }
  return {
    text,
    frame,
    raw: (s) => parts.push(s),
    finish: () => {
      $("#plot").innerHTML = parts.join("") + "</svg>";
      $("#plot").dataset.sceneItems = String(index);
    },
  };
}
function trigCurve(
  frame,
  key,
  lo,
  hi,
  color = trigInfo[key].color,
  bottom = -10,
  top = 10,
) {
  Trig.branches(key, lo, hi).forEach((p) => frame.path(p, color));
  Trig.poles(key, lo, hi).forEach((x) =>
    frame.line([x, bottom], [x, top], "#b2a4c9", "4 5", 1),
  );
}
function trigSeries(f, lo, hi, n = 300) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = lo + ((hi - lo) * i) / n;
    return [x, f(x)];
  });
}
const trigTableValue = (n) => (Number.isFinite(n) ? n : "未定义");
function trigConclusion(formula, note, caption, headers, rows, latex = "") {
  trigSync();
  setMath(formula, note, latex);
  $("#plot-caption").textContent = caption;
  setDataTable(headers, rows);
}
function trigPiGrid(d, f, lo, hi, bottom, top) {
  for (
    let k = Math.ceil(lo / (Math.PI / 2));
    k <= Math.floor(hi / (Math.PI / 2));
    k++
  ) {
    const x = (k * Math.PI) / 2;
    f.line([x, bottom], [x, top], "#e7eaf1");
    const label =
      k === 0
        ? "0"
        : k === 1
          ? "π/2"
          : k === -1
            ? "−π/2"
            : k === 2
              ? "π"
              : k === -2
                ? "−π"
                : k % 2 === 0
                  ? `${k / 2}π`
                  : `${k}π/2`;
    d.text(f.X(x), f.Y(bottom) + 20, label, "#687589", 13, "middle");
  }
  const step = [0.2, 0.5, 1, 2, 5, 10, 20, 50].find(
    (s) => (top - bottom) / s <= 6,
  );
  for (let k = Math.ceil(bottom / step); k <= Math.floor(top / step); k++) {
    const value = k * step;
    f.line([lo, value], [hi, value], k === 0 ? "#a6b0c0" : "#edf0f5");
    if (k !== 0)
      d.text(f.X(lo) - 6, f.Y(value) + 4, fmt(value, 2), "#798390", 12, "end");
  }
}
function trigCircle() {
  trigSetup(
    trigSelect("sin") +
      trigAngle(35, -180, 360) +
      '<button class="button primary full" id="animate">▶ 自动演示</button>',
    ["紫：单位圆与半径 OP", "橙：P 点切线", "彩色粗线：所选函数对应的几何量"],
    [
      "先选 sin、cos，观察 P 的横纵坐标。",
      "再选 sec、csc，看 P 点切线在两轴的截距。",
      "选 tan、cot，转动角度，比较切线上的两段长度。",
    ],
    "六个函数怎样由同一个点 P 得到？",
    "P 的坐标给出 cos θ、sin θ；P 点切线的横截距给出 sec θ，纵截距给出 csc θ。切线上的 PQ 长度为 |tan θ|，PR 长度为 |cot θ|。函数的正负由当前象限决定。",
  );
  LessonGuide.install({
    question: "同一个角，怎样同时决定 sin、cos 和另外四个函数？",
    instruction:
      "先选 sin 或 cos，读 P 的坐标；再点一个函数值，找它对应的线段或截距。",
    presets: [
      {
        label: "30°：看 sin 与纵坐标",
        values: [
          ["trig-kind", "sin"],
          ["theta", "30"],
        ],
      },
      {
        label: "60°：看 sec 与横截距",
        values: [
          ["trig-kind", "sec"],
          ["theta", "60"],
        ],
      },
      {
        label: "120°：比较截距正负",
        values: [
          ["trig-kind", "sec"],
          ["theta", "120"],
        ],
      },
    ],
  });
  const descriptions = {
    sin: "sin θ 是 P 的纵坐标。",
    cos: "cos θ 是 P 的横坐标。",
    tan: "切线段 PQ 的长度为 |tan θ|；tan θ=sin θ/cos θ。",
    cot: "切线段 PR 的长度为 |cot θ|；cot θ=cos θ/sin θ。",
    sec: "切线与横轴交于 Q，Q 的横坐标为 sec θ。",
    csc: "切线与纵轴交于 R，R 的纵坐标为 csc θ。",
  };
  const draw = () => {
    const theta = Trig.rad(num("theta")),
      v = Trig.all(theta),
      key = $("#trig-kind").value,
      m = trigInfo[key],
      d = trigDrawing(600, 490),
      f = d.frame(62, 40, 480, 400, -3.6, 3.6, -3, 3);
    f.path(
      Array.from({ length: 181 }, (_, i) => [
        Math.cos((i * Math.PI) / 90),
        Math.sin((i * Math.PI) / 90),
      ]),
      purple,
      2,
    );
    const p = [v.cos, v.sin],
      q = [v.sec, 0],
      r = [0, v.csc];
    f.line([0, 0], p, purple, "", 2.5);
    f.line(p, [v.cos, 0], "#c5cbd7", "4 4");
    f.line(p, [0, v.sin], "#c5cbd7", "4 4");
    if (Math.abs(v.sin) > 0.0001)
      f.line(
        [-3.6, (1 + 3.6 * v.cos) / v.sin],
        [3.6, (1 - 3.6 * v.cos) / v.sin],
        orange,
        "",
        2,
      );
    else f.line([v.sec, -3], [v.sec, 3], orange, "", 2);
    const segments = {
      sin: [[v.cos, 0], p],
      cos: [
        [0, 0],
        [v.cos, 0],
      ],
      tan: [p, q],
      cot: [p, r],
      sec: [[0, 0], q],
      csc: [[0, 0], r],
    };
    f.line(...segments[key], m.color, "", 5);
    f.path(
      Array.from({ length: 61 }, (_, i) => [
        0.4 * Math.cos((theta * i) / 60),
        0.4 * Math.sin((theta * i) / 60),
      ]),
      purple,
      2,
    );
    f.point(...p, purple, false, `P (${fmt(v.cos, 2)}, ${fmt(v.sin, 2)})`);
    if (["sec", "tan"].includes(key))
      f.point(...q, trigInfo.sec.color, false, "Q");
    if (["csc", "cot"].includes(key))
      f.point(...r, trigInfo.csc.color, false, "R");
    const end = ["sec", "tan"].includes(key)
      ? q
      : ["csc", "cot"].includes(key)
        ? r
        : null;
    if (
      end &&
      end.every(Number.isFinite) &&
      (Math.abs(end[0]) > 3.6 || Math.abs(end[1]) > 3)
    ) {
      f.point(
        Math.max(-3.55, Math.min(3.55, end[0])),
        Math.max(-2.95, Math.min(2.95, end[1])),
        m.color,
        true,
      );
      d.text(
        62,
        442,
        `${["sec", "tan"].includes(key) ? "Q 的横坐标" : "R 的纵坐标"} = ${fmt(["sec", "tan"].includes(key) ? v.sec : v.csc)}，交点在图框外`,
        m.color,
        15,
      );
    }
    d.text(62, 468, `θ=${num("theta")}° = ${fmt(theta)} rad`, purple, 18);
    d.finish();
    values(`${key} θ = ${fmt(v[key])}`, descriptions[key]);
    trigConclusion(
      m.formula,
      "单位圆 P 点的切线方程：cos θ·X + sin θ·Y = 1。",
      "横纵轴使用相同单位；Q=(sec θ,0)，R=(0,csc θ)。",
      ["函数", "中文名", "当前值"],
      Trig.keys.map((k) => [
        k,
        trigInfo[k].cn,
        Number.isFinite(v[k]) ? v[k] : "未定义",
      ]),
    );
    trigMetrics(
      `<div class="trig-live-values">${Trig.keys.map((k) => `<button type="button" data-trig-function="${k}" aria-pressed="${k === key}" style="--trig-color:${trigInfo[k].color}"><span>${trigInfo[k].cn} ${k}</span><strong>${fmt(v[k])}</strong></button>`).join("")}</div>` +
        trigReference(),
    );
    const explanation = {
      sin: `P 的纵坐标是 ${fmt(v.sin)}，所以 sin θ=${fmt(v.sin)}。`,
      cos: `P 的横坐标是 ${fmt(v.cos)}，所以 cos θ=${fmt(v.cos)}。`,
      tan: `sin θ / cos θ = ${fmt(v.sin)} / ${fmt(v.cos)} = ${fmt(v.tan)}；切线段 PQ 的长度为 ${fmt(Math.abs(v.tan))}。`,
      cot: `cos θ / sin θ = ${fmt(v.cos)} / ${fmt(v.sin)} = ${fmt(v.cot)}；切线段 PR 的长度为 ${fmt(Math.abs(v.cot))}。`,
      sec: `横截距 sec θ=${fmt(v.sec)}，cos θ=${fmt(v.cos)}；两者相乘为 ${fmt(v.sec * v.cos)}。`,
      csc: `纵截距 csc θ=${fmt(v.csc)}，sin θ=${fmt(v.sin)}；两者相乘为 ${fmt(v.csc * v.sin)}。`,
    };
    LessonGuide.say(
      Number.isFinite(v[key])
        ? `θ=${num("theta")}°：${explanation[key]}`
        : `θ=${num("theta")}°，${key} 的分母为 0，当前没有有限函数值。把角度移到两侧观察线段伸向哪里。`,
    );
  };
  trigBind(draw);
  $("#trig-explanation").addEventListener("click", (event) => {
    const button = event.target.closest("[data-trig-function]");
    if (!button) return;
    $("#trig-kind").value = button.dataset.trigFunction;
    $("#trig-kind").dispatchEvent(new Event("change", { bubbles: true }));
  });
  $("#animate").onclick = () => {
    if (timer) {
      stopAnimation(true);
      return;
    }
    animate(() => {
      $("#theta").value = String(num("theta") >= 360 ? -180 : num("theta") + 2);
      draw();
    }, null);
  };
}
function trigGraphs() {
  trigSetup(
    select("graph-comparison", "要比较什么", [
      ["cossec", "cos 与 sec：零点附近会怎样"],
      ["sincsc", "sin 与 csc：零点附近会怎样"],
      ["tancot", "tan 与 cot：同一角的两个值"],
      ["period", "相隔一个周期的两个值"],
      ["overview", "六函数总览"],
    ]) +
      trigSelect() +
      trigAngle(30, -360, 360) +
      range("cycles", "横轴半宽（π 的倍数）", 2, 1, 3) +
      select("height", "纵轴范围", [
        ["fit", "按函数适配：sin/cos ±1.2，其余 ±5"],
        ...[1.2, 2, 3, 4, 5, 6, 10, 20, 50].map((h) => [
          String(h),
          `−${h} 到 ${h}`,
        ]),
      ]).replace('value="3"', 'value="3" selected'),
    ["彩色点：当前角度的函数值", "灰线：相同角度", "虚线：渐近线"],
    [],
    "两个相关的三角函数，怎样一起变化？",
    "",
  );
  LessonGuide.install({
    question: "两个相关的三角函数，怎样一起变化？",
    instruction: "先比较 cos 与 sec；把角度移近 90°，同时读取两个值。",
    presets: [
      {
        label: "cos 与 sec：60°",
        values: [
          ["graph-comparison", "cossec"],
          ["theta", "60"],
          ["height", "fit"],
        ],
      },
      {
        label: "移近 90°：看 85°",
        values: [
          ["graph-comparison", "cossec"],
          ["theta", "85"],
          ["height", "20"],
        ],
      },
      {
        label: "sin 相隔一个周期",
        values: [
          ["graph-comparison", "period"],
          ["trig-kind", "sin"],
          ["theta", "-90"],
          ["cycles", "2"],
          ["height", "1.2"],
        ],
      },
    ],
  });
  trigBind(() => {
    const mode = $("#graph-comparison").value || "overview",
      selected = $("#trig-kind").value || "sin",
      lo = -num("cycles") * Math.PI,
      hi = -lo,
      scale = $("#height").value,
      pairs = {
        cossec: ["cos", "sec"],
        sincsc: ["sin", "csc"],
        tancot: ["tan", "cot"],
      },
      keys = mode === "period" ? [selected] : pairs[mode] || Trig.keys;
    $("#trig-kind").closest(".field").hidden = mode !== "period";
    const thetaInput = $("#theta"),
      limit = Math.min(360, 180 * num("cycles"));
    thetaInput.min = -limit;
    thetaInput.max = limit;
    if (Math.abs(num("theta")) > limit)
      thetaInput.value = Math.sign(num("theta")) * limit;
    const ends = thetaInput
      .closest(".field")
      .querySelectorAll(".range-ends span");
    ends[0].textContent = -limit;
    ends[1].textContent = limit;
    const theta = Trig.rad(num("theta")),
      cols = keys.length > 2 && $("#plot").clientWidth >= 520 ? 2 : 1,
      width = cols === 1 ? 650 : 800,
      panelWidth = cols === 1 ? 540 : 330,
      d = trigDrawing(width, Math.ceil(keys.length / cols) * 225 + 30);
    keys.forEach((key, i) => {
      const h =
          scale === "fit"
            ? ["sin", "cos"].includes(key)
              ? 1.2
              : 5
            : Number(scale),
        x = cols === 1 ? 65 : 45 + (i % cols) * 390,
        y = 42 + Math.floor(i / cols) * 225,
        f = d.frame(
          x,
          y,
          panelWidth,
          158,
          lo,
          hi,
          -h,
          h,
          `${key} · ${trigInfo[key].cn}，当前 ${fmt(Trig.value(key, theta))}`,
          false,
        );
      trigPiGrid(d, f, lo, hi, -h, h);
      trigCurve(f, key, lo, hi, trigInfo[key].color, -h, h);
      f.line([theta, -h], [theta, h], "#8998ab", "3 3");
      f.point(theta, Trig.value(key, theta), trigInfo[key].color);
      if (mode === "period") {
        const pair = trigTeachingPeriod(key, theta, lo, hi),
          current = Trig.value(key, theta),
          other = Trig.value(key, pair.other);
        f.line([pair.other, -h], [pair.other, h], orange, "3 3");
        f.point(pair.other, other, orange, true);
        f.line([theta, current], [pair.other, other], teal, "4 4", 2);
        d.text(
          x,
          y + 205,
          `两点横坐标相差 ${trigInfo[key].period}，高度 ${fmt(current)} 与 ${fmt(other)}`,
          "#526273",
          16,
        );
      }
    });
    d.finish();
    const currentValues = keys.map((k) => [
      `${k}(${num("theta")}°)`,
      fmt(Trig.value(k, theta)),
      trigInfo[k].color,
    ]);
    let note;
    if (mode === "period") {
      const pair = trigTeachingPeriod(selected, theta, lo, hi),
        v = Trig.value(selected, theta),
        u = Trig.value(selected, pair.other);
      currentValues.push([
        `${selected}(${fmt(Trig.deg(pair.other))}°)`,
        fmt(u),
        orange,
      ]);
      note =
        Number.isFinite(v) && Number.isFinite(u)
          ? `两个角是 ${num("theta")}° 与 ${fmt(Trig.deg(pair.other))}°，相差 ${trigInfo[selected].period}，函数值都为 ${fmt(v)}。移动角度，这一对应关系保持。`
          : `这两个角相隔 ${trigInfo[selected].period}，都落在函数未定义的位置；移动到旁边继续比较。`;
    } else if (pairs[mode]) {
      const [a, b] = keys,
        av = Trig.value(a, theta),
        bv = Trig.value(b, theta);
      note =
        Number.isFinite(av) && Number.isFinite(bv)
          ? `${a}=${fmt(av)}，${b}=${fmt(bv)}，两者相乘为 ${fmt(av * bv)}。${mode === "tancot" ? "继续靠近 0° 或 90°，比较哪一个变大。" : "当其中的 sin 或 cos 接近 0，另一函数的绝对值增大；正负随对应值一起改变。"}`
          : `在 ${num("theta")}°，${keys.filter((k) => !Number.isFinite(Trig.value(k, theta))).join("、")} 没有函数值。把角度移到该位置两侧，看符号和大小怎样变化。`;
    } else
      note = `六图在同一个 ${num("theta")}° 读取数值。选择一组比较，可把注意力放在两个值的联系上。`;
    values(`θ = ${num("theta")}°`, note);
    trigConclusion(
      mode === "period"
        ? `${selected}(θ+${trigInfo[selected].period})=${selected}(θ)`
        : pairs[mode]
          ? `${keys[0]} θ · ${keys[1]} θ = 1（两者均有定义时）`
          : "六种函数共用同一角度",
      "",
      "纵轴由所选范围决定，横轴使用弧度。",
      ["函数", "当前函数值", "周期", "定义域"],
      Trig.keys.map((k) => [
        k,
        trigTableValue(Trig.value(k, theta)),
        trigInfo[k].period,
        trigInfo[k].domain,
      ]),
    );
    trigMetrics(trigTeachingCards(currentValues) + trigReference());
    LessonGuide.say(note);
  });
}
function trigSine() {
  trigSetup(
    select("sine-mode", "观察哪一步", [
      ["shift", "把 sin 平移成 cos"],
      ["combine", "用 sin、cos 构成其他函数"],
    ]) +
      range("sine-shift", "向左平移 α（度）", 0, 0, 90, 1) +
      trigSelect("sec") +
      range("theta", "原曲线取点 θ（度）", 90, -180, 180, 1),
    ["紫：原来的 sin", "橙：平移后的曲线", "同高的两点：同一个值移到新位置"],
    [],
    "把 sin 向左移多少，恰好得到 cos？",
    "",
  );
  LessonGuide.install({
    question: "把 sin 向左移多少，恰好得到 cos？",
    instruction:
      "拖动平移 α：紫色原取点保持不动，橙色点沿水平方向向左移动，高度不变。",
    presets: [
      {
        label: "从 sin 的 90° 峰值开始",
        values: [
          ["sine-mode", "shift"],
          ["theta", "90"],
          ["sine-shift", "0"],
        ],
      },
      {
        label: "左移 90°，峰值到 cos 的 0°",
        values: [
          ["sine-mode", "shift"],
          ["theta", "90"],
          ["sine-shift", "90"],
        ],
      },
      {
        label: "用 cos 构成 sec",
        values: [
          ["sine-mode", "combine"],
          ["trig-kind", "sec"],
          ["theta", "60"],
        ],
      },
    ],
  });
  trigBind(() => {
    const mode = $("#sine-mode").value || "shift",
      key = $("#trig-kind").value,
      theta = Trig.rad(num("theta")),
      shift = Trig.rad(num("sine-shift")),
      v = Trig.all(theta),
      isShift = mode === "shift",
      d = trigDrawing(650, isShift ? 370 : 565);
    $("#sine-shift").closest(".field").hidden = !isShift;
    $("#trig-kind").closest(".field").hidden = isShift;
    const thetaLabel = isShift ? "原曲线取点 θ（度）" : "同角读取 θ（度）";
    $("#theta")
      .closest(".field")
      .querySelectorAll(".field-top > span")[0].textContent = thetaLabel;
    $("#theta").ariaLabel = thetaLabel;
    const legendItems = isShift
      ? [
          ["紫色虚线：原 sin 与固定取点", purple],
          ["橙色：平移后的曲线与点", orange],
          ["青色：同一点的水平移动路径", teal],
        ]
      : [
          ["紫色：上图 sin θ", purple],
          ["橙色：上图 cos θ", orange],
          [`下图结果：${key} θ = ${trigInfo[key].sine}`, trigInfo[key].color],
        ];
    $(".legend").innerHTML = legendItems
      .map(
        ([label, color]) =>
          `<span style="--purple:${color};--orange:${color};--teal:${color}">${esc(label)}</span>`,
      )
      .join("");
    if (isShift) {
      const lo = -1.5 * Math.PI,
        hi = 1.5 * Math.PI,
        f = d.frame(
          65,
          48,
          540,
          240,
          lo,
          hi,
          -1.45,
          1.45,
          "同一个函数值，向左移动 α",
          false,
        ),
        pair = trigTeachingPhase(theta, shift);
      trigPiGrid(d, f, lo, hi, -1.45, 1.45);
      f.path(trigSeries(Math.sin, lo, hi), purple, 2.5, "5 4");
      f.path(
        trigSeries((x) => Math.sin(x + shift), lo, hi),
        orange,
        3,
      );
      f.line(pair.source, pair.target, teal, "", 2.5);
      f.point(...pair.source, purple, true, "原位置");
      f.point(...pair.target, orange, false, "新位置");
      f.line([theta, -1.45], [theta, 1.45], "#adb5c3", "3 4");
      f.line([pair.target[0], -1.45], [pair.target[0], 1.45], orange, "3 4", 1);
      d.text(
        65,
        345,
        `原位置 ${num("theta")}°，左移 ${num("sine-shift")}° 后到 ${fmt(Trig.deg(pair.target[0]))}°`,
        "#526273",
        17,
      );
      d.finish();
      values(
        `sin(${num("theta")}°) = ${fmt(pair.source[1])}`,
        `新横坐标 θ−α=${fmt(Trig.deg(pair.target[0]))}°；高度保持 ${fmt(pair.source[1])}。`,
      );
      trigConclusion(
        `g(x)=sin(x+α)，原取点横坐标 θ 移到 θ−α`,
        "",
        "紫色原取点保持不动；橙色点与曲线一起向左平移。",
        ["原取点 θ（度）", "左移 α（度）", "新横坐标 θ−α（度）", "两点高度"],
        [
          [
            num("theta"),
            num("sine-shift"),
            Trig.deg(pair.target[0]),
            pair.target[1],
          ],
        ],
      );
      trigMetrics(
        trigTeachingCards([
          ["原 sin 的取点 θ", `${num("theta")}°`, purple],
          ["新横坐标 θ−α", `${fmt(Trig.deg(pair.target[0]))}°`, orange],
          ["保持不变的高度", fmt(pair.target[1]), teal],
        ]),
      );
      LessonGuide.say(
        num("sine-shift") === 90
          ? `左移 90° 后，原来 ${num("theta")}° 的点移到 ${fmt(Trig.deg(pair.target[0]))}°：sin(${num("theta")}°)=cos(${fmt(Trig.deg(pair.target[0]))}°)=${fmt(pair.target[1])}。整条橙色曲线成为 cos。`
          : `紫色原取点固定在 ${num("theta")}°，高度为 ${fmt(pair.source[1])}。左移 ${num("sine-shift")}° 后，橙色点的新横坐标 θ−α=${fmt(Trig.deg(pair.target[0]))}°，高度保持不变。`,
      );
    } else {
      const lo = -Math.PI,
        hi = Math.PI,
        h = Number.isFinite(v[key]) ? Math.max(3, Math.abs(v[key]) * 1.2) : 3,
        top = d.frame(
          65,
          42,
          540,
          175,
          lo,
          hi,
          -1.4,
          1.4,
          "读取同一角度的 sin 与 cos",
          false,
        ),
        bottom = d.frame(
          65,
          320,
          540,
          175,
          lo,
          hi,
          -h,
          h,
          `${key} 的结果`,
          false,
        );
      trigPiGrid(d, top, lo, hi, -1.4, 1.4);
      trigPiGrid(d, bottom, lo, hi, -h, h);
      trigCurve(top, "sin", lo, hi, purple, -1.4, 1.4);
      trigCurve(top, "cos", lo, hi, orange, -1.4, 1.4);
      trigCurve(bottom, key, lo, hi, trigInfo[key].color, -h, h);
      top.line([theta, -1.4], [theta, 1.4], "#98a2b1", "3 4");
      bottom.line([theta, -h], [theta, h], "#98a2b1", "3 4");
      top.point(theta, v.sin, purple, false, "sin");
      top.point(theta, v.cos, orange, false, "cos");
      bottom.point(theta, v[key], trigInfo[key].color);
      const expression = {
        sin: fmt(v.sin),
        cos: fmt(v.cos),
        tan: `${fmt(v.sin)} ÷ ${fmt(v.cos)}`,
        cot: `${fmt(v.cos)} ÷ ${fmt(v.sin)}`,
        sec: `1 ÷ ${fmt(v.cos)}`,
        csc: `1 ÷ ${fmt(v.sin)}`,
      }[key];
      d.text(
        65,
        270,
        `${key} θ = ${expression} = ${fmt(v[key])}`,
        trigInfo[key].color,
        19,
      );
      d.finish();
      values(
        `${key} θ = ${fmt(v[key])}`,
        `sin θ=${fmt(v.sin)}，cos θ=${fmt(v.cos)}。`,
      );
      trigConclusion(
        `${key} θ = ${trigInfo[key].sine}`,
        "",
        "上图的当前两个值参与计算，下图显示计算结果。",
        ["函数", "用 sin 表示", "当前值"],
        Trig.keys.map((k) => [k, trigInfo[k].sine, trigTableValue(v[k])]),
      );
      trigMetrics(
        trigTeachingCards([
          ["sin θ", fmt(v.sin), purple],
          ["cos θ", fmt(v.cos), orange],
          [`${key} θ`, fmt(v[key]), trigInfo[key].color],
        ]) + trigReference(),
      );
      LessonGuide.say(
        Number.isFinite(v[key])
          ? `在 ${num("theta")}°，${key} 的计算是 ${expression}=${fmt(v[key])}。拖动 θ，同时看参与计算的值与结果。`
          : `在 ${num("theta")}°，分母为 0，${key} 在这个角没有函数值；把角度移到两侧比较变化。`,
      );
    }
  });
}
function trigIdentities() {
  trigSetup(
    select("identity", "选择一组恒等式", [
      ["circle", "sin² θ + cos² θ = 1"],
      ["sec", "1 + tan² θ = sec² θ"],
      ["csc", "1 + cot² θ = csc² θ"],
    ]) +
      range("theta", "锐角 θ（度）", 35, 5, 85, 1) +
      select("identity-view", "视野大小", [
        ["2", "标准"],
        ["1", "近景"],
        ["4", "宽视野"],
        ["8", "全景"],
      ]),
    [
      "紫、橙：两条直角边上的正方形",
      "青：斜边上的正方形",
      "面积条：两块面积拼成总面积",
    ],
    [
      "观察直角三角形三条边对应的函数。",
      "固定单位边与面积为 1 的正方形，改变角度，观察另外两块面积。",
      "切换恒等式，比较单位圆关系除以 cos² 或 sin² 后的结果。",
    ],
    "三组恒等式为什么都来自勾股定理？",
    "sin² θ+cos² θ=1 来自半径为 1 的直角三角形。等式两边除以 cos² θ 得到 1+tan² θ=sec² θ；除以 sin² θ 得到 1+cot² θ=csc² θ。",
  );
  LessonGuide.install({
    question: "角度改变时，哪两块面积改变，什么始终不变？",
    instruction:
      "比较 15° 与 75°，跟着紫色、橙色两块面积看，青色单位正方形保持原位。",
    presets: [
      {
        label: "15°：cos² 较大",
        values: [
          ["identity", "circle"],
          ["theta", "15"],
        ],
      },
      {
        label: "75°：sin² 较大",
        values: [
          ["identity", "circle"],
          ["theta", "75"],
        ],
      },
      {
        label: "固定单位边，看 1+tan²",
        values: [
          ["identity", "sec"],
          ["theta", "45"],
          ["identity-view", "2"],
        ],
      },
    ],
  });
  const setViewControl = () => {
    $("#identity-view").closest(".field").hidden =
      $("#identity").value === "circle";
  };
  $("#identity").addEventListener("change", setViewControl);
  setViewControl();
  trigBind(() => {
    const theta = Trig.rad(num("theta")),
      kind = $("#identity").value,
      v = Trig.all(theta),
      a = kind === "circle" ? v.cos : 1,
      b = kind === "circle" ? v.sin : kind === "sec" ? v.tan : v.cot,
      h = kind === "circle" ? 1 : Math.hypot(a, b),
      names =
        kind === "circle"
          ? ["cos θ", "sin θ", "1"]
          : kind === "sec"
            ? ["1", "tan θ", "sec θ"]
            : ["1", "cot θ", "csc θ"],
      n = num("identity-view"),
      d = trigDrawing(620, 570),
      f = d.frame(
        130,
        45,
        360,
        360,
        kind === "circle" ? -0.75 : -1.25 * n,
        kind === "circle" ? 1.75 : 2.25 * n,
        kind === "circle" ? -1.15 : -1.25 * n,
        kind === "circle" ? 1.35 : 2.25 * n,
        kind === "circle"
          ? "斜边与单位正方形固定"
          : "单位边固定，改变另外两条边",
        false,
      );
    if (kind === "circle") {
      const geometry = Trig.unitIdentityGeometry(theta);
      f.path(geometry.cosSquare, purple, 2, "", "#ede7fa");
      f.path(geometry.sinSquare, orange, 2, "", "#fff0df");
      f.path(geometry.unitSquare, teal, 2, "", "#e0f4ee");
      f.path(geometry.triangle, "#42536b", 2.5);
      const center = (points) =>
        [0, 1].map(
          (axis) => points.slice(0, 4).reduce((sum, p) => sum + p[axis], 0) / 4,
        );
      const [cx, cy] = center(geometry.cosSquare),
        [sx, sy] = center(geometry.sinSquare);
      d.text(f.X(cx), f.Y(cy) + 5, "cos² θ", purple, 17, "middle");
      d.text(f.X(sx), f.Y(sy) + 5, "sin² θ", orange, 17, "middle");
      d.text(f.X(cx), f.Y(cy) + 25, fmt(a * a), purple, 15, "middle");
      d.text(f.X(sx), f.Y(sy) + 25, fmt(b * b), orange, 15, "middle");
      d.text(f.X(0.5), f.Y(-0.5), "1（固定）", teal, 20, "middle");
      f.point(...geometry.pivot, purple);
      f.path(
        Array.from({ length: 25 }, (_, i) => [
          0.15 * Math.cos((theta * i) / 24),
          0.15 * Math.sin((theta * i) / 24),
        ]),
        purple,
        1.5,
      );
      f.label(
        0.23 * Math.cos(theta / 2),
        0.23 * Math.sin(theta / 2),
        "θ",
        purple,
        15,
      );
      // The right angle follows the moving vertex on the fixed-diameter semicircle.
      const p = geometry.pivot,
        u = [-v.cos, -v.sin],
        w = [v.sin, -v.cos],
        r = 0.045;
      f.path(
        [
          [p[0] + r * u[0], p[1] + r * u[1]],
          [p[0] + r * (u[0] + w[0]), p[1] + r * (u[1] + w[1])],
          [p[0] + r * w[0], p[1] + r * w[1]],
        ],
        "#768294",
        1.2,
      );
    } else {
      f.path(
        [
          [0, 0],
          [a, 0],
          [a, b],
          [0, 0],
        ],
        "#42536b",
        2,
      );
      f.path(
        [
          [0, 0],
          [0, -a],
          [a, -a],
          [a, 0],
          [0, 0],
        ],
        purple,
        2,
        "",
        "#ede7fa",
      );
      f.path(
        [
          [a, 0],
          [a + b, 0],
          [a + b, b],
          [a, b],
          [a, 0],
        ],
        orange,
        2,
        "",
        "#fff0df",
      );
      f.path(
        [
          [0, 0],
          [-b, a],
          [a - b, a + b],
          [a, b],
          [0, 0],
        ],
        teal,
        2,
        "",
        "#e0f4ee",
      );
      const squareName = (name) =>
        name === "1" ? "1" : name.replace(" θ", "² θ");
      f.label(a * 0.2, -a * 0.4, squareName(names[0]), purple, 17);
      f.label(a + b * 0.12, b * 0.48, squareName(names[1]), orange, 17);
      f.label((a - b) * 0.45, (a + b) * 0.6, squareName(names[2]), teal, 17);
    }
    const total = h * h,
      left = ((a * a) / total) * 500,
      squaredNames = names.map((name) =>
        name === "1" ? "1" : name.replace(" θ", "² θ"),
      );
    d.text(
      60,
      444,
      `${squaredNames[0]} + ${squaredNames[1]} = ${squaredNames[2]}`,
      "#38415b",
      19,
    );
    if (kind === "circle")
      d.raw(
        `<rect x="60" y="462" width="${left}" height="30" fill="${purple}"/><rect x="${60 + left}" y="462" width="${500 - left}" height="30" fill="${orange}"/><rect x="60" y="506" width="500" height="12" fill="${teal}"/>`,
      );
    else {
      d.text(60, 485, `单位面积 1`, purple, 19);
      d.text(235, 485, `${squaredNames[1]} = ${fmt(b * b)}`, orange, 19);
      d.text(60, 518, `${squaredNames[2]} = ${fmt(total)}`, teal, 19);
    }
    d.text(
      60,
      550,
      `${fmt(a * a)} + ${fmt(b * b)} = ${fmt(total)}`,
      "#526273",
      18,
    );
    d.finish();
    values(`${fmt(a * a)} + ${fmt(b * b)}`, `总面积 = ${fmt(total)}。`);
    const formula =
      kind === "circle"
        ? "sin² θ + cos² θ = 1"
        : kind === "sec"
          ? "1 + tan² θ = sec² θ"
          : "1 + cot² θ = csc² θ";
    trigConclusion(
      formula,
      kind === "circle"
        ? "斜边长度始终为 1；青色正方形的位置、方向和面积保持不变。sin、cos 对应的两条直角边随 θ 改变。"
        : kind === "sec"
          ? "由 sin² θ+cos² θ=1 两边除以 cos² θ 得到。"
          : "由 sin² θ+cos² θ=1 两边除以 sin² θ 得到。",
      kind === "circle"
        ? "固定坐标比例：紫色 cos² θ 与橙色 sin² θ 的面积之和始终为 1。"
        : "单位边与坐标比例固定；用视野大小查看较大的正方形。面积数值与图中对应的正方形同色。",
      ["边", "长度", "正方形面积"],
      [
        [names[0], a, a * a],
        [names[1], b, b * b],
        [names[2], h, h * h],
      ],
    );
    trigMetrics(
      trigTeachingCards([
        [squaredNames[0], fmt(a * a), purple],
        [squaredNames[1], fmt(b * b), orange],
        [squaredNames[2], fmt(total), teal],
      ]),
    );
    LessonGuide.say(
      kind === "circle"
        ? `θ=${num("theta")}°：cos² θ=${fmt(a * a)}，sin² θ=${fmt(b * b)}，相加仍为 1。青色正方形的位置、方向与大小保持不变。`
        : `θ=${num("theta")}°：单位面积保持 1，另一块为 ${fmt(b * b)}，斜边上的正方形面积是 ${fmt(total)}，正好等于两块之和。`,
    );
  });
}
function trigInverse() {
  trigSetup(
    trigSelect() +
      select("inverse-branch", "选取分支", [
        ["positive", "正值分支"],
        ["negative", "负值分支"],
      ]) +
      range("theta", "原函数的角 θ（度）", 30, -180, 180, 1) +
      range("inverse-swap", "交换坐标的进度", 0, 0, 1, 0.05) +
      select("inverse-view", "坐标视野", [
        ["auto", "适配当前点"],
        ["4", "固定 −4 到 4"],
        ["10", "固定 −10 到 10"],
        ["70", "固定 −70 到 70"],
      ]),
    ["紫：原函数与点 P", "橙：交换坐标的过程与反函数", "青虚线：对称轴 y=x"],
    [],
    "交换一个点的横纵坐标，为什么落在反函数上？",
    "",
  );
  const adjust = () => {
    const key = $("#trig-kind").value,
      split = ["sec", "csc"].includes(key),
      field = $("#inverse-branch").closest(".field");
    field.hidden = !split;
    $("#inverse-branch").disabled = !split;
    const [lo, hi, start] = Trig.angleBounds(
        key,
        $("#inverse-branch").value === "negative",
      ),
      input = $("#theta");
    input.min = lo;
    input.max = hi;
    if (+input.value < lo || +input.value > hi) input.value = start;
    const ends = input.closest(".field").querySelectorAll(".range-ends span");
    ends[0].textContent = lo;
    ends[1].textContent = hi;
  };
  $("#trig-kind").addEventListener("change", adjust);
  $("#inverse-branch").addEventListener("change", adjust);
  adjust();
  LessonGuide.install({
    question: "交换一个点的横纵坐标，为什么落在反函数上？",
    instruction:
      "先读 P=(角度,函数值)，再把交换进度拖到 1，看它变成 (函数值,角度)。",
    presets: [
      {
        label: "sin：先看原坐标",
        values: [
          ["trig-kind", "sin"],
          ["theta", "30"],
          ["inverse-swap", "0"],
          ["inverse-view", "auto"],
        ],
      },
      {
        label: "sin：完成坐标交换",
        values: [
          ["trig-kind", "sin"],
          ["theta", "30"],
          ["inverse-swap", "1"],
        ],
      },
      {
        label: "sec 的负值分支",
        values: [
          ["trig-kind", "sec"],
          ["inverse-branch", "negative"],
          ["theta", "120"],
          ["inverse-swap", "1"],
        ],
      },
    ],
  });
  trigBind(() => {
    const key = $("#trig-kind").value,
      m = trigInfo[key],
      theta = Trig.rad(num("theta")),
      u = Trig.value(key, theta),
      back = Trig.inverse(key, u),
      progress = num("inverse-swap"),
      setting = $("#inverse-view").value || "auto",
      edge =
        setting === "auto"
          ? Math.max(3.5, Math.abs(u) * 1.18)
          : Number(setting),
      d = trigDrawing(650, 590),
      f = d.frame(82, 45, 465, 465, -edge, edge, -edge, edge),
      negative = $("#inverse-branch").value === "negative";
    f.line([-edge, -edge], [edge, edge], teal, "5 5", 1.5);
    Trig.principalSegments(key).forEach(([lo, hi], index) => {
      const chosen =
          key === "sec"
            ? index === (negative ? 1 : 0)
            : key === "csc"
              ? index === (negative ? 0 : 1)
              : true,
        rows = trigSeries((x) => Trig.value(key, x), lo, hi, 500);
      f.path(rows, chosen ? purple : "#ded8e9", chosen ? 3 : 1.5);
      f.path(
        rows.map(([x, y]) => [y, x]),
        chosen ? orange : "#ecdccb",
        chosen ? 2.5 : 1.5,
        "4 3",
      );
      if (chosen) f.shade(lo, hi, purple);
    });
    const moving = trigTeachingReflection(theta, u, progress);
    f.line([theta, u], [u, theta], "#b6bdc8", "3 4");
    f.line([moving[0], 0], moving, orange, "3 4");
    f.line([0, moving[1]], moving, orange, "3 4");
    f.point(theta, u, purple, true, "P");
    f.point(...moving, orange, false, progress === 1 ? "P′" : "交换中的点");
    d.text(
      65,
      555,
      `(${fmt(theta)}, ${fmt(u)}) 交换后为 (${fmt(u)}, ${fmt(back)})`,
      "#526273",
      17,
    );
    d.finish();
    const note =
      progress === 1
        ? `横坐标由角度 ${fmt(theta)} 变成函数值 ${fmt(u)}；纵坐标由 ${fmt(u)} 变回角度 ${fmt(back)}。所以 ${m.inverse}(${fmt(u)})=${fmt(back)} rad（${fmt(Trig.deg(back))}°）。`
        : `现在完成 ${fmt(progress * 100, 0)}% 的交换。原函数上的点 P 横坐标是角度 ${fmt(theta)} rad，纵坐标是函数值 ${fmt(u)}；拖到 1，两个坐标互换。`;
    values(
      `${m.inverse}(${fmt(u)}) = ${fmt(back)}`,
      `返回 ${fmt(Trig.deg(back))}°；橙色虚线是交换完成后的反函数。`,
    );
    trigConclusion(
      `${key}(θ)=u ⇔ ${m.inverse}(u)=θ`,
      "角 θ 取所选主值区间。",
      "横纵坐标等比例；浅色区间标出原函数所选的角度范围。",
      ["函数", "θ（度）", "θ（弧度）", "u", "反函数(u)（弧度）"],
      [[key, num("theta"), theta, u, back]],
    );
    trigMetrics(
      trigTeachingCards([
        ["原函数的输入 θ", `${fmt(theta)} rad`, purple],
        ["原函数输出 = 反函数输入", fmt(u), teal],
        ["反函数的输出 θ", `${fmt(back)} rad`, orange],
      ]) + trigReference(true),
    );
    LessonGuide.say(note);
  });
}
function trigCompose() {
  trigSetup(
    trigSelect() + range("theta", "输入角 θ（度）", 150, -540, 540, 1),
    ["紫：输入角", "橙：返回的主值角", "下图：输入角与返回角的完整对应"],
    [],
    "不同的角得到相同函数值时，反函数返回哪一个角？",
    "",
  );
  LessonGuide.install({
    question: "不同的角得到相同函数值时，反函数返回哪一个角？",
    instruction:
      "比较 30°、150°、390°，先看两个角的函数值相同，再看返回角所在范围。",
    presets: [
      {
        label: "sin：输入 30°",
        values: [
          ["trig-kind", "sin"],
          ["theta", "30"],
        ],
      },
      {
        label: "同值的 150°",
        values: [
          ["trig-kind", "sin"],
          ["theta", "150"],
        ],
      },
      {
        label: "多转一圈到 390°",
        values: [
          ["trig-kind", "sin"],
          ["theta", "390"],
        ],
      },
    ],
  });
  trigBind(() => {
    const key = $("#trig-kind").value,
      m = trigInfo[key],
      theta = Trig.rad(num("theta")),
      v = Trig.value(key, theta),
      back = Trig.inverse(key, v),
      d = trigDrawing(670, 710),
      circle = d.frame(
        65,
        42,
        250,
        250,
        -1.3,
        1.3,
        -1.3,
        1.3,
        "两个角，比较同一个函数值",
        false,
      ),
      p = [Math.cos(theta), Math.sin(theta)],
      q = [Math.cos(back), Math.sin(back)];
    circle.path(
      Array.from({ length: 181 }, (_, i) => [
        Math.cos((i * Math.PI) / 90),
        Math.sin((i * Math.PI) / 90),
      ]),
      "#c8c3d5",
      2,
    );
    circle.line([0, 0], p, purple, "", 3);
    circle.point(...p, purple, true, "输入角");
    if (Number.isFinite(back)) {
      circle.line([0, 0], q, orange, "", 2.5);
      circle.point(...q, orange, false, "返回角");
      if (["sin", "csc"].includes(key)) circle.line(p, q, teal, "4 3", 2);
      if (["cos", "sec"].includes(key)) circle.line(p, q, teal, "4 3", 2);
    }
    d.text(350, 95, `输入角 ${num("theta")}°`, purple, 21);
    d.text(
      350,
      140,
      `返回角 ${Number.isFinite(back) ? fmt(Trig.deg(back)) + "°" : "未定义"}`,
      orange,
      21,
    );
    d.text(350, 190, `${key}(输入角) = ${fmt(v)}`, purple, 17);
    d.text(
      350,
      225,
      `${key}(返回角) = ${fmt(Trig.value(key, back))}`,
      orange,
      17,
    );
    const lo = -3 * Math.PI,
      hi = 3 * Math.PI,
      f = d.frame(
        65,
        365,
        550,
        255,
        lo,
        hi,
        -3.6,
        3.6,
        "输入角怎样折回主值范围",
        false,
      );
    trigPiGrid(d, f, lo, hi, -3.6, 3.6);
    f.line([lo, lo], [hi, hi], "#a5afbd", "5 5");
    Trig.principalSegments(key).forEach(([a, b]) => f.shade(a, b, teal));
    Trig.branches(key, lo, hi, 900).forEach((rows) =>
      f.path(
        rows.map(([x, y]) => [x, Trig.inverse(key, y)]),
        orange,
        3,
      ),
    );
    if (["sec", "csc"].includes(key))
      Trig.poles(key, lo, hi).forEach((x) =>
        f.point(x, key === "sec" ? Math.PI / 2 : 0, orange, true),
      );
    f.line([theta, -3.6], [theta, 3.6], purple, "3 4");
    f.point(theta, back, orange);
    d.text(65, 680, `主值角范围：${m.iRange}（弧度）`, "#526273", 17);
    d.finish();
    const result = Number.isFinite(back) ? fmt(Trig.deg(back)) : null,
      note =
        result !== null
          ? `输入 ${num("theta")}° 与返回 ${result}° 的 ${key} 值都是 ${fmt(v)}。${m.inverse} 选择落在 ${m.iRange} 内的 ${result}°。`
          : `输入 ${num("theta")}° 时 ${key} 没有定义，这一角也没有反函数返回值。`;
    values(
      result !== null ? `${num("theta")}° 得到 ${result}°` : "该角处函数未定义",
      `主值范围：${m.iRange}。`,
    );
    trigConclusion(
      `θ → ${key} θ → ${m.inverse}(${key} θ)`,
      "",
      "单位圆比较两个角；下图横轴为输入角、纵轴为返回角，均用弧度。",
      ["原角（度）", "函数值", "返回角（度）"],
      [
        -360,
        -180,
        -90,
        -60,
        -30,
        0,
        30,
        60,
        90,
        120,
        150,
        180,
        270,
        360,
        num("theta"),
      ].map((x) => {
        const u = Trig.value(key, Trig.rad(x)),
          b = Trig.inverse(key, u);
        return [x, trigTableValue(u), trigTableValue(Trig.deg(b))];
      }),
    );
    trigMetrics(
      trigTeachingCards([
        ["输入角", `${num("theta")}°`, purple],
        ["共同的函数值", fmt(v), teal],
        ["返回角", result === null ? "未定义" : `${result}°`, orange],
      ]),
    );
    LessonGuide.say(note);
  });
}
function trigCalculus() {
  trigSetup(
    trigSelect() +
      select("derivative-family", "观察对象", [
        ["forward", "三角函数"],
        ["inverse", "反三角函数"],
      ]) +
      select("derivative-branch", "取点所在区间", [
        ["positive", "正值区间 x≥1"],
        ["negative", "负值区间 x≤−1"],
      ]) +
      range("trig-point", "取点 x（角度输入用弧度）", 0.5, -4, 4, 0.05),
    ["紫：函数曲线", "橙：切线、斜率三角形与对应点", "青：导函数曲线"],
    [],
    "切线的斜率，怎样成为导函数的高度？",
    "",
  );
  const adjust = () => {
    const key = $("#trig-kind").value,
      inv = $("#derivative-family").value === "inverse",
      split = inv && ["sec", "csc"].includes(key),
      input = $("#trig-point"),
      negative = $("#derivative-branch").value === "negative";
    $("#derivative-branch").closest(".field").hidden = !split;
    input.min = split
      ? negative
        ? -4
        : 1
      : inv && ["sin", "cos"].includes(key)
        ? -1
        : -4;
    input.max = split
      ? negative
        ? -1
        : 4
      : inv && ["sin", "cos"].includes(key)
        ? 1
        : 4;
    if (+input.value < +input.min || +input.value > +input.max)
      input.value = split ? (negative ? -2 : 2) : 0.5;
    const ends = input.closest(".field").querySelectorAll(".range-ends span");
    ends[0].textContent = input.min;
    ends[1].textContent = input.max;
  };
  $("#trig-kind").addEventListener("change", adjust);
  $("#derivative-family").addEventListener("change", adjust);
  $("#derivative-branch").addEventListener("change", adjust);
  adjust();
  LessonGuide.install({
    question: "切线的斜率，怎样成为导函数的高度？",
    instruction: "移动取点，读橙色三角形的 Δy/Δx，再看导函数上同色点的高度。",
    presets: [
      {
        label: "sin 上升处：x=0",
        values: [
          ["trig-kind", "sin"],
          ["derivative-family", "forward"],
          ["trig-point", "0"],
        ],
      },
      {
        label: "sin 下降处：x=3",
        values: [
          ["trig-kind", "sin"],
          ["derivative-family", "forward"],
          ["trig-point", "3"],
        ],
      },
      {
        label: "tan 陡峭处：x=1.2",
        values: [
          ["trig-kind", "tan"],
          ["derivative-family", "forward"],
          ["trig-point", "1.2"],
        ],
      },
    ],
  });
  trigBind(() => {
    const key = $("#trig-kind").value,
      inv = $("#derivative-family").value === "inverse",
      m = trigInfo[key],
      a = num("trig-point"),
      t = trigTeachingTangent(key, inv, a),
      f = (x) => (inv ? Trig.inverse(key, x) : Trig.value(key, x)),
      df = (x) => Trig.derivative(key, x, inv),
      stack = $("#plot").clientWidth < 600,
      d = trigDrawing(stack ? 440 : 860, stack ? 680 : 400),
      p = d.frame(
        55,
        45,
        330,
        235,
        -t.limit,
        t.limit,
        -t.valueExtent,
        t.valueExtent,
        inv ? m.inverse + " x" : key + " x",
      ),
      q = d.frame(
        stack ? 55 : 485,
        stack ? 375 : 45,
        330,
        235,
        -t.limit,
        t.limit,
        -t.slopeExtent,
        t.slopeExtent,
        "导函数：斜率变成高度",
      );
    let intervals = inv
      ? ["sin", "cos"].includes(key)
        ? [[-1, 1]]
        : ["sec", "csc"].includes(key)
          ? [
              [-4, -1],
              [1, 4],
            ]
          : [[-4, 4]]
      : Trig.branches(key, -4, 4).map((rows) => [rows[0][0], rows.at(-1)[0]]);
    for (const [lo, hi] of intervals) {
      p.path(trigSeries(f, lo, hi), purple, 2.8);
      q.path(trigSeries(df, lo, hi), teal, 2.8);
    }
    p.line([a, -t.valueExtent], [a, t.valueExtent], "#aab3c2", "3 4");
    q.line([a, -t.slopeExtent], [a, t.slopeExtent], "#aab3c2", "3 4");
    p.point(a, t.value, purple);
    q.point(
      a,
      t.slope,
      orange,
      false,
      Number.isFinite(t.slope) ? fmt(t.slope) : "",
    );
    if (Number.isFinite(t.value) && Number.isFinite(t.slope)) {
      p.line(
        [-t.limit, t.value + t.slope * (-t.limit - a)],
        [t.limit, t.value + t.slope * (t.limit - a)],
        orange,
        "",
        2,
      );
      p.path(
        [
          [a, t.value],
          [a + t.dx, t.value],
          [a + t.dx, t.value + t.dy],
        ],
        orange,
        2.5,
        "4 3",
      );
      p.label(
        a + t.dx / 2,
        t.value - 0.12 * t.valueExtent,
        `Δx=${fmt(t.dx, 3)}`,
        orange,
        14,
      );
      p.label(a + t.dx, t.value + t.dy / 2, `Δy=${fmt(t.dy, 3)}`, orange, 14);
      q.line([0, t.slope], [a, t.slope], orange, "4 3", 2);
    } else if (inv && Math.abs(a) === 1 && Number.isFinite(t.value))
      p.line([a, -t.valueExtent], [a, t.valueExtent], orange, "", 2.5);
    d.text(
      55,
      stack ? 335 : 340,
      Number.isFinite(t.slope)
        ? `Δy / Δx = ${fmt(t.dy, 4)} / ${fmt(t.dx, 4)} = ${fmt(t.slope)}`
        : Number.isFinite(t.value)
          ? "切线竖直，斜率没有有限数值"
          : "当前取点不在函数定义域内",
      orange,
      17,
    );
    d.finish();
    const name = inv ? m.inverse : key,
      note = Number.isFinite(t.slope)
        ? `x=${fmt(a)} 时，切线斜率为 ${fmt(t.slope)}，导函数上同一 x 的高度也是 ${fmt(t.slope)}。${t.slope > 0 ? "切线向右上升。" : t.slope < 0 ? "切线向右下降。" : "切线水平。"}`
        : Number.isFinite(t.value)
          ? `x=${fmt(a)} 时函数值为 ${fmt(t.value)}，切线竖直；导数在这一点没有有限值。`
          : `${name} 在 x=${fmt(a)} 处没有定义，曲线在这里断开。`;
    values(
      Number.isFinite(t.slope)
        ? `斜率 = ${fmt(t.slope)}`
        : Number.isFinite(t.value)
          ? "此处为竖直切线"
          : "此处函数未定义",
      `${name}(${fmt(a)})=${fmt(t.value)}。`,
    );
    trigConclusion(
      `d(${name} x)/dx = ${inv ? m.iDerivative : m.derivative}`,
      "三角函数求导以弧度为角度单位。",
      `${stack ? "上" : "左"}图的斜率对应${stack ? "下" : "右"}图的高度；纵轴随当前值调整，保留对应点。`,
      ["x", "函数值", "导数"],
      [-2, -1, -0.5, 0, 0.5, 1, 2, a].map((x) => [
        x,
        trigTableValue(f(x)),
        trigTableValue(df(x)),
      ]),
    );
    trigMetrics(
      trigTeachingCards([
        [`${name}(${fmt(a)})`, fmt(t.value), purple],
        ["切线斜率", fmt(t.slope), orange],
        ["导函数的高度", fmt(t.slope), teal],
      ]) +
        `<details class="trig-reference"><summary>查阅六种${inv ? "反三角" : "三角"}函数的导数</summary><div class="trig-derivatives">${Trig.keys.map((k) => `<div><strong>${inv ? trigInfo[k].inverse : k} x</strong><span>${inv ? trigInfo[k].iDerivative : trigInfo[k].derivative}</span></div>`).join("")}</div></details>`,
    );
    LessonGuide.say(note);
  });
}
