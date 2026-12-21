"""Thirteen reusable vector illustrations. Canvas fonts CN / CB are registered by the host."""
from math import sin, cos, exp, sqrt, pi, atan2
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics

CAPTIONS = {
    1: '横轴上的输入从 1 变成 3。怎样代入新式子，才能得到原来的高度？',
    2: '两个角在单位圆上等高。反正弦根据哪一段角度来选出答案？',
    3: '在 x = 0 处都没有函数值，为什么只有左图在这里有极限？',
    4: '沿紫色曲线把 Q 移向 P，三角形的高和底之比趋近多少？',
    5: '同样四等分，为什么精确积分值一定夹在左右两个矩形和之间？',
    6: '在 0 附近展开，在 1 处检验。多加一项，绝对误差缩小了多少？',
    7: '两条曲线都经过 50% 的位置。哪一条在该处对刺激变化更敏感？',
    8: '保持四个顶点不动，交换两列后，哪一个量变号？',
    9: '跟着彩色行和列重算左上角的值，找出交换乘法顺序的影响。',
    10: '第一条直线始终不动。第二个条件何时提供新信息，何时产生矛盾？',
    11: '一组方向能到达目标，另一组到不了。差别出在哪一个分量上？',
    12: '沿两个特征方向读椭圆半轴，哪条半轴对应较大的特征值？',
    13: '把输入点沿竖直方向移动。所有被投影到原点的输入组成什么集合？',
}

INK, VIO, TEA, RUS = '#172B47', '#5742B1', '#087B75', '#BD512B'
MUT, GRI, AXI, BG = '#465E7B', '#DCE5F0', '#8698AE', '#F5F8FD'
VP, TP, RP, WHITE = '#E4DFFD', '#CFEDE9', '#FCE4D8', '#FFFFFF'


class _Pen:
    def __init__(self, c):
        self.c = c
        self.c.setLineCap(1)
        self.c.setLineJoin(1)

    def txt(self, x, y, s, size=10.3, col=INK, align='c', bold=False):
        c = self.c
        font = 'CB' if bold else 'CN'
        width = pdfmetrics.stringWidth(s, font, size)
        x -= {'c': width/2, 'r': width, 'l': 0}[align]
        assert x >= 0 and x+width <= 500 and y-3 >= 0 and y+size <= 184, (x, y, s)
        c.setFillColor(HexColor(col))
        c.setFont(font, size)
        c.drawString(x, y, s)

    def path(self, pts, col=INK, width=1.4, dash=(), fill=None, close=False):
        c = self.c
        c.setStrokeColor(HexColor(col or WHITE))
        c.setLineWidth(width)
        c.setDash(dash)
        p = c.beginPath()
        p.moveTo(*pts[0])
        for pxy in pts[1:]:
            p.lineTo(*pxy)
        if close or fill:
            p.close()
        if fill:
            c.setFillColor(HexColor(fill))
        c.drawPath(p, stroke=bool(col), fill=bool(fill))
        c.setDash()

    def line(self, a, b, col=INK, width=1.4, dash=()):
        self.path([a, b], col, width, dash)

    def dot(self, xy, col, r=3.4, hollow=False):
        self.c.setStrokeColor(HexColor(col if hollow else WHITE))
        self.c.setFillColor(HexColor(WHITE if hollow else col))
        self.c.setLineWidth(1.55 if hollow else 1)
        self.c.circle(*xy, r, fill=1, stroke=1)

    def box(self, x, y, w, h, col, radius=0):
        self.c.setFillColor(HexColor(col))
        self.c.roundRect(x, y, w, h, radius, fill=1, stroke=0)

    def arrow(self, a, b, col=INK, width=1.6, tip=6, dash=()):
        t = atan2(b[1]-a[1], b[0]-a[0])
        cs, sn = cos(t)*tip, sin(t)*tip
        self.line(a, (b[0]-.8*cs, b[1]-.8*sn), col, width, dash)
        self.path([b, (b[0]-cs-.42*sn, b[1]-sn+.42*cs), (b[0]-cs+.42*sn, b[1]-sn-.42*cs)], None, fill=col)

    def sep(self, x=292, y=15, h=154):
        self.line((x,y), (x,y+h), GRI, 1)

    def axes(self, x, y, sx, sy, l, r, b, t, labels=True):
        def pt(u, v):
            return (x+u*sx, y+v*sy)
        self.arrow(pt(l,0), pt(r,0), AXI, .9, 4.7)
        self.arrow(pt(0,b), pt(0,t), AXI, .9, 4.7)
        if labels:
            self.txt(x+r*sx-4,y-12,'x',9.2,MUT)
            self.txt(x-9,y+t*sy-6,'y',9.2,MUT)
        return pt

    def fn(self, pt, start, end, f, col=VIO, width=2.1, dash=(), steps=120):
        self.path([pt(x, f(x)) for x in [start+(end-start)*i/steps for i in range(steps+1)]], col, width, dash)

    def note(self, y, s, col=INK, bold=False, size=11.4, x=311):
        self.txt(x,y,s,size,col,'l',bold)


