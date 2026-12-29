const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
let mem={};
function load(){try{return JSON.parse(localStorage.getItem('mapsych'))||{}}catch{return mem}}
const S=Object.assign({seen:{},wrong:{},scores:[],plan:{},exam:null},load());
const save=()=>{mem=S;try{localStorage.setItem('mapsych',JSON.stringify(S))}catch{}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const on=(sel,fn)=>app.querySelectorAll(sel).forEach(e=>e.onclick=()=>fn(e));
const days=d=>Math.ceil((new Date(d+'T00:00:00+05:45')-Date.now())/864e5);
const record=(q,right)=>{S.seen[q.id]=right?1:0;if(right)delete S.wrong[q.id];else S.wrong[q.id]=1};
const TOPICS=[...new Set(QUESTIONS.map(q=>q.topic))];
let tick;

function home(){
  const n=Object.keys(S.seen).length,c=Object.values(S.seen).filter(Boolean).length,dl=days('2026-12-28');
  const weak=TOPICS.map(t=>{const a=QUESTIONS.filter(q=>q.topic===t&&q.id in S.seen);return{t,n:a.length,p:a.length?Math.round(100*a.filter(q=>S.seen[q.id]).length/a.length):null}});
  app.innerHTML=`<h1>TU MA Psychology Entrance</h1>
  ${dl>0?`<div class="card"><b>Apply by 27 December 2026</b> (${dl} day${dl>1?'s':''} left, counting that day). <a href="https://entrance.tufohss.edu.np/" target="_blank" rel="noopener">TU application portal</a></div>`:''}
  <div class="grid"><div class="card"><div class="big">${Math.max(0,days('2027-01-15'))}</div>days to 1 Magh. The exam is in the first week of Magh; check your admit card.</div>
  <div class="card"><div class="big">${n}/${QUESTIONS.length}</div>questions attempted</div>
  <div class="card"><div class="big">${n?Math.round(100*c/n):0}%</div>latest-answer accuracy</div></div>
  <div class="card"><b>Exam:</b> 50 MCQs · 100 marks · 60 minutes · 40% to pass<p><a class="btn primary" href="#mock">Take a mock test</a> <a class="btn" href="#syllabus">Browse the syllabus</a> <a class="btn" href="#practice">Practise by topic</a></p></div>
  <div class="card"><h3>Your topics</h3><div class="scroll"><table><tr><th>Topic</th><th>Tried</th><th>Accuracy</th></tr>${weak.map(w=>`<tr><td>${w.t}</td><td>${w.n}</td><td>${w.p===null?'—':w.p+'%'}</td></tr>`).join('')}</table></div></div>
  ${S.scores.length?`<div class="card"><h3>Mock history</h3>${S.scores.slice(-8).reverse().map(s=>`<div>Mock ${s.m}: <b>${s.s}/100</b> <span class="mute">${esc(s.d)}</span></div>`).join('')}</div>`:''}
  <button id="reset">Reset my progress</button>`;
  on('#reset',()=>{if(confirm('Erase all saved progress?')){try{localStorage.removeItem('mapsych')}catch{}S.seen={};S.wrong={};S.scores=[];S.plan={};mem=S;home()}});
}

function notes(){
  app.innerHTML=`<h1>Revision notes</h1><input type="search" id="s" placeholder="Search notes, e.g. Erikson">
  <div id="list">${NOTES.map(n=>{let h='',li=[];const flush=()=>{if(li.length){h+=`<ul>${li.join('')}</ul>`;li=[]}};
  n.blocks.forEach(b=>{if(b.li)li.push(`<li>${md(b.li)}</li>`);else{flush();h+=b.p?`<p>${md(b.p)}</p>`:`<div class="scroll"><table>${b.table.map((r,i)=>`<tr>${r.map(x=>i?`<td>${esc(x)}</td>`:`<th>${esc(x)}</th>`).join('')}</tr>`).join('')}</table></div>`}});flush();
  return `<details class="card"><summary>${esc(n.title)}</summary>${h}</details>`}).join('')}</div>`;
  app.querySelector('#s').oninput=e=>{const v=e.target.value.toLowerCase().trim();app.querySelectorAll('details').forEach(d=>{const hit=d.textContent.toLowerCase().includes(v);d.hidden=!hit;d.open=!!v&&hit})};
}

function practice(){
  const w=Object.keys(S.wrong).length;
  app.innerHTML=`<h1>Practice</h1><p class="mute">No timer. You see the answer and reason after each question.</p>
  <div class="grid">${['All topics',...TOPICS].map(t=>`<button data-t="${t}">${t}<br><span class="mute">${QUESTIONS.filter(q=>t==='All topics'||q.topic===t).length} questions</span></button>`).join('')}</div>
  <button class="primary" id="w" ${w?'':'disabled'}>Retry my mistakes (${w})</button>`;
  on('[data-t]',b=>run(shuffle(QUESTIONS.filter(q=>b.dataset.t==='All topics'||q.topic===b.dataset.t))));
  on('#w',()=>run(shuffle(QUESTIONS.filter(q=>S.wrong[q.id]))));
}
function run(list){
  let i=0,score=0;
  const show=()=>{
    if(i>=list.length){app.innerHTML=`<div class="card"><h2>Done: ${score}/${list.length}</h2><button class="primary" id="b">Back to practice</button></div>`;on('#b',practice);return}
    const q=list[i];
    app.innerHTML=`<div class="row"><span class="mute">${i+1} of ${list.length} · ${q.topic}</span><button id="end">End</button></div>
    <div class="card"><h3>${esc(q.q)}</h3>${q.o.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}<div id="fb" aria-live="polite"></div></div>`;
    on('#end',practice);
    on('.opt',b=>{const right=+b.dataset.j===q.a;record(q,right);save();if(right)score++;
      app.querySelectorAll('.opt').forEach((e,j)=>{e.disabled=true;if(j===q.a)e.classList.add('ok')});if(!right)b.classList.add('bad');
      app.querySelector('#fb').innerHTML=`<p><b>${right?'Correct.':'Not quite. Answer: '+esc(q.o[q.a])}</b> ${esc(q.why)}</p><button class="primary" id="nx">Next</button>`;
      on('#nx',()=>{i++;show()})});
  };show();
}

function mock(){
  if(S.exam)return exam();
  app.innerHTML=`<h1>Mock tests</h1><p>50 questions, 60 minutes, 2 marks each. The clock keeps running if you leave the page.</p>
  <div class="grid">${[1,2,3].map(m=>`<button data-m="${m}">Mock test ${m}</button>`).join('')}</div>`;
  on('[data-m]',b=>{S.exam={m:+b.dataset.m,end:Date.now()+36e5,ans:{}};save();exam()});
}
function exam(){
  const E=S.exam,list=QUESTIONS.filter(q=>q.mock===E.m);
  app.innerHTML=`<div class="card timer row"><b>Mock ${E.m}</b><span id="t"></span><button class="primary" id="sub">Submit</button></div>
  <div class="card jump">${list.map((q,i)=>`<button data-go="${i}" class="${q.id in E.ans?'done':''}">${i+1}</button>`).join('')}</div>
  ${list.map((q,i)=>`<div class="card" id="q${i}"><p><b>${i+1}. ${esc(q.q)}</b></p>${q.o.map((o,j)=>`<button class="opt ${E.ans[q.id]===j?'sel':''}" data-q="${q.id}" data-i="${i}" data-j="${j}">${esc(o)}</button>`).join('')}</div>`).join('')}`;
  on('[data-go]',b=>document.getElementById('q'+b.dataset.go).scrollIntoView({block:'center'}));
  on('.opt',b=>{if(Date.now()>=E.end)return finish();E.ans[b.dataset.q]=+b.dataset.j;save();b.parentNode.querySelectorAll('.opt').forEach(e=>e.classList.toggle('sel',e===b));app.querySelector(`[data-go="${b.dataset.i}"]`).classList.add('done')});
  on('#sub',()=>{const left=50-Object.keys(E.ans).length;if(!left||confirm(left+' unanswered. Submit anyway?'))finish()});
  const t=()=>{const s=Math.max(0,Math.ceil((E.end-Date.now())/1000));app.querySelector('#t').textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;if(!s)finish()};
  tick=setInterval(t,1000);t();
}
function finish(){
  clearInterval(tick);const E=S.exam;if(!E)return;const list=QUESTIONS.filter(q=>q.mock===E.m);let c=0;
  list.forEach(q=>{const r=E.ans[q.id]===q.a;if(r)c++;record(q,r)});
  S.scores.push({m:E.m,s:c*2,d:new Date().toLocaleDateString()});S.exam=null;save();scrollTo(0,0);
  app.innerHTML=`<div class="card"><h2>Score: ${c*2}/100</h2><p>${c*2>=80?'Strong result.':c*2>=40?'Above the pass mark. Aim for 80.':'Below the 40% pass mark. Revise and retry.'}</p></div>
  ${list.map((q,i)=>{const a=E.ans[q.id];return `<div class="card"><p><b>${i+1}. ${esc(q.q)}</b></p><p style="color:var(--${a===q.a?'ok':'bad'})">Your answer: ${a===undefined?'not answered':esc(q.o[a])}</p>${a===q.a?'':`<p>Correct: <b>${esc(q.o[q.a])}</b></p>`}<p class="mute">${esc(q.why)}</p></div>`}).join('')}`;
}

function cards(topic='All topics'){
  const list=shuffle(QUESTIONS.filter(q=>topic==='All topics'||q.topic===topic));let i=0,flip=false;
  const show=()=>{const q=list[i];
    app.innerHTML=`<h1>Flashcards</h1><select id="sel" aria-label="Topic">${['All topics',...TOPICS].map(t=>`<option ${t===topic?'selected':''}>${t}</option>`).join('')}</select>
    <p class="mute">${i+1} of ${list.length}. Say the answer, then tap the card.</p>
    <button class="card flash" id="f">${flip?`<span><b>${esc(q.o[q.a])}</b><br><span class="mute">${esc(q.why)}</span></span>`:esc(q.q)}</button>
    <div class="row"><button id="p">Previous</button><button class="primary" id="n">Next</button></div>`;
    app.querySelector('#sel').onchange=e=>cards(e.target.value);
    on('#f',()=>{flip=!flip;show()});on('#n',()=>{i=(i+1)%list.length;flip=false;show()});on('#p',()=>{i=(i+list.length-1)%list.length;flip=false;show()});
  };show();
}

function syllabus(){
  const total=SYLLABUS.reduce((a,u)=>a+u.items.length,0);
  const stats=u=>{const qs=QUESTIONS.filter(q=>q.topic===u.topic),seen=qs.filter(q=>q.id in S.seen);
    return{n:qs.length,p:seen.length?Math.round(100*seen.filter(q=>S.seen[q.id]).length/seen.length):null,tried:seen.length}};
  const mark=(t,q)=>{const i=t.toLowerCase().indexOf(q);return q&&i>=0?esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length)):esc(t)};
  const card=(u,q='')=>{const st=stats(u);return `<article class="card unit" data-search="${esc((u.unit+' '+u.topic+' '+u.focus+' '+u.items.join(' ')+' '+u.keys.join(' ')).toLowerCase())}">
    <div class="row unit-head"><div><span class="chip">${esc(u.topic)}</span><h3>${mark(u.unit,q)}</h3><p class="mute">${mark(u.focus,q)}</p></div>
    <div class="unit-stat"><b>${st.n}</b><span>practice Qs</span>${st.p===null?'<span class="mute">not started</span>':`<span>${st.p}% accuracy</span><span class="bar"><i style="width:${st.p}%"></i></span>`}</div></div>
    <ul class="topics">${u.items.map(x=>`<li>${mark(x,q)}</li>`).join('')}</ul>
    <div class="row unit-foot"><span class="keys">⚑ Must-know: ${u.keys.map(k=>mark(k,q)).join(' · ')}</span>
    <span class="unit-actions"><a class="btn" href="#notes">Read notes</a> <a class="btn primary" href="#practice">Practise topic</a></span></div></article>`};
  const render=(q='',chip='All units')=>{
    const list=SYLLABUS.filter(u=>(chip==='All units'||u.topic===chip)&&(!q||(u.unit+' '+u.topic+' '+u.focus+' '+u.items.join(' ')+' '+u.keys.join(' ')).toLowerCase().includes(q)));
    app.querySelector('#results').innerHTML=list.length?list.map(u=>card(u,q)).join(''):
      `<div class="card empty"><h3>No syllabus match for “${esc(q)}”</h3><p class="mute">Try a theorist (Erikson, Skinner), a concept (validity, Gestalt) or a shorter word.</p><button class="primary" id="clear2">Clear search</button></div>`;
    app.querySelector('#count').textContent=list.length===SYLLABUS.length?`${SYLLABUS.length} units · ${total} subtopics · ${QUESTIONS.length} linked practice questions`:`${list.length} of ${SYLLABUS.length} units match`;
    const c=app.querySelector('#clear2');if(c)c.onclick=()=>{app.querySelector('#sq').value='';render()};
  };
  app.innerHTML=`<div class="hero"><span class="chip light">TU MA Psychology Entrance</span><h1>Syllabus</h1>
  <p>The official exam is <b>50 MCQs · 100 marks · 60 minutes · 40% to pass</b>, set from the <b>bachelor's-level syllabus of psychology</b>. TU does not publish a separate unit-wise weightage, so the map below organises that bachelor's curriculum into ${SYLLABUS.length} study units and links each one to your notes and practice bank — question counts show <em>this site's</em> coverage, not an official blueprint.</p>
  <p><a class="btn light" href="https://entrance.tufohss.edu.np/" target="_blank" rel="noopener">Official TU application portal ↗</a> <a class="btn light" href="#notes">Jump to notes</a></p></div>
  <div class="card searchbox"><label for="sq"><b>Search the syllabus</b></label>
  <div class="searchrow"><input type="search" id="sq" placeholder="Search units, subtopics, theorists… e.g. Erikson, validity, conditioning" autocomplete="off"><button id="clear" hidden>Clear</button></div>
  <div class="chips" role="group" aria-label="Filter by unit">${['All units',...SYLLABUS.map(u=>u.topic)].map((t,i)=>`<button class="chipbtn ${i?'':'on'}" data-chip="${esc(t)}">${esc(t)}</button>`).join('')}</div>
  <p class="mute" id="count" aria-live="polite"></p></div>
  <div id="results"></div>`;
  let q='',chip='All units';const inp=app.querySelector('#sq'),clr=app.querySelector('#clear');
  inp.oninput=()=>{q=inp.value.toLowerCase().trim();clr.hidden=!q;render(q,chip);inp.focus()};
  clr.onclick=()=>{inp.value='';q='';clr.hidden=true;render(q,chip);inp.focus()};
  on('.chipbtn',b=>{chip=b.dataset.chip;app.querySelectorAll('.chipbtn').forEach(x=>x.classList.toggle('on',x===b));render(q,chip)});
  render();
}

