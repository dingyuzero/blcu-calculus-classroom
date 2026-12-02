"use strict";
(function (root, factory) {
  const kit = factory(
    typeof module === "object" && module.exports
      ? require("./linear-core.js")
      : root.LA,
  );
  if (typeof module === "object" && module.exports) module.exports = kit;
  else root.LABasicTeaching = kit;
})(typeof globalThis !== "undefined" ? globalThis : this, function (core) {
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const number = (value) =>
    Number.isFinite(value)
      ? String(Number(value.toPrecision(7)))
      : String(value);
  function cofactor(A, row, column) {
    const minor = A.filter((_, i) => i !== row).map((values) =>
      values.filter((_, j) => j !== column),
    );
    const minorDet = core.det(minor),
      sign = (row + column) % 2 ? -1 : 1;
    return {
      row,
      column,
      element: A[row][column],
      minor,
      minorDet,
      sign,
      cofactor: sign * minorDet,
      contribution: A[row][column] * sign * minorDet,
    };
  }
  function expansion(A, direction, index) {
    return A.map((_, i) =>
      cofactor(
        A,
        direction === "row" ? index : i,
        direction === "row" ? i : index,
      ),
    );
  }
  function blockProduct(A, B, split, row, column) {
    const leftA = A.map((values) => values.slice(0, split)),
      rightA = A.map((values) => values.slice(split));
    const topB = B.slice(0, split),
      bottomB = B.slice(split);
    const first = core.multiply(leftA, topB),
      second = core.multiply(rightA, bottomB),
      result = core.add(first, second);
    const terms = A[row].map((value, k) => ({
      index: k,
      left: value,
      right: B[k][column],
      product: value * B[k][column],
    }));
    return {
      leftA,
      rightA,
      topB,
      bottomB,
      first,
      second,
      result,
      firstTerms: terms.slice(0, split),
      secondTerms: terms.slice(split),
      firstValue: first[row][column],
      secondValue: second[row][column],
    };
  }
  function matrixSVG(A, options = {}) {
    const {
      x = 0,
      y = 0,
      cell = 48,
      label = "",
      selected = null,
      removedRow = -1,
      removedColumn = -1,
      rowFocus = -1,
      columnFocus = -1,
      splitColumns = 0,
      splitRows = 0,
      kind = "",
    } = options;
    const height = A.length * cell,
      width = A[0].length * cell;
    const out = [
      `<g class="lb-svg-matrix">`,
      `<text x="${x}" y="${y - 35}" fill="#51455f" font-size="18" font-weight="600">${escape(label)}</text>`,
    ];
    A[0].forEach((_, j) =>
      out.push(
        `<text x="${x + (j + 0.5) * cell}" y="${y - 10}" text-anchor="middle" fill="#8a7c9c" font-size="13">${j + 1}</text>`,
      ),
    );
    A.forEach((values, i) => {
      out.push(
        `<text x="${x - 15}" y="${y + (i + 0.5) * cell + 5}" text-anchor="middle" fill="#8a7c9c" font-size="13">${i + 1}</text>`,
      );
      values.forEach((value, j) => {
        const active = selected?.[0] === i && selected?.[1] === j;
        const deleted = !active && (i === removedRow || j === removedColumn);
        const warm =
          (splitColumns && j >= splitColumns) || (splitRows && i >= splitRows);
        const focus = i === rowFocus || j === columnFocus;
        const color = warm ? "#ad641e" : "#7151b1";
        const fill = deleted
          ? "#f0eef2"
          : active
            ? "#7151b1"
            : warm
              ? "#fff0dc"
              : "#eee7fa";
        const attr = kind
          ? ` data-lb-kind="${kind}" data-lb-cell="${i},${j}" tabindex="0" role="button" aria-label="选择第${i + 1}行第${j + 1}列，值${escape(number(value))}"`
          : "";
        out.push(
          `<g class="lb-svg-cell${deleted ? " lb-svg-deleted" : ""}"${attr}><rect x="${x + j * cell + 2}" y="${y + i * cell + 2}" width="${cell - 4}" height="${cell - 4}" rx="6" fill="${fill}" stroke="${active || focus ? color : "transparent"}" stroke-width="${focus ? 3 : 2}"/><text x="${x + (j + 0.5) * cell}" y="${y + (i + 0.5) * cell + 7}" text-anchor="middle" fill="${active ? "#fff" : deleted ? "#aba3b2" : "#41354e"}" font-size="${Math.abs(value) >= 10000 ? 16 : 21}">${escape(number(value))}</text></g>`,
        );
      });
    });
    if (removedRow >= 0)
      out.push(
        `<rect x="${x - 3}" y="${y + removedRow * cell + 1}" width="${width + 6}" height="${cell - 2}" rx="5" fill="none" stroke="#ab9cb8" stroke-width="2" stroke-dasharray="5 5" pointer-events="none"/>`,
      );
    if (removedColumn >= 0)
      out.push(
        `<rect x="${x + removedColumn * cell + 1}" y="${y - 3}" width="${cell - 2}" height="${height + 6}" rx="5" fill="none" stroke="#ab9cb8" stroke-width="2" stroke-dasharray="5 5" pointer-events="none"/>`,
      );
    if (splitColumns)
      out.push(
        `<path class="lb-block-boundary" d="M${x + splitColumns * cell} ${y - 5} V${y + height + 5}" stroke="#5b496d" stroke-width="3"/>`,
      );
    if (splitRows)
      out.push(
        `<path class="lb-block-boundary" d="M${x - 5} ${y + splitRows * cell} H${x + width + 5}" stroke="#5b496d" stroke-width="3"/>`,
      );
    out.push("</g>");
    return out.join("");
  }
  function determinantAction(A, action) {
    return A.map((row) =>
      row.map((value, j) =>
        action === "swap"
          ? row[j === 0 ? 1 : j === 1 ? 0 : j]
          : action === "dependent" && j === 1
            ? row[0]
            : action === "double" && j === 1
              ? 2 * value
              : value,
      ),
    );
  }
  function transformMatrix(kind, t) {
    if (kind === "shear")
      return [
        [1, t],
        [0, 1],
      ];
    if (kind === "rotation")
      return [
        [Math.cos(t), -Math.sin(t)],
        [Math.sin(t), Math.cos(t)],
      ];
    if (kind === "reflection")
      return [
        [Math.cos(2 * t), Math.sin(2 * t)],
        [Math.sin(2 * t), -Math.cos(2 * t)],
      ];
    return [
      [1, t],
      [0, 0],
    ];
  }
  const apply = (A, v) =>
    A.map((row) => row.reduce((sum, value, j) => sum + value * v[j], 0));
  function equation(row, rhs, names = ["x", "y", "z", "u", "v"]) {
    const terms = row
      .map((value, j) =>
        value === 0
          ? ""
          : `${value < 0 ? "−" : "+"}${Math.abs(value) === 1 ? "" : number(Math.abs(value))}${names[j]}`,
      )
      .filter(Boolean)
      .join(" ");
    return (terms.replace(/^\+/, "") || "0") + " = " + number(rhs);
  }
  return {
    cofactor,
    expansion,
    blockProduct,
    matrixSVG,
    determinantAction,
    transformMatrix,
    apply,
    equation,
  };
});