def _translate(p):
    # Trace the same output before and after translating the graph two units.
    pt = p.axes(98,29,42,30,-1.95,4.37,-.32,4.74)
    p.fn(pt,-1.91,1.91,lambda u:u*u,RUS)
    p.fn(pt,.09,3.91,lambda u:(u-2)**2,VIO)
    p.txt(41,150,'y = x²',11,RUS,bold=True)
    p.txt(225,151,'y = (x − 2)²',11,VIO,bold=True)
    for i in (1,2,3):
        p.txt(pt(i,0)[0],14,str(i),9.5,MUT)
        if i!=2:
            p.line(pt(i,0),pt(i,1),AXI,.85,(3,3))
    p.txt(90,14,'0',9.5,MUT)
    p.arrow((146,59),(218,59),TEA,1.6)
    p.txt(182,69,'+2',11,TEA,bold=True)
    p.dot(pt(1,1),RUS,4)
    p.dot(pt(3,1),VIO,4)
    p.txt(118,60,'(1, 1)',10.5,RUS)
    p.txt(245,61,'(3, 1)',10.5,VIO)
    p.sep()
    p.note(147,'固定输出值 1',INK,True,12)
    p.note(115,'原图     f(1) = 1² = 1',RUS,True)
    p.note(90,'新图     g(3) = (3 − 2)² = 1',VIO,True)
    p.line((311,73),(480,73),GRI,.9)
    p.note(49,'让括号里的数仍等于 1。',MUT)
    p.note(27,'解 x − 2 = 1，得 x = 3。',TEA,True)


def _circle(p):
    pt=p.axes(145,92,72,72,-1.76,1.77,-1.12,1.17)
    p.path([pt(cos(i*pi/90),sin(i*pi/90)) for i in range(181)], AXI, 1.15)
    p.path([pt(cos(i*pi/90),sin(i*pi/90)) for i in range(-45,46)], VIO, 3)
    r=sqrt(3)/2
    p.line(pt(-r,.5),pt(r,.5),TEA,1.6,(3,2))
    for factor,col,label in [(-1,RUS,'150°'),(1,VIO,'30°')]:
        q=pt(factor*r,.5)
        p.line(pt(0,0),q,col,1.7)
        p.dot(q,col,4)
        p.txt(145+factor*90,126,label,11,col,bold=True)

    p.txt(131,135,'½',11,TEA,bold=True)
    p.txt(136,79,'0',9,MUT)
    p.txt(225,79,'1',9,MUT)
    p.txt(66,79,'−1',9,MUT)
    p.txt(173,166,'90°',9,VIO,'l')
    p.txt(173,12,'−90°',9,VIO,'l')
    p.sep()
    p.note(148,'同一个纵坐标',INK,True,12)
    p.note(121,'sin 150° = sin 30° = ½',TEA,True)
    p.line((311,104),(480,104),GRI,.9)
    p.note(81,'紫色半圆给出主值范围',VIO,True)
    p.note(59,'−90° 到 90°，含两个端点。',MUT)
    p.note(28,'arcsin(½) = 30°',VIO,True,13)