function plan(){
  const P=[["23–27 Dec","Submit application; take Mock 1 cold"],["28–31 Dec","Foundations, biology, sensation and perception"],["1–3 Jan","Learning, memory, thinking, motivation, emotion"],["4–5 Jan","Intelligence, personality, development"],["6–8 Jan","Social and abnormal psychology"],["9–10 Jan","Research methods and statistics"],["11–12 Jan","Counselling and industrial-organisational"],["13 Jan","Mock 2 and review errors"],["14 Jan","Mock 3, confused pairs, admit card"]];
  app.innerHTML=`<h1>Study plan</h1>${P.map((p,i)=>`<label class="card" style="display:block"><input type="checkbox" data-i="${i}" ${S.plan[i]?'checked':''}> <b>${p[0]}</b>: ${p[1]}</label>`).join('')}`;
  app.querySelectorAll('[data-i]').forEach(c=>c.onchange=()=>{S.plan[c.dataset.i]=c.checked;save()});
}

const PAGES={home,syllabus,notes,practice,mock,cards,plan};
function route(){clearInterval(tick);const k=location.hash.slice(1)in PAGES?location.hash.slice(1):'home';
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+k));PAGES[k]();scrollTo(0,0)}
document.querySelectorAll('nav a').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)route()});
addEventListener('hashchange',route);route();
