"use strict";

(function (root, factory) {
  const core = factory();
  if (typeof module === "object" && module.exports) module.exports = core;
  else root.PermutationLessonCore = core;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function permutation(value) {
    const p = Array.isArray(value)
      ? value.slice()
      : String(value)
          .trim()
          .split(/[\s,，]+/)
          .map(Number);
    if (
      p.length < 2 ||
      p.length > 5 ||
      p.some((x) => !Number.isInteger(x) || x < 1 || x > p.length) ||
      new Set(p).size !== p.length
    )
      throw Error("排列要把 1 到 n 各用一次，长度为 2～5。");
    return p;
  }
  function pairs(value) {
    const p = permutation(value),
      result = [];
    for (let i = 0; i < p.length; i++)
      for (let j = i + 1; j < p.length; j++)
        result.push({ i, j, left: p[i], right: p[j], inversion: p[i] > p[j] });
    return result;
  }
  const count = (p) => pairs(p).filter((pair) => pair.inversion).length;
  const sign = (p) => (count(p) % 2 ? -1 : 1);
  function swap(value, i, j) {
    const p = permutation(value);
    if (
      !Number.isInteger(i) ||
      !Number.isInteger(j) ||
      i < 0 ||
      j < 0 ||
      i >= p.length ||
      j >= p.length ||
      i === j
    )
      throw Error("请选择两个不同的位置。");
    const before = count(p);
    [p[i], p[j]] = [p[j], p[i]];
    const after = count(p);
    return {
      permutation: p,
      before,
      after,
      delta: after - before,
      adjacent: Math.abs(i - j) === 1,
    };
  }
  function all(n) {
    if (!Number.isInteger(n) || n < 2 || n > 5)
      throw Error("请选择 2～5 个数。");
    const result = [];
    function visit(prefix, rest) {
      if (!rest.length) {
        result.push(prefix);
        return;
      }
      rest.forEach((v, i) =>
        visit(
          [...prefix, v],
          rest.filter((_, j) => i !== j),
        ),
      );
    }
    visit(
      [],
      Array.from({ length: n }, (_, i) => i + 1),
    );
    return result;
  }
  function term(A, value) {
    const p = permutation(value);
    if (A.length !== p.length || A.some((row) => row.length !== p.length))
      throw Error("矩阵阶数需要与排列长度相同。");
    const factors = p.map((column, row) => A[row][column - 1]);
    const inversions = count(p),
      product = factors.reduce((value, x) => value * x, 1),
      coefficient = inversions % 2 ? -1 : 1;
    return {
      permutation: p,
      factors,
      inversions,
      sign: coefficient,
      product,
      value: coefficient * product,
    };
  }
  function expansion(A) {
    const terms = all(A.length).map((p) => term(A, p));
    return { terms, total: terms.reduce((sum, t) => sum + t.value, 0) };
  }
  function intersection(value, i, j) {
    const p = permutation(value);
    if (i > j) [i, j] = [j, i];
    if (i === j || p[i] < p[j]) return null;
    const t = (j - i) / (j - i + p[i] - p[j]);
    return { x: i + (p[i] - 1 - i) * t, t };
  }
  return {
    permutation,
    pairs,
    count,
    sign,
    swap,
    all,
    term,
    expansion,
    intersection,
  };
});

