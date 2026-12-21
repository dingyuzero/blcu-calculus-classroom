from content import units
from panels import draw_panel,CAPTIONS,ANSWERS
from fourier_panel import draw_fourier,QUESTION,ANSWER
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor as col
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from pathlib import Path
import os
from functools import lru_cache
import re,json,shutil
W,H=A4
# Read the same educational content used in the web application.
HERE=Path(__file__).resolve().parent
D=HERE.parents[1]/'dist'
data=(D/'lessons.js').read_text('utf8')
rows=json.loads(data.split('const Lessons = ',1)[1].strip().removesuffix(';'))
unitcount=[sum(row['unit']==k for row in rows) for k in range(1,len(units)+1)]
assert len(rows)==48 and len(units)==14
FOURIER=14
CAPTIONS={**CAPTIONS,FOURIER:QUESTION}
ANSWERS={**ANSWERS,FOURIER:ANSWER}
# Append the new unit to keep the original lab numbers and printed lesson pages intact.
subjects=[(*range(1,8),FOURIER),tuple(range(8,14))]
exam_start=5+len(units)+len(rows)
answer_start=exam_start+2
unitkey_start=answer_start+(len(rows)+2)//3
out=HERE.parents[1]/'release'/'pdf'
out.mkdir(exist_ok=True,parents=True)
url="https://dingyuzero.github.io/blcu-calculus-classroom/#"
ink='#172B47';mut='#465E77';vio='#5742B1';teal='#087B75';rust='#AE4823';line='#D6DFEB';bg='#F0F4F9';white='#FFFFFF'
for alias,file in [('CN','msyh.ttc'),('CB','msyhbd.ttc'),('DV','DejaVuSans.ttf'),('DB','DejaVuSans-Bold.ttf')]:
 fm.registerFont(TTFont(alias,str(Path(os.environ.get('DINGLAB_FONT_DIR','C:/Windows/Fonts'))/file)))
@lru_cache(None)
def font(ch,b):
 for f in (['CB','DB','CN','DV'] if b else ['CN','DV']):
  if ord(ch) in fm.getFont(f).face.charWidths:return f
 raise ValueError(ch)
def runs(s,b):
 result=[]
 for ch in str(s):
  ff=font(ch,b)
  if result and result[-1][0]==ff:result[-1][1]+=ch
  else:result.append([ff,ch])
 return result
def width(s,size,b=False):
 return sum(fm.stringWidth(t,f,size) for f,t in runs(s,b))
def txt(x,y,s,size=11,color=ink,b=False,align='l',mx=None):
 if mx and width(s,size,b)>mx:size*=mx/width(s,size,b)
 assert size>=8,(s,size)
 w=width(s,size,b)
 if align=='r':x-=w
 if align=='c':x-=w/2
 if x<0 or x+w>W or y>H-17:print('bounds',pn,x,y,w,s)
 c.setFillColor(col(color))
 for f,t in runs(s,b):
  c.setFont(f,size)
  c.drawString(x,H-y,t)
  x+=fm.stringWidth(t,f,size)
def wrap(s,w,sz,b=False):
 tokens=re.findall(r"[\[(][−+0-9π.]+,[−+0-9π. ]+[\])]|[a-zA-Z0-9₀-₉⁰²³⁴⁵⁶⁷⁸⁹α-ωθΔΣ]+(?:\.\d+)?|.",s)
 parts=[];s0=''
 for token in tokens:
  if width(s0+token,sz,b)>w and s0:
   if token[0] in '的，。？：、！）》”)]%°,' or s0[-1] in '“（([《':
    if len(s0)>2: s0,t = s0[:-1],s0[-1];token=t+token
   parts.append(s0.rstrip());s0=''
  s0+=token.lstrip() if not s0 else token
 if s0:parts.append(s0.rstrip())
 if len(parts)>1 and len(parts[-1])<4:
  split=parts[-2].rfind('。',0,-4)+1
  if split>len(parts[-2])*.55:
   parts[-1]=parts[-2][split:]+parts[-1];parts[-2]=parts[-2][:split]
 return parts
