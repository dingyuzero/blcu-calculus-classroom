"use strict";

(function (root, factory) {
  const kit = factory();
  if (typeof module === "object" && module.exports) module.exports = kit;
  else root.ClassroomKit = kit;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const normalize = (s) =>
    String(s)
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\s·–—_]/g, "");
  function search(items, query = "", topic = "all") {
    const words = String(query)
      .trim()
      .split(/\s+/)
      .map(normalize)
      .filter(Boolean);
    return items.filter(
      (item) =>
        (topic === "all" || item.topic === topic) &&
        words.every((word) =>
          normalize(
            [item.title, item.chapter, item.keywords].join(" "),
          ).includes(word),
        ),
    );
  }
  function pack(route, title, parameters) {
    return {
      format: "dinglab-math-settings",
      version: 1,
      route,
      title,
      parameters,
    };
  }
  function unpack(text, routes) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw Error("这个文件不是实验设置文件，请选择保存的 JSON 文件。");
    }
    if (
      !data ||
      data.format !== "dinglab-math-settings" ||
      data.version !== 1 ||
      !routes.includes(data.route)
    )
      throw Error("请选择本网站保存的实验设置文件。");
    if (
      !data.parameters ||
      typeof data.parameters !== "object" ||
      Array.isArray(data.parameters)
    )
      throw Error("设置文件缺少实验参数。");
    const entries = Object.entries(data.parameters);
    if (
      entries.length > 100 ||
      entries.some(
        ([key, value]) =>
          !/^[a-z][\w-]*$/i.test(key) ||
          typeof value !== "string" ||
          value.length > 2000,
      )
    )
      throw Error("实验参数格式不完整，请重新保存设置。");
    return { ...data, parameters: Object.fromEntries(entries) };
  }
  return { search, pack, unpack };
});

function classroomCatalog() {
  const keywords = {
    "fourier/main": "傅里叶 Fourier DFT 离散变换 时域 频域 振幅 相位 频谱 采样 声音",
    "fourier/projection": "傅里叶变换 Fourier 积分 投影 频率匹配 频谱泄漏 矩形窗 频率分辨率",
    "fourier/rebuild": "傅里叶 Fourier 逆变换 选频 滤波 重建 波形 低通 声音 IDFT",
    "function/main": "画图 绘图 函数 log10 log2 对数 指数 sin cos tan",
    "function/transform": "变换 翻折 平移 伸缩 振幅 周期",
    "function/inverse": "逆函数 对称 定义域 值域",
    "trig/main": "单位圆 sin cos tan cot sec csc 正弦 余弦 正切 余切 正割 余割",
    "trig/graphs": "sin cos tan cot sec csc 周期 渐近线 纵轴",
    "trig/sine": "正弦 平移 六种函数 关系",
    "trig/identities": "勾股 单位正方形 面积 恒等式",
    "trig/inverse": "arcsin arccos arctan arccot arcsec arccsc 反三角 主值",
    "trig/compose": "反函数 复合 主值 折叠",
    "trig/calculus": "三角函数 求导 积分 切线",
    "linear/main": "det 行列式 二阶 三阶 四阶 五阶 2 3 4 5 面积 体积",
    "linear/permutations": "排列 逆序数 正负号 Leibniz",
    "linear/cofactors": "余子式 代数余子式 展开 行列式性质 Laplace",
    "linear/matrix": "矩阵 加法 减法 乘法 数乘 转置 幂 运算 AB BA",
    "linear/transform": "旋转 剪切 反射 投影 复合 单位正方形",
    "linear/inverse": "逆矩阵 伴随矩阵 adj 克拉默 Cramer",
    "linear/blocks": "分块 矩阵 乘法",
    "linear/elimination":
      "高斯 消元 Gauss rref 行最简形 秩 rank 初等矩阵 主元 子式",
    "linear/systems": "线性方程组 Ax=b 唯一解 无解 无穷多解 增广矩阵",
    "linear/vectors": "线性组合 相关 无关 张成 向量组",
    "linear/nullspace": "基础解系 通解 特解 自由参数 零空间 齐次 非齐次",
    "linear/space": "极大无关组 维数 基 向量空间 span",
    "linear/orthogonal": "施密特 Schmidt Gram 内积 长度 夹角 正交 投影",
    "linear/eigen": "特征值 特征向量 eigen lambda λ 重根 复根",
    "linear/similarity": "相似 对角化 Jordan 约旦 特征基",
    "linear/quadratic": "二次型 正定 负定 半正定 不定 主子式 等高线",
    "linear/completing": "配方 合同 标准形 平方 完全平方",
    "linear/basis": "换基 坐标 过渡矩阵 维数",
    "linear/linear-map": "线性空间 线性变换 核 像 秩 零化度",
    "linear/polynomial": "多项式 P2 求导 算子 线性空间",
    "limit/main": "极限 左极限 右极限 连续 间断 sin(x)/x",
    "limit/epsilon": "epsilon delta ε δ 邻域 定义",
    "limit/sequence": "数列 收敛 发散 震荡 交错",
    "derivative/main": "导数 割线 切线 斜率 变化率 微分",
    "derivative/graph": "导函数 单调 极值 驻点",
    "derivative/newton": "Newton 牛顿 求根 迭代",
    "integral/main": "定积分 黎曼和 矩形 面积 有向面积",
    "integral/accumulation": "微积分基本定理 变上限 积分 导数 累积",
    "integral/quadrature": "数值积分 梯形 Simpson 辛普森 中点",
    "taylor/main": "Taylor 泰勒 Maclaurin 麦克劳林 展开阶数 多项式",
    "taylor/error": "泰勒 Taylor 拉格朗日 误差 余项",
    "taylor/geometric": "几何级数 等比级数 收敛 发散",
    "psych/main": "学习曲线 正态分布 高斯 概率 密度 面积",
    "psych/forgetting": "遗忘 复习 记忆 指数",
    "psych/logistic": "心理测量 Logistic S型 阈限 概率",
  };
  return topics.flatMap((topic) =>
    chapterModules[topic.id].map((entry) => ({
      topic: topic.id,
      chapter: topic.title,
      title: entry.title,
      route: topic.id + (entry.id === "main" ? "" : "/" + entry.id),
      keywords: keywords[topic.id + "/" + entry.id] || "",
    })),
  );
}

