"use strict";
const laGroups = [
  { title: "行列式", ids: ["main", "permutations", "cofactors"] },
  { title: "矩阵及其运算", ids: ["matrix", "transform", "inverse", "blocks"] },
  { title: "初等变换与方程组", ids: ["elimination", "systems"] },
  { title: "向量组的线性相关性", ids: ["vectors", "nullspace", "space"] },
  {
    title: "相似矩阵及二次型",
    ids: ["orthogonal", "eigen", "similarity", "quadratic", "completing"],
  },
  { title: "线性空间与线性变换", ids: ["basis", "linear-map", "polynomial"] },
];
const laModules = [
  ["main", "2～5 阶行列式", laDeterminants],
  ["permutations", "逆序数与行列式", laPermutations],
  ["cofactors", "余子式展开与性质", laCofactors],
  ["matrix", "矩阵运算工作台", laMatrix],
  ["transform", "线性变换与复合", laTransform],
  ["inverse", "逆矩阵与克拉默法则", laInverse],
  ["blocks", "分块矩阵乘法", laBlocks],
  ["elimination", "逐步消元与矩阵的秩", laElimination],
  ["systems", "线性方程组的三种解", laSystems],
  ["vectors", "线性组合与相关性", laVectors],
  ["nullspace", "基础解系与通解", laNullspace],
  ["space", "向量空间、基与维数", laSpace],
  ["orthogonal", "内积与正交化", laOrthogonal],
  ["eigen", "特征值与特征向量", laEigen],
  ["similarity", "相似与对角化", laSimilarity],
  ["quadratic", "二次型与正定性", laQuadratic],
  ["completing", "配方法化标准形", laCompleting],
  ["basis", "换基与坐标变换", laBasis],
  ["linear-map", "线性变换的矩阵", laLinearMap],
  ["polynomial", "多项式线性空间", laPolynomial],
].map(([id, title, render]) => ({ id, title, render }));
function installLinear() {
  topics.splice(2, 0, {
    id: "linear",
    title: "线性代数交互实验室",
    en: "LINEAR ALGEBRA",
    symbol: "A",
    desc: "同济《工程数学·线性代数》六章：从行列式和矩阵到线性空间。",
    tags: "六章 · 20 个实验",
    time: "六章全覆盖",
    hint: "输入矩阵、操作图形、查看推导步骤。",
  });
  chapterModules.linear = laModules;
}
function laMatrixInput(id, label, A) {
  const column = A[0].length === 1,
    fixed =
      !column &&
      ["transform", "vectors", "eigen", "completing", "basis"].includes(
        currentModule,
      )
        ? 2
        : 0,
    square =
      !column &&
      [
        "main",
        "permutations",
        "cofactors",
        "inverse",
        "similarity",
        "quadratic",
      ].includes(currentModule);
  return LAMatrixEditor.html(id, label, A, { column, fixed, square });
}
function laRead(id) {
  return LA.parse($("#" + id).value);
}
function laWrite(id, A) {
  $("#" + id).value = A.map((r) => r.join(" ")).join("\n");
}
function laSquare(A) {
  if (A.length !== A[0].length) throw Error("这里需要行数与列数相同的方阵。");
}
function laTwo(A) {
  if (A.length !== 2 || A[0].length !== 2)
    throw Error("这个平面演示使用 2 × 2 矩阵。");
}
function laSample(n) {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      i === j ? i + 2 : j === i + 1 ? 1 : i === j + 1 ? -1 : 0,
    ),
  );
}
const laOrder = () =>
  select(
    "la-order",
    "矩阵阶数",
    [2, 3, 4, 5].map((n) => [n, n + " 阶"]),
  );
let laFormula = "",
  laIntro = "";