def para(x,y,s,w=500,sz=11.3,lh=18,color=ink,b=False):
 for a in wrap(s,w,sz,b):
  txt(x,y,a,sz,color,b);y+=lh
 return y
def rect(x,y,w,h,color,rad=0):
 c.setFillColor(col(color));c.roundRect(x,H-y-h,w,h,rad,fill=1,stroke=0)
def rule(x,y,x2,color=line,th=.65,y2=None):
 c.setStrokeColor(col(color));c.setLineWidth(th);c.line(x,H-y,x2,H-(y2 if y2 is not None else y))
def go(x,y,w,h,d):
 r=(x,H-y-h,x+w,H-y)
 if d.startswith("http"):c.linkURL(d,r,relative=0,thickness=0)
 else:c.linkRect('',d,r,relative=0,thickness=0)
def qr(x,y,size,link):
 q=QrCodeWidget(link,barLevel='M',barBorder=4,barWidth=size,barHeight=size)
 d=Drawing(size,size);d.add(q)
 renderPDF.draw(d,c,x,H-y-size)
 go(x,y,size,size,link)
def code(k):return str(k).zfill(2)
def unitpage(k):return 4+k+sum(unitcount[:k-1])
def kname(k):
 for label,keys in zip(('高数','线代'),subjects):
  if k in keys:return label+' '+code(keys.index(k)+1)
def lessonpage(n):return 4+n+rows[n-1]['unit']
def answerpage(n):return answer_start+(n-1)//3
def unitkey(k):return unitkey_start+(k-1)//5
def scorepage(i):return (answer_start if teacher else unitkey(len(units))+1)+i
def start(ref,label,sub='',level=0,front=False):
 global pn
 pn+=1
 c.bookmarkPage(ref)
 c.addOutlineEntry(label,ref,level=level,closed=True)
 if front:return
 txt(47,37,'北京语言大学  Ding Lab',10,ink,True)
 txt(548,37,role+'    /    '+sub,10,accent,True,'r')
 rule(47,49,548)
 rule(47,793,548)
 txt(47,813,'返回目录  ↗',9.5,accent,True);go(45,797,68,19,"toc")
 txt(297,813,'高等数学与线性代数    /    交互课堂',9.2,mut,False,'c')
 txt(548,814,code(pn),11,ink,True,'r')
def end():c.showPage()
def section(y,label,tag=''):
 rect(47,y-11,3,13,accent,1)
 txt(57,y,label,13,accent,True)
 if tag:txt(547,y,tag,10,mut,False,'r')
def tag(x,y,s,w=58):
 rect(x,y-14,w,20,tint,4);txt(x+w/2,y,s,9.5,accent,True,'c')
