# 北京语言大学 Ding Lab · 高数课程资源系统

版本 2.7.0 · 2026-12-21。

[学习路线与讲义](https://dingyuzero.github.io/blcu-calculus-classroom/#study)按高数 8 个单元、线代 6 章编排，可按实验号进入任一课。两册 PDF 的 48 个课号与网页练习一致。

[傅里叶变换实验](https://dingyuzero.github.io/blcu-calculus-classroom/#fourier)对应两册第 63–66 页。先对比加波、相移和同频相消，再点击连续频谱试探频率，最后点选谱线重建信号。试听把每个频率乘 55，保留振幅比例和相位。图形和数据使用原始频率。

- [教师教案 · 70 页](https://dingyuzero.github.io/blcu-calculus-classroom/books/teacher.pdf)含课时安排、板书推导、课堂追问、易错点和评分依据。
- [学生自学手册 · 89 页](https://dingyuzero.github.io/blcu-calculus-classroom/books/student.pdf)含读图、操作、演算空间和后置解答。

面向课堂理解的数学演示网站，共九个主题、48 个演示。每页从一个具体问题开始，提供可以直接比较的操作，并用当前图形和数值解释变化。教师可以先让学生预测，再点击比较按钮，随后改动参数、输入自己的函数或矩阵继续验证。

例如，交换行列式的两列，看原图与新图如何改变方向；点击矩阵乘积的一格，追踪对应行列的乘加；沿核方向移动输入，检查输出为何不变。微积分实验跟踪变换前后的同一个点、割线的变化三角形、积分新增面积和逐点余项界；三角函数实验比较成对函数、真实平移和反函数坐标交换。

- [公开网站](https://dingyuzero.github.io/blcu-calculus-classroom/)
- [源码仓库](https://github.com/dingyuzero/blcu-calculus-classroom)
- [单 HTML 离线版与交付包](https://github.com/dingyuzero/blcu-calculus-classroom/releases/latest)
- [使用说明书](docs/使用说明.md)
- [48 页演示教学设计](docs/演示教学设计.md)
- [三角函数学习说明](docs/三角函数学习说明.md)
- [线性代数学习说明与教材对应](docs/线性代数学习说明.md)
- [开发交接文档](docs/开发交接.md)
- [公开与离线部署](docs/公开与离线部署.md)

线性代数按同济《工程数学·线性代数》第七版六章、30 节组织，有 20 个实验，支持 2～5 阶行列式及至多 5 行、5 列的矩阵运算。三角函数有 7 个演示，函数、极限、导数、积分、泰勒展开和心理学数学模型有 18 个演示。

顶部“查找实验”或 `/` 键可检索演示。实验参数可保存为 JSON，在另一台电脑载入。矩阵保留表格／文本输入、分数和电子表格粘贴；自由绘图支持 `log10(x)`、`log2(x)`、`ln(x)` 等表达式。比较按钮负责设置有意义的起点，自由输入和所有原有实验继续保留。

JSXGraph、math.js、KaTeX、公式字体及六份说明文档随离线包提供。单文件 HTML 可复制到其他电脑直接打开，参数保存在当前浏览器，图形和数值可导出为 SVG、CSV。

## 开发

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run check:assets
npm.cmd run build:portable
python -m http.server 8765 --bind 127.0.0.1 --directory dist
```

本地打开 http://127.0.0.1:8765/ 。`dist/` 是静态发布目录；单文件默认生成到 `release/高数课堂-单文件.html`。源码、六份文档和发布资源应使用同一版本，最终测试与部署结果随发布记录保存。

原创代码与文档使用 [MIT](LICENSE)，第三方许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。心理学案例采用教学模型。
