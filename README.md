# 北京语言大学 Ding Lab · 高数课程资源系统

版本 2.3.0 · 2026-12-02。

用于心理学专业数学课堂的交互资源网站。八个主题、四十五个演示，含三角函数及反函数、函数、极限、微积分、泰勒展开、心理学数学模型和线性代数。线性代数实验室按同济《工程数学·线性代数》第七版六章、三十节组织，提供二十个实验，支持 2、3、4、5 阶行列式和矩阵运算。

- [三角函数板块](https://dingyuzero.github.io/blcu-calculus-classroom/#trig)
- [三角函数学习说明](docs/三角函数学习说明.md)
- [线性代数交互实验室](https://dingyuzero.github.io/blcu-calculus-classroom/#linear)
- [线性代数学习说明与教材逐节对应](docs/线性代数学习说明.md)
- [公开网站](https://dingyuzero.github.io/blcu-calculus-classroom/)
- [单 HTML 离线版与交付包](https://github.com/dingyuzero/blcu-calculus-classroom/releases/latest)
- [使用说明书](docs/使用说明.md)
- [开发交接文档](docs/开发交接.md)
- [公开与离线部署](docs/公开与离线部署.md)

顶部“查找实验”或 `/` 键可搜索全部四十五个演示。每个实验可保存 JSON 设置，在另一台电脑载入后继续演示。线性代数支持表格／文本矩阵输入、逐步消元、全部自由参数调节，以及点选乘积元素查看行列计算。

核心依赖 JSXGraph、math.js、KaTeX 均随包提供。无账号、无后端、无学生数据上传；参数自动保存在本机浏览器，也可通过 JSON 文件携带。对数可以直接写 `log10(x)`、`log2(x)`、`ln(x)`。

## 开发

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run check:assets
npm.cmd run build:portable
python -m http.server 8765 --bind 127.0.0.1 --directory dist
```

访问 http://127.0.0.1:8765/ 。`dist/` 就是可发布的静态网站；构建单文件后，`release/高数课堂-单文件.html` 可拷贝到其他电脑使用。

原创代码与文档使用 [MIT](LICENSE)，第三方许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。心理学案例采用教学模型。