def cover():
 start('front',role,front=True)
 rect(0,0,W,H,'#F6F8FC')
 rect(46,52,40,5,accent)
 txt(46,91,'北京语言大学  Ding Lab',14,ink,True)
 txt(548,90,'TEACHING PLANS' if teacher else 'STUDY WORKBOOK',10,accent,True,'r')
 txt(44,175,'高等数学与线性代数',37,ink,True)
 txt(44,236,role,34,accent,True)
 txt(46,280,'怎样把一幅图变成全班能讨论的问题？' if teacher else '先作一个判断，再用图和算式验证它。',15,mut)
 # two examples share one coordinate system
 rect(45,322,505,284,white,18)
 X=225;Y=529
 for i in range(-3,6):rule(X+54*i,346,X+54*i,'#E0E7F1',.5,580)
 for i in range(-1,4):rule(66,Y-48*i,527,'#E0E7F1',.5)
 rule(65,Y,530,'#8FA2B6',1);rule(X,346,X,'#8FA2B6',1,580)
 def pt(a,b):return X+54*a,Y-48*b
 pts=[pt(0,0),pt(2,1),pt(3,3),pt(1,2)]
 p=c.beginPath();p.moveTo(X,H-Y)
 for x,y in pts[1:]:p.lineTo(x,H-y)
 p.close();c.setFillColor(col('#D0ECE7'));c.setStrokeColor(col(teal));c.setLineWidth(2);c.drawPath(p,fill=1,stroke=1)
 p=c.beginPath()
 for j in range(221):
  a=-2.9+j*.038
  x,y=pt(a,0.136*(a-1.6)**2-.5)
  (p.lineTo if j else p.moveTo)(x,H-y)
 c.setStrokeColor(col(vio));c.setLineWidth(2.8);c.drawPath(p)
 x,y=pt(-1.4,.724)
 rule(*pt(-2.7,1.785),*([pt(.45,-.785)[0],rust,1.8,pt(.45,-.785)[1]]))
 for x,y in [(x,y)]+pts[1:]:
  c.setFillColor(col(ink));c.circle(x,H-y,3.5,fill=1,stroke=0)
 txt(72,385,'曲线与切线',11,vio,True)
 txt(404,383,'矩阵与面积',11,teal,True)
 txt(72,646,'14 个单元     /     48 个实验     /     2 套综合任务',13,ink,True)
 rule(46,674,548)
 txt(47,711,'打开学习路线  ↗',13,accent,True);go(44,690,155,30,url+'study')
 txt(47,736,url+'study',10,mut);go(46,718,362,24,url+'study')
 txt(47,783,'交互课堂   2.7      ·      '+('教学设计与课堂评价' if teacher else '读图、演算与自我检查'),10,mut)
 qr(459,685,92,url+'study')
 end()
def toc():
 start('toc','目录与课号','课程导航')
 txt(47,93,'目录与课号',25,ink,True)
 txt(47,121,'点击单元名进入读图页。每课右上角的二维码与标题都可打开对应实验。',11.4,mut)
 for j,(left,right,dest) in enumerate([('使用方法','03','guide'),('排课建议' if teacher else '符号速查','04','prep')]):
  xx=47+255*j;rect(xx,143,245,40,tint,7);txt(xx+13,168,left,12,accent,True);txt(xx+226,168,right,11,accent,True,'r');go(xx,143,245,40,dest)
 for i,xx in enumerate((47,305)):
  txt(xx,222,('高等数学','线性代数')[i],16,ink,True)
  txt(xx+241,222,str(sum(unitcount[k-1] for k in subjects[i]))+' 课',11,mut,False,'r')
  for j,k in enumerate(subjects[i]):
   yy=248+j*46
   rule(xx,yy-9,xx+241)
   txt(xx,yy+9,units[k-1][0],12.3,ink,True)
   first=sum(unitcount[:k-1])+1
   txt(xx,yy+29,'实验 '+code(first)+' — '+code(first+unitcount[k-1]-1),9.9,mut)
   txt(xx+241,yy+16,code(unitpage(k)),12,accent,True,'r')
   go(xx,yy-7,241,44,'u'+str(k))
 section(636,'综合任务与核对')
 pairs=[('高数综合任务',exam_start,'x0'),('线代综合任务',exam_start+1,'x1')]
 if not teacher:pairs.extend([('48 课参考解答',answer_start,'a1'),('单元读图与练习解答',unitkey_start,'ua1')])
 pairs+=[('高数综合任务评分',scorepage(0),'xa0'),('线代综合任务评分',scorepage(1),'xa1')]
 for i,(s,n,link) in enumerate(pairs):
  x=47+(i%2)*258;y=668+i//2*36
  txt(x,y,s,11.5);txt(x+241,y,code(n),11,accent,True,'r')
  rule(x,y+10,x+241);go(x,y-16,241,25,link)
 end()

