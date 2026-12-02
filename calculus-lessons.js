"use strict";
const CalcLessons = {
  "function/main": {
    question: "图上的一个点，怎样对应一次函数计算？",
    instruction:
      "先画 x²，再移动“观察点 x”。横坐标是输入，纵坐标就是计算结果。",
    presets: [
      {
        label: "画 x²",
        values: [
          ["expression", "x^2"],
          ["xmin", -3],
          ["xmax", 3],
        ],
      },
      {
        label: "看 1/x 在 0 两侧",
        values: [
          ["expression", "1/x"],
          ["xmin", -3],
          ["xmax", 3],
        ],
      },
    ],
  },
  "function/transform": {
    question: "括号里的变化和括号外的变化，怎样移动同一个点？",
    instruction: "观察原图上的 u=1 与它的紫色对应点；每次只改变一个参数。",
    presets: [
      {
        label: "恢复原图",
        values: [
          ["amplitude", 1],
          ["frequency", 1],
          ["horizontal", 0],
          ["vertical", 0],
        ],
      },
      {
        label: "右移 2",
        values: [
          ["amplitude", 1],
          ["frequency", 1],
          ["horizontal", 2],
          ["vertical", 0],
        ],
      },
      {
        label: "横向压缩为一半",
        values: [
          ["amplitude", 1],
          ["frequency", 2],
          ["horizontal", 0],
          ["vertical", 0],
        ],
      },
    ],
  },
  "function/inverse": {
    question: "把输入与输出交换，图上的点会移到哪里？",
    instruction: "拖动“交换坐标进度”，看 P 沿垂线越过 y=x，落到反函数上。",
    presets: [
      {
        label: "看原来的点",
        values: [
          ["inverse-point", 1.5],
          ["inverse-swap", 0],
        ],
      },
      {
        label: "交换横纵坐标",
        values: [
          ["inverse-point", 1.5],
          ["inverse-swap", 1],
        ],
      },
    ],
  },
  "limit/main": {
    question: "左右两边越靠近 0，函数值会靠近同一个数吗？",
    instruction:
      "先缩小 h，再换成 |x|/x。比较的是左右函数值，观察点始终留在 0 两侧。",
    presets: [
      {
        label: "相距 0.5",
        values: [
          ["limit-kind", "sinc"],
          ["distance", 0.5],
        ],
      },
      {
        label: "靠近到 0.01",
        values: [
          ["limit-kind", "sinc"],
          ["distance", 0.01],
        ],
      },
      {
        label: "比较左右不一致",
        values: [
          ["limit-kind", "sign"],
          ["distance", 0.01],
        ],
      },
    ],
  },
  "limit/epsilon": {
    question: "输出只能偏差 ε，输入可以离 a 多远？",
    instruction:
      "青色是允许的输出误差带，橙色是输入邻域。调整 δ，让邻域内整段曲线进入青色带。",
    presets: [
      {
        label: "邻域太宽",
        values: [
          ["eps-center", 1],
          ["epsilon", 0.5],
          ["delta", 0.5],
        ],
      },
      {
        label: "缩小输入邻域",
        values: [
          ["eps-center", 1],
          ["epsilon", 0.5],
          ["delta", 0.2],
        ],
      },
      {
        label: "要求更小误差",
        values: [
          ["eps-center", 1],
          ["epsilon", 0.1],
          ["delta", 0.2],
        ],
      },
    ],
  },
  "limit/sequence": {
    question: "交替正负，是否就不能靠近同一个数？",
    instruction:
      "保持相同的项数，对比两种交替数列；看后面的点是否进入并留在青色误差带。",
    presets: [
      {
        label: "交替但变小",
        values: [
          ["sequence-kind", "alternating"],
          ["sequence-count", 30],
          ["sequence-epsilon", 0.15],
        ],
      },
      {
        label: "交替且不变小",
        values: [
          ["sequence-kind", "oscillating"],
          ["sequence-count", 30],
          ["sequence-epsilon", 0.15],
        ],
      },
      {
        label: "把误差带收窄",
        values: [
          ["sequence-kind", "alternating"],
          ["sequence-count", 100],
          ["sequence-epsilon", 0.03],
        ],
      },
    ],
  },
  "derivative/main": {
    question: "两点的平均变化率，怎样变成一点的瞬时变化率？",
    instruction:
      "固定 P，缩小两点距离。橙色三角形给出 Δy/Δx；观察割线是否靠近同一条切线。",
    presets: [
      {
        label: "先看较远两点",
        values: [
          ["derivative-kind", "square"],
          ["center", 1],
          ["direction", "right"],
          ["step", 1],
        ],
      },
      {
        label: "把两点靠近",
        values: [
          ["derivative-kind", "square"],
          ["center", 1],
          ["direction", "right"],
          ["step", 0.05],
        ],
      },
      {
        label: "尖点：右侧",
        values: [
          ["derivative-kind", "abs"],
          ["center", 0],
          ["direction", "right"],
          ["step", 0.1],
        ],
      },
      {
        label: "尖点：左侧",
        values: [
          ["derivative-kind", "abs"],
          ["center", 0],
          ["direction", "left"],
          ["step", 0.1],
        ],
      },
    ],
  },
  "derivative/graph": {
    question: "导函数的正负，怎样告诉我们原函数在上升还是下降？",
    instruction:
      "移动观察位置。紫点给函数高度；橙点给切线斜率，重点比较橙点在横轴上方还是下方。",
    presets: [
      {
        label: "左侧上升",
        values: [
          ["graph-kind", "cubic"],
          ["graph-point", -1.5],
        ],
      },
      {
        label: "中间下降",
        values: [
          ["graph-kind", "cubic"],
          ["graph-point", 0],
        ],
      },
      {
        label: "水平切线",
        values: [
          ["graph-kind", "cubic"],
          ["graph-point", 1],
        ],
      },
    ],
  },
  "derivative/newton": {
    question: "怎样用一条切线猜到更接近零点的位置？",
    instruction:
      "从 x₀ 出发点“再迭代一步”：先沿切线落到横轴，再竖直回到曲线上。",
    presets: [
      {
        label: "从 1 开始求 √2",
        values: [
          ["root-kind", "square"],
          ["root-start", 1],
          ["root-steps", 0],
        ],
      },
      {
        label: "一步后的猜测",
        values: [
          ["root-kind", "square"],
          ["root-start", 1],
          ["root-steps", 1],
        ],
      },
      {
        label: "尝试循环的起点",
        values: [
          ["root-kind", "cycle"],
          ["root-start", 0],
          ["root-steps", 0],
        ],
      },
    ],
  },
  "integral/main": {
    question: "用矩形累加面积，怎样接近曲线下的积分？",
    instruction:
      "先比较少量左端和右端矩形，再增加数量。最后看横轴两侧的贡献怎样相抵。",
    presets: [
      {
        label: "4 个左端矩形",
        values: [
          ["integral-kind", "square"],
          ["lower", 0],
          ["upper", 2],
          ["method", "left"],
          ["partitions", 4],
        ],
      },
      {
        label: "4 个右端矩形",
        values: [
          ["integral-kind", "square"],
          ["lower", 0],
          ["upper", 2],
          ["method", "right"],
          ["partitions", 4],
        ],
      },
      {
        label: "增加到 40 个",
        values: [["partitions", 40]],
      },
      {
        label: "正负面积相抵",
        values: [
          ["integral-kind", "linear"],
          ["lower", -2],
          ["upper", 2],
          ["method", "mid"],
          ["partitions", 8],
        ],
      },
    ],
  },
  "integral/accumulation": {
    question: "上限向右移动一点，新增的面积与函数高度有什么关系？",
    instruction:
      "紫色是被积函数，橙色是累积函数。缩小新增宽度 Δx，对比新增面积/Δx 与 f(x)。",
    presets: [
      {
        label: "在正高度处累积",
        values: [
          ["acc-kind", "linear"],
          ["acc-base", 0],
          ["acc-end", 1],
          ["acc-dx", 0.5],
        ],
      },
      {
        label: "缩小新增宽度",
        values: [["acc-dx", 0.05]],
      },
      {
        label: "在负高度处累积",
        values: [
          ["acc-kind", "linear"],
          ["acc-base", 0],
          ["acc-end", -1],
          ["acc-dx", 0.05],
        ],
      },
    ],
  },
  "integral/quadrature": {
    question: "矩形、直线段、抛物线，哪一种更贴合被积曲线？",
    instruction:
      "保持同一个函数和分割数，切换近似方法；看橙色近似与紫色曲线的空隙和积分误差。",
    presets: [
      {
        label: "中点矩形",
        values: [
          ["quad-kind", "square"],
          ["quad-a", 0],
          ["quad-b", 2],
          ["quad-n", 4],
          ["quad-method", "mid"],
        ],
      },
      {
        label: "改用梯形",
        values: [["quad-method", "trapezoid"]],
      },
      {
        label: "改用抛物线",
        values: [["quad-method", "simpson"]],
      },
    ],
  },
  "taylor/main": {
    question: "增加多项式阶数，在哪些位置能更贴近原函数？",
    instruction:
      "固定展开中心与观察点，先比较 1 阶、3 阶，再把 ln(1+x) 的观察点移到收敛范围外。",
    presets: [
      {
        label: "sin：1 阶",
        values: [
          ["taylor-kind", "sin"],
          ["expansion", 0],
          ["testpoint", 1],
          ["order", 1],
        ],
      },
      {
        label: "sin：3 阶",
        values: [
          ["taylor-kind", "sin"],
          ["expansion", 0],
          ["testpoint", 1],
          ["order", 3],
        ],
      },
      {
        label: "log：范围外",
        values: [
          ["taylor-kind", "log"],
          ["expansion", 0],
          ["testpoint", 2],
          ["order", 3],
          ["taylor-view", "both"],
        ],
      },
    ],
  },
  "taylor/error": {
    question: "实际误差和保证误差不超过的上界，是同一个量吗？",
    instruction:
      "紫色画实际误差；橙色包络给每个位置自己的上界。移动检验点，再增加阶数比较两者。",
    presets: [
      {
        label: "靠近中心",
        values: [
          ["error-kind", "exp"],
          ["error-center", 0],
          ["error-order", 3],
          ["error-probe", 0.3],
        ],
      },
      {
        label: "远离中心",
        values: [["error-probe", 1.5]],
      },
      {
        label: "增加到 6 阶",
        values: [["error-order", 6]],
      },
    ],
  },
  "taylor/geometric": {
    question: "不断加上新的一项，部分和会稳定下来吗？",
    instruction:
      "保持相同项数比较 q=0.5、−0.8 和 −1；注意每一项的大小是否趋于 0。",
    presets: [
      {
        label: "逐渐靠近",
        values: [
          ["series-q", 0.5],
          ["series-n", 12],
        ],
      },
      {
        label: "来回靠近",
        values: [
          ["series-q", -0.8],
          ["series-n", 12],
        ],
      },
      {
        label: "一直来回跳",
        values: [
          ["series-q", -1],
          ["series-n", 12],
        ],
      },
    ],
  },
  "psych/main": {
    question: "曲线的高度、斜率和面积，分别表示什么？",
    instruction:
      "学习模型中比较高度与斜率；切到正态分布后，改变区间端点，比较曲线高度与区间面积。",
    presets: [
      {
        label: "练习早期",
        values: [
          ["scenario", "learning"],
          ["rate", 0.5],
          ["time", 1],
        ],
      },
      {
        label: "练习后期",
        values: [
          ["scenario", "learning"],
          ["rate", 0.5],
          ["time", 6],
        ],
      },
      {
        label: "密度与区间概率",
        values: [
          ["scenario", "normal"],
          ["mean", 0],
          ["sigma", 1],
          ["prob-a", -1],
          ["prob-b", 1],
        ],
      },
    ],
  },
  "psych/forgetting": {
    question: "相同的衰减速度下，复习时刻怎样改变当前保持量？",
    instruction:
      "固定观察时间，对比有无复习。再移动到复习时刻前后，看分段指数曲线的跳变。",
    presets: [
      {
        label: "第 5 天不复习",
        values: [
          ["forget-rate", 0.35],
          ["review-plan", "none"],
          ["forget-time", 5],
        ],
      },
      {
        label: "第 5 天复习后",
        values: [
          ["review-plan", "two"],
          ["forget-time", 5],
        ],
      },
      {
        label: "复习前一刻",
        values: [
          ["review-plan", "two"],
          ["forget-time", 4.9],
        ],
      },
    ],
  },
  "psych/logistic": {
    question: "概率接近一半时，为什么最小的刺激变化也很明显？",
    instruction:
      "把观察点放在阈值与两端之间比较；再提高 k，看阈值不变而曲线变陡。",
    presets: [
      {
        label: "在阈值处",
        values: [
          ["logistic-rate", 1],
          ["logistic-center", 0],
          ["logistic-x", 0],
        ],
      },
      {
        label: "远离阈值",
        values: [["logistic-x", 3]],
      },
      {
        label: "阈值处更陡",
        values: [
          ["logistic-rate", 2],
          ["logistic-x", 0],
        ],
      },
    ],
  },
};
for (const preset of CalcLessons["function/main"].presets)
  preset.run = () => document.getElementById("function-form").requestSubmit();