function installClassroom() {
  const catalog = classroomCatalog();
  const dialog = document.createElement("dialog");
  dialog.id = "experiment-finder";
  dialog.setAttribute("aria-labelledby", "finder-title");
  dialog.innerHTML = `<div class="finder-heading"><h2 id="finder-title">查找实验</h2><button class="button" id="finder-close">关闭</button></div><label class="finder-search"><span>实验名称或知识点</span><input type="search" id="finder-query" placeholder="例如：行列式、余弦、牛顿、正态分布" autocomplete="off"></label><label class="finder-filter"><span>课程主题</span><select id="finder-topic"><option value="all">全部主题</option>${topics.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join("")}</select></label><p id="finder-count" role="status"></p><div id="finder-results" class="finder-results"></div><p class="finder-help">输入关键词筛选 · 按 Esc 关闭 · 在页面按 / 打开</p>`;
  document.body.append(dialog);
  let previousFocus;
  const render = () => {
    const found = ClassroomKit.search(
      catalog,
      $("#finder-query").value,
      $("#finder-topic").value,
    );
    $("#finder-count").textContent = `${found.length} 个实验`;
    $("#finder-results").innerHTML = found.length
      ? found
          .map(
            (item) =>
              `<a href="#${item.route}" class="finder-result"><strong>${esc(item.title)}</strong><span>${esc(item.chapter)}</span></a>`,
          )
          .join("")
      : '<p class="finder-empty">没有找到，试试“行列式”“泰勒”或“正态分布”。</p>';
    $("#finder-results").scrollTop = 0;
  };
  const open = () => {
    previousFocus = document.activeElement;
    $("#finder-query").value = "";
    $("#finder-topic").value = "all";
    render();
    dialog.showModal();
    $("#finder-query").focus();
  };
  $("#find-experiment").onclick = open;
  $("#finder-close").onclick = () => dialog.close();
  $("#finder-query").oninput = render;
  $("#finder-topic").onchange = render;
  $("#finder-results").addEventListener("click", (e) => {
    if (e.target.closest("a")) dialog.close();
  });
  dialog.addEventListener("click", (e) => {
    const box = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom)
    )
      dialog.close();
  });
  dialog.addEventListener("close", () => previousFocus?.focus());
  dialog.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      dialog.close();
      return;
    }
    if (e.target.tagName === "SELECT") return;
    const links = $$("#finder-results a"),
      at = links.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && links.length) {
      e.preventDefault();
      links[Math.min(at + 1, links.length - 1)].focus();
    }
    if (e.key === "ArrowUp" && at >= 0) {
      e.preventDefault();
      at === 0 ? $("#finder-query").focus() : links[at - 1].focus();
    }
    if (e.key === "Enter" && e.target.id === "finder-query" && links.length) {
      e.preventDefault();
      links[0].click();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (
      !document.querySelector("dialog[open]") &&
      !e.target.closest("input,select,textarea,[contenteditable]") &&
      (e.key === "/" ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k"))
    ) {
      e.preventDefault();
      open();
    }
  });
  const file = document.createElement("input");
  file.type = "file";
  file.accept = ".json,application/json";
  file.id = "settings-file";
  file.hidden = true;
  document.body.append(file);
  file.onchange = async () => {
    const selected = file.files[0];
    if (!selected) return;
    try {
      const data = ClassroomKit.unpack(
        await selected.text(),
        catalog.map((x) => x.route),
      );
      const [topic, moduleId = "main"] = data.route.split("/");
      const key = moduleId === "main" ? topic : topic + ":" + moduleId;
      persistTopic(key, data.parameters);
      if (current === topic && currentModule === moduleId) route(true);
      else location.hash = data.route;
      toast(
        "已载入实验设置：" + catalog.find((x) => x.route === data.route).title,
      );
    } catch (error) {
      toast(error.message);
    }
    file.value = "";
  };
}