def guide():
 start("guide","使用方法","使用方法")
 txt(47,93,"怎样组织一堂实验课" if teacher else "怎样学完一个实验",23,ink,True)
 para(47,126,"高数从函数、三角和微积分讲到泰勒展开、心理学应用与傅里叶变换。线代按同济《工程数学·线性代数》六章编排。学完积分后即可选学第 46–48 课。",500,11.5,19,mut)
 blocks=[
  ("课前准备","打开“学习路线与讲义”，用课号定位。先点“保存设置”留一份自己的参数，再点“重置实验”回到例题。投影可开启右上方“课堂演示”。"),
  ("0–5 分钟   收集预测","点“先预测”中的“投影提问”，只展示问题与选项。让每个人先写选项和理由，统计分歧最大的一对选项。全班表态后点“显示解析”。"),
  ("5–20 分钟   让变化可见","展开“做实验”。一人操作、一人记数、一人解释。先点“留图对照”，只换一个条件，再点“对照两图”。请记录员圈出数据中变与不变的部分。"),
  ("20–35 分钟   完成推导与追问","按每课板书写出关键式，请学生把图上两个读数代入。让同伴解释为什么成立，换一个条件判断结论是否仍成立。若解释卡住，按“易错点”重做一步。"),
  ("35–45 分钟   独立作答","打开“换题自检”。先收集纸上解答，再点“核对答案”。每题按结论、依据、条件各记 1 分。0–1 分回到实验重做，2 分补缺，3 分向同伴讲解。"),
  ("下课之后","把两图中的关键数值和推导作为课堂记录。用“导出 SVG”留图，展开“查看数值表”下载 CSV。网页练习进度存在各自的浏览器，课堂评价用学生交回的解答。")
 ] if teacher else [
  ("准备   2 分钟","点击课名，或用手机扫描二维码。页面保留上次实验的输入，跟例题对不上时点“重置实验”。线代矩阵可逐格填，分数写成 1/2，也可用“文本”粘贴。"),
  ("先预测   3 分钟","先读本课问题，遮住下面的算例。把 A、B 或 C 圈起来，在旁边写一句理由。打开网页“先预测”并选答案，读反馈，找出自己忽略的条件。"),
  ("做实验   8 分钟","在“做实验”中按三步操作。参数改动前点“留图对照”，改完点“对照两图”。把两次读数写在纸上，说明哪个量变了、另一个量为什么保持或改变。"),
  ("读懂算式   5 分钟","找到例题公式中和图形对应的符号，自己代入一次。关掉答案，向同伴解释每一步。能指出一条线、一个点或一个矩阵元素怎样产生，就有了可检查的证据。"),
  ("换题自检   7 分钟","把新题做在本页留白处或网页输入框。点“核对答案”，分别检查结果、计算依据和适用条件。缺一项就加入复习。能独立重做后，点“我能独立解释”。"),
  ("隔天重做","从“学习路线与讲义”筛选“待复习”。用空白纸重做，仍不会时回到本单元读图页。浏览器只在本机保存记录，换设备时请带上纸质笔记。")
 ]
 y=200
 for i,(title,body) in enumerate(blocks):
  tag(47,y,code(i+1),34);txt(94,y,title,13,accent,True)
  y=para(94,y+23,body,451,11.2,17.7)+26
 assert y<776,y
 rect(47,731,500,48,tint,7)
 para(60,750,"离线课堂可打开单文件 HTML，从“学习路线与讲义”导出两册 PDF。纸上二维码连接公开网站，断网时在离线版按课号查找同一实验。",470,10,15,accent)
 end()
