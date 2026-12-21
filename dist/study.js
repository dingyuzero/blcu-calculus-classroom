"use strict";
// Progress belongs to one experiment and this browser only.
const Study = (() => {
  const key = "dinglab.study.1:";
  const memory = new Map(), rows = new Map(Lessons.map(row => [row.route, row]));
  let available = true;
  function read(id) {
    if (available) {
      try { return JSON.parse(localStorage.getItem(key + id)) || {}; }
      catch { available = false; }
    }
    return memory.get(id) || {};
  }
  function write(id, patch) {
    const value = { ...read(id), ...patch };
    memory.set(id, value);
    if (available) {
      try { localStorage.setItem(key + id, JSON.stringify(value)); }
      catch { available = false; toast("学习记录仅保留在本次页面内"); }
    }
    return value;
  }
  const num = (row) => String(Lessons.indexOf(row) + 1).padStart(2, "0");
  const status = s => s.review ? "待复习" : s.done ? "已自检" : s.choice != null || s.note ? "练习中" : "未开始";
  const button = (id, title, cls="") => '<button type="button" class="button '+cls+'" data-act="'+id+'">'+title+'</button>';
  function books() {
    return '<div class="study-books"><a class="button primary" href="books/student.pdf" target="_blank" rel="noopener">学生自学手册 ↗</a><a class="button" href="books/teacher.pdf" target="_blank" rel="noopener">教师教案 ↗</a></div>';
  }
  function dashboard() {
    const main = $("#main");
    main.innerHTML = head("学习路线与讲义","DING LAB","从问题进入实验，用一组新数据检验自己的解释。",books()) +
      '<div class="study-dash"><section class="study-summary"></section><div class="study-list"></div></div>';
    let filter = "全部";
    function render() {
      const stats = Lessons.map(row=>read(row.route));
      const done = stats.filter(s=>s.done).length, retry = stats.filter(s=>s.review).length;
      $(".study-summary").innerHTML = '<div><strong>已自检 '+done+' / '+Lessons.length+'</strong><progress value="'+done+'" max="'+Lessons.length+'"></progress><span>待复习 '+retry+' 项</span></div>'+
        '<nav aria-label="筛选实验">'+["全部","高等数学","线性代数","待复习","未完成"].map(t=>'<button class="button" aria-pressed="'+(filter===t)+'">'+t+'</button>').join("")+'</nav>'+
        '<p>每个实验可先预测，再对照两次操作，最后独立做一道新题。选错的预测进入待复习，核对新题后可标记掌握。'+(available?"记录保存在本机浏览器。":"本次页面内保留记录。")+'</p>';
      const groups = new Map();
      Lessons.forEach((row,i)=>{
        const s = stats[i];
        if ((filter==="待复习" && !s.review) || (filter==="未完成" && s.done) ||
            (filter==="线性代数" && !row.route.startsWith("linear")) || (filter==="高等数学" && row.route.startsWith("linear"))) return;
        if (!groups.has(row.unit)) groups.set(row.unit,[]);
        groups.get(row.unit).push('<a href="#'+row.route+'"><span>'+num(row)+'</span><div><strong>'+esc(row.title)+'</strong><p>'+esc(row.goal)+'</p></div><small class="'+(s.review?"retry":s.done?"done":"")+'">'+status(s)+' ↗</small></a>');
      });
      $(".study-list").innerHTML = Array.from(groups, ([k,items])=>'<section><h2>'+(k===14?"高数 8":k>7?"线代 "+(k-7):"高数 "+k)+'　'+esc(Units[k-1])+'</h2>'+items.join("")+'</section>').join("") ||
        '<p class="study-empty">'+(filter==="待复习"?"目前没有待复习的题。":"已完成全部实验的自检。")+'</p>';
    }
    $(".study-summary").onclick = e=>{
      if (!e.target.matches("button")) return;
      filter=e.target.textContent;
      render();
      $('.study-summary [aria-pressed="true"]').focus();
    };
    render();
  }

  function project(row,back) {
    const dialog=document.createElement("dialog");
    dialog.className="study-compare study-project";
    dialog.setAttribute("aria-label","投影提问");
    const keys="ABC";
    dialog.innerHTML='<header><h2>实验 '+num(row)+'　'+esc(row.title)+'</h2>'+button("back","返回实验")+'</header>'+
      '<div class="compare-scroll"><h3>'+esc(row.prompt)+'</h3>'+
      row.choices.map((s,i)=>'<p class="project-option"><b>'+keys[i]+'</b>'+esc(s)+'</p>').join("")+
      '<div class="project-reason" role="status"></div></div><footer>'+button("hide","显示解析","primary")+button("explore","做实验 →")+'</footer>';
    $("#main").append(dialog);
    dialog.addEventListener("close",()=>dialog.remove());
    const toggle=dialog.querySelector('[data-act="hide"]');
    const response=dialog.querySelector(".project-reason");
    dialog.onclick=e=>{
      const action=e.target.closest("button")?.dataset.act;
      if(action==="hide") {
        const show=!response.textContent;
        response.textContent=show ? keys[row.correct]+"　"+row.why[row.correct] : "";
        toggle.textContent=show?"收起解析":"显示解析";
        dialog.querySelectorAll(".project-option")[row.correct].classList.toggle("right",show);
        if(show) response.scrollIntoView({block:"nearest"});
      }
      if(action==="back" || e.target===dialog || action==="explore") {
        dialog.close();
        if(action==="explore") back();
      }
    };
    dialog.showModal();
  }

  function worksheet(row, keepOpen) {
    const id=row.route;
    let state=read(id);
    const box=document.createElement("section");
    box.className="study";
    box.setAttribute("aria-label","随堂练习");
    $(".lab-layout").before(box);
    box.innerHTML='<div class="study-bar"><strong>练习 '+num(row)+'</strong><nav aria-label="实验学习步骤">'+["先预测","做实验","换题自检"].map((t,i)=>button(i,t)).join("")+'</nav><a href="#study">学习路线 ↗</a></div><div class="study-body" hidden></div>';
    const panel=box.querySelector(".study-body");
    let tab=-1, picked=null, revealed=false;
    const mark=()=>{box.querySelector("strong").textContent="练习 "+num(row)+(state.review?" · 待复习":state.done?" · 已自检":"");};
    const update=patch=>{state=write(id,patch);mark();};
    const details=(title,body)=>'<details><summary>'+title+'</summary><p>'+esc(body)+'</p></details>';
    function show(i) {
      tab=i;
      panel.hidden=i===-1;
      box.querySelectorAll("nav button").forEach((b,n)=>{
        b.setAttribute("aria-expanded",String(n===tab));
        b.setAttribute("aria-controls","lesson-task");
      });
      panel.id="lesson-task";
      if(i===-1) { panel.innerHTML="";return; }
      const next=Lessons[Lessons.indexOf(row)+1];
      const end='<div class="study-end">'+button("close","收起练习")+'</div>';
      if(i===0) {
        panel.innerHTML=button("project","投影提问","project-trigger")+'<h3>'+esc(row.prompt)+'</h3><div class="study-answers">'+row.choices.map((a,n)=>button("pick"+n,"<b>"+"ABC"[n]+"</b> "+esc(a))).join("")+'</div><div class="study-response" role="status"></div>'+end;
      } else if(i===1) {
        panel.innerHTML='<h3>'+esc(row.goal)+'</h3><ol>'+row.steps.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol>'+
          '<div class="study-controls">'+button("start","恢复例题参数")+button("plot","到图上操作")+button("controls","到控制台")+'</div>'+
          details("核对例题推导",row.board+"　"+row.derivation)+details("再想一步　"+esc(row.ask),row.answer)+end;
      } else {
        panel.innerHTML='<h3>'+esc(row.practice)+'</h3><label>我的计算与解释<textarea rows="2" maxlength="1200" placeholder="写下推理或在纸上演算，再核对答案。">'+esc(state.note||"")+'</textarea></label>'+
          (revealed?'<div class="study-solution"><strong>参考解法</strong><p>'+esc(row.solution)+'</p><div class="study-controls">'+button("review","加入复习")+button("done","我能独立解释","primary")+'</div><div role="status" class="study-result"></div></div>':button("reveal","核对答案","primary"))+
          '<div class="study-end">'+(next?'<a href="#'+next.route+'">下一课 · '+esc(next.title)+' →</a>':'<a href="#study">查看学习记录 →</a>')+button("close","收起练习")+'</div>';
        panel.querySelector("textarea").oninput=e=>update({note:e.target.value,done:false});
      }
    }
    function select(n) {
      picked=n;
      const ok=picked===row.correct;
      update({choice:n,...(ok?{}:{review:true,done:false})});
      panel.querySelectorAll(".study-answers button").forEach((b,i)=>b.setAttribute("aria-pressed",String(n===i)));
      const message=panel.querySelector(".study-response");
      message.classList.toggle("ok",ok);
      message.innerHTML="<strong>"+(ok?"判断正确。":"再看一眼。")+"</strong>"+esc(row.why[n])+
        '<div class="study-controls">'+(ok?"":button("retry","再试一次"))+button("go","看验证步骤 →","primary")+"</div>";
    }
    box.onclick=e=>{
      const b=e.target.closest("[data-act]");
      if(!b) return;
      const a=b.dataset.act;
      if(["0","1","2"].includes(a)) {
        revealed=false;
        show(tab===+a?-1:+a);
      } else if(a==="close") {
        box.querySelector("nav button[aria-expanded=true]").focus();
        show(-1);
      } else if(a==="project") project(row,()=>{show(1);box.scrollIntoView({block:"start"});});
      else if(a.startsWith("pick")) select(+a.slice(-1));
      else if(a==="retry") {show(0); panel.querySelector("button").focus();}
      else if(a==="go") {show(1); box.scrollIntoView({block:"start"});}
      else if(a==="start") {
        persistTopic(stateKey(),null); route(true);
        $(".study").scrollIntoView({block:"start"}); toast("已恢复本课实验的初始参数");
      } else if(a==="plot" || a==="controls") (a==="plot"?$(".plot-panel"):$(".control-panel")).scrollIntoView({block:"start"});
      else if(a==="reveal") {revealed=true;show(2);panel.querySelector('[data-act="review"]').focus({preventScroll:true});}
      else if(a==="review" || a==="done") {
        update({review:a==="review",done:a==="done"});
        $(".study-result").textContent=a==="review"?"已加入学习路线的待复习清单。":"本课已完成自检。";
      }
    };
    mark();
    show(keepOpen);
  }
  function mount(openTab) {
    if(!$("#plot")) pin=null;
    if (current==="guide") $(".page-head").insertAdjacentHTML("beforeend",books());
    if(!$("#plot"))return;
    const id=current+(currentModule==="main"?"":"/"+currentModule);
    worksheet(rows.get(id),openTab);
    compare(id);
  }
  function currentStep() {
    const el=$(".study-bar button[aria-expanded=true]");
    return el?Number(el.dataset.act):-1;
  }
  // Snapshots stay in memory. Each SVG lives in its own image to isolate renderer IDs.
  let pin=null;
  function capture() {
    stopAnimation();
    const state=controlSnapshot();
    if(!state || $("#error")?.textContent) {toast("请先完成输入，再留图。");return;}
    const lines=$("#lp-lines"), wasOpen=lines?.open;
    if(lines) lines.open=true;
    const w=$("#plot").clientWidth,h=$("#plot").clientHeight;
    const svg=$("#plot svg")?.cloneNode(true);
    if(lines) lines.open=wasOpen;
    if(!svg || !w || !h){toast("请先生成图形。");return;}
    svg.setAttribute("width",w);svg.setAttribute("height",h);
    if(!svg.hasAttribute("viewBox"))svg.setAttribute("viewBox","0 0 "+w+" "+h);
    const data="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(svg));
    const params={};
    for(const [key,value] of Object.entries(state)) {
      const el=document.getElementById(key);
      if(!el)continue;
      const top=el.closest(".field")?.querySelector(".field-top");
      params[key]={label:el.getAttribute("aria-label") || top?.querySelector("span")?.textContent || top?.textContent || key,
       value:el.tagName==="SELECT"?el.selectedOptions[0]?.textContent:value};
    }
    const metric=[$(".metric-label")?.textContent,$("#metric")?.textContent].filter(Boolean).join("　");
    const detail=$("#lesson-feedback")?.textContent||$("#metric-detail")?.textContent||$("#plot-caption")?.textContent;
    return {data,metric,detail,params};
  }
  function compare(id) {
    if(pin?.id!==id) pin=null;
    const tools=$(".plot-tools");
    const btn=document.createElement("button");
    btn.className="button hold-plot";
    const clear=document.createElement("button");
    clear.className="button clear-plot";
    clear.textContent="清除";
    clear.setAttribute("aria-label","清除对照图");
    tools.prepend(btn,clear);
    function label(){
      btn.textContent=pin?"对照两图":"留图对照";
      clear.hidden=!pin;
      btn.classList.toggle("pinned",!!pin);
    }
    label();
    clear.onclick=()=>{pin=null;label();btn.focus();};
    btn.onclick=()=>{
      const now=capture();
      if(!now)return;
      if(!pin) {
        pin={id,...now};label();
        toast("图 A 已保留。改变一个参数，再点“对照两图”。");
        return;
      }
      const dialog=document.createElement("dialog");
      dialog.className="study-compare";
      dialog.setAttribute("aria-label","比较两次实验");
      const card=(title,shot)=>'<article><h3>'+title+'</h3><img alt="'+title+'的交互图形" src="'+shot.data+'"><strong>'+esc(shot.metric)+'</strong><p>'+esc(shot.detail||"")+'</p></article>';
      const diffs=Object.entries(now.params).filter(([k,v])=>pin.params[k]?.value!==v.value).map(([k,v])=>'<li><b>'+esc(v.label)+'</b>　'+esc(pin.params[k]?.value??"—")+' → '+esc(v.value)+'</li>');
      dialog.innerHTML='<header><h2>'+esc(activeTitle())+'</h2>'+button("back","返回实验")+'</header>'+
        '<div class="compare-scroll">'+(diffs.length?'<ul>'+diffs.join("")+'</ul>':'<p>参数相同。试着改变一个条件，再比较读数和图形。</p>')+
        '<div class="compare-pair">'+card("A　留存图",pin)+card("B　当前图",now)+'</div></div>'+
        '<footer><span>哪一项变了？哪一项保持不变？</span>'+button("swap","用 B 替换 A")+'</footer>';
      $("#main").append(dialog);
      dialog.addEventListener("close",()=>{dialog.remove();btn.focus();});
      dialog.onclick=e=>{
        const a=e.target.closest("button")?.dataset.act;
        if(a==="swap"){pin={id,...now};label();}
        if(a || e.target===dialog)dialog.close();
      };
      dialog.showModal();
    };
  }
  return {dashboard,mount,currentStep};
})();
