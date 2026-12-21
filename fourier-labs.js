"use strict";
const FourierLabs = (() => {
  const violet="#6445b0", aqua="#08796f", amber="#ba5723", ink="#323552", grey="#596579";
  const tau=2*Math.PI;
  const display = (x,n=3) => Math.abs(x)<1e-10 ? "0" : String(+x.toFixed(n));
  const cosine = (f,t,phase=0) => Math.cos(tau*(f*t+phase/360));
  const makeSeries = (count,fn) => Array.from({length:count},(_,i)=>fn(i));
  function install() {
    topics.push({
      id:"fourier",title:"傅里叶变换",en:"FOURIER TRANSFORM",symbol:"∿",
      desc:"把一段波形分解成频率成分，再选出想保留的部分。",
      tags:"频谱 · 投影 · 逆变换",time:"三步实验",hint:"波形里藏着哪些频率？",
    });
    chapterModules.fourier=[
      {id:"main",title:"波形与频谱"},
      {id:"projection",title:"频率与投影",render:projection},
      {id:"rebuild",title:"选频与逆变换",render:rebuild},
    ];
    window.addEventListener("pagehide",stop);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
  }

  // A single SVG keeps both plots together in the comparison dialog and SVG export.
  function chart() {
    const w=Math.max(246,Math.round($("#plot").clientWidth)), small=w<440;
    const l=small?32:42, r=w-(small?15:24), span=r-l;
    const ty=t=>113-31*t, by=v=>389-98*v;
    const tx=t=>l+span*t;
    const pieces=[];
    function text(x,y,t,color=grey,anchor="middle",font=small?11.5:13,bold=false) {
      pieces.push(`<text x="${x}" y="${y}" font-size="${font}" font-weight="${bold?650:400}" fill="${color}" text-anchor="${anchor}">${esc(t)}</text>`);
    }
    function line(x,y,x2,y2,color="#e5e7f1",width=1,dash="") {
      pieces.push(`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash||"none"}"/>`);
    }
    function dot(x,y,c,rad=3,stroke="none"){
      pieces.push(`<circle cx="${x}" cy="${y}" r="${rad}" fill="${c}" stroke="${stroke}" stroke-width="1.6"/>`);
    }
    function path(coords,color,sw=2,dash="") {
      pieces.push(`<polyline points="${coords.map(([x,y])=>x.toFixed(2)+","+y.toFixed(2)).join(" ")}" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${sw}" stroke-dasharray="${dash||"none"}"/>`);
    }
    function title(y,name,summary) {
      text(4,y,name,ink,"start",small?14:16,true);
      text(w-3,y+(small?18:0),summary,grey,"end",small?12:14);
    }
    function timeAxes(name,note,limit=2,from=0,duration=1) {
      title(18,name,note);
      const Y=v=>ty(2*v/limit);
      for(const v of [-limit,-limit/2,0,limit/2,limit]) {
        line(l,Y(v),r,Y(v),v?"#e9eaf3":"#aab1c8");
        text(l-6,Y(v)+4,display(v),grey,"end");
      }
      for(const f of [0,.25,.5,.75,1]){
        line(tx(f),51,tx(f),175,"#e3e6f0",1,"3 4");
        text(tx(f),194,display(from+f*duration));
      }
      return Y;
    }
    function frequencyAxes(name,summary,max,step,limit) {
      title(229,name,summary);
      const X=f=>tx(f/max), Y=v=>by(v*1.16/limit);
      for(const v of [0,limit/2,limit]) {
        line(l,Y(v),r,Y(v),v?"#e6e8ef":"#9faac1");
        text(l-6,Y(v)+4,display(v),grey,"end");
      }
      for(let f=0;f<=max;f+=step) {
        line(X(f),269,X(f),389,"#e3e6f0",1,"3 4");
        text(X(f),409,f);
      }
      return {X,Y};
    }
    function spectrum(bins,keep=null,top=1) {
      const {X,Y}=frequencyAxes("单边振幅谱 · Hz",keep?"点谱线切换保留与去除":"横轴读频率，线高读振幅",16,small?4:2,top);
      bins.filter(b=>b.amp>1e-9).forEach(b=>{
        const x=X(b.f), y=Y(b.amp), on=!keep||keep(b);
        const color=on?(b.f===3?aqua:b.f===8?amber:violet):"#9198ab";
        line(x,Y(0),x,y,color,on?4:2,on?null:"4 4");
        dot(x,y,on?color:"white",4.4,color);
        // Place adjacent labels on opposite sides of their stems.
        const close=bins.some(q=>q.f!==b.f && q.amp>1e-9 && Math.abs(q.f-b.f)<3);
        const anchor=close?(b.f===3?"end":"start"):b.f>=13?"end":"middle";
        text(x,y-11,display(b.f)+" Hz",color,anchor,small?12:14,true);
        if(keep)pieces.push(`<rect data-freq="${b.f}" x="${x-20}" y="${y-23}" width="40" height="${412-y}" fill="transparent" style="cursor:pointer"><title>${on?"去掉":"保留"} ${b.f} Hz</title></rect>`);
      });
    }
    function draw(description) {
      $("#plot").innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 421" width="${w}" height="421" role="img" aria-label="${esc(description)}" font-family="Segoe UI, Microsoft YaHei, sans-serif"><title>${esc(description)}</title>${pieces.join("")}</svg>`;
    }
    return {pieces,tx,timeAxes,frequencyAxes,path,dot,line,spectrum,draw,small};
  }

  // A short, transposed sonification uses the measured coefficients and their phases.
  let audio=null, playing=null, generation=0;
  function stop() {
    generation++;
    if(playing) {
      const old=playing;
      playing=null;
      old.node.stop();
      old.button.textContent=old.label;
      old.button.setAttribute("aria-pressed","false");
    }
  }
  function listen(button,getBins) {
    button.onclick=async()=>{
      const wasOn=playing?.button===button;
      stop();
      if(wasOn)return;
      const bins=getBins().filter(b=>b.amp>1e-9);
      if(!bins.length){toast("没有保留的声音分量，当前为静音。");return;}
      const id=generation;
      try {
        audio ||= new AudioContext();
        await audio.resume();
        if(generation!==id)return;
        const n=Math.round(audio.sampleRate*1.6);
        const buffer=audio.createBuffer(1,n,audio.sampleRate), samples=buffer.getChannelData(0);
        for(let i=0;i<n;i++){
          const envelope=Math.min(1,i/1000,(n-i-1)/1000);
          let point=0;
          for(const b of bins)point+=b.amp*cosine(b.f*55,i/audio.sampleRate,b.phase);
          samples[i]=point*.1*envelope;
        }
        const node=audio.createBufferSource();
        node.buffer=buffer;node.connect(audio.destination);
        const label=button.textContent;
        playing={node,button,label};
        node.onended=()=>{
          node.disconnect();
          if(playing?.node===node){
            playing=null;
            button.textContent=label;
            button.setAttribute("aria-pressed","false");
          }
        };
        node.start();button.textContent="停止试听";button.setAttribute("aria-pressed","true");
      } catch {toast("当前浏览器无法播放试听音。");}
    };
  }
  function player(second=false){
    return `<div class="ft-player"><div><button class="button" id="ft-listen" aria-pressed="false">${second?"试听原波":"试听合成波"}</button>${second?'<button class="button" id="ft-after" aria-pressed="false">试听重建波</button>':""}</div><p>试听时把频率放大 55 倍，3 Hz 对应 165 Hz。图上仍用原频率。</p></div>`;
  }
  function setup(fields,config,legend,help){
    scaffold("fourier",fields,legend,[],config.question,"");
    LessonGuide.install(config);
    $("#main").classList.add("ft-active");
    $("#plot").className="ft-plot";
    $("#view-reset").hidden=true;
    $(".source-note").textContent="傅里叶变换 · 北京语言大学 Ding Lab";
    $(".formula-band").insertAdjacentHTML("afterend",`<details class="ft-help"><summary>${help[0]}</summary>${help.slice(1).map(t=>"<p>"+esc(t)+"</p>").join("")}</details>`);
    $(".lab-layout").addEventListener("input",stop);
    $(".lab-layout").addEventListener("change",stop);
  }
  function preset(label,object) {return {label,values:Object.entries(object)};}
  function finish(metricText,detail,feedback) {
    values(metricText,detail);
    LessonGuide.say(feedback);
  }

  function wave(){
    const mix=(f,a,p)=>({"ft-f":f,"ft-a":a,"ft-phase":p,"ft-components":f===3?"both":"sum"});
    setup(
      '<p class="ft-fixed">波 A 固定为 3 Hz，振幅 1，初相 0°。</p>'+
      range("ft-f","波 B 频率（Hz）",8,3,14)+
      range("ft-a","波 B 振幅",.5,0,1,.1)+
      range("ft-phase","波 B 初相（°）",0,-180,180,15)+
      select("ft-components","时域显示",[["sum","合成波与采样点"],["both","同时显示两条分量"]])+
      metric("起点 x(0)")+'<div id="ft-readings"></div>'+player(),
      {question:"两条简单的波叠在一起，还能找回各自的频率吗？",
       instruction:"先只看慢波，再加入快波。改变初相时，比较波形起点和两条谱线的高度。",
       presets:[preset("只看 3 Hz",mix(8,0,0)),preset("加入 8 Hz",mix(8,.5,0)),
         preset("8 Hz 提前 90°",mix(8,.5,90)),preset("同频相消",mix(3,1,180))]},
      ["合成波","波 B","波 A"],
      ["怎样从 64 个点算出频谱？",
       "每秒采样 64 次，取 n=0 到 63 共 64 个点。把第 n 个数记成 x[n]。依次选取每个候选频率，把信号分别乘以余弦和负正弦，再求平均，就得到该频率的实部和虚部。",
       "这里使用归一化离散傅里叶变换（DFT）。一秒记录的第 k 个频率为 k Hz。实信号的正负频率成对出现，单边振幅为 2|Cₖ|。0 Hz 和 32 Hz 各自只出现一次，取 |Cₖ|。",
       "本页输入最高为 14 Hz，图示 0–16 Hz。打开数值表可查看全部 33 个非负频率。相位以余弦为基准，读数为零的谱线没有确定的相位。"]);
    let bins=[];
    listen($("#ft-listen"),()=>bins);
    extraBind(()=>{
      const f=num("ft-f"),a=num("ft-a"),p=num("ft-phase");
      const parts=[{f:3,a:1},{f,a,phase:p}];
      const x=Fourier.signal(parts);
      bins=Fourier.spectrum(x);
      const g=chart(),both=$("#ft-components").value==="both";
      const Y=g.timeAxes("时域 · 秒","1 秒取 64 个点");
      const curve=fn=>makeSeries(513,i=>[g.tx(i/512),Y(fn(i/512))]);
      if(both) {
        g.path(curve(t=>cosine(3,t)),aqua,1.6,"6 4");
        g.path(curve(t=>a*cosine(f,t,p)),amber,1.6,"4 3");
      }
      g.path(curve(t=>cosine(3,t)+a*cosine(f,t,p)),violet,2.5);
      if(!both)x.forEach((v,i)=>g.dot(g.tx(i/64),Y(v),violet,1.9));
      g.dot(g.tx(0),Y(x[0]),"white",4.2,violet);
      const peaks=bins.filter(b=>b.amp>1e-9);
      const reading=peaks.map(b=>display(b.f)+" Hz 的振幅为 "+display(b.amp)).join("，")||"每个采样点都为 0";
      g.spectrum(peaks,null,f===3?2:1);
      g.draw("一秒波形与单边振幅谱。"+reading);
      $$(".ft-active .legend span").forEach((el,i)=>{el.hidden=i>0&&!both;});
      $("#ft-readings").innerHTML=peaks.length?peaks.map(b=>`<div><b>${b.f} Hz</b><span>振幅 ${display(b.amp)}</span><span>相位 ${display(b.phase,1)}°</span></div>`).join(""):"<div>两项完全抵消，无非零峰。</div>";
      const reason=a===0?"波 B 的振幅为 0，只剩 3 Hz。":f===3 ? (peaks.length?"频率相同，两项合成一条谱线。试着转动初相，观察峰高。":"两条波逐点相消。保持频率不变，把初相调回 0°。")
        : "只改变 B 的初相，起点可以变化，两条谱线的高度保持不变。";
      const eq=`x(t) = cos(2π·3t) + ${display(a)} cos(2π·${f}t ${p<0?"−":"+"} ${Math.abs(p)}°)`;
      $("#plot-caption").textContent=eq;
      finish(display(x[0]),"x(0) = 1 + "+display(a)+" × cos("+p+"°)",reading+"。"+reason);
      setMath("C[k] = (1/N) Σ x[n] exp(−i2πkn/N)","第 k 个频率为 k/T Hz。N=64，T=1 秒。峰的位置、线高和相位分别描述频率、振幅和起始角。",
        String.raw`C_k=\frac{1}{N}\sum_{n=0}^{N-1}x[n]\,e^{-i2\pi kn/N}`);
      setDataTable(["频率（Hz）","实部","虚部","单边振幅","相位（°）"],bins.map(b=>[b.f,b.re,b.im,b.amp,b.phase??"—"]));
    });
  }

  function projection(){
    const inputs=(tone,f,T)=>({"ft-tone":tone,"ft-test":f,"ft-T":T});
    setup(
      select("ft-tone","原波频率",[["4","4 Hz"],["4.5","4.5 Hz"]])+
      range("ft-test","试探频率（Hz）",4,0,10,.1)+
      select("ft-T","观察时长 T",[["1","1 秒"],["2","2 秒"]])+
      '<div class="ft-scan"><button type="button" class="button" id="ft-prev">上一格</button><button type="button" class="button" id="ft-next">下一格</button></div>'+
      metric("傅里叶积分 X(f)")+'<div id="ft-readings"></div>',
      {question:"把信号乘上一条已知频率的波，怎样判断它们是否匹配？",
       instruction:"比较同频和错开 1 Hz 的乘积面积。再把 4.5 Hz 的记录从一秒延长到两秒，看格点落在哪里。",
       presets:[preset("同频 4 Hz",inputs(4,4,1)),preset("错开 1 Hz",inputs(4,5,1)),
         preset("4.5 Hz · 1 秒",inputs(4.5,4.5,1)),preset("4.5 Hz · 2 秒",inputs(4.5,4.5,2))]},
      ["连续频谱","负面积","正面积"],
      ["为什么乘余弦就能测频率？",
       "连续傅里叶变换把信号分别与 cos(2πft) 和 −sin(2πft) 相乘并积分，两项分别是实部和虚部。每换一个 f，就得到频谱上的一个值。",
       "这里取以 0 为中心、时长 T 的矩形窗，窗外信号为 0。原波是偶函数，乘正弦得到奇函数，积分为 0，所以上图只需计算实部。一般信号还要计算虚部。",
       "设原波频率为 f₀。用积化和差公式可得 X(f)=T[sinc((f₀−f)T)+sinc((f₀+f)T)]/2，其中 sinc(u)=sin(πu)/(πu)，sinc(0)=1。图中用这个式子逐点求值。",
       "紫线是归一化的连续频谱 2|X(f)|/T，圆点按 k/T Hz 取值。信号没有在窗内完成整数个周期时，多个格点会有读数，这叫谱泄漏。此处格点取自连续积分，离散采样的 DFT 用有限和近似该积分。"]);
    const probe=$("#ft-test");
    function seek(f){
      probe.value=Math.max(0,Math.min(10,f));
      probe.dispatchEvent(new Event("input",{bubbles:true}));
    }
    $("#ft-prev").onclick=()=>seek((Math.ceil(num("ft-test")*num("ft-T"))-1)/num("ft-T"));
    $("#ft-next").onclick=()=>seek((Math.floor(num("ft-test")*num("ft-T"))+1)/num("ft-T"));
    extraBind(()=>{
      const f=num("ft-test"),tone=num("ft-tone"),T=num("ft-T");
      const g=chart(), Y=g.timeAxes("乘积 · 秒",`${tone} Hz × ${display(f,1)} Hz`,1,-T/2,T);
      const coords=makeSeries(801,i=>{
        const t=(i/800-.5)*T;
        return [g.tx(i/800),Y(cosine(tone,t)*cosine(f,t))];
      });
      const contour="M"+g.tx(0)+" "+Y(0)+" L"+coords.map(([x,y])=>x.toFixed(2)+" "+y.toFixed(2)).join(" L")+" L"+g.tx(1)+" "+Y(0)+" Z";
      g.pieces.push(`<defs><linearGradient id="ft-area" gradientUnits="userSpaceOnUse" x1="0" y1="51" x2="0" y2="175"><stop offset="50%" stop-color="#86d6c4"/><stop offset="50%" stop-color="#f4b38b"/></linearGradient></defs><path fill="url(#ft-area)" d="${contour}"/>`);
      g.path(coords,ink,1.75);
      const grid=FourierWindow.grid(tone,T,10);
      const picked=FourierWindow.sample(tone,f,T);
      const spectrum=g.frequencyAxes("2|X(f)|/T · Hz",`圆点间隔 ${1/T} Hz`,10,g.small?2:1,1);
      const X=spectrum.X,V=spectrum.Y;
      g.path(makeSeries(601,i=>[X(i/60),V(FourierWindow.sample(tone,i/60,T).strength)]),violet,2.35);
      for(const b of grid){
        g.line(X(b.f),V(0),X(b.f),V(b.strength),aqua,1.6,"4 3");
        g.dot(X(b.f),V(b.strength),"white",3.6,aqua);
      }
      g.line(X(f),V(0),X(f),258,amber,1.4,"5 4");
      g.dot(X(f),V(picked.strength),amber,5,"white");
      g.pieces.push(`<rect data-probe="1" x="${X(0)}" y="250" width="${X(10)-X(0)}" height="154" fill="transparent" style="cursor:crosshair"/>`);
      g.draw(`原波 ${tone} Hz，试探 ${f} Hz。X(f) 为 ${display(picked.real)}，频率格点间隔 ${1/T} Hz。`);
      $("#plot").onclick=e=>{
        if(!e.target.hasAttribute("data-probe"))return;
        const b=e.target.getBoundingClientRect();
        seek(10*(e.clientX-b.left)/b.width);
      };
      $("#ft-prev").disabled=f===0;
      $("#ft-next").disabled=f===10;
      const offGrid=!Number.isInteger(tone*T);
      $("#ft-readings").innerHTML=`<div><b>窗内周期</b><span>${tone*T} 次</span></div><div><b>格点间隔</b><span>${1/T} Hz</span></div>`;
      $("#plot-caption").textContent=`点下图选试探频率。橙点 f = ${display(f,1)} Hz，2|X(f)|/T = ${display(picked.strength,4)}。`;
      const why=f===tone?"乘积是余弦的平方，面积非负。":Math.abs(picked.real)<1e-10?"正负面积恰好相抵，积分为零。":"正负面积没有完全相抵，积分保留了差额。";
      finish(display(picked.real,4),"在对称时间窗中，虚部为 0。",why+(offGrid?"4.5 Hz 在两个格点之间。点“4.5 Hz · 2 秒”，比较相邻圆点。":"原波落在格点上，其他圆点都在零线上。"));
      setMath("X(f) = ∫ x(t) exp(−i2πft) dt","将窗外的信号设为零。上图画实部的被积函数，下图画归一化幅值。取绝对值后，负积分也会给出正的幅值。",
        String.raw`X(f)=\int_{-T/2}^{T/2} x(t)e^{-i2\pi ft}\,dt`);
      setDataTable(["格点（Hz）","积分 X(f)","2|X(f)|/T"],grid.map(b=>[b.f,b.real,b.strength]),grid.findIndex(b=>b.f===f));
    });
  }


  function rebuild() {
    const keep=(b,c)=>({"ft-3":1,"ft-8":b,"ft-14":c,"ft-view":"wave"});
    const freqs=[3,8,14];
    setup(
      '<p class="ft-fixed">点下方频率或图中谱线，切换保留与去除。</p>'+
      freqs.map((f,i)=>`<input id="ft-${f}" type="hidden" value="1" aria-label="保留 ${f} Hz"><button id="ft-band-${f}" class="ft-band" type="button"><b>${f} Hz</b><span>振幅 ${[1,.5,.35][i]}</span><strong></strong></button>`).join("")+
      select("ft-view","上图显示",[["wave","原波与重建波"],["residue","看差值"]])+
      metric("重建波起点") + player(true),
      {question:"去掉一条谱线，波形里少了哪一段起伏？",
       instruction:"去掉 14 Hz 后，切换到“看差值”。数一数消失的波在一秒内振动了多少次。",
       presets:[preset("全部保留",keep(1,1)),preset("去掉 14 Hz",keep(1,0)),preset("只留 3 Hz",keep(0,0))]},
      ["重建波","差值","原波（虚线）"],
      ["怎样把频谱变回波形？",
       "先从一秒的 64 个样本算出复系数。保留某一频率时，同时保留与它成对的负频率。再按各自的振幅和相位，逐时刻相加。",
       "例如保留 3 和 8 Hz，重建波等于 cos(2π·3t)+0.5 cos(2π·8t)。原波减去它，就得到振幅 0.35 的 14 Hz 分量。",
       "一般的实信号还可能包含常数项和采样率一半处的分量，重建时这两项各计算一次。数值表列出每个采样时刻的原值、重建值和差值。"]);
    const input=Fourier.signal([{f:3,a:1},{f:8,a:.5},{f:14,a:.35}]);
    const bins=Fourier.spectrum(input),peaks=bins.filter(b=>b.amp>1e-9);
    const retained=b=>freqs.includes(b.f)&&num("ft-"+b.f)===1;
    function toggle(f){
      const field=$("#ft-"+f);
      field.value=field.value==="1"?"0":"1";
      field.dispatchEvent(new Event("input",{bubbles:true}));
    }
    freqs.forEach(f=>{$("#ft-band-"+f).onclick=()=>toggle(f);});
    $("#plot").onclick=e=>{if(e.target.dataset.freq)toggle(Number(e.target.dataset.freq));};
    listen($("#ft-listen"),()=>peaks);
    listen($("#ft-after"),()=>peaks.filter(retained));
    extraBind(()=>{
      const keep=peaks.filter(retained),removed=peaks.filter(b=>!retained(b));
      const restored=Fourier.rebuild(bins,input.length,retained);
      const residual=input.map((x,i)=>x-restored[i]);
      const residue=$("#ft-view").value==="residue";
      for(const f of freqs){
        const b=$("#ft-band-"+f),on=retained({f});
        b.setAttribute("aria-pressed",String(on));
        b.querySelector("strong").textContent=on?"✓ 保留":"已去掉";
      }
      const g=chart(),Y=g.timeAxes(residue?"差值 · 秒":"波形 · 秒",residue?"原波 − 重建波":"原波与重建波");
      // Evaluate the same Fourier coefficients between the 64 measured samples.
      const points=components=>makeSeries(513,i=>[
        g.tx(i/512),Y(components.reduce((v,b)=>v+b.amp*cosine(b.f,i/512,b.phase),0)),
      ]);
      if(residue)g.path(points(removed),amber,2.6);
      else {
        g.path(points(peaks),aqua,3.6,"5 4");
        g.path(points(keep),violet,2.2);
      }
      g.spectrum(peaks,retained);
      const list=a=>a.length?a.map(b=>b.f).join("、")+" Hz":"无";
      g.draw("保留 "+list(keep)+"，去除 "+list(removed)+"。"+(residue?"上图为差值。":"上图比较原波与重建波。"));
      const legends=$$(".ft-active .legend span");
      legends.forEach((el,i)=>{el.hidden=residue?i!==1:i===1;});
      $("#plot-caption").textContent="实心谱线表示保留，空心虚线表示去除。"+(keep.length?"当前保留 "+list(keep)+"。":"所有分量均已去掉。");
      const delta=display(residual[0]);
      finish(display(restored[0]),"原波起点 1.85，差值 "+delta,
        removed.length?("去掉 "+list(removed)+" 后，起点减少 "+delta+"。"+(residue?"上图只剩被去掉的分量。":"选择“看差值”，单独观察消失的波。")):"全部频率都保留，64 个时刻的重建值都与原值重合，差值为零。");
      setMath("x[n] = Σ C[k] exp(i2πkn/N)","N=64。逆变换使用正号，Cₖ 已经在正变换时除以 N。被去掉的成对系数都设为零。",
        String.raw`x[n]=\sum_{k=0}^{N-1} C_k e^{i2\pi kn/N}`);
      setDataTable(["时间（秒）","原波","重建波","差值"],input.map((x,i)=>[i/64,x,...[restored[i],residual[i]].map(v=>Math.abs(v)<1e-10?0:v)]));
    });
  }
  return {install,wave,stop};
})();