def prep():
 start('prep','排课建议' if teacher else '符号速查','备课' if teacher else '学习工具')
 if teacher:
  txt(47,93,"把 48 课放进课表",23,ink,True)
  para(47,126,"每个实验可作一节 45 分钟课的主线，也可选取 15 分钟的操作嵌入讲授。下表按每周 3 课、共 16 周编排。两套综合任务可分别用于高数与线代的课后复习。",500,11.4,18,mut)
  week=["由同一个点解释平移和坐标交换。","从一个角复原六个函数，说明何时无定义。","区分恒等式的前提与反函数的主值范围。","把三角切线接到极限，用误差带表述逼近。","区分数列收敛、函数单调与局部斜率。","把切线截距、矩形和与新增面积连起来。","报告近似算法、检验位置和误差界。","用几何级数谈范围，用指数曲线谈速率。","从阈值处的斜率过渡到方向与符号。","让学生指出每一个结果来自哪一行、哪一列。","用逆变换还原输入，用消元找主元。","从解的数量追到列之间的线性关系。","用基和正交方向表示同一向量，再找特征方向。","判断能否对角化，用两种方法消交叉项。","用换基、投影和求导说明坐标与算子的差别。"]
  week.append("从波形读频谱，用投影解释谱峰，再选频重建波形。")
  rect(47,180,500,31,accent,4)
  for x,t in zip((60,114,192),('周次','实验号','本周交回的解释')):txt(x,200,t,11,white,True)
  for i,t in enumerate(week):
   y=232+27*i
   txt(60,y,code(i+1),10.5,mut,True)
   txt(114,y,code(i*3+1)+'–'+code(i*3+3),11,accent,True)
   go(111,y-15,55,20,'e'+str(i*3+1))
   txt(192,y,t,10.8,ink,False,mx=351);rule(47,y+9,547)
  section(685,"缩短课时的两条示例路线")
  para(47,711,'高数可选 01、04、11、14、17、18、20、25，以“局部变化与整体累积”为主线。线代可选 26、29、30、33、34、35、39、44，以“矩阵怎样作用在向量上”为主线。两条路线均可用 46–48 串联三角函数、积分与正交投影。',500,11.1,18)
 else:
  txt(47,93,"遇到符号，先读出它的意思",22,ink,True)
  y=135
  terms=[('f(a) 与 f⁻¹(a)','前者把 a 当输入，后者问哪个输入会得到 a。反函数要先确定定义域。'),
   ('sin² x 与 arcsin x','前者把正弦值平方，后者从正弦值找主值角。180° 对应 π 弧度。'),
   ('lim 与 ε、δ','lim 表示趋近的结果。ε 限定输出误差，δ 限定输入到目标点的距离。'),
   ('Δx、Δy 与 f′(x)','Δ 记录变化量。两点间 Δy/Δx 为割线斜率，间距趋于零时考察它的极限。'),
   ('∫[a,b] f(x) dx','本册用方括号标出积分下限和上限。把每一小段的有向贡献相加。'),
   ('Tₙ 与 Rₙ','Tₙ 是到 n 阶的近似多项式，Rₙ 是原值减近似值。误差大小看 |Rₙ|。'),
   ('exp(x) 与 Σ','exp(x) 表示 e 的 x 次方。Σ 表示按给定的索引范围逐项相加。'),
   ('A、Aᵀ 与 A⁻¹','A 是矩阵，Aᵀ 交换行列。可逆方阵才有 A⁻¹，它能把变换还原。'),
   ('det A 与 rank(A)','行列式是方阵的数值。秩是独立列的个数，也等于独立行的个数。'),
   ('Ax=b 与 [A|b]','Ax 是 A 各列按 x 的分量加权的和。把 b 放在 A 右侧可逐行消元。'),
   ('span 与 ker','span 是所给向量的全部线性组合。ker 是被线性变换送到零的输入集合。'),
   ('Av=λv','非零向量 v 经矩阵作用后只乘上一个数 λ。若 λ=0，输出就是零。')]
  terms.append(('Hz 与 Δf','1 Hz 表示每秒振动一次。观察 T 秒，离散傅里叶变换的频率间隔为 Δf=1/T。'))
  for a,b in terms:
   txt(47,y,a,11.5,accent,True);para(182,y,b,363,10.8,16.5)
   rule(47,y+27,547);y+=43
  para(47,717,"网站输入举例　平方写 x^2，正弦写 sin(x)，常用对数写 log10(x)。纸上看到 ^ 时，把它后面的括号内容作为指数。矩阵中的 (1,2) 若作坐标或列向量，按题意竖排读。",500,11.3,18,mut)
 end()