def _limits(p):
    p.sep(250)
    for center, fname in ((125,'sin x / x（弧度制）'),(375,'|x| / x')):
        p.txt(center,157,fname,12,INK,bold=True)
        pt=p.axes(center,83,30,36,-3.6,3.55,-1.35,1.55)
        for direction,col in [(-1,VIO),(1,RUS)]:
            v=1 if center==125 else direction
            if center==125:
                p.fn(pt,3.1*direction,.001*direction,lambda x:sin(x)/x,col,2.3)
            else:
                p.line(pt(0,v),pt(3.1*direction,v),col,2.3)
            p.arrow(pt(direction*2.5,-.28),pt(direction*.38,-.28),col,1.1,5)
            p.dot(pt(0,v),col if center==375 else TEA,3.8,True)
        p.txt(center-11,104,'1',9.5,MUT)
        if center==375:
            p.txt(center+14,44,'−1',9.5,MUT)
        p.txt(center,13,'两侧都趋近 1' if center==125 else '左侧趋近 −1，右侧趋近 1',11,TEA if center==125 else INK,bold=True)


def _slope(p):
    pt=p.axes(36,26,94,31,-.19,2.55,-.27,4.73)
    p.path([pt(1,1),pt(2,1),pt(2,4)],None,fill=RP)
    p.path([pt(1,1),pt(2,1),pt(2,4)],RUS,1.15,(4,3))
    p.fn(pt,.5,2.37,lambda u:2*u-1,TEA,1.8,(5,2))
    p.fn(pt,.67,2.14,lambda u:3*u-2,RUS,1.7)
    p.fn(pt,0,2.12,lambda u:u*u,VIO,2.2)
    for i in (1,2):
        p.line(pt(i,0),pt(i,1),AXI,.8,(2,2))
        p.txt(pt(i,0)[0],12,str(i),9.5,MUT)
    p.dot(pt(1,1),VIO,4)
    p.dot(pt(2,4),RUS,4)
    p.txt(97,64,'P (1, 1)',10.5,VIO,bold=True)
    p.txt(187,151,'Q (2, 4)',10.5,RUS,bold=True)
    p.txt(178,43,'Δx = 1',10,RUS)
    p.txt(246,101,'Δy = 3',10,RUS)
    p.txt(247,120,'切线',10,TEA,'l',True)
    p.txt(79,141,'y = x²',12,VIO,bold=True)
    p.sep()
    p.note(148,'割线的斜率',RUS,True,12)
    p.note(123,'h = 1 时，3 / 1 = 3。',INK)
    p.note(101,'h = 0.05 时，斜率为 2.05。',INK)
    p.line((311,84),(480,84),GRI,.9)
    p.note(60,'一般地，Δy / Δx = 2 + h。',MUT)
    p.note(33,'h 趋近 0，切线斜率为 2。',TEA,True)


def _sums(p):
    p.sep(250,41,130)
    for shift,name,total in [(0,'左端取高','1.75'),(250,'右端取高','3.75')]:
        p.txt(122+shift,158,f'{name}     {total}',11.3,INK,bold=True)
        pt=lambda u,v: (shift+44+80*u,53+23*v)
        for i in range(4):
            x=i*.5; at=x+(.5 if shift else 0)
            h=at*at
            p.path([pt(x,0),pt(x,h),pt(x+.5,h),pt(x+.5,0)],RUS,1,fill=RP)
        p.axes(shift+44,53,80,23,-.25,2.31,-.18,4.32)
        p.fn(pt,0,2,lambda z:z*z)
        for i in range(4):
            at=.5*(i+(1 if shift else 0))
            p.dot(pt(at,at*at),RUS,3.1)
        for i in (0,1,2):
            p.txt(shift+44+80*i,39,str(i),9.5,MUT)
        p.txt(shift+91,118,'y = x²',10.5,VIO,bold=True)
    p.txt(250,12,'每个矩形宽 0.5     ·     在 [0, 2] 上，1.75 < 8/3 < 3.75',11.4,TEA,bold=True)


def _taylor(p):
    pt=p.axes(42,28,102,76,-.21,2.29,-.15,1.91)
    p.fn(pt,0,1.78,lambda u:u,RUS,1.8)
    p.fn(pt,0,2.12,lambda u:u-u**3/6,TEA,2,(3,3))
    p.fn(pt,0,2.12,sin,VIO,2)
    p.line(pt(1,0),pt(1,1),AXI,1,(3,2))
    p.dot(pt(1,1),RUS)
    p.dot(pt(1,sin(1)),VIO)
    p.txt(33,15,'0',9,MUT)
    p.txt(144,15,'1',9,MUT)
    p.txt(246,156,'一阶',10.6,RUS,bold=True)
    p.txt(242,111,'sin x',10.6,VIO,bold=True)
    p.txt(254,50,'三阶',10.6,TEA,bold=True)
    p.sep()
    p.note(151,'检验点 x = 1（弧度）',INK,True,12)
    p.note(124,'sin 1 ≈ 0.84147',VIO,True)
    p.line((311,110),(480,110),GRI,.9)
    p.note(90,'一阶   x = 1',RUS,True)
    p.note(70,'绝对误差约 0.15853',MUT)
    p.note(43,'三阶   x − x³ / 6 ≈ 0.83333',TEA,True)
    p.note(23,'绝对误差约 0.00814',MUT)