function laSetup(fields, intro, formula, steps) {
  laFormula = formula;
  laIntro = "";
  scaffold(
    "linear",
    fields + metric("计算与观察"),
    [],
    steps,
    "把操作与概念连起来",
    intro,
  );
  $("#main").classList.add("linear-active");
  if (currentModule === "permutations")
    $("#main").classList.add("permutation-active");
  $(".page-head p").textContent = intro;
  $(".notes-grid").remove();
  $("#plot").classList.add("trig-canvas");
  $(".legend").remove();
  const group = laGroups.find((g) => g.ids.includes(currentModule));
  $(".chapter-tabs").outerHTML =
    `<details class="la-chapter-menu"><summary>${group.title}<span>切换章节</span></summary><nav class="la-chapters" aria-label="线性代数六章">${laGroups.map((g, i) => `<a href="#linear${g.ids[0] === "main" ? "" : "/" + g.ids[0]}" class="${g === group ? "selected" : ""}">第${["一", "二", "三", "四", "五", "六"][i]}章 · ${g.title}</a>`).join("")}</nav></details><nav class="la-tabs" aria-label="本章实验">${laModules
      .filter((m) => group.ids.includes(m.id))
      .map(
        (m) =>
          `<a href="#linear${m.id === "main" ? "" : "/" + m.id}" ${m.id === currentModule ? 'aria-current="page" class="selected"' : ""}>${m.title}</a>`,
      )
      .join("")}</nav>`;
  $(".data-panel").insertAdjacentHTML(
    "beforebegin",
    '<section id="la-result" class="la-results" aria-live="polite"></section>',
  );
  $(".source-note").innerHTML =
    '按同济《工程数学·线性代数》第七版六章组织 · <a href="docs/线性代数学习说明.md" download>下载学习说明与 30 节覆盖表</a>';
  $("#view-reset").textContent = "重新计算";
  $("#view-reset").hidden = true;
  $("#export").textContent = "导出 SVG";
  $("#plot-caption").textContent = "";
  setMath(formula);
}
function laHTMLMatrix(A, label = "", highlight = {}) {
  return `<div class="la-matrix-card"><strong>${esc(label)}</strong><div class="la-matrix-scroll"><table class="la-matrix"><tbody>${A.map(
    (r, i) =>
      `<tr>${r
        .map((v, j) => {
          const classes = [
            highlight.row === i ? "la-row-focus" : "",
            highlight.column === j ? "la-column-focus" : "",
            highlight.cell?.[0] === i && highlight.cell?.[1] === j
              ? "la-cell-focus"
              : "",
          ]
            .filter(Boolean)
            .join(" ");
          return `<td class="${classes}"${highlight.selectable ? ` data-product-cell="${i},${j}" tabindex="0" role="button" aria-label="查看结果第${i + 1}行第${j + 1}列的计算"` : ""}>${esc(typeof v === "number" ? fmt(v, 6) : v)}</td>`;
        })
        .join("")}</tr>`,
  ).join("")}</tbody></table></div></div>`;
}
function laResult(html, headline, detail, headers = [], rows = []) {
  $("#la-result").innerHTML = html;
  setMath(laFormula, laIntro);
  values(headline, detail);
  setDataTable(
    headers.length ? headers : ["结果"],
    headers.length ? rows : [[headline]],
  );
  $(".data-panel").hidden = !headers.length;
}
function laBind(draw) {
  LAMatrixEditor.mount($(".control-panel"));
  if ($("#la-order"))
    for (const label of $$(
      '.la-editor[data-matrix="la-a"] .la-editor-dimensions label',
    ))
      label.hidden = true;
  let initializing = true;
  const update = (event) => {
    try {
      if (event?.target?.id === "la-a") {
        const order = $("#la-order"),
          count = LAMatrixEditor.tokens($("#la-a").value).length;
        if (order && count >= 2 && count <= 5) order.value = count;
        const target = ["inverse", "systems", "nullspace"].includes(
          currentModule,
        )
          ? $("#la-b")
          : currentModule === "space"
            ? $("#la-v")
            : null;
        if (target) {
          const count = LAMatrixEditor.tokens($("#la-a").value).length,
            previous = LAMatrixEditor.tokens(target.value);
          if (count >= 1 && count <= 5 && count !== previous.length)
            target.value = Array.from(
              { length: count },
              (_, i) => previous[i]?.[0] || "0",
            ).join("\n");
        }
      }
      LAMatrixEditor.sync($(".control-panel"));
      $("#error").textContent = "";
      draw();
      for (const e of $$('.control-panel input[type="range"]'))
        $("#" + e.id + "-value").textContent = e.value;
      if (!initializing) saveControls();
    } catch (e) {
      $("#error").textContent = e.message;
      $("#plot").innerHTML = "";
      $("#la-result").innerHTML = "";
      values("请调整输入", e.message);
      setDataTable(["输入状态"], [[e.message]]);
    }
  };
  for (const e of $$(
    ".control-panel input[id],.control-panel select[id],.control-panel textarea[id]",
  ))
    e.addEventListener(e.tagName === "SELECT" ? "change" : "input", update);
  $("#view-reset").onclick = update;
  renderPlot = update;
  // Derive matrix-dependent slider bounds before restoring saved positions.
  update();
  restoreControls(stateKey());
  initializing = false;
  update();
  return update;
}
function laPlot(draw, extent = 4) {
  const d = trigDrawing(620, 540),
    f = d.frame(60, 30, 480, 480, -extent, extent, -extent, extent, "", false);
  const raw = extent / 4,
    base = 10 ** Math.floor(Math.log10(raw)),
    step = ([1, 2, 5, 10].find((v) => v * base >= raw) || 10) * base;
  for (let k = Math.ceil(-extent / step); k <= Math.floor(extent / step); k++) {
    const v = k * step;
    if (k === 0) continue;
    f.line([v, -extent], [v, extent], "#edf0f6", "", 1);
    f.line([-extent, v], [extent, v], "#edf0f6", "", 1);
    d.text(f.X(v), 530, fmt(v, 3), "#798390", 12, "middle");
    d.text(52, f.Y(v) + 4, fmt(v, 3), "#798390", 12, "end");
  }
  draw(f, d);
  d.finish();
}
function laMatrices(items) {
  const d = trigDrawing(
    620,
    items.reduce((s, item) => s + item.A.length * 48 + 66, 0) + 10,
  );
  let y = 10;
  for (const { A, label, highlight = [] } of items) {
    d.text(35, y + 22, label, purple, 18);
    y += 36;
    const max = Math.max(1, ...A.flat().map(Math.abs)),
      w = Math.min(90, 540 / A[0].length);
    A.forEach((r, i) =>
      r.forEach((v, j) => {
        d.raw(
          `<rect x="${35 + j * w}" y="${y + i * 48}" width="${w - 4}" height="44" rx="5" fill="${v < 0 ? orange : purple}" fill-opacity="${0.08 + (0.24 * Math.abs(v)) / max}"${highlight.some(([r, c]) => r === i && c === j) ? ` stroke="${teal}" stroke-width="3"` : ""}/>`,
        );
        d.text(
          35 + (j + 0.5) * w,
          y + i * 48 + 28,
          fmt(v, 4),
          "#31334d",
          17,
          "middle",
        );
      }),
    );
    y += A.length * 48 + 30;
  }
  d.finish();
}
function laDeterminants() {
  laSetup(
    laOrder() +
      select("la-example", "示例", [
        ["normal", "一般方阵"],
        ["singular", "两行相同"],
        ["diagonal", "对角矩阵"],
      ]) +
      laMatrixInput("la-a", "矩阵 A", laSample(2)),
    "行列式衡量有向面积或体积的缩放。先改变矩阵阶数，再编辑元素。",
    "det(A)：行列式是一个数",
    [
      "切换 2、3、4、5 阶矩阵。",
      "编辑任意元素，观察结果；二维时对照有向面积。",
      "选择两行相同的例子，观察行列式与秩。",
    ],
  );
  const preset = () => {
    const n = num("la-order");
    let A = laSample(n);
    if ($("#la-example").value === "singular") A[n - 1] = [...A[0]];
    if ($("#la-example").value === "diagonal")
      A = A.map((r, i) => r.map((v, j) => (i === j ? v : 0)));
    laWrite("la-a", A);
  };
  $("#la-order").addEventListener("change", preset);
  $("#la-example").addEventListener("change", preset);
  laBind(() => {
    const A = laRead("la-a");
    laSquare(A);
    const det = LA.det(A),
      rank = LA.rref(A).rank;
    if (A.length === 2) {
      const u = [A[0][0], A[1][0]],
        v = [A[0][1], A[1][1]],
        p = [u[0] + v[0], u[1] + v[1]];
      laPlot(
        (f) => {
          f.path([[0, 0], u, p, v, [0, 0]], purple, 2, "", "#eee8fa");
          f.line([0, 0], u, purple, "", 4);
          f.line([0, 0], v, orange, "", 4);
          f.point(...u, purple, false, "列向量 1");
          f.point(...v, orange, false, "列向量 2");
        },
        Math.max(3, ...[...u, ...v, ...p].map((x) => Math.abs(x) + 1)),
      );
    } else laMatrices([{ A, label: `${A.length} 阶行列式的元素` }]);
    laResult(
      laHTMLMatrix(A, "A") +
        `<p>阶数 ${A.length}，秩 ${rank}。${rank < A.length ? "列向量不能张成完整的 " + A.length + " 维空间。" : "各列线性无关，A 可逆。"}${A.length === 2 ? `平行四边形面积为 ${fmt(Math.abs(det))}，符号表示方向。` : ""}</p>`,
      `det(A) = ${fmt(det, 8)}`,
      `${A.length} × ${A.length} · rank(A)=${rank}`,
      ["阶数", "行列式", "秩"],
      [[A.length, det, rank]],
    );
  });
}
function laPermutations() {
  return laPermutationLesson();
}
function laCofactors() {
  laSetup(
    select("la-cofactor-mode", "观察什么", [
      ["expand", "点元素，理解余子式"],
      ["properties", "观察行变换的性质"],
    ]) +
      '<details class="la-teach-settings"><summary>编辑方阵 A</summary>' +
      laMatrixInput("la-a", "方阵 A", [
        [1, 2, 3],
        [0, 4, 5],
        [1, 0, 6],
      ]) +
      "</details>" +
      '<input id="la-cell" type="hidden" value="1"><div class="lb-expand-controls">' +
      select("la-direction", "展开方向", [
        ["row", "按行展开"],
        ["column", "按列展开"],
      ]) +
      range("la-index", "行或列的序号", 1, 1, 3, 1) +
      '</div><div class="lb-property-controls">' +
      select("la-property", "对比行变换", [
        ["swap", "交换第一、第二行"],
        ["scale", "第一行乘 k"],
        ["add", "第一行加上第二行的 k 倍"],
      ]) +
      range("la-factor", "倍数 k", 2, -3, 3, 0.5) +
      "</div>",
    "点选一个元素，看看删去它的行、列后还剩下什么。",
    "Cᵢⱼ = (−1)ⁱ⁺ʲ Mᵢⱼ；det(A)=Σ aᵢⱼCᵢⱼ",
    [],
  );
  const update = laBind(() => {
    const A = laRead("la-a");
    laSquare(A);
    const n = A.length;
    if (n < 2) throw Error("请输入至少 2 阶方阵。");
    const properties = $("#la-cofactor-mode").value === "properties",
      slider = $("#la-index"),
      narrow = $("#plot").clientWidth < 480,
      width = narrow ? 400 : 620,
      cell = 48;
    $(".lb-expand-controls").hidden = properties;
    $(".lb-property-controls").hidden = !properties;
    slider.max = n;
    slider
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = n;
    if (properties) {
      const B = A.map((values) => values.slice()),
        property = $("#la-property").value,
        k = num("la-factor");
      $("#la-factor").closest(".field").hidden = property === "swap";
      if (property === "swap") [B[0], B[1]] = [B[1], B[0]];
      if (property === "scale") B[0] = B[0].map((value) => k * value);
      if (property === "add")
        B[0] = B[0].map((value, j) => value + k * B[1][j]);
      const secondY = narrow ? 155 + n * cell : 80,
        secondX = narrow ? (width - n * cell) / 2 : 355,
        firstX = narrow ? (width - n * cell) / 2 : 40,
        d = trigDrawing(width, secondY + n * cell + 55),
        detA = LA.det(A),
        detB = LA.det(B),
        action =
          property === "swap"
            ? "交换第一、第二行"
            : property === "scale"
              ? "第一行乘 " + fmt(k)
              : "第一行加上第二行的 " + fmt(k) + " 倍",
        relation =
          property === "swap"
            ? "行列式变号"
            : property === "scale"
              ? "行列式也乘 " + fmt(k)
              : "行列式保持不变";
      d.raw(
        LABasicTeaching.matrixSVG(A, {
          x: firstX,
          y: 80,
          cell,
          label: "操作前 A",
          rowFocus: 0,
        }),
      );
      d.raw(
        LABasicTeaching.matrixSVG(B, {
          x: secondX,
          y: secondY,
          cell,
          label: "操作后 B",
          rowFocus: 0,
        }),
      );
      d.finish();
      laResult(
        '<div class="lb-stages"><div class="lb-stage"><span>执行操作</span><strong>' +
          action +
          '</strong></div><div class="lb-stage"><span>操作前</span><strong>det(A) = ' +
          fmt(detA) +
          '</strong></div><div class="lb-stage"><span>操作后</span><strong>det(B) = ' +
          fmt(detB) +
          "</strong><small>" +
          relation +
          "</small></div></div>",
        "det(A) = " + fmt(detA) + "；det(B) = " + fmt(detB),
        relation,
        ["行操作", "原行列式", "新行列式"],
        [[action, detA, detB]],
      );
      return;
    }
    const direction = $("#la-direction").value,
      index = +slider.value - 1,
      flat = Math.max(0, Math.min(n * n - 1, +$("#la-cell").value)),
      row = direction === "row" ? index : Math.floor(flat / n),
      column = direction === "column" ? index : flat % n,
      chosen = LABasicTeaching.cofactor(A, row, column),
      terms = LABasicTeaching.expansion(A, direction, index),
      sub = String(row + 1) + String(column + 1),
      firstX = narrow ? (width - n * cell) / 2 : 40,
      secondX = narrow ? (width - (n - 1) * cell) / 2 : 355,
      secondY = narrow ? 165 + n * cell : 80,
      d = trigDrawing(
        width,
        Math.max(80 + n * cell, secondY + (n - 1) * cell) + 65,
      );
    $("#la-cell").value = row * n + column;
    d.raw(
      LABasicTeaching.matrixSVG(A, {
        x: firstX,
        y: 80,
        cell,
        label: "1  点一个元素",
        selected: [row, column],
        removedRow: row,
        removedColumn: column,
        kind: "cofactor",
      }),
    );
    d.raw(
      LABasicTeaching.matrixSVG(chosen.minor, { x: secondX, y: secondY, cell }),
    );
    d.text(
      narrow ? width / 2 : secondX + ((n - 1) * cell) / 2,
      secondY - 35,
      "2  删去第 " + (row + 1) + " 行、第 " + (column + 1) + " 列",
      purple,
      18,
      "middle",
    );
    d.text(
      narrow ? width / 2 : secondX + ((n - 1) * cell) / 2,
      secondY + (n - 1) * cell + 32,
      "剩下的行列式 M" + sub + " = " + fmt(chosen.minorDet),
      purple,
      18,
      "middle",
    );
    d.finish();
    const signBoard =
      '<div class="lb-sign-board" style="--lb-sign-cols:' +
      n +
      '" aria-label="代数余子式的棋盘符号">' +
      A.map((values, i) =>
        values
          .map(
            (_, j) =>
              '<span class="' +
              (i === row && j === column ? "selected" : "") +
              '">' +
              ((i + j) % 2 ? "−" : "+") +
              "</span>",
          )
          .join(""),
      ).join("") +
      "</div>";
    laResult(
      '<div class="lb-stages"><div class="lb-stage"><span>余子式：剩下的行列式</span><strong>M<sub>' +
        sub +
        "</sub> = " +
        fmt(chosen.minorDet) +
        '</strong></div><div class="lb-stage"><span>代数余子式：加上位置符号</span>' +
        signBoard +
        "<strong>C<sub>" +
        sub +
        "</sub> = (" +
        (chosen.sign > 0 ? "+1" : "−1") +
        ") × (" +
        fmt(chosen.minorDet) +
        ") = " +
        fmt(chosen.cofactor) +
        "</strong><small>位置符号 (−1)<sup>" +
        (row + 1) +
        "+" +
        (column + 1) +
        "</sup> = " +
        (chosen.sign > 0 ? "+1" : "−1") +
        '</small></div><div class="lb-stage"><span>这一项的贡献</span><strong>' +
        fmt(chosen.element) +
        " × (" +
        fmt(chosen.cofactor) +
        ") = " +
        fmt(chosen.contribution) +
        '</strong></div></div><div class="lb-expansion"><strong>按第 ' +
        (index + 1) +
        (direction === "row" ? " 行" : " 列") +
        '展开：点一项看它怎样得到</strong><div class="lb-term-list">' +
        terms
          .map(
            (term) =>
              '<button type="button" data-lb-term="' +
              term.row +
              "," +
              term.column +
              '" aria-pressed="' +
              (term.row === row && term.column === column) +
              '">(' +
              fmt(term.element) +
              ") × (" +
              fmt(term.cofactor) +
              ") = " +
              fmt(term.contribution) +
              "</button>",
          )
          .join('<span aria-hidden="true">+</span>') +
        '</div><div class="lb-equation">det(A) = ' +
        terms.map((term) => "(" + fmt(term.contribution) + ")").join(" + ") +
        " = " +
        fmt(LA.det(A)) +
        "</div></div>",
      "当前元素 a" + sub + " = " + fmt(chosen.element),
      "余子式 " + fmt(chosen.minorDet) + "，代数余子式 " + fmt(chosen.cofactor),
      ["行", "列", "元素", "余子式", "位置符号", "代数余子式", "贡献"],
      terms.map((term) => [
        term.row + 1,
        term.column + 1,
        term.element,
        term.minorDet,
        term.sign,
        term.cofactor,
        term.contribution,
      ]),
    );
  });
  const choose = (event) => {
    const target = event.target.closest(
      '[data-lb-kind="cofactor"],[data-lb-term]',
    );
    if (
      !target ||
      (event.type === "keydown" && !["Enter", " "].includes(event.key))
    )
      return;
    event.preventDefault();
    const [row, column] = (target.dataset.lbCell || target.dataset.lbTerm)
        .split(",")
        .map(Number),
      n = laRead("la-a").length;
    $("#la-cell").value = row * n + column;
    $("#la-index").value =
      ($("#la-direction").value === "row" ? row : column) + 1;
    update();
    const selector = target.dataset.lbTerm
      ? '[data-lb-term="' + row + "," + column + '"]'
      : '[data-lb-kind="cofactor"][data-lb-cell="' + row + "," + column + '"]';
    $("#main").querySelector(selector)?.focus({ preventScroll: true });
  };
  for (const area of [$("#plot"), $("#la-result")]) {
    area.addEventListener("click", choose);
    area.addEventListener("keydown", choose);
  }
}
function laMatrix() {
  let selectedCell = [0, 0];
  laSetup(
    laMatrixInput("la-a", "矩阵 A", [
      [1, 2],
      [0, 1],
    ]) +
      laMatrixInput("la-b", "矩阵 B", [
        [2, 0],
        [1, 3],
      ]) +
      select("la-operation", "运算", [
        ["multiply", "A × B"],
        ["reverse", "B × A"],
        ["add", "A + B"],
        ["subtract", "A − B"],
        ["transpose", "A 的转置"],
        ["scale", "kA"],
        ["power", "A²"],
      ]) +
      range("la-k", "数乘系数 k", 2, -4, 4, 0.25),
    "矩阵相乘时，结果的第 (i,j) 个元素来自 A 的第 i 行与 B 的第 j 列的内积。",
    "(AB)ᵢⱼ = Σ aᵢₖbₖⱼ",
    [
      "输入矩形或方阵，最大 5 行 5 列。",
      "比较 AB 与 BA。",
      "切换加减、转置、数乘和平方。",
    ],
  );
  const update = laBind(() => {
    const A = laRead("la-a"),
      B = laRead("la-b"),
      op = $("#la-operation").value;
    let R;
    if (op === "multiply") R = LA.multiply(A, B);
    if (op === "reverse") R = LA.multiply(B, A);
    if (op === "add") R = LA.add(A, B);
    if (op === "subtract") R = LA.add(A, LA.scale(B, -1));
    if (op === "transpose") R = LA.transpose(A);
    if (op === "scale") R = LA.scale(A, num("la-k"));
    if (op === "power") R = LA.multiply(A, A);
    const product = ["multiply", "reverse", "power"].includes(op);
    selectedCell = [
      Math.min(selectedCell[0], R.length - 1),
      Math.min(selectedCell[1], R[0].length - 1),
    ];
    const [i, j] = selectedCell,
      left = op === "reverse" ? B : A,
      right = op === "reverse" ? A : op === "power" ? A : B;
    const explanation = product
      ? `<div class="la-product-explanation"><strong>第 ${i + 1} 行 × 第 ${j + 1} 列</strong><p>${left[i].map((v, k) => `(${fmt(v)}) × (${fmt(right[k][j])})`).join(" + ")} = ${fmt(R[i][j], 6)}</p><small>点击结果中的其他元素，查看对应的行和列。</small></div>`
      : "";
    laMatrices([{ A: R, label: "运算结果" }]);
    laResult(
      (product
        ? laHTMLMatrix(left, op === "reverse" ? "B：取这一行" : "A：取这一行", {
            row: i,
          }) +
          laHTMLMatrix(
            right,
            op === "reverse" || op === "power" ? "A：取这一列" : "B：取这一列",
            { column: j },
          )
        : laHTMLMatrix(A, "A") + laHTMLMatrix(B, "B")) +
        laHTMLMatrix(
          R,
          "结果",
          product ? { cell: selectedCell, selectable: true } : {},
        ) +
        explanation,
      `${R.length} × ${R[0].length} 矩阵`,
      "紫色表示正数，橙色表示负数；颜色深浅表示绝对值。",
      R[0].map((_, j) => "第" + (j + 1) + "列"),
      R,
    );
  });
  const choose = (event) => {
    const cell = event.target.closest("[data-product-cell]");
    if (
      !cell ||
      (event.type === "keydown" && !["Enter", " "].includes(event.key))
    )
      return;
    event.preventDefault();
    selectedCell = cell.dataset.productCell.split(",").map(Number);
    update();
    $("#la-result")
      .querySelector(`[data-product-cell="${selectedCell.join(",")}"]`)
      ?.focus({ preventScroll: true });
  };
  $("#la-result").addEventListener("click", choose);
  $("#la-result").addEventListener("keydown", choose);
}
function laTransform() {
  laSetup(
    select("la-transform", "变换示例", [
      ["shear", "剪切"],
      ["rotation", "旋转"],
      ["reflection", "反射"],
      ["collapse", "投影到直线"],
    ]) +
      range("la-amount", "变换参数", 1, -2, 2, 0.05) +
      laMatrixInput("la-b", "第二个变换 B", [
        [1, 0],
        [0, 2],
      ]),
    "矩阵的两列是两个单位基向量的像。先做 A 再做 B，对应乘积 BA。",
    "x ↦ Ax ↦ BAx",
    [
      "观察单位正方形及网格的像。",
      "调整剪切或旋转参数。",
      "编辑第二个矩阵，比较复合后的图形。",
    ],
  );
  laBind(() => {
    const t = num("la-amount"),
      kind = $("#la-transform").value,
      A =
        kind === "shear"
          ? [
              [1, t],
              [0, 1],
            ]
          : kind === "rotation"
            ? [
                [Math.cos(t), -Math.sin(t)],
                [Math.sin(t), Math.cos(t)],
              ]
            : kind === "reflection"
              ? [
                  [Math.cos(2 * t), Math.sin(2 * t)],
                  [Math.sin(2 * t), -Math.cos(2 * t)],
                ]
              : [
                  [1, t],
                  [0, 0],
                ],
      B = laRead("la-b");
    laTwo(B);
    const R = LA.multiply(B, A),
      apply = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1]),
      square = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
        [0, 0],
      ];
    laPlot((f) => {
      for (let k = -3; k <= 3; k++) {
        f.line(apply(A, [-3, k]), apply(A, [3, k]), "#d4c6ee", "", 1);
        f.line(apply(A, [k, -3]), apply(A, [k, 3]), "#d4c6ee", "", 1);
      }
      f.path(square, "#8993a4", 2, "4 4");
      f.path(
        square.map((v) => apply(A, v)),
        purple,
        3,
        "",
        "#eee8fa",
      );
      f.path(
        square.map((v) => apply(R, v)),
        orange,
        3,
      );
    });
    laResult(
      laHTMLMatrix(A, "A（紫）") + laHTMLMatrix(R, "BA（橙）"),
      `det(A)=${fmt(LA.det(A))}`,
      `det(BA)=${fmt(LA.det(R))}`,
      ["变换", "行列式"],
      [
        ["A", LA.det(A)],
        ["BA", LA.det(R)],
      ],
    );
  });
}
function laInverse() {
  laSetup(
    select("la-inverse-mode", "观察什么", [
      ["cramer", "克拉默法则：替换一列"],
      ["undo", "逆矩阵：还原一个向量"],
    ]) +
      range("la-cramer-col", "求哪个未知数：替换第几列", 1, 1, 2, 1) +
      range(
        "la-inverse-stage",
        "还原过程：0 看 b，1 乘 A⁻¹，2 再乘 A",
        0,
        0,
        2,
        1,
      ) +
      '<details class="la-teach-settings"><summary>编辑 A 和 b</summary>' +
      laMatrixInput("la-a", "系数方阵 A", [
        [2, 1],
        [1, 3],
      ]) +
      laMatrixInput("la-b", "右端列向量 b", [[1], [2]]) +
      "</details>",
    "选择一个未知数，看 b 替换矩阵中的哪一列，以及两个行列式怎样给出它的值。",
    "A⁻¹=adj(A)/det(A)；xᵢ=det(Aᵢ)/det(A)",
    [
      "输入 2～5 阶系数方阵和同样行数的 b。",
      "对照逆矩阵法和克拉默法则。",
      "编辑矩阵使行列式变为零，观察方程组的解类型。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a"),
      b = laRead("la-b");
    laSquare(A);
    if (b.length !== A.length || b[0].length !== 1)
      throw Error("b 需要与 A 行数相同的列向量。");
    const inv = LA.inverse(A),
      det = LA.det(A),
      sol = LA.solve(
        A,
        b.map((r) => r[0]),
      );
    const column = $("#la-cramer-col"),
      stage = $("#la-inverse-stage"),
      mode = $("#la-inverse-mode").value;
    column.max = A.length;
    column
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = A.length;
    column.closest(".field").hidden = mode !== "cramer";
    stage.closest(".field").hidden = mode !== "undo";
    column.disabled = mode !== "cramer";
    stage.disabled = mode !== "undo";
    if (!inv) {
      laMatrices([{ A: sol.rref, label: "增广矩阵的行最简形" }]);
      laResult(
        laHTMLMatrix(sol.rref, "[A|b] 的行最简形"),
        "det(A)=0",
        sol.kind === "none" ? "该方程组无解。" : "该方程组有无穷多解。",
      );
      return;
    }
    const x = LA.multiply(inv, b),
      C = LA.transpose(LA.cofactors(A)),
      rows = x.map((r, j) => {
        const M = A.map((r, i) => r.map((v, k) => (k === j ? b[i][0] : v)));
        return [j + 1, LA.det(M), LA.det(M) / det, r[0]];
      });
    const j = +column.value - 1,
      step = +stage.value;
    if (mode === "cramer") {
      const M = A.map((row, i) =>
        row.map((value, k) => (k === j ? b[i][0] : value)),
      );
      const compact = $("#plot").clientWidth < 480,
        secondY = compact ? A.length * 46 + 82 : 0,
        bottom = secondY + A.length * 46,
        d = trigDrawing(compact ? 320 : 620, bottom + 150),
        cell = 48;
      for (const [matrix, left, offsetY, label, color] of [
        [A, 34, 0, "原矩阵 A", orange],
        [M, compact ? 34 : 340, secondY, `第 ${j + 1} 列换成 b`, teal],
      ]) {
        d.text(left, offsetY + 30, label, color, 18);
        matrix.forEach((row, r) =>
          row.forEach((value, c) => {
            d.raw(
              `<rect x="${left + c * cell}" y="${offsetY + 52 + r * 46}" width="43" height="40" rx="5" fill="${c === j ? (matrix === A ? "#fff0df" : "#dff3ec") : "#f6f5fa"}"${c === j ? ` stroke="${color}" stroke-width="2"` : ""}/>`,
            );
            d.text(
              left + c * cell + 21.5,
              offsetY + 79 + r * 46,
              fmt(value, 4),
              "#31334d",
              17,
              "middle",
            );
          }),
        );
      }
      d.text(
        34,
        87 + bottom,
        `det(A)=${fmt(det)}  det(A${j + 1})=${fmt(rows[j][1])}`,
        purple,
        compact ? 16 : 18,
      );
      d.text(
        34,
        119 + bottom,
        `x${j + 1} = ${fmt(rows[j][1])} / ${fmt(det)} = ${fmt(x[j][0])}`,
        teal,
        20,
      );
      d.finish();
      $("#plot-caption").textContent =
        `橙色：原来的第 ${j + 1} 列 · 青色：替入的列向量 b。其他列保持原样。`;
    } else {
      if (A.length === 2) {
        const original = b.map((row) => row[0]),
          solved = x.map((row) => row[0]);
        laPlot(
          (f) => {
            f.line([0, 0], original, teal, step === 1 ? "5 4" : "", 3);
            f.point(
              ...original,
              teal,
              step === 1,
              step === 2 ? "Ax = b（回到起点）" : "b",
            );
            if (step >= 1) {
              f.line([0, 0], solved, purple, step === 2 ? "5 4" : "", 3);
              f.point(...solved, purple, step === 2, "x = A⁻¹b");
              f.line(original, solved, orange, "4 4", 1.5);
            }
          },
          Math.max(3, ...[...original, ...solved].map((v) => Math.abs(v) + 1)),
        );
      } else
        laMatrices([
          {
            A: step === 1 ? x : b,
            label: ["起点：向量 b", "乘 A⁻¹ 后：x", "再乘 A 后：回到 b"][step],
          },
        ]);
      $("#plot-caption").textContent = [
        "从给定的向量 b 出发。",
        "乘以逆矩阵，把 b 还原为 x。",
        "再乘 A，得到原来的 b：A(A⁻¹b)=b。",
      ][step];
    }
    laResult(
      `<p class="la-live-explanation">${mode === "cramer" ? `第 ${j + 1} 列对应 x${j + 1}。替换后行列式为 ${fmt(rows[j][1])}，除以原行列式 ${fmt(det)}，得到 x${j + 1}=${fmt(x[j][0])}。` : ["观察 b 的位置，下一步用 A⁻¹ 找到它的原像。", "此时的 x 满足 Ax=b。", "逆变换与原变换相继作用，回到起始向量。"][step]}</p>` +
        '<details class="la-disclosure"><summary>查看完整解、逆矩阵与伴随矩阵</summary><div class="la-disclosure-content">' +
        laHTMLMatrix(x, "解 x") +
        laHTMLMatrix(inv, "逆矩阵 A⁻¹") +
        laHTMLMatrix(C, "伴随矩阵 adj(A)") +
        laHTMLMatrix(LA.multiply(A, inv), "AA⁻¹") +
        "</div></details>",
      mode === "cramer"
        ? `x${j + 1}=${fmt(x[j][0])}`
        : ["给定 b", "A⁻¹b = x", "Ax = b"][step],
      `det(A)=${fmt(det)}`,
      ["未知数", "替换列行列式", "克拉默解", "逆矩阵解"],
      rows,
    );
  });
}
function laBlocks() {
  laSetup(
    range("la-split", "把公共维度切在哪里", 1, 1, 2, 1) +
      '<details class="la-teach-settings"><summary>编辑矩阵 A 和 B</summary>' +
      laMatrixInput("la-a", "矩阵 A", [
        [1, 2, 3],
        [4, 5, 6],
      ]) +
      laMatrixInput("la-b", "矩阵 B", [
        [1, 2],
        [2, 1],
        [1, 1],
      ]) +
      "</details>" +
      '<input id="la-block-row" type="hidden" value="0"><input id="la-block-column" type="hidden" value="0">',
    "移动分界线，再点一个结果元素：两块各算一部分，相加仍是同一个乘积。",
    "AB = A左 B上 + A右 B下",
    [],
  );
  const update = laBind(() => {
    const A = laRead("la-a"),
      B = laRead("la-b");
    if (A[0].length !== B.length || B.length < 2)
      throw Error("A 的列数需等于 B 的行数，公共维度至少为 2。");
    const slider = $("#la-split");
    slider.max = B.length - 1;
    slider
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = slider.max;
    const split = +slider.value,
      row = Math.max(0, Math.min(A.length - 1, +$("#la-block-row").value)),
      column = Math.max(
        0,
        Math.min(B[0].length - 1, +$("#la-block-column").value),
      ),
      calculation = LABasicTeaching.blockProduct(A, B, split, row, column),
      narrow = $("#plot").clientWidth < 540,
      width = narrow ? 400 : 760,
      cell = narrow ? 48 : 52,
      firstX = narrow ? (width - A[0].length * cell) / 2 : 55,
      secondX = narrow ? (width - B[0].length * cell) / 2 : 435,
      secondY = narrow ? 160 + A.length * cell : 80,
      resultY = Math.max(80 + A.length * cell, secondY + B.length * cell) + 105,
      resultX = (width - B[0].length * cell) / 2,
      d = trigDrawing(width, resultY + A.length * cell + 45);
    $("#la-block-row").value = row;
    $("#la-block-column").value = column;
    d.raw(
      LABasicTeaching.matrixSVG(A, {
        x: firstX,
        y: 80,
        cell,
        label: "A（" + A.length + " × " + A[0].length + "）",
        splitColumns: split,
        rowFocus: row,
      }),
    );
    d.raw(
      LABasicTeaching.matrixSVG(B, {
        x: secondX,
        y: secondY,
        cell,
        label: "B（" + B.length + " × " + B[0].length + "）",
        splitRows: split,
        columnFocus: column,
      }),
    );
    d.raw(
      LABasicTeaching.matrixSVG(calculation.result, {
        x: resultX,
        y: resultY,
        cell,
        label: "AB：点一个结果元素",
        selected: [row, column],
        kind: "block-result",
      }),
    );
    d.finish();
    const termText = (terms) =>
        terms
          .map((term) => "(" + fmt(term.left) + ") × (" + fmt(term.right) + ")")
          .join(" + "),
      firstDimensions =
        A.length + "×" + split + " · " + split + "×" + B[0].length,
      secondDimensions =
        A.length +
        "×" +
        (B.length - split) +
        " · " +
        (B.length - split) +
        "×" +
        B[0].length;
    laResult(
      '<div class="lb-block-note"><span class="lb-part-a">紫块：A左 × B上（' +
        firstDimensions +
        '）</span><span class="lb-part-b">橙块：A右 × B下（' +
        secondDimensions +
        '）</span></div><div class="lb-block-calculation"><strong>结果第 ' +
        (row + 1) +
        " 行、第 " +
        (column + 1) +
        ' 列，来自 A 的这一行与 B 的这一列</strong><div class="lb-equation"><span class="lb-part-a">' +
        termText(calculation.firstTerms) +
        '</span> + <span class="lb-part-b">' +
        termText(calculation.secondTerms) +
        '</span></div><div class="lb-equation"><span class="lb-part-a">' +
        fmt(calculation.firstValue) +
        '</span> + <span class="lb-part-b">' +
        fmt(calculation.secondValue) +
        "</span> = <strong>" +
        fmt(calculation.result[row][column]) +
        '</strong></div></div><p class="lb-result-hint">再移动分界线：两部分的贡献重新分配，完整乘积保持不变。</p>',
      "第 " +
        (row + 1) +
        " 行、第 " +
        (column + 1) +
        " 列 = " +
        fmt(calculation.result[row][column]),
      "公共维度 " + B.length + " = " + split + " + " + (B.length - split),
      calculation.result[0].map((_, j) => "第" + (j + 1) + "列"),
      calculation.result,
    );
  });
  const choose = (event) => {
    const target = event.target.closest('[data-lb-kind="block-result"]');
    if (
      !target ||
      (event.type === "keydown" && !["Enter", " "].includes(event.key))
    )
      return;
    event.preventDefault();
    const [row, column] = target.dataset.lbCell.split(",").map(Number);
    $("#la-block-row").value = row;
    $("#la-block-column").value = column;
    update();
    $("#plot")
      .querySelector(
        '[data-lb-kind="block-result"][data-lb-cell="' +
          row +
          "," +
          column +
          '"]',
      )
      ?.focus({ preventScroll: true });
  };
  $("#plot").addEventListener("click", choose);
  $("#plot").addEventListener("keydown", choose);
}
function laIndexSets(n, k) {
  if (k === 0) return [[]];
  const out = [];
  const walk = (at, chosen) => {
    if (chosen.length === k) {
      out.push(chosen);
      return;
    }
    for (let i = at; i < n; i++) walk(i + 1, [...chosen, i]);
  };
  walk(0, []);
  return out;
}
function laRankMinor(A, rank) {
  if (!rank) return null;
  let best = null;
  for (const rows of laIndexSets(A.length, rank))
    for (const columns of laIndexSets(A[0].length, rank)) {
      const matrix = rows.map((i) => columns.map((j) => A[i][j])),
        det = LA.det(matrix);
      if (!best || Math.abs(det) > Math.abs(best.det))
        best = { matrix, det, rows, columns };
    }
  return best;
}
function laElimination() {
  laSetup(
    laMatrixInput("la-a", "矩阵 A", [
      [1, 2, 1],
      [2, 4, 3],
      [1, 1, 0],
    ]) +
      range("la-step", "行变换步骤", 0, 0, 1, 1) +
      '<div class="la-step-controls" aria-label="消元步骤"><button type="button" data-step="first" aria-label="回到初始矩阵">起点</button><button type="button" data-step="previous">上一步</button><button type="button" data-step="next">下一步</button><button type="button" data-step="last" aria-label="查看最后一步">终点</button></div>',
    "初等行变换保持矩阵的秩；主元数与最高阶非零子式的阶数相同。",
    "初等行变换 ⇔ 左乘初等矩阵 E；rank(A)=最高阶非零子式的阶数",
    [
      "输入至多 5 行、5 列的矩阵。",
      "点击下一步或移动滑块，查看 E × 上一步 = 当前矩阵。",
      "比较主元数与下面选出的非零子式的阶数。",
    ],
  );
  const update = laBind(() => {
    const A = laRead("la-a"),
      r = LA.rref(A),
      e = $("#la-step");
    e.max = r.steps.length - 1;
    e
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = e.max;
    const index = +e.value,
      step = r.steps[index],
      minor = laRankMinor(A, r.rank);
    for (const button of $$("[data-step]"))
      button.disabled = ["first", "previous"].includes(button.dataset.step)
        ? index === 0
        : index === r.steps.length - 1;
    const changed =
      index === 0
        ? []
        : step.matrix.flatMap((row, i) =>
            row.flatMap((value, j) =>
              value !== r.steps[index - 1].matrix[i][j] ? [[i, j]] : [],
            ),
          );
    laMatrices([{ A: step.matrix, label: step.label, highlight: changed }]);
    $("#plot-caption").textContent = index
      ? "青色边框标出这一步改变的元素。"
      : "先看初始矩阵，再点击下一步。";
    const operation =
      index > 0
        ? laHTMLMatrix(step.elementary, "初等矩阵 E") +
          laHTMLMatrix(r.steps[index - 1].matrix, "上一步") +
          laHTMLMatrix(step.matrix, "E × 上一步 = 当前矩阵")
        : laHTMLMatrix(step.matrix, "初始矩阵");
    const evidence = minor
      ? laHTMLMatrix(minor.matrix, `${r.rank} 阶非零子式`) +
        `<p>取原矩阵第 ${minor.rows.map((x) => x + 1).join("、")} 行，第 ${minor.columns.map((x) => x + 1).join("、")} 列，子式值为 ${fmt(minor.det, 6)}。${r.rank < Math.min(A.length, A[0].length) ? "所有更高阶子式为零。" : "它已达到矩阵允许的最高阶数。"}</p>`
      : "<p>所有元素为零，秩为 0。</p>";
    laResult(
      `<details class="la-disclosure"><summary>这一步对应哪个初等矩阵</summary><div class="la-disclosure-content">${operation}</div></details>` +
        `<details class="la-disclosure"><summary>为什么矩阵的秩是 ${r.rank}</summary><div class="la-disclosure-content">${evidence}</div></details>` +
        `<details class="la-disclosure"><summary>跳到指定步骤</summary><ol class="la-operation-list" aria-label="全部消元步骤">${r.steps.map((s, i) => `<li><button type="button" data-jump-step="${i}"${i === index ? ' aria-current="step"' : ""}>${i + 1}. ${esc(s.label)}</button></li>`).join("")}</ol></details>`,
      `rank(A)=${r.rank}`,
      `第 ${index + 1}/${r.steps.length} 幅：${step.label}`,
      step.matrix[0].map((_, j) => "第" + (j + 1) + "列"),
      step.matrix,
    );
  });
  for (const button of $$("[data-step]"))
    button.addEventListener("click", () => {
      const slider = $("#la-step"),
        action = button.dataset.step;
      slider.value =
        action === "first"
          ? 0
          : action === "last"
            ? slider.max
            : +slider.value + (action === "next" ? 1 : -1);
      update();
    });
  $("#la-result").addEventListener("click", (event) => {
    const button = event.target.closest("[data-jump-step]");
    if (!button) return;
    $("#la-step").value = button.dataset.jumpStep;
    update();
    $("#la-result")
      .querySelector(`[data-jump-step="${button.dataset.jumpStep}"]`)
      ?.focus({ preventScroll: true });
  });
}
function laSystems() {
  laSetup(
    select("la-case", "示例", [
      ["unique", "两条直线相交"],
      ["infinite", "两条直线重合"],
      ["none", "两条直线平行"],
    ]) +
      laMatrixInput("la-a", "系数矩阵 A", [
        [1, 1],
        [1, -1],
      ]) +
      laMatrixInput("la-b", "右端列向量 b", [[2], [0]]),
    "方程组有解当且仅当系数矩阵与增广矩阵的秩相等。二维中可以直接看两条直线。",
    "rank(A)=rank([A|b])；自由变量个数=n−rank(A)",
    [
      "切换相交、重合、平行的直线。",
      "也可输入至多 5 个方程、5 个未知数。",
      "比较两个秩与自由变量数。",
    ],
  );
  $("#la-case").addEventListener("change", () => {
    const c = $("#la-case").value;
    laWrite(
      "la-a",
      c === "unique"
        ? [
            [1, 1],
            [1, -1],
          ]
        : [
            [1, 1],
            [2, 2],
          ],
    );
    laWrite(
      "la-b",
      c === "unique" ? [[2], [0]] : c === "infinite" ? [[2], [4]] : [[2], [5]],
    );
  });
  laBind(() => {
    const A = laRead("la-a"),
      b = laRead("la-b");
    if (b[0].length !== 1 || b.length !== A.length)
      throw Error("b 应为与 A 行数相同的列向量。");
    const sol = LA.solve(
      A,
      b.map((r) => r[0]),
    );
    if (A[0].length === 2)
      laPlot((f) => {
        A.forEach((r, i) => {
          const c = [purple, orange, teal, "#b65d85", "#497bad"][i];
          if (r[1] !== 0)
            f.line(
              [-4, (b[i][0] + 4 * r[0]) / r[1]],
              [4, (b[i][0] - 4 * r[0]) / r[1]],
              c,
              "",
              3,
            );
          else if (r[0] !== 0)
            f.line([b[i][0] / r[0], -4], [b[i][0] / r[0], 4], c, "", 3);
        });
        if (sol.kind === "unique")
          f.point(...sol.particular, teal, false, "解");
      });
    else laMatrices([{ A: sol.rref, label: "增广矩阵行最简形" }]);
    laResult(
      laHTMLMatrix(sol.rref, "[A|b] 行最简形") +
        (sol.particular
          ? laHTMLMatrix(
              sol.particular.map((x) => [x]),
              "一个特解",
            )
          : ""),
      { unique: "唯一解", infinite: "无穷多解", none: "无解" }[sol.kind],
      `rank(A)=${sol.rank}，rank([A|b])=${sol.augRank}`,
      ["系数秩", "增广秩", "自由变量"],
      [
        [
          sol.rank,
          sol.augRank,
          sol.kind === "none" ? "无解" : A[0].length - sol.rank,
        ],
      ],
    );
  });
}
function laVectors() {
  laSetup(
    laMatrixInput("la-a", "列向量组成的矩阵 A", [
      [1, 1],
      [0, 1],
    ]) +
      range("la-u", "组合系数 c₁", 1, -3, 3, 0.1) +
      range("la-v", "组合系数 c₂", 1, -3, 3, 0.1),
    "线性组合用系数缩放后相加。两个向量共线时，只能生成一条直线。",
    "v = c₁a₁ + c₂a₂",
    [
      "编辑两个二维列向量。",
      "移动两个系数，看合向量与平行四边形。",
      "令两列成比例，观察张成空间维数改变。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a");
    laTwo(A);
    const u = [A[0][0], A[1][0]],
      v = [A[0][1], A[1][1]],
      p = u.map((x) => x * num("la-u")),
      q = v.map((x) => x * num("la-v")),
      sum = p.map((x, i) => x + q[i]),
      r = LA.rref(A).rank;
    laPlot(
      (f) => {
        f.line([0, 0], p, purple, "", 4);
        f.line([0, 0], q, orange, "", 4);
        f.line(p, sum, orange, "4 4");
        f.line(q, sum, purple, "4 4");
        f.line([0, 0], sum, teal, "", 4);
        f.point(...sum, teal, false, "合向量");
      },
      Math.max(
        4,
        ...sum.map((x) => Math.abs(x) + 1),
        ...p.map((x) => Math.abs(x) + 1),
        ...q.map((x) => Math.abs(x) + 1),
      ),
    );
    laResult(
      laHTMLMatrix(A, "两个列向量") +
        laHTMLMatrix(
          sum.map((x) => [x]),
          "合向量",
        ),
      `张成空间维数 = ${r}`,
      r === 2
        ? "两向量线性无关，张成整个平面。"
        : r === 1
          ? "两向量线性相关，张成一条直线。"
          : "两个零向量张成零空间。",
      ["坐标", "合向量"],
      sum.map((v, i) => [i + 1, v]),
    );
  });
}
function laComposeSolution(particular, basis, parameters) {
  return particular.map((value, i) =>
    basis.reduce((sum, vector, j) => sum + parameters[j] * vector[i], value),
  );
}
function laNullspace() {
  laSetup(
    select("la-solution-example", "从一个例子开始", [
      ["line", "x + y = 2：一条解直线"],
      ["homogeneous", "x + y = 0：过原点的解直线"],
      ["two-free", "三个未知数、两个自由参数"],
      ["unique", "两个方程交于一个点"],
    ]) +
      `<div class="la-free-parameters">${Array.from({ length: 5 }, (_, i) => range(i === 0 ? "la-free" : `la-free-${i + 1}`, `自由参数 t${["₁", "₂", "₃", "₄", "₅"][i]}`, i === 0 ? 1 : 0, -3, 3, 0.1)).join("")}</div>` +
      '<details class="la-teach-settings"><summary>编辑方程组 A 和 b</summary>' +
      laMatrixInput("la-a", "系数矩阵 A", [[1, 1]]) +
      laMatrixInput("la-b", "右端列向量 b", [[2]]) +
      "</details>",
    "拖动自由参数：解沿着整条直线移动，代回方程的结果始终相同。再把右端改成 0，比较两条解直线。",
    "x = xₚ + t₁v₁ + … + tₖvₖ",
    [
      "编辑系数矩阵和右端列向量。",
      "查看特解与基础解系。",
      "分别调整每个自由参数，核对新解仍满足 Ax=b。",
    ],
  );
  $("#la-solution-example").addEventListener("change", () => {
    const kind = $("#la-solution-example").value;
    const [A, b] =
      kind === "two-free"
        ? [
            [
              [1, 2, -1],
              [2, 4, -2],
            ],
            [[1], [2]],
          ]
        : kind === "unique"
          ? [
              [
                [1, 1],
                [1, -1],
              ],
              [[2], [0]],
            ]
          : [[[1, 1]], [[kind === "homogeneous" ? 0 : 2]]];
    laWrite("la-a", A);
    laWrite("la-b", b);
  });
  laBind(() => {
    const A = laRead("la-a"),
      b = laRead("la-b");
    if (b.length !== A.length || b[0].length !== 1)
      throw Error("b 应为与 A 行数相同的列向量。");
    const s = LA.solve(
      A,
      b.map((r) => r[0]),
    );
    const parameterInputs = $$(".la-free-parameters input"),
      count = s.kind === "none" ? 0 : s.basis.length;
    parameterInputs.forEach((input, i) => {
      input.closest(".field").hidden = i >= count;
      input.disabled = i >= count;
    });
    if (s.kind === "none") {
      laMatrices([{ A: s.rref, label: "不相容的增广矩阵" }]);
      laResult(
        laHTMLMatrix(s.rref),
        "无解",
        `系数秩 ${s.rank}，增广秩 ${s.augRank}`,
      );
      return;
    }
    const parameters = parameterInputs
        .slice(0, count)
        .map((input) => +input.value),
      x = laComposeSolution(s.particular, s.basis, parameters),
      ax = LA.multiply(
        A,
        x.map((v) => [v]),
      );
    if (x.length === 2) {
      const extent = Math.max(6, ...s.particular.map((v) => Math.abs(v) + 2));
      laPlot((f, d) => {
        if (count === 1) {
          const direction = s.basis[0];
          f.line(
            s.particular.map((v, i) => v - 30 * direction[i]),
            s.particular.map((v, i) => v + 30 * direction[i]),
            teal,
            "",
            3,
          );
          f.line(s.particular, x, orange, "", 5);
        }
        if (count === 2) {
          f.path(
            [
              [-extent, -extent],
              [extent, -extent],
              [extent, extent],
              [-extent, extent],
              [-extent, -extent],
            ],
            teal,
            1,
            "",
            "#eff8f5",
          );
          d.text(85, 62, "整个平面都是解", teal, 18);
        }
        f.point(...s.particular, teal, true, "特解 xₚ");
        f.point(...x, purple, false, `当前解 (${fmt(x[0])}, ${fmt(x[1])})`);
        f.label(extent * 0.92, -0.35, "x", "#526273", 16);
        f.label(0.3, extent * 0.9, "y", "#526273", 16);
      }, extent);
      $("#plot-caption").textContent =
        count === 1
          ? "青色：全部解 · 空心点：一个特解 · 紫色点：当前参数给出的解"
          : count === 0
            ? "两个条件共同确定这个唯一的解。"
            : "两个参数分别沿两个独立方向移动。";
    } else {
      laMatrices([{ A: x.map((v) => [v]), label: "当前解的各个分量" }]);
      $("#plot-caption").textContent =
        "分别改变自由参数，下面每一行都会代回原方程核对。";
    }
    const substitutions = A.map(
      (row, i) =>
        `<span>${row.map((a, j) => `(${fmt(a)})×(${fmt(x[j])})`).join(" + ")} = ${fmt(ax[i][0])} = b${i + 1}</span>`,
    ).join("");
    laResult(
      `<div class="la-substitution" aria-label="代回原方程">${substitutions}</div>` +
        `<p class="la-parameter-formula">x = xₚ${parameters.map((value, i) => ` + (${fmt(value)})v${["₁", "₂", "₃", "₄", "₅"][i]}`).join("")}</p>` +
        '<details class="la-disclosure"><summary>特解和基础解系怎样组成这个解</summary><div class="la-disclosure-content">' +
        laHTMLMatrix(
          s.particular.map((v) => [v]),
          "特解 xₚ",
        ) +
        s.basis
          .map((v, i) =>
            laHTMLMatrix(
              v.map((x) => [x]),
              "基础解系 v" + (i + 1),
            ),
          )
          .join("") +
        "</div></details>",
      `${s.basis.length} 个自由参数`,
      `rank(A)=${s.rank}；n−r=${A[0].length - s.rank}`,
      ["分量", "当前解"],
      x.map((v, i) => [i + 1, v]),
    );
  });
}
function laSpace() {
  laSetup(
    laMatrixInput("la-a", "向量组（每列一个向量）", [
      [1, 0, 1],
      [0, 1, 1],
      [0, 0, 0],
    ]) + laMatrixInput("la-v", "待表示向量 v", [[2], [3], [0]]),
    "向量组的极大无关组构成其张成空间的一组基；主元列给出一组这样的基。",
    "dim(span(a₁,…,aₙ)) = rank(A)",
    [
      "输入二维至五维向量组。",
      "查看主元列、极大无关组和维数。",
      "编辑 v，判断它是否属于张成空间并给出组合系数。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a"),
      v = laRead("la-v");
    if (v.length !== A.length || v[0].length !== 1)
      throw Error("v 应为与 A 行数相同的列向量。");
    const r = LA.rref(A),
      basis = A.map((row) => r.pivots.map((j) => row[j])),
      s = LA.solve(
        A,
        v.map((r) => r[0]),
      );
    laMatrices([{ A: r.matrix, label: "行最简形：主元列决定极大无关组" }]);
    laResult(
      laHTMLMatrix(A, "原向量组") +
        (r.rank
          ? laHTMLMatrix(basis, "一组基（取原矩阵的主元列）")
          : "<p>零空间的基为空集，维数为 0。</p>") +
        (s.kind !== "none"
          ? laHTMLMatrix(
              s.particular.map((x) => [x]),
              "v 的一组组合系数",
            )
          : "<p>v 不属于该向量组张成的空间。</p>"),
      `维数 ${r.rank}`,
      `基向量取原矩阵第 ${r.pivots.map((j) => j + 1).join("、") || "无"} 列`,
      ["维数", "v 是否属于空间"],
      [[r.rank, s.kind !== "none" ? "是" : "否"]],
    );
  });
}