def unit(k):
 title,req,concept,teach,question,sol=units[k-1]
 start("u"+str(k),kname(k)+"  "+title,"单元导读")
 assert unitpage(k)==pn
 txt(47,86,kname(k),13,accent,True)
 txt(47,121,title,23,ink,True)
 txt(548,118,f'{unitcount[k-1]} 个实验',11,mut,True,'r')
 para(47,148,'先备知识    '+req,500,10.7,16,mut)
 if k==FOURIER:draw_fourier(c,47,H-362)
 else:draw_panel(c,k,47,H-362)
 txt(47,385,CAPTIONS[k],11.6,accent,True,mx=500)
 if teacher:txt(47,407,'读图要点    '+ANSWERS[k],10.2,mut,mx=500)
 else:rule(47,413,547)
 y=443
 y=para(47,y,concept,500,11.5,18.5)+10
 if teacher:y=para(47,y,teach,500,10.7,16,mut)+7
 section(y+4,'本单元实验','点击标题翻至课页')
 idx=sum(unitcount[:k-1])
 y+=13
 for n in range(idx+1,idx+unitcount[k-1]+1,2):
  for j in range(2):
   if n+j>idx+unitcount[k-1]:continue
   x=47+255*j
   rect(x,y,246,27,tint,4)
   txt(x+8,y+18,code(n+j),10,accent,True)
   txt(x+33,y+18,rows[n+j-1]['title'],10.8,ink,True,mx=170)
   txt(x+236,y+18,'P. '+str(lessonpage(n+j)),9.5,mut,False,'r')
   go(x,y,246,27,'e'+str(n+j))
  y+=32
 y=max(634,y+20)
 section(y,"单元迁移题", "收齐解答后讲评" if teacher else '读图与练习解答    P. '+str(unitkey(k))+'  ↗')
 if not teacher:go(376,y-16,171,20,'ua'+str(k))
 y=para(47,y+23,question,500,11.3,17.5)
 if teacher:y=para(47,y+5,'参考    '+sol,500,10.8,17,teal)
 else:
  while y<769:
   rule(47,y+6,547);y+=26
 if y>797:print('unit-over',pn,y)
 end()