def _logistic(p):
    pt=p.axes(151,29,32,123,-3.85,3.85,-.06,1.16,labels=False)
    p.line(pt(-3.6,.5),pt(3.5,.5),AXI,.9,(3,3))
    p.line(pt(-3.6,1),pt(3.5,1),GRI,.95,(3,3))
    p.txt(29,87,'50%',9.4,MUT,'r')
    p.txt(34,149,'100%',9.4,MUT,'r')
    p.txt(55,14,'−3',9.4,MUT)
    p.txt(151,14,'0',9.4,MUT)
    p.txt(270,14,'刺激 x',9.4,MUT,'r')
    p.txt(162,162,'反应概率',9.5,MUT,'l')
    for k,col in [(1,VIO),(2,RUS)]:
        p.fn(pt,-3.65,3.65,lambda u:1/(1+exp(-k*u)),col,2.3)
    p.dot(pt(0,.5),TEA,4)
    p.txt(109,124,'(0, 50%)',10,TEA,bold=True)
    p.line((124,119),(147,95),TEA,1)
    p.txt(239,160,'k = 2',10,RUS,bold=True)
    p.txt(235,123,'k = 1',10,VIO,bold=True)
    p.sep()
    p.note(147,'把阈值固定在 0',INK,True,12)
    p.note(122,'p(x) = 1 / (1 + exp(−kx))',INK)
    p.line((311,105),(480,105),GRI,.9)
    p.note(83,'在阈值处，斜率等于 k / 4。',MUT)
    p.note(56,'k = 1     斜率 0.25',VIO,True)
    p.note(32,'k = 2     斜率 0.50',RUS,True)


def _det(p):
    p.sep(250,42,130)
    for offset in (0,250):
        p.txt(offset+125,156,'原矩阵   det = 7' if not offset else '交换两列   det = −7',11.5,INK,bold=True)
        pt=p.axes(85+offset,71,24,24,-2.27,5.5,-1.52,3.28,False)
        a,b=pt(2,-1),pt(1,3)
        p.path([pt(0,0),a,pt(3,2),b],AXI,1.1,(3,3),VP)
        p.path([pt(0,0),pt(1,0),pt(1,1),pt(0,1)],TEA,.95,fill=TP)
        p.txt(97+offset,79,'1',9.5,TEA,bold=True)
        p.txt(134+offset,88,'7',12,VIO,bold=True)
        for i,(to,label) in enumerate([(a,'(2, −1)'),(b,'(1, 3)')]):
            first=(i==int(bool(offset)))
            col=VIO if first else RUS
            p.arrow(pt(0,0),to,col,2.4,8)
            prefix='第一列' if first else '第二列'
            if not i:
                p.txt(to[0]+7,to[1]-3,prefix+' '+label,10,col,'l',True)
            else:
                p.txt(to[0]+10,to[1]+1,prefix+' '+label,10,col,'l',True)
    p.txt(250,13,'青色方格面积为 1     ·     平行四边形面积 = |det| = 7',11.3,TEA,bold=True)


