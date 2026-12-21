"""A paired time-domain and Fourier plot for the course handbooks."""
from math import cos, sin, hypot, tau
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth


QUESTION = "去掉 8 Hz 的分量后，波形每秒振动几次？振幅是多少？"
ANSWER = "保留的峰在 3 Hz，高度为 1。剩下的余弦波每秒振动 3 次，振幅为 1。"


def draw_fourier(c, x, y):
    """Draw inside a 500 by 184 point panel anchored at its bottom left."""
    ink, muted, axis, grid = "#172B47", "#465E7B", "#8698AE", "#DCE5F0"
    purple, teal, rust = "#5742B1", "#087B75", "#BD512B"

    def label(px, py, text, size=10, color=muted, bold=False, align="center"):
        face = "CB" if bold else "CN"
        dx = stringWidth(text, face, size)*{"center": .5, "left": 0, "right": 1}[align]
        c.setFillColor(HexColor(color))
        c.setFont(face, size)
        c.drawString(px-dx, py, text)

    def line(x1, y1, x2, y2, color=grid, width=.65):
        c.setStrokeColor(HexColor(color))
        c.setLineWidth(width)
        c.line(x1, y1, x2, y2)

    def dot(px, py, color, radius):
        c.setFillColor(HexColor(color))
        c.circle(px, py, radius, stroke=0, fill=1)

    def signal(t):
        return cos(tau*3*t) + .5*cos(tau*8*t)

    c.saveState()
    try:
        c.translate(x, y)
        c.setLineJoin(1)
        c.setLineCap(1)
        c.setFillColor(HexColor("#F5F8FD"))
        c.roundRect(0, 0, 500, 184, 8, stroke=0, fill=1)
        line(250, 38, 250, 171, width=1)
        label(14, 162, "时域波形", 12, ink, True, "left")
        label(233, 162, "1 秒内采样 64 点", 10, muted, False, "right")
        label(267, 162, "单边振幅谱", 12, ink, True, "left")
        label(486, 162, "显示 0 至 12 Hz", 10, muted, False, "right")

        # Continuous model plus samples at n/64, n = 0, ..., 63.
        for v in (-1, 0, 1):
            py = 103+28*v
            line(34, py, 234, py, grid if v else axis, .8)
            label(27, py-3, str(v).replace("-", "−"), align="right")
        for j in range(5):
            px = 34+50*j
            line(px, 57, px, 149, grid if j else axis, .8)
            label(px, 43, f"{j/4:g}")
        path = c.beginPath()
        for n in range(401):
            t = n/400
            (path.lineTo if n else path.moveTo)(34+200*t, 103+28*signal(t))
        c.setStrokeColor(HexColor(purple))
        c.setLineWidth(1.15)
        c.drawPath(path, fill=0, stroke=1)
        samples = [signal(n/64) for n in range(64)]
        for n, value in enumerate(samples):
            dot(34+200*n/64, 103+28*value, purple, 1.36)
        label(134, 27, "时间 t（秒）", 10, ink)

        # Positive frequencies. Only k = 1,...,12 are doubled in this view.
        for value in (0, .5, 1):
            py = 57+74*value
            line(289, py, 481, py, grid if value else axis, .8)
            label(282, py-3, f"{value:g}", align="right")
        line(289, 57, 289, 149, axis, .8)
        for k in range(13):
            px = 289+16*k
            re = sum(s*cos(tau*k*n/64) for n, s in enumerate(samples))/64
            im = -sum(s*sin(tau*k*n/64) for n, s in enumerate(samples))/64
            amplitude = hypot(re, im)*(2 if k else 1)
            if k%2 == 0:
                label(px, 43, str(k))
            if amplitude < 1e-12:
                dot(px, 57, axis, 1.35)
                continue
            py = 57+74*amplitude
            tone = teal if k == 3 else rust
            line(px, 57, px, py, tone, 2.6)
            dot(px, py, tone, 3.8)
            label(px, py+8, f"{k} Hz   振幅 {amplitude:g}", 10.5, tone, True)
        label(385, 27, "频率 f（Hz）", 10, ink)

        # Color-code the two terms with their corresponding spectral lines.
        parts = [("x(t) = ", ink), ("cos(2π · 3t)", teal), (" + ", ink),
                 ("0.5 cos(2π · 8t)", rust)]
        spans = [stringWidth(t, "CB", 11.5) for t, _ in parts]
        pos = (500-sum(spans))/2
        for (t, color), span in zip(parts, spans):
            label(pos, 8, t, 11.5, color, True, "left")
            pos += span
    finally:
        c.restoreState()