def lesson(n,row):
 k=row['unit'];link=url+row['route']
 start('e'+str(n),code(n)+'  '+row['title'],kname(k)+'    /    '+units[k-1][0],1)
 assert lessonpage(n)==pn
 txt(47,79,"实验 "+code(n)+"     /     "+("45 分钟" if teacher else "自主练习"),11.2,accent,True)
 txt(47,114,row['title'],22,ink,True,mx=389)
 txt(47,137,"点击进入实验  ↗     #"+row["route"],10.1,accent)
 go(46,87,394,56,link);qr(462,57,88,link)
 rect(47,151,500,50,tint,6)
 txt(59,181,'目标',11,accent,True)
 goal=wrap(row['goal'],433,11.3)
 para(104,181 if len(goal)==1 else 173,row['goal'],433,11.3,17)
 # Aim for equal usable line spacing even if one question requires more steps.
 def layout(sz,paint):
  def P(s,x=47,w=500,color=ink,b=False,size=None):
   nonlocal y
   z=size or sz
   if paint:y=para(x,y,s,w,z,z*1.54,color,b)
   else:y+=len(wrap(s,w,z,b))*z*1.54
  def S(title,tagline=''):
   nonlocal y
   if paint:section(y,title,tagline)
   y+=22*sz/11.2
  def gap(v=11):
   nonlocal y
   y+=v*sz/11.2
  y=229
  S("先预测","0 – 5 分钟    /    先投票，后揭晓" if teacher else "圈出一项，写一句理由")
  P(row["prompt"],b=True)
  gap(3)
  choices=["ABC"[i]+"   "+a for i,a in enumerate(row["choices"])]
  if all(width(t,sz)<154 for t in choices):
   if paint:
    for i,a in enumerate(choices):txt(47+167*i,y,a,sz,ink)
   gap(17)
  else:P('      '.join(choices))
  if teacher:
   gap(2);P('选 '+'ABC'[row['correct']]+'    '+row['why'][row['correct']],color=teal)
  else:
   gap(8)
   if paint:rule(47,y,547)
   gap(7)
  gap(12)
  S('操作与观察' if teacher else '按顺序操作','5 – 20 分钟    /    记录操作前后的差异' if teacher else '参数不同可先点“重置实验”')
  for i,t in enumerate(row['steps']):
   if paint:txt(48,y,code(i+1),sz-0.4,accent,True)
   P(t,76,467)
   gap(3)
  if not teacher:
   gap(2)
   if paint:
    for j,l in enumerate(('第一次读数','改变后读数')):
     xx=47+j*255;txt(xx,y,l,10,mut);rule(xx+59,y+1,xx+244)
   gap(18)
  gap(11)
  S('板书推导' if teacher else '算一遍，核对观察','20 – 30 分钟' if teacher else '')
  if k==FOURIER:
   # Keep the complex exponent above the baseline in the printed equation.
   left,exponent,right=re.fullmatch(r"(.+?e)\^\(([^)]+)\)(.*)",row['board']).groups()
   gap(3)
   if paint:
    txt(47,y,left,sz,accent,True)
    x0=47+width(left,sz,True)+1
    txt(x0,y-5,exponent,sz*.78,accent,True)
    txt(x0+width(exponent,sz*.78,True)+2,y,right,sz,accent,True)
   gap(18)
  else:P(row['board'],color=accent,b=True)
  gap(3);P(row["derivation"])
  gap(12)
  if teacher:
   S('追问与纠错','30 – 35 分钟')
   P(row['ask'],b=True);gap(2)
   P('预期回答    '+row['answer'])
   gap(3);P('易错点    '+row['mistake'],color=rust)
  else:
   S('解释给同学听')
   P(row['ask']);gap(11)
   if paint:rule(47,y,547)
   gap(9)
  gap(12)
  S('离堂题' if teacher else '换一道题，独立完成','35 – 45 分钟    /    结果、依据、条件各 1 分' if teacher else '')
  P(row['practice'])
  if teacher:gap(4);P('解答    '+row['solution'],color=teal)
  else:
   if paint:
    yy=y+12
    while yy<=749:rule(47,yy,547);yy+=24
   y+=17
  return y
 sz=11.9
 limit=780 if teacher else 745
 while layout(sz,False)>limit and sz>9.6:sz-=.1
 bottom=layout(sz,True);sizes.append((sz,bottom,n))
 if bottom>limit:print('lesson-over',pn,n,bottom,sz)
 if not teacher:
  txt(47,773,"自检    □ 结果正确      □ 有推导      □ 说清了适用条件",10,mut)
  txt(547,773,"参考解答    P. "+str(answerpage(n))+'  ↗',10.4,accent,True,'r')
  go(395,753,155,26,'a'+str(n))
 end()
def keys():
 for i in range(1,len(rows)+1,3):
  start("a"+str(i),"参考解答  "+code(i)+"–"+code(i+2),"课后核对")
  assert pn==answerpage(i)
  txt(47,90,"参考解答    /    "+code(i)+"–"+code(i+2),20,ink,True)
  for j in range(3):
   n=i+j;r=rows[n-1];y=130+j*222
   if j:c.bookmarkPage('a'+str(n))
   txt(47,y,code(n)+'    '+r['title'],13,accent,True)
   txt(547,y,'回到第 '+str(lessonpage(n))+' 页  ↗',10,mut,False,'r')
   go(45,y-17,504,24,'e'+str(n))
   rule(47,y+10,547)
   yy=y+31
   for name,s in [('预测','选 '+'ABC'[r['correct']]+'。'+r['why'][r['correct']]),('追问',r['answer']),('新题',r['solution']),('易错',r['mistake'].replace('让学生','请').replace('请学生','请').replace('要求补','试着补'))]:
    txt(47,yy,name,10.6,rust if name=='易错' else accent,True)
    yy=para(90,yy,s,457,10.8,16.6)+6
   if yy-y>211:print("over-key",pn,n,yy-y)
  end()
 for a in range(1,len(units)+1,5):
  start('ua'+str(a),'单元核对  '+code(a)+'–'+code(min(a+4,len(units))),'单元练习')
  txt(47,90,'读图与迁移题解答',20,ink,True)
  assert pn==unitkey(a)
  for j,k in enumerate(range(a,min(len(units)+1,a+5))):
   if j:c.bookmarkPage('ua'+str(k))
   y=135+j*(132 if a<11 else 161)
   txt(47,y,kname(k)+'    '+units[k-1][0],13,accent,True)
   txt(547,y,'回到第 '+str(unitpage(k))+' 页  ↗',10,mut,False,'r')
   go(45,y-17,504,24,'u'+str(k))
   rule(47,y+9,547)
   yy=para(47,y+32,"读图    "+ANSWERS[k],500,11,17.5,mut)
   yy=para(47,yy+6,'解题    '+units[k-1][-1],500,11,17.5)
   if yy-y>126:print('over unit key',pn,k,yy-y)
  end()

