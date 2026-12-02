"use strict";

// The textarea remains the saved source; the grid edits the same text.
const LAMatrixEditor = (() => {
  const escape = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  const tokens = (text) =>
    String(text)
      .trim()
      .replace(/；/g, ";")
      .split(/[;\r\n]+/)
      .filter((row) => row.trim())
      .map((row) => row.trim().split(/[\s,，]+/));
  const serialize = (rows) =>
    rows
      .map((row) => row.map((v) => (v === "" ? "0" : v)).join(" "))
      .join("\n");
  const resized = (rows, height, width) =>
    Array.from({ length: height }, (_, i) =>
      Array.from({ length: width }, (_, j) => rows[i]?.[j] || "0"),
    );
  const pastedInto = (previous, pasted, rowStart, columnStart) => {
    const height = Math.max(previous.length, rowStart + pasted.length),
      width = Math.max(
        previous[0].length,
        columnStart + Math.max(...pasted.map((row) => row.length)),
      );
    return Array.from({ length: height }, (_, i) =>
      Array.from(
        { length: width },
        (_, j) =>
          pasted[i - rowStart]?.[j - columnStart] ?? previous[i]?.[j] ?? "0",
      ),
    );
  };
  const options = (n, min = 1) =>
    Array.from(
      { length: 6 - min },
      (_, i) =>
        `<option value="${i + min}"${i + min === n ? " selected" : ""}>${i + min}</option>`,
    ).join("");
  function html(id, label, A, config = {}) {
    const value = serialize(A),
      fixed = config.fixed || 0,
      square = !!config.square,
      column = !!config.column;
    return `<fieldset class="field la-input la-editor" data-matrix="${id}" data-fixed="${fixed}" data-square="${square}" data-column="${column}"><legend class="field-top">${escape(label)}</legend><div class="la-editor-toolbar"><div class="la-input-modes" aria-label="${escape(label)}输入方式"><button type="button" data-mode="grid" aria-pressed="true">表格</button><button type="button" data-mode="text" aria-pressed="false">文本</button></div><span class="la-editor-size">${A.length} × ${A[0].length}</span></div><div class="la-editor-dimensions">${fixed ? `<span>${fixed} 行 × ${fixed} 列</span>` : `<label>${square ? "阶数" : "行"}<select data-dimension="rows" aria-label="${escape(label)}${square ? "阶数" : "行数"}">${options(A.length, square ? 2 : 1)}</select></label>${square || column ? "" : `<label>列<select data-dimension="columns" aria-label="${escape(label)}列数">${options(A[0].length)}</select></label>`}`}${column ? "<span>列向量</span>" : ""}<span class="la-editor-fill"><button type="button" data-fill="zero">全零</button><button type="button" data-fill="identity">单位阵</button></span></div><div class="la-editor-grid-wrap"><table class="la-editor-grid" aria-label="${escape(label)}编辑表格"></table></div><textarea id="${id}" aria-label="${escape(label)}" rows="${Math.max(2, A.length)}" spellcheck="false" hidden>${escape(value)}</textarea><small>逐格填写，支持 1/2；可直接粘贴表格。</small></fieldset>`;
  }
  function draw(editor) {
    const source = editor.querySelector("textarea"),
      rows = tokens(source.value);
    if (!rows.length) return;
    const width = Math.max(...rows.map((row) => row.length));
    if (rows.length > 5 || width > 5) return;
    const table = editor.querySelector("table");
    table.innerHTML = `<thead><tr><th></th>${Array.from({ length: width }, (_, j) => `<th scope="col">${j + 1}</th>`).join("")}</tr></thead><tbody>${rows.map((row, i) => `<tr><th scope="row">${i + 1}</th>${Array.from({ length: width }, (_, j) => `<td><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-row="${i}" data-column="${j}" aria-label="${escape(source.getAttribute("aria-label"))}第${i + 1}行第${j + 1}列" value="${escape(row[j] || "")}"></td>`).join("")}</tr>`).join("")}</tbody>`;
    editor.querySelector(".la-editor-size").textContent =
      `${rows.length} × ${width}`;
    for (const select of editor.querySelectorAll("[data-dimension]"))
      select.value = select.dataset.dimension === "rows" ? rows.length : width;
    editor.querySelector('[data-fill="identity"]').hidden =
      rows.length !== width;
    editor.dataset.lastText = source.value;
  }
  function gridValues(editor) {
    return Array.from(editor.querySelectorAll("tbody tr"), (row) =>
      Array.from(row.querySelectorAll("input"), (cell) => cell.value),
    );
  }
  function emit(editor, rows, redraw = false) {
    const source = editor.querySelector("textarea");
    source.value = serialize(rows);
    editor.dataset.lastText = source.value;
    if (redraw) draw(editor);
    source.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function resize(editor, rowCount, columnCount) {
    const rows = gridValues(editor);
    const result = resized(rows, rowCount, columnCount);
    emit(editor, result, true);
  }
  function mount(scope) {
    for (const editor of scope.querySelectorAll(".la-editor")) {
      if (editor.dataset.mounted) continue;
      editor.dataset.mounted = "true";
      draw(editor);
      editor.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        if (button.dataset.mode) {
          const text = button.dataset.mode === "text";
          editor.querySelector("textarea").hidden = !text;
          editor.querySelector(".la-editor-grid-wrap").hidden = text;
          editor.querySelector(".la-editor-dimensions").hidden = text;
          for (const mode of editor.querySelectorAll("[data-mode]"))
            mode.setAttribute("aria-pressed", String(mode === button));
          if (!text) draw(editor);
          (text
            ? editor.querySelector("textarea")
            : editor.querySelector("tbody input")
          )?.focus();
        }
        if (button.dataset.fill) {
          const rows = gridValues(editor).map((row, i) =>
            row.map((_, j) =>
              button.dataset.fill === "identity" && i === j ? "1" : "0",
            ),
          );
          emit(editor, rows, true);
        }
      });
      editor.addEventListener("input", (event) => {
        if (event.target.matches("tbody input"))
          emit(editor, gridValues(editor));
      });
      editor.addEventListener("change", (event) => {
        if (!event.target.dataset.dimension) return;
        const rows = +editor.querySelector('[data-dimension="rows"]').value;
        const columns =
          editor.dataset.square === "true"
            ? rows
            : editor.dataset.column === "true"
              ? 1
              : +editor.querySelector('[data-dimension="columns"]').value;
        resize(editor, rows, columns);
      });
      editor.addEventListener("keydown", (event) => {
        const cell = event.target;
        if (
          !cell.matches("tbody input") ||
          event.altKey ||
          event.metaKey ||
          event.ctrlKey
        )
          return;
        let row = +cell.dataset.row,
          column = +cell.dataset.column;
        if (event.key === "ArrowUp") row--;
        else if (event.key === "ArrowDown" || event.key === "Enter") row++;
        else return;
        const next = editor.querySelector(
          `input[data-row="${row}"][data-column="${column}"]`,
        );
        if (next) {
          event.preventDefault();
          next.focus();
          next.select();
        }
      });
      editor.addEventListener("paste", (event) => {
        const cell = event.target;
        if (!cell.matches("tbody input")) return;
        const text = event.clipboardData.getData("text"),
          pasted = tokens(text);
        if (pasted.length < 2 && (pasted[0]?.length || 0) < 2) return;
        event.preventDefault();
        const rowStart = +cell.dataset.row,
          columnStart = +cell.dataset.column,
          previous = gridValues(editor);
        const height = Math.max(previous.length, rowStart + pasted.length),
          width = Math.max(
            previous[0].length,
            columnStart + Math.max(...pasted.map((row) => row.length)),
          );
        if (height > 5 || width > 5) {
          editor.querySelector("textarea").value = text;
          editor.querySelector('[data-mode="text"]').click();
          editor
            .querySelector("textarea")
            .dispatchEvent(new Event("input", { bubbles: true }));
          return;
        }
        const result = pastedInto(previous, pasted, rowStart, columnStart);
        emit(editor, result, true);
        editor
          .querySelector(
            `input[data-row="${rowStart}"][data-column="${columnStart}"]`,
          )
          ?.focus();
      });
    }
  }
  function sync(scope) {
    for (const editor of scope.querySelectorAll(".la-editor"))
      if (editor.dataset.lastText !== editor.querySelector("textarea").value)
        draw(editor);
  }
  return { html, mount, sync, tokens, serialize, resized, pastedInto };
})();
if (typeof module === "object" && module.exports)
  module.exports = LAMatrixEditor;