def _matmul(p):
    A=[[1,2],[0,1]]
    B=[[2,0],[1,3]]
    AB=[[4,6],[1,3]]
    BA=[[2,4],[1,3]]
    def mat(x,y,array,mode):
        step=23
        for i,row in enumerate(array):
            for j,num in enumerate(row):
                tone,shade=(VIO,VP) if mode==0 and i==0 else (RUS,RP) if mode==1 and j==0 else (TEA,TP) if mode==2 and i==0 and j==0 else (INK,None)
                xx,yy=x+j*step,y-i*step
                if shade:
                    p.box(xx-10,yy-6,20,20,shade,3)
                p.txt(xx,yy,str(num),11.8,tone,bold=bool(shade))
        for side,xx in [(1,x-14),(-1,x+step+14)]:
            p.path([(xx+side*4,y+16),(xx,y+16),(xx,y-step-8),(xx+side*4,y-step-8)],INK,1)
    for row,arrays in enumerate(((A,B,AB),(B,A,BA))):
        y=144-row*84
        p.txt(17,y-10,'AB' if not row else 'BA',12,INK,'l',True)
        for j,a in enumerate(arrays):
            mat(76+j*91,y,a,j)
        p.txt(134,y-11,'×',14,MUT)
        p.txt(225,y-11,'=',14,MUT)
        p.note(y+4,'第一行 × 第一列',MUT,False,10.8,328)
        p.note(y-19,'1 × 2 + 2 × 1 = 4' if not row else '2 × 1 + 0 × 0 = 2',TEA,True,12.5,328)
    p.line((16,92),(482,92),GRI,1)


def _systems(p):
    p.sep(167);p.sep(333)
    for i,(head,eq,caption) in enumerate([('唯一解','x − y = 0','交点 (1, 1)'),('无穷多解','2x + 2y = 4','消去后得 0 = 0'),('无解','2x + 2y = 5','消去后得 0 = 1')]):
        center=83+167*i
        p.txt(center,160,head,11.6,INK,bold=True)
        pt=p.axes(center-39,68,28,28,-.82,3.34,-.62,2.92)
        p.fn(pt,-.44,2.44,lambda t:2-t,VIO,2.35)
        if i==0:
            p.fn(pt,-.4,1.98,lambda t:t,RUS,2)
            p.dot(pt(1,1),TEA,4)
        elif i==1:
            p.fn(pt,-.44,2.44,lambda t:2-t,RUS,2.35,(5,5))
        else:
            p.fn(pt,-.22,2.94,lambda t:2.5-t,RUS,2)
        p.txt(center-4,131,'x + y = 2',9.6,VIO,'l',True)
        p.txt(center,35,eq,10.4,RUS,bold=True)
        p.txt(center,13,caption,10.6,TEA,bold=True)


def _vectors(p):
    p.sep(250)
    for i in range(2):
        x=107+250*i
        p.txt(x+18,158,'独立方向' if not i else '共线方向',11.5,INK,bold=True)
        pt=p.axes(x,53,36,36,-2.34,3.3,-.31,2.69)
        target=pt(1,2)
        if not i:
            p.arrow(pt(0,0),pt(-1,0),VIO,2.1,7)
            p.arrow(pt(-1,0),target,RUS,2.1,7)
            p.arrow(pt(0,0),target,TEA,1.35,6.5,(4,3))
            p.txt(x-17,37,'−u',10.5,VIO,bold=True)
            p.txt(x-23,99,'2v',10.5,RUS,bold=True)
            p.txt(x+18,14,'u = (1, 0)     v = (1, 1)',10.5,INK)
        else:
            p.line(pt(-2.2,0),pt(2.96,0),VIO,1.8,(4,3))
            p.arrow(pt(0,0),pt(2,0),RUS,2.1,7)
            p.arrow(pt(0,0),pt(1,0),VIO,2.1,7)
            p.line(pt(1,0),target,TEA,1.2,(3,2))
            p.txt(x+36,37,'u',10.5,VIO,bold=True)
            p.txt(x+72,37,'v',10.5,RUS,bold=True)
            p.txt(x+45,88,'差 2',10.5,TEA,'l')
            p.txt(x+18,14,'u = (1, 0)     v = (2, 0)',10.5,INK)
        p.dot(target,TEA,4)
        p.txt(target[0]+8,target[1]-3,'(1, 2)',10.4,TEA,'l',True)