function laPermutationLesson() {
  const C = PermutationLessonCore;
  const hidden = (id, value = "") =>
    `<input type="hidden" id="${id}" value="${esc(value)}" disabled>`;
  const matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 10],
  ];
  const fields =
    select("lp-mode", "学习模式", [
      ["learn", "第一步 · 找逆序"],
      ["swap", "第二步 · 交换与奇偶"],
      ["det", "第三步 · 连接行列式"],
    ]) +
    `<label class="field"><span class="field-top">排列长度</span><select id="lp-size">${[2, 3, 4, 5].map((n) => `<option value="${n}"${n === 3 ? " selected" : ""}>${n} 个数</option>`).join("")}</select></label>` +
    `<div class="lp-presets" aria-label="排列示例"><button class="button" data-lp-action="ordered">顺序</button><button class="button" data-lp-action="reversed">倒序</button><button class="button" data-lp-action="shuffle">打乱</button></div>` +
    hidden("lp-order", "3 1 2") +
    hidden("lp-pair", "0") +
    hidden("lp-seen") +
    hidden("lp-selected") +
    hidden("lp-guess") +
    hidden("lp-last-swap") +
    hidden("lp-all-open", "0") +
    hidden("lp-lines-open", "0") +
    `<div id="lp-matrix-tools">${select(
      "lp-term",
      "选择排列项",
      C.all(3).map((p, i) => [i + 1, `${i + 1} · (${p.join(" ")})`]),
    )}<details class="la-teach-settings"><summary>编辑矩阵 A</summary>${laMatrixInput("lp-matrix", "矩阵 A", matrix)}</details></div>`;
  laSetup(
    fields,
    "在一个排列中，排在前面的数比后面的数大，这两个数就构成一个逆序。",
    "逆序：i < j，并且 pᵢ > pⱼ",
    [
      "先看一对位置，判断前面的数是否更大。",
      "交换两张卡，比较逆序数与奇偶性。",
      "进入“连接行列式”，看奇偶性怎样决定每一项的正负号。",
    ],
  );
  $(".lab-layout").classList.add("lp-layout");
  $(".plot-wrap").insertAdjacentHTML(
    "beforebegin",
    '<section id="lp-workspace" class="lp-workspace" aria-label="逆序数逐对练习"></section>',
  );
  $("#plot-title").textContent = "从一对数开始理解逆序";
  const linesPanel = document.createElement("details");
  linesPanel.id = "lp-lines";
  linesPanel.className = "lp-lines";
  linesPanel.innerHTML = "<summary>用连线理解这一对</summary>";
  const plotWrap = $(".plot-wrap");
  plotWrap.before(linesPanel);
  linesPanel.append(plotWrap);
  const originalExport = $("#export").onclick;
  $("#export").onclick = (event) => {
    const wasOpen = linesPanel.open;
    linesPanel.open = true;
    try {
      originalExport(event);
    } finally {
      linesPanel.open = wasOpen;
    }
  };
  const control = (id) => $("#" + id);
  const value = (id) => control(id).value;
  control("lp-mode").closest(".field").hidden = true;
  const put = (id, next) => {
    control(id).value = String(next);
  };
  const order = () => C.permutation(value("lp-order"));
  const indexes = (id) => value(id).split(",").filter(Boolean).map(Number);
  const button = (id, action, text, extra = "") =>
    `<button type="button" id="${id}" class="button" data-lp-action="${action}" ${extra}>${text}</button>`;
  function resetReview(p, last = "") {
    put("lp-order", p.join(" "));
    put("lp-size", p.length);
    put("lp-pair", 0);
    put("lp-seen", "");
    put("lp-selected", "");
    put("lp-guess", "");
    put("lp-last-swap", last);
  }
  function mapping(p, pair, revealed, totalShown) {
    const n = p.length,
      gap = 440 / (n - 1),
      X = (i) => 90 + i * gap,
      top = 135,
      bottom = 300;
    const focus = revealed ? [pair.i, pair.j] : [];
    const lines = p.map(
      (number, i) =>
        `<path d="M${X(i)} ${top} L${X(number - 1)} ${bottom}" stroke="${focus.includes(i) ? (i === pair.i ? "#7454bd" : "#d78a3c") : "#c9c2d4"}" stroke-width="${focus.includes(i) ? 5 : 2}" fill="none"/>`,
    );
    const cross =
      revealed && pair.inversion ? C.intersection(p, pair.i, pair.j) : null;
    const marker = cross
      ? `<circle cx="${X(cross.x)}" cy="${top + (bottom - top) * cross.t}" r="9" fill="white" stroke="#b83f69" stroke-width="3"/><text x="310" y="370" text-anchor="middle" fill="#9e3357" font-size="18">第 ${pair.i + 1} 位与第 ${pair.j + 1} 位的连线相交</text>`
      : `<text x="310" y="370" text-anchor="middle" fill="#5b5770" font-size="17">${revealed ? "这一对按同样顺序到达下方，连线不相交" : "上方按位置排列，下方按数值从小到大排列"}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 420" role="img" aria-label="排列${p.join("、")}的映射连线" style="display:block;width:100%;height:auto;background:white"><title>排列 ${p.join(" ")} · ${totalShown ? "逆序数 " + C.count(p) : "逐对比较"}</title><g font-family="Arial,Microsoft YaHei,sans-serif"><text x="24" y="28" font-size="18" fill="#40374d">排列 ${p.join("   ")}</text><text x="24" y="52" font-size="14" fill="#797084">每条线连接“这个位置”与“这个位置上的数”</text>${lines.join("")}${p.map((number, i) => `<text x="${X(i)}" y="75" text-anchor="middle" font-size="13" fill="#777086">第 ${i + 1} 位</text><circle cx="${X(i)}" cy="${top}" r="8" fill="${focus.includes(i) ? "#7454bd" : "#83768f"}"/><text x="${X(i)}" y="120" text-anchor="middle" font-size="21" font-weight="bold" fill="#4d3a66">${number}</text><circle cx="${X(i)}" cy="${bottom}" r="8" fill="#85758f"/><text x="${X(i)}" y="334" text-anchor="middle" font-size="20" fill="#4d3a66">${i + 1}</text>`).join("")}${marker}<text x="310" y="400" text-anchor="middle" font-size="14" fill="#797084">每一对位置分别计数；不同数对可以经过同一个交点</text></g></svg>`;
  }
  function cards(p, pair, mode) {
    const interactive = mode === "swap",
      selected = indexes("lp-selected");
    const tabs = `<nav class="lp-step-tabs" aria-label="学习步骤">${[
      ["learn", "1 · 找逆序"],
      ["swap", "2 · 交换与奇偶"],
      ["det", "3 · 连接行列式"],
    ]
      .map(([id, label]) =>
        button(
          "lp-step-" + id,
          "step-" + id,
          label,
          `aria-current="${mode === id ? "step" : "false"}"`,
        ),
      )
      .join("")}</nav>`;
    const row = p
      .map((number, i) => {
        const inside = `<span>第 ${i + 1} 位</span><strong>${number}</strong>`;
        const classes = `lp-card ${interactive && selected.includes(i) ? "is-selected" : ""} ${mode === "learn" && [pair.i, pair.j].includes(i) ? "is-comparing" : ""}`;
        return (
          (interactive && i
            ? `<button type="button" class="lp-neighbor" style="grid-column:${i * 2} / span 2" id="lp-adj-${i - 1}" data-lp-action="adjacent" data-index="${i - 1}" aria-label="交换相邻的第${i}位与第${i + 1}位">⇄</button>`
            : "") +
          (interactive
            ? `<button type="button" id="lp-card-${i}" class="${classes}" style="grid-column:${i * 2 + 1} / span 2" data-lp-action="card" data-index="${i}" aria-pressed="${selected.includes(i)}">${inside}</button>`
            : `<div class="${classes}" style="grid-column:${i * 2 + 1} / span 2">${inside}</div>`)
        );
      })
      .join("");
    return (
      tabs +
      `<div class="lp-card-row" style="--lp-columns:${p.length * 2}">${row}</div>` +
      (interactive
        ? `<div class="lp-swap-tools"><span>${selected.length ? `已选：第 ${selected.map((i) => i + 1).join("、")} 位` : "用 ⇄ 交换相邻位置；也可以先选两张卡，再点击交换"}</span>${button("lp-swap-selected", "swap", "交换所选两张卡", selected.length === 2 ? "" : "disabled")}</div>`
        : "")
    );
  }
  function draw() {
    const p = order(),
      n = p.length,
      ps = C.all(n),
      pairs = C.pairs(p),
      mode = value("lp-mode"),
      determinant = mode === "det";
    linesPanel.open = value("lp-lines-open") === "1";
    linesPanel.querySelector("summary").textContent =
      mode === "det"
        ? "回看这个排列的连线"
        : mode === "swap"
          ? "用连线查看当前逆序对"
          : "用连线理解这一对";
    put("lp-size", n);
    const termIndex = ps.findIndex((q) => q.every((v, i) => v === p[i]));
    const termSelect = control("lp-term");
    if (termSelect.options.length !== ps.length)
      termSelect.innerHTML = ps
        .map(
          (q, i) =>
            `<option value="${i + 1}">${i + 1} · (${q.join(" ")})</option>`,
        )
        .join("");
    termSelect.value = termIndex + 1;
    control("lp-matrix-tools").hidden = !determinant;
    for (const el of control("lp-matrix-tools").querySelectorAll(
      "input,select,textarea,button",
    ))
      el.disabled = !determinant;
    const active = Math.max(
      0,
      Math.min(pairs.length - 1, Number(value("lp-pair")) || 0),
    );
    put("lp-pair", active);
    const pair = pairs[active],
      seen = [...new Set(indexes("lp-seen"))].filter(
        (i) => i >= 0 && i < pairs.length,
      ),
      revealed = seen.includes(active),
      complete = seen.length === pairs.length;
    const counted = seen.filter((i) => pairs[i].inversion).length,
      total = C.count(p),
      parity = total % 2 ? "奇数" : "偶数",
      symbol = total % 2 ? "−" : "+";
    let workspace = cards(p, pair, mode);
    const last = value("lp-last-swap").split(",").map(Number);
    if (mode === "swap" && value("lp-last-swap"))
      workspace += `<p class="lp-swap-note" role="status">刚才交换第 ${last[0] + 1}、${last[1] + 1} 位：逆序数 <strong>${last[2]} → ${last[3]}</strong>，${last[2] % 2 ? "奇" : "偶"}变${last[3] % 2 ? "奇" : "偶"}。${Math.abs(last[0] - last[1]) === 1 ? "相邻交换使逆序数恰好改变 1。" : "这次改变 " + Math.abs(last[3] - last[2]) + "，是奇数。"}</p>`;
    if (mode === "learn") {
      const guess = value("lp-guess"),
        comparison = `第 ${pair.i + 1} 位的 ${pair.left} ${pair.inversion ? ">" : "<"} 第 ${pair.j + 1} 位的 ${pair.right}`;
      workspace += `<div class="lp-pair-queue" aria-label="按位置逐对检查">${pairs.map((item, i) => `<button type="button" id="lp-pair-${i}" data-lp-action="pair" data-index="${i}" class="${i === active ? "is-current" : ""} ${seen.includes(i) ? (item.inversion ? "is-inversion" : "is-checked") : ""}" aria-current="${i === active ? "step" : "false"}">第${item.i + 1}、${item.j + 1}位${seen.includes(i) ? (item.inversion ? " +1" : " ✓") : ""}</button>`).join("")}</div><div class="lp-question" aria-live="polite"><p class="lp-question-title">比较第 ${pair.i + 1} 位和第 ${pair.j + 1} 位${pair.j - pair.i > 1 ? "（它们不相邻）" : ""}</p><p>${revealed ? `<strong>${comparison}</strong>，${pair.inversion ? "计 1 次逆序" : "不计逆序"}。${guess ? ` ${(guess === "yes") === pair.inversion ? "判断正确。" : "再看一次：只比较数的大小，位置的前后已经固定。"}` : ""}` : `前面的 <strong>${pair.left}</strong> 比后面的 <strong>${pair.right}</strong> 大吗？`}</p>${!revealed ? `<div class="lp-guess-buttons">${button("lp-guess-yes", "guess-yes", "是逆序", `aria-pressed="${guess === "yes"}"`)}${button("lp-guess-no", "guess-no", "不是逆序", `aria-pressed="${guess === "no"}"`)}${button("lp-reveal", "reveal", "查看这一对")}</div>` : ""}<div class="lp-progress"><span>已检查 <strong>${seen.length} / ${pairs.length}</strong> 对 · 已发现 <strong>${counted}</strong> 个逆序</span><div>${button("lp-prev", "previous", "上一对", active === 0 ? "disabled" : "")}${button("lp-next", "next", active === pairs.length - 1 ? "已到最后一对" : "下一对", active === pairs.length - 1 ? "disabled" : "")}</div></div></div>`;
      if (complete)
        workspace += `<div class="lp-summary"><strong>逆序数 = ${total}</strong><span>全部数对已检查。接下来交换位置，看逆序数怎样变化。</span>${button("lp-go-swap", "step-swap", "进入下一步：交换与奇偶")}</div>`;
      control("lp-workspace").innerHTML = workspace;
      control("plot").innerHTML = mapping(p, pair, revealed, complete);
      const known = pairs
        .map((item, i) => ({ ...item, index: i }))
        .filter((item) => seen.includes(item.index) && item.inversion);
      laFormula = "逆序：i < j，并且 pᵢ > pⱼ；逆序数是逆序对的总个数";
      laResult(
        `<div class="lp-found"><strong>已发现的逆序对</strong>${known.length ? `<div>${known.map((item) => button("lp-found-" + item.index, "pair", `${item.left} > ${item.right}（第${item.i + 1}、${item.j + 1}位）`, `data-index="${item.index}"`)).join("")}</div>` : `<p>${seen.length ? "已检查的数对中，还没有逆序。" : "选一对位置，先判断，再查看。"}</p>`}</div>${complete ? "<p>每个 i&lt;j 只比较一次；把计数相加就是这个排列的逆序数。</p>" : ""}`,
        complete
          ? `逆序数 ${total}`
          : `已检查 ${seen.length} / ${pairs.length} 对`,
        complete
          ? "每个位置对只检查一次，计数相加得到逆序数。"
          : `已发现 ${counted} 个逆序；其余数对继续比较。`,
        ["前位置", "后位置", "前数", "后数", "是否逆序"],
        pairs.map((item, i) => [
          item.i + 1,
          item.j + 1,
          item.left,
          item.right,
          seen.includes(i) ? (item.inversion ? "是" : "否") : "待判断",
        ]),
      );
    } else if (mode === "swap") {
      const inversePairs = pairs
        .map((item, index) => ({ ...item, index }))
        .filter((item) => item.inversion);
      const old = value("lp-last-swap")
        ? C.swap(p, last[0], last[1]).permutation
        : null;
      const oldPairs = old ? C.pairs(old).filter((item) => item.inversion) : [];
      const key = (item) => item.left + ">" + item.right;
      const oldKeys = new Set(oldPairs.map(key)),
        newKeys = new Set(inversePairs.map(key));
      workspace += `<div class="lp-sign"><strong>逆序数 ${total} · ${parity}</strong><span>${value("lp-last-swap") ? "交换两个位置后，奇偶性翻转。" : "先试一次相邻交换，观察逆序数的变化。"}</span></div><div class="lp-next-step">${button("lp-go-det", "step-det", "下一步：连接行列式")}</div>`;
      control("lp-workspace").innerHTML = workspace;
      control("plot").innerHTML = mapping(p, pair, true, true);
      const afterList = inversePairs.length
        ? inversePairs
            .map((item) =>
              button(
                "lp-swap-pair-" + item.index,
                "pair",
                `${item.left} > ${item.right}`,
                `data-index="${item.index}" data-change="${old && !oldKeys.has(key(item)) ? "added" : "same"}"`,
              ),
            )
            .join("")
        : "<p>没有逆序对。</p>";
      const beforeList = oldPairs.length
        ? oldPairs
            .map(
              (item) =>
                `<span class="lp-before-pair ${newKeys.has(key(item)) ? "" : "is-removed"}">${item.left} > ${item.right}${newKeys.has(key(item)) ? "" : " · 消失"}</span>`,
            )
            .join("")
        : "<p>没有逆序对。</p>";
      laFormula = "相邻交换：逆序数改变 ±1；交换任意两个位置：奇偶性改变";
      laResult(
        `<div class="lp-swap-comparison">${old ? `<section><strong>交换前：${old.join(" ")} · ${last[2]} 个逆序</strong><div>${beforeList}</div></section>` : ""}<section><strong>${old ? "交换后" : "当前"}：${p.join(" ")} · ${total} 个逆序</strong><div>${afterList}</div></section></div><p>点击当前的一个逆序对，观察它对应的两条连线。相邻交换只改变这一对的顺序；因此逆序数恰好增加或减少 1。</p>`,
        `逆序数 ${total}`,
        `${parity}；${old ? `上一次为 ${last[2]}，现在为 ${total}。` : "交换前先记住这个奇偶性。"}`,
        ["前位置", "后位置", "前数", "后数", "是否逆序"],
        pairs.map((item) => [
          item.i + 1,
          item.j + 1,
          item.left,
          item.right,
          item.inversion ? "是" : "否",
        ]),
      );
    } else {
      const A = laRead("lp-matrix"),
        expansion = C.expansion(A);
      if (A.length !== n) throw Error("请让矩阵阶数与排列长度相同。");
      const selected = expansion.terms[termIndex];
      workspace += `<div class="lp-sign"><strong>逆序数 ${total} · ${parity}</strong><span>这一排列的符号是 <b>${symbol}1</b></span></div>`;
      control("lp-workspace").innerHTML = workspace;
      control("plot").innerHTML = mapping(p, pair, true, true);
      const table = `<table class="lp-matrix"><caption>每行取一个元素，每列也恰好取一个</caption><thead><tr><th></th>${p.map((_, i) => `<th scope="col">第${i + 1}列</th>`).join("")}</tr></thead><tbody>${A.map((row, i) => `<tr><th scope="row">第${i + 1}行</th>${row.map((v, j) => `<td class="${p[i] === j + 1 ? "is-picked" : ""}">${fmt(v, 6)}${p[i] === j + 1 ? '<span class="lp-picked-mark">✓</span>' : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      const rows = expansion.terms.map((t, i) => [
        i + 1,
        t.permutation.join(" "),
        t.inversions,
        t.sign,
        t.product,
        t.value,
      ]);
      laFormula = "det(A) = Σ (−1)ᴺ⁽ᵖ⁾ a₁,p₁ a₂,p₂ … aₙ,pₙ";
      laResult(
        `<div class="lp-determinant-result"><div class="lp-matrix-scroll">${table}</div><p class="lp-factor-path">${p.map((column, row) => `第${row + 1}行 → 第${column}列`).join("； ")}</p><div class="lp-product"><span>符号 ${symbol}1 × 元素乘积</span><strong>(${symbol}1) × ${selected.factors.map((x) => `(${fmt(x, 6)})`).join(" × ")} = ${fmt(selected.value, 8)}</strong><span>元素乘积是 ${fmt(selected.product, 8)}；带上排列符号后，本项贡献是 ${fmt(selected.value, 8)}。</span></div><p><strong>全部 ${ps.length} 项相加 = ${fmt(expansion.total, 8)}</strong></p><details id="lp-all-terms" ${value("lp-all-open") === "1" ? "open" : ""}><summary>展开全部 ${n}! = ${ps.length} 项</summary><div class="lp-all-scroll"><table><thead><tr>${["序号", "排列", "逆序数", "符号", "元素乘积", "本项贡献"].map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((row, i) => `<tr class="${i === termIndex ? "is-current" : ""}">${row.map((v) => `<td>${typeof v === "number" ? fmt(v, 8) : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details></div>`,
        `det(A) = ${fmt(expansion.total, 8)}`,
        `当前第 ${termIndex + 1} / ${ps.length} 项 · 排列 (${p.join(" ")})`,
        ["序号", "排列", "逆序数", "符号", "元素乘积", "本项贡献"],
        rows,
      );
    }
    $("#plot-caption").textContent =
      "上方按位置、下方按数值排序；当选中的两条线相交时，这一对数构成逆序。";
    $("#plot-caption").hidden = true;
    $(".data-panel").hidden = true;
    $("#la-result").classList.toggle(
      "lp-suppressed",
      mode === "learn" && !counted && !complete,
    );
  }
  control("lp-size").addEventListener("change", () => {
    const n = Number(value("lp-size"));
    let old;
    try {
      old = laRead("lp-matrix");
    } catch {
      old = matrix;
    }
    put(
      "lp-matrix",
      Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => old[i]?.[j] ?? +(i === j)),
      )
        .map((row) => row.join(" "))
        .join("\n"),
    );
    resetReview(Array.from({ length: n }, (_, i) => i + 1));
  });
  control("lp-matrix").addEventListener("input", () => {
    try {
      const A = laRead("lp-matrix");
      if (
        A.length >= 2 &&
        A.length <= 5 &&
        A.every((row) => row.length === A.length) &&
        A.length !== order().length
      )
        resetReview(Array.from({ length: A.length }, (_, i) => i + 1));
    } catch {}
  });
  control("lp-term").addEventListener("change", () => {
    const p = C.all(order().length)[Number(value("lp-term")) - 1];
    if (p) resetReview(p);
  });
  const update = laBind(draw);
  const handleAction = (event) => {
    const target = event.target.closest("[data-lp-action]");
    if (!target) return;
    const action = target.dataset.lpAction,
      p = order(),
      pairIndex = Number(value("lp-pair")),
      pairCount = C.pairs(p).length,
      focused = target.id;
    if (["ordered", "reversed", "shuffle"].includes(action)) {
      const next = Array.from({ length: p.length }, (_, i) => i + 1);
      if (action === "reversed") next.reverse();
      if (action === "shuffle")
        for (let i = next.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [next[i], next[j]] = [next[j], next[i]];
        }
      resetReview(next);
    } else if (action === "card") {
      const i = Number(target.dataset.index),
        selected = indexes("lp-selected");
      put(
        "lp-selected",
        selected.includes(i)
          ? selected.filter((x) => x !== i).join(",")
          : selected.length < 2
            ? [...selected, i].join(",")
            : String(i),
      );
    } else if (action === "adjacent" || action === "swap") {
      const chosen =
        action === "adjacent"
          ? [Number(target.dataset.index), Number(target.dataset.index) + 1]
          : indexes("lp-selected");
      if (chosen.length !== 2) return;
      const result = C.swap(p, ...chosen);
      resetReview(
        result.permutation,
        [...chosen, result.before, result.after].join(","),
      );
      put(
        "lp-pair",
        C.pairs(result.permutation).findIndex(
          (item) =>
            item.i === Math.min(...chosen) && item.j === Math.max(...chosen),
        ),
      );
    } else if (
      action === "pair" ||
      action === "previous" ||
      action === "next"
    ) {
      put(
        "lp-pair",
        action === "pair"
          ? Number(target.dataset.index)
          : Math.max(
              0,
              Math.min(pairCount - 1, pairIndex + (action === "next" ? 1 : -1)),
            ),
      );
      put("lp-guess", "");
      if (action === "pair" && value("lp-mode") === "swap")
        put("lp-lines-open", "1");
    } else if (action.startsWith("guess-")) put("lp-guess", action.slice(6));
    else if (action === "reveal")
      put(
        "lp-seen",
        [...new Set([...indexes("lp-seen"), pairIndex])].join(","),
      );
    else if (action.startsWith("step-")) put("lp-mode", action.slice(5));
    update();
    const nextFocus =
      action === "reveal"
        ? pairIndex === pairCount - 1
          ? indexes("lp-seen").length === pairCount
            ? "lp-go-swap"
            : "lp-pair-" + pairIndex
          : "lp-next"
        : action.startsWith("step-")
          ? "lp-step-" + action.slice(5)
          : action === "swap"
            ? "lp-card-0"
            : focused;
    if (nextFocus) $("#" + nextFocus)?.focus();
  };
  $(".lab-layout").addEventListener("click", handleAction);
  $("#la-result").addEventListener("click", handleAction);
  $("#la-result").addEventListener(
    "toggle",
    (event) => {
      if (event.target.id === "lp-all-terms") {
        put("lp-all-open", event.target.open ? "1" : "0");
        saveControls();
      }
    },
    true,
  );
  linesPanel.addEventListener("toggle", () => {
    put("lp-lines-open", linesPanel.open ? "1" : "0");
    saveControls();
  });
}