exams=json.loads((HERE/'exams.json').read_text('utf8'))
def exam(i,answer):
 ex=exams[i];topic=['高数','线代'][i]
 start(('xa' if answer else 'x')+str(i),topic+('综合评分' if answer else '综合任务'),topic+'综合任务')
 assert pn==(scorepage(i) if answer else exam_start+i)
 txt(47,89,ex['name'],21,ink,True)
 txt(547,88,('核对与评分' if answer else '45 分钟    /    20 分'),11,accent,True,'r')
 rect(47,110,500,64,tint,7)
 para(60,134,ex['setup'],474,11.3,18,ink)
 txt(47,199,'每题 5 分。等价推导同样计分，数值近似须注明精度。' if answer else '先独立演算 30 分钟，再用 15 分钟打开对应实验，标出手算与读数的差异。',10.7,mut)
 for j,t in enumerate(ex['tasks']):
  y=235+j*135;idx=next(n for n,r in enumerate(rows,1) if r['route']==t['route'])
  txt(47,y,'任务 '+str(j+1)+'    /    5 分',11.8,accent,True)
  txt(547,y,'实验 '+code(idx)+'    '+rows[idx-1]['title']+'  ↗',10.6,accent,False,'r')
  go(305,y-17,245,22,url+t['route']);rule(47,y+8,547)
  if answer:
   yy=para(47,y+30,t['a'],500,11.2,17.3)
   yy=para(47,yy+5,'评分    '+t['rubric'],500,10.6,16.3,teal)
  else:
   yy=para(47,y+30,t['q'],500,11.3,17.5,b=True)
   yy=para(47,yy+5,'实验核对    '+t['check'],500,10.6,16.3,mut)
   rule(47,y+111,547)
  if yy-y>122:print('exam area',pn,yy-y)
 txt(47,775,('回到题目' if answer else '完成后核对评分')+'    P. '+str((exam_start+i) if answer else scorepage(i))+'  ↗',10.5,accent,True)
 go(45,756,213,24,('x' if answer else 'xa')+str(i))
 end()
def build(t):
 global c,pn,teacher,role,accent,tint,sizes
 teacher=t;pn=0;sizes=[]
 role='教师教案' if t else '学生自学手册';accent=vio if t else teal;tint='#F1EEFA' if t else '#E6F4F1'
 path=out/('高等数学与线性代数-'+role+'.pdf')
 c=Canvas(str(path),pagesize=A4,pageCompression=1,lang='zh-CN')
 c.setTitle('高等数学与线性代数 · '+role)
 c.setAuthor('北京语言大学 Ding Lab')
 c.setSubject('交互课堂 2.7  |  48 个实验与两套综合任务')
 cover();toc();guide();prep()
 for k in range(1,len(units)+1):
  unit(k)
  for n,r in enumerate(rows,1):
   if r['unit']==k:lesson(n,r)
 exam(0,False);exam(1,False)
 if not t:keys()
 exam(0,True);exam(1,True)
 print(role,pn,'min size',min(sizes),'content bottom',min(b for s,b,n in sizes),max(b for s,b,n in sizes))
 c.save()
 shutil.copyfile(path,D/'books'/('teacher.pdf' if teacher else 'student.pdf'))
if __name__=='__main__':
 build(True);build(False)