function classroomRouteTools() {
  if (!chapterModules[current] || !$("#plot")) return;
  const tools = document.createElement("div");
  tools.className = "experiment-tools";
  tools.innerHTML =
    '<button class="button" id="save-settings">保存设置</button><button class="button" id="load-settings">载入设置</button>';
  const head = $(".page-head");
  const reset = head.querySelector("button");
  if (reset) tools.prepend(reset);
  head.append(tools);
  $("#save-settings").onclick = () => {
    const snapshot = controlSnapshot();
    if (!snapshot) {
      toast("请先完成当前输入，再保存设置。");
      return;
    }
    const routeId =
      current + (currentModule === "main" ? "" : "/" + currentModule);
    const content = ClassroomKit.pack(routeId, activeTitle(), snapshot);
    downloadArtifact(
      new Blob([JSON.stringify(content, null, 2)], {
        type: "application/json;charset=utf-8",
      }),
      `实验设置-${current}-${currentModule}.json`,
      "已保存实验设置，可在其他电脑载入",
    );
  };
  $("#load-settings").onclick = () => $("#settings-file").click();
  const modules = chapterModules[current],
    position = modules.findIndex((x) => x.id === currentModule);
  const navigation = document.createElement("nav");
  navigation.className = "experiment-navigation";
  navigation.setAttribute("aria-label", "前后实验");
  const href = (entry) =>
    "#" + current + (entry.id === "main" ? "" : "/" + entry.id);
  navigation.innerHTML = `${position > 0 ? `<a href="${href(modules[position - 1])}"><span>上一实验</span><strong>${esc(modules[position - 1].title)}</strong></a>` : "<div></div>"}<span class="experiment-position">${position + 1} / ${modules.length}</span>${position < modules.length - 1 ? `<a href="${href(modules[position + 1])}"><span>下一实验</span><strong>${esc(modules[position + 1].title)}</strong></a>` : '<a href="#home"><span>继续探索</span><strong>返回课程总览</strong></a>'}`;
  $(".source-note").before(navigation);
}