def _ellipse(p):
    pt=p.axes(145,92,46,46,-2.72,2.73,-1.78,1.8)
    def uv(u,v):
        return pt((u-v)/sqrt(2),(u+v)/sqrt(2))
    ellipse=[uv(cos(t*pi/90),sqrt(3)*sin(t*pi/90)) for t in range(181)]
    p.path(ellipse,VIO,1.8,fill=VP)
    p.line(pt(-1.39,0),pt(1.38,0),AXI,.8)
    p.line(pt(0,-1.39),pt(0,1.39),AXI,.8)
    p.line(uv(-1.68,0),uv(1.68,0),RUS,1,(3,3))
    p.line(uv(0,-2.16),uv(0,2.16),TEA,1,(3,3))
    p.arrow(pt(0,0),uv(1,0),RUS,2.1,8)
    p.arrow(pt(0,0),uv(0,sqrt(3)),TEA,2.1,8)
    p.txt(191,120,'u 轴',10.4,RUS,'l',True)
    p.txt(74,138,'v 轴',10.4,TEA,'r',True)
    p.txt(44,30,'q = 3',11,VIO,bold=True)
    p.sep()
    p.note(148,'q = 2x² + 2xy + 2y²',INK,True,12)
    p.note(119,'坐标轴逆时针转 45° 后',MUT)
    p.note(95,'q = 3u² + v²',VIO,True,12.7)
    p.line((311,78),(480,78),GRI,.9)
    p.note(55,'u 轴    特征值 3，半轴长 1',RUS,True,11)
    p.note(30,'v 轴    特征值 1，半轴长 √3',TEA,True,11)


def _projection(p):
    p.txt(110,159,'输入平面',11.6,INK,bold=True)
    p.txt(391,159,'输出平面',11.6,INK,bold=True)
    pt=p.axes(84,76,33,33,-1.8,3.3,-1.5,2.26)
    qt=p.axes(358,76,33,33,-1.8,3.3,-1.5,2.26)
    p.line(pt(0,-1.4),pt(0,2),RUS,2.25)
    p.line(qt(-1.75,0),qt(3.1,0),TEA,2.25)
    p.line(pt(1,-1.34),pt(1,2.12),VIO,1.2,(3,3))
    for k in (2,-1):
        p.dot(pt(1,k),VIO,4)
        p.txt(125,pt(1,k)[1]-4,'(1, 2)' if k==2 else '(1, −1)',10.5,VIO,'l',True)
    p.arrow((205,87),(285,87),INK,1.5,7)
    p.txt(245,101,'投影 T',11.2,INK,bold=True)
    p.txt(245,64,'(x, y) → (x, 0)',10.5,MUT)
    p.dot(qt(1,0),TEA,4.4)
    p.txt(391,92,'(1, 0)',10.5,TEA,bold=True)
    p.txt(110,11,'核为整个纵轴',10.7,RUS,bold=True)
    p.txt(391,11,'像为整个横轴',10.7,TEA,bold=True)


_PANELS=(_translate,_circle,_limits,_slope,_sums,_taylor,_logistic,
         _det,_matmul,_systems,_vectors,_ellipse,_projection)


def draw_panel(c,unit,x,y):
    """Draw a self-contained 500 by 184 point visual, with lower left at (x,y)."""
    if unit not in CAPTIONS:
        raise ValueError(unit)
    c.saveState()
    try:
        c.translate(x,y)
        pen=_Pen(c)
        pen.box(0,0,500,184,BG,8)
        _PANELS[unit-1](pen)
    finally:
        c.restoreState()



# Optional keyed responses for the teacher's reading prompts.
ANSWERS = {
    1: '代入 x = 3，括号内得 1，所以新图的高度仍为 1。',
    2: '取 −90° 到 90°，其中与 150° 正弦值相同的角是 30°。',
    3: '左图两侧都趋近 1。右图左右极限分别为 −1 和 1。',
    4: '差商为 2 + h，随 h 趋近 0 而趋近 2。',
    5: 'x² 在区间内递增，每格的左端高度最低，右端高度最高。',
    6: '误差从约 0.15853 变为约 0.00814，减少约 95%。',
    7: 'k = 2 的曲线在阈值处斜率为 0.50，是另一条的两倍。',
    8: '有向面积从 7 变成 −7。几何面积始终为 7。',
    9: 'AB 的左上角为 1 × 2 + 2 × 1 = 4，BA 的为 2 × 1 + 0 × 0 = 2。',
    10: '相交时增加独立条件，重合时重复原条件，平行分离时产生矛盾。',
    11: '左图 −u + 2v = (1, 2)。右图纵分量总为 0，达不到 2。',
    12: '短半轴沿 u 轴，特征值为 3。固定 q 时，系数越大，半轴越短。',
    13: '所有 (0, y) 都映到原点，它们组成纵轴，即 T 的核。',
}
