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
let tick,keyFn=null,pendingTopic=null;
const $=(s,r=app)=>r.querySelector(s),$$=(s,r=app)=>[...r.querySelectorAll(s)];
function setKeys(fn){if(keyFn)removeEventListener('keydown',keyFn);keyFn=fn;if(fn)addEventListener('keydown',fn)}
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)}
function confetti(){const box=document.getElementById('confetti'),cols=['#4f46e5','#9333ea','#ec4899','#f59e0b','#22c55e','#06b6d4'];
  for(let i=0;i<60;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'vw';p.style.background=cols[i%cols.length];
  p.style.animationDuration=1.6+Math.random()*1.6+'s';p.style.animationDelay=Math.random()*.4+'s';p.style.transform=`rotate(${Math.random()*360}deg)`;box.append(p);setTimeout(()=>p.remove(),3800)}}
function animateCounts(){$$('[data-count]').forEach(el=>{const end=+el.dataset.count,suf=el.dataset.suffix||'';if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=end+suf;return}
  const t0=performance.now();const step=t=>{const p=Math.min(1,(t-t0)/900);el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
const ICONS={'All topics':'🌐',Foundations:'🏛️','Biological basis':'🧠','Sensation & perception':'👁️',Learning:'🎓',Memory:'💾','Thinking, motivation, emotion':'💡','Intelligence & personality':'🧩',Development:'🌱','Social psychology':'👥','Abnormal psychology':'🩺',Counselling:'💬','Industrial-organisational':'🏢','Research & statistics':'📊'};

function home(){
  const n=Object.keys(S.seen).length,c=Object.values(S.seen).filter(Boolean).length,dl=days('2026-12-28');
  const acc=n?Math.round(100*c/n):0,donePct=Math.round(100*n/QUESTIONS.length);
  const weak=TOPICS.map(t=>{const a=QUESTIONS.filter(q=>q.topic===t&&q.id in S.seen);return{t,n:a.length,p:a.length?Math.round(100*a.filter(q=>S.seen[q.id]).length/a.length):null,total:QUESTIONS.filter(q=>q.topic===t).length}});
  const next=weak.filter(w=>w.p!==null).sort((a,b)=>a.p-b.p)[0];
  app.innerHTML=`<section class="hero"><span class="chip light">🎓 Tribhuvan University · MA Entrance</span>
  <h1>Master the mind.<br>Own the entrance.</h1>
  <p>50 MCQs · 100 marks · 60 minutes · 40% to pass. Practise ${QUESTIONS.length} original questions across ${TOPICS.length} topics, revise with notes & flashcards, and track your mastery as you go.</p>
  <p><a class="btn light" href="#mock">⏱️ Take a mock test</a> <a class="btn light" href="#practice">🎯 Practise now</a> <a class="btn light" href="#syllabus">📚 Syllabus</a></p>
  <div class="ringwrap"><div class="ring" style="--p:${donePct}"><span class="ring-in"><span><b data-count="${donePct}" data-suffix="%">0%</b><br><small>completed</small></span></span></div>
  <div class="stats"><div><b data-count="${Math.max(0,days('2027-01-15'))}">0</b><span>days to 1 Magh (exam week)</span></div>
  <div><b><span data-count="${n}">0</span>/${QUESTIONS.length}</b><span>questions attempted</span></div>
  <div><b data-count="${acc}" data-suffix="%">0%</b><span>latest-answer accuracy</span></div>
  <div><b data-count="${S.scores.length}">0</b><span>mock tests taken</span></div></div></div></section>
  ${dl>0?`<div class="card lift">📅 <b>Apply by 27 December 2026</b> — <span class="streak">${dl} day${dl>1?'s':''} left</span>. <a href="https://entrance.tufohss.edu.np/" target="_blank" rel="noopener">Open the TU application portal ↗</a></div>`:''}
  ${next?`<div class="card lift">💡 <b>Focus next:</b> ${esc(next.t)} — your weakest tried topic at ${next.p}%. <button class="primary" data-focus="${esc(next.t)}">Practise it now →</button></div>`:''}
  <div class="grid">
    <a class="card tile lift" href="#syllabus"><span class="ic">📚</span><b>Syllabus</b><span class="mute">Search 13 units & 78 subtopics</span></a>
    <a class="card tile lift" href="#notes"><span class="ic">📝</span><b>Revision notes</b><span class="mute">${NOTES.length} concise note sets</span></a>
    <a class="card tile lift" href="#practice"><span class="ic">🎯</span><b>Topic practice</b><span class="mute">Instant answers & explanations</span></a>
    <a class="card tile lift" href="#cards"><span class="ic">🃏</span><b>Flashcards</b><span class="mute">Tap, flip, remember</span></a>
  </div>
  <div class="card"><h3 style="margin-top:0">📈 Your topic mastery <span class="mute" style="font-weight:500;font-size:13.5px">(tap a topic to practise it)</span></h3>
  ${weak.map(w=>`<button class="opt" data-topic="${esc(w.t)}"><span class="key">${(ICONS[w.t]||'•')}</span><span style="flex:1"><b>${esc(w.t)}</b> <span class="mute">· ${w.n}/${w.total} tried</span><span class="minibar"><i style="width:${w.p||0}%"></i></span></span><b>${w.p===null?'—':w.p+'%'}</b></button>`).join('')}</div>
  ${S.scores.length?`<div class="card"><h3 style="margin-top:0">🏆 Mock history</h3>${S.scores.slice(-8).reverse().map(s=>`<div class="row" style="justify-content:flex-start;gap:14px"><span>Mock ${s.m}</span><b>${s.s}/100</b><span class="minibar" style="flex:1;margin:0"><i style="width:${s.s}%"></i></span><span class="mute">${esc(s.d)}</span></div>`).join('')}</div>`:''}
  <button id="reset">🗑️ Reset my progress</button>`;
  on('[data-topic], [data-focus]',b=>{pendingTopic=b.dataset.topic||b.dataset.focus;location.hash='#practice'});
  on('#reset',()=>{if(confirm('Erase all saved progress?')){try{localStorage.removeItem('mapsych')}catch{}S.seen={};S.wrong={};S.scores=[];S.plan={};mem=S;toast('Progress reset');home()}});
}

function notes(){
  app.innerHTML=`<div class="hero"><span class="chip light">📝 Revision notes</span><h1>Notes that stick</h1><p>${NOTES.length} concise note sets. Press <kbd>/</kbd> anywhere here to search, then tap a card to expand it.</p></div>
  <div class="card searchbox"><div class="searchrow"><input type="search" id="s" placeholder="🔍 Search notes, e.g. Erikson, Weber, hippocampus…" autocomplete="off"><button id="expand">Expand all</button><button id="collapse">Collapse</button></div><p class="mute" id="ncount" aria-live="polite"></p></div>
  <div id="list">${NOTES.map(n=>{let h='',li=[];const flush=()=>{if(li.length){h+=`<ul>${li.join('')}</ul>`;li=[]}};
  n.blocks.forEach(b=>{if(b.li)li.push(`<li>${md(b.li)}</li>`);else{flush();h+=b.p?`<p>${md(b.p)}</p>`:`<div class="scroll"><table>${b.table.map((r,i)=>`<tr>${r.map(x=>i?`<td>${esc(x)}</td>`:`<th>${esc(x)}</th>`).join('')}</tr>`).join('')}</table></div>`}});flush();
  return `<details class="card"><summary>${esc(n.title)}</summary>${h}</details>`}).join('')}</div>`;
  const inp=$('#s'),count=$('#ncount');const upd=()=>{const v=inp.value.toLowerCase().trim();let shown=0;
    $$('details').forEach(d=>{const hit=!v||d.textContent.toLowerCase().includes(v);d.hidden=!hit;if(hit)shown++;if(v)d.open=hit});
    count.textContent=v?`${shown} note set${shown===1?'':'s'} match “${inp.value.trim()}”`:`Showing all ${NOTES.length} note sets`};
  inp.oninput=upd;upd();
  $('#expand').onclick=()=>$$('details').forEach(d=>{if(!d.hidden)d.open=true});
  $('#collapse').onclick=()=>$$('details').forEach(d=>d.open=false);
  setKeys(e=>{if(e.key==='/'&&document.activeElement!==inp){e.preventDefault();inp.focus()}});
}

function practice(){
  if(pendingTopic){const t=pendingTopic;pendingTopic=null;return run(shuffle(QUESTIONS.filter(q=>q.topic===t)),t)}
  const w=Object.keys(S.wrong).length;
  app.innerHTML=`<div class="hero"><span class="chip light">🎯 Topic practice</span><h1>Train topic by topic</h1><p>No timer, instant feedback. Use keys <kbd>A</kbd>–<kbd>D</kbd> to answer and <kbd>Enter</kbd> for the next question. Build a streak! 🔥</p></div>
  <div class="grid">${['All topics',...TOPICS].map(t=>{const qs=QUESTIONS.filter(q=>t==='All topics'||q.topic===t),seen=qs.filter(q=>q.id in S.seen),p=seen.length?Math.round(100*seen.filter(q=>S.seen[q.id]).length/seen.length):null;
    return `<button class="tile lift" data-t="${esc(t)}"><span class="ic">${ICONS[t]||'📘'}</span><b>${esc(t)}</b><span class="mute">${qs.length} questions${p===null?' · not started':' · '+p+'% accuracy'}</span><span class="minibar"><i style="width:${p||0}%"></i></span></button>`}).join('')}</div>
  <button class="primary" id="w" ${w?'':'disabled'}>↩️ Retry my mistakes (${w})</button>${w?'':' <span class="mute">No mistakes saved yet — nice!</span>'}`;
  on('[data-t]',b=>run(shuffle(QUESTIONS.filter(q=>b.dataset.t==='All topics'||q.topic===b.dataset.t)),b.dataset.t));
  on('#w',()=>run(shuffle(QUESTIONS.filter(q=>S.wrong[q.id])),'My mistakes'));
}
function run(list,label='Practice'){
  let i=0,score=0,streak=0,best=0,answered=false;
  const show=()=>{
    answered=false;
    if(i>=list.length){const pct=list.length?Math.round(100*score/list.length):0;
      app.innerHTML=`<div class="card empty" style="text-align:center"><div style="font-size:52px">${pct>=80?'🏆':pct>=40?'🎉':'💪'}</div><h2>${score}/${list.length} correct (${pct}%)</h2>
      <p class="mute">Best streak: 🔥 ${best} in a row</p><p><button class="primary" id="again">🔁 Practise again</button> <button id="b">← Back to topics</button></p></div>`;
      if(pct>=40)confetti();toast(pct>=40?'Great work — above the 40% pass mark!':'Keep going — review the notes and retry');
      on('#b',practice);on('#again',()=>run(shuffle(list),label));setKeys(null);return}
    const q=list[i];
    app.innerHTML=`<div class="row"><span class="chip">${esc(label)}</span><span class="mute">Question ${i+1} of ${list.length} · ${esc(q.topic)}</span><span class="streak" title="Current streak">🔥 ${streak}</span><button id="end">✕ End</button></div>
    <div class="pbar"><i style="width:${Math.round(100*i/list.length)}%"></i></div>
    <div class="card"><h3 style="margin-top:0">${esc(q.q)}</h3>
    ${q.o.map((o,j)=>`<button class="opt" data-j="${j}"><span class="key">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}
    <div id="fb" aria-live="polite"></div></div>`;
    on('#end',practice);
    const answer=b=>{if(answered)return;answered=true;const right=+b.dataset.j===q.a;record(q,right);save();
      if(right){score++;streak++;best=Math.max(best,streak)}else streak=0;
      $$('.opt').forEach((e,j)=>{e.disabled=true;if(j===q.a)e.classList.add('ok')});if(!right)b.classList.add('bad');
      $('#fb').innerHTML=`<div class="feedback ${right?'':'no'}"><p><b>${right?'✅ Correct!':'❌ Not quite — answer: '+esc(q.o[q.a])}</b><br><span class="mute">${esc(q.why)}</span></p><button class="primary" id="nx">${i+1>=list.length?'See my result 🏁':'Next question →'}</button></div>`;
      $('.streak').textContent='🔥 '+streak;on('#nx',()=>{i++;show()});$('#nx').focus()};
    on('.opt',answer);
    setKeys(e=>{const k=e.key.toLowerCase();const j='abcd'.indexOf(k)>=0?'abcd'.indexOf(k):('1234'.indexOf(k)>=0?'1234'.indexOf(k):-1);
      if(!answered&&j>=0&&$$('.opt')[j])answer($$('.opt')[j]);else if(answered&&(e.key==='Enter'||e.key===' ')){e.preventDefault();i++;show()}});
  };show();
}

function mock(){
  if(S.exam)return exam();
  app.innerHTML=`<div class="hero"><span class="chip light">⏱️ Timed mocks</span><h1>Exam-day rehearsal</h1><p>50 questions · 60 minutes · 2 marks each · 40 to pass. The clock keeps running if you leave the page — just like the real thing.</p></div>
  <div class="grid">${[1,2,3].map(m=>{const best=S.scores.filter(s=>s.m===m).sort((a,b)=>b.s-a.s)[0];
    return `<button class="tile lift" data-m="${m}"><span class="ic">${['📗','📘','📙'][m-1]}</span><b>Mock test ${m}</b><span class="mute">${best?`Best so far: ${best.s}/100 ${best.s>=40?'✅':'· below pass'}`:'Not attempted yet'}</span><span class="minibar"><i style="width:${best?best.s:0}%"></i></span></button>`}).join('')}</div>
  <div class="card">💡 <b>Strategy:</b> answer every question (no negative marking is mentioned in current notice summaries — check your admit card), flag the hard ones in your head, and use the number grid to jump around.</div>`;
  on('[data-m]',b=>{S.exam={m:+b.dataset.m,end:Date.now()+36e5,ans:{}};save();toast('Mock '+b.dataset.m+' started — good luck! 🍀');exam()});
}
function exam(){
  const E=S.exam,list=QUESTIONS.filter(q=>q.mock===E.m);
  app.innerHTML=`<div class="card timer row"><b>⏱️ Mock ${E.m}</b><span id="t" style="font-weight:800;font-variant-numeric:tabular-nums"></span><span class="mute" id="prog"></span><button class="primary" id="sub">Submit ✓</button></div>
  <div class="pbar"><i id="examBar" style="width:0%"></i></div>
  <div class="card jump">${list.map((q,i)=>`<button data-go="${i}" class="${q.id in E.ans?'done':''}" aria-label="Go to question ${i+1}">${i+1}</button>`).join('')}</div>
  ${list.map((q,i)=>`<div class="card" id="q${i}"><p><b>${i+1}. ${esc(q.q)}</b> <span class="chip">${esc(q.topic)}</span></p>${q.o.map((o,j)=>`<button class="opt ${E.ans[q.id]===j?'sel':''}" data-q="${q.id}" data-i="${i}" data-j="${j}"><span class="key">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>`).join('')}`;
  const updProg=()=>{const a=Object.keys(E.ans).length;$('#prog').textContent=`${a}/${list.length} answered`;$('#examBar').style.width=Math.round(100*a/list.length)+'%'};
  updProg();
  on('[data-go]',b=>document.getElementById('q'+b.dataset.go).scrollIntoView({block:'center',behavior:'smooth'}));
  on('.opt',b=>{if(Date.now()>=E.end)return finish();E.ans[b.dataset.q]=+b.dataset.j;save();b.parentNode.querySelectorAll('.opt').forEach(e=>e.classList.toggle('sel',e===b));app.querySelector(`[data-go="${b.dataset.i}"]`).classList.add('done');updProg()});
  on('#sub',()=>{const left=list.length-Object.keys(E.ans).length;if(!left||confirm(left+' unanswered. Submit anyway?'))finish()});
  const t=()=>{const s=Math.max(0,Math.ceil((E.end-Date.now())/1000));const el=$('#t');if(!el)return clearInterval(tick);
    el.textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;$('.timer').classList.toggle('low',s<=300);if(!s)finish()};
  tick=setInterval(t,1000);t();
}
function finish(){
  clearInterval(tick);const E=S.exam;if(!E)return;const list=QUESTIONS.filter(q=>q.mock===E.m);let c=0;
  list.forEach(q=>{const r=E.ans[q.id]===q.a;if(r)c++;record(q,r)});
  S.scores.push({m:E.m,s:c*2,d:new Date().toLocaleDateString()});S.exam=null;save();scrollTo(0,0);
  if(c*2>=40)confetti();
  app.innerHTML=`<div class="card empty" style="text-align:center"><div style="font-size:52px">${c*2>=80?'🏆':c*2>=40?'🎉':'💪'}</div><h2>Score: <span data-count="${c*2}">0</span>/100</h2><p>${c*2>=80?'Outstanding — merit-list territory!':c*2>=40?'Above the 40% pass mark. Now push toward 80.':'Below the 40% pass mark. Review the explanations below, then retry.'}</p><p><a class="btn primary" href="#mock">↩️ Back to mocks</a> <a class="btn" href="#practice">🎯 Practise weak topics</a></p></div>
  ${list.map((q,i)=>{const a=E.ans[q.id];return `<div class="card"><p><b>${i+1}. ${esc(q.q)}</b></p><p style="color:var(--${a===q.a?'ok':'bad'})">Your answer: ${a===undefined?'not answered':esc(q.o[a])}</p>${a===q.a?'':`<p>Correct: <b>${esc(q.o[q.a])}</b></p>`}<p class="mute">${esc(q.why)}</p></div>`}).join('')}`;
  animateCounts();
}

function cards(topic='All topics'){
  const list=shuffle(QUESTIONS.filter(q=>topic==='All topics'||q.topic===topic));let i=0,flip=false;
  const show=()=>{const q=list[i];
    app.innerHTML=`<div class="hero"><span class="chip light">🃏 Flashcards</span><h1>Flip & remember</h1><p>Say the answer out loud, then tap the card (or press <kbd>Space</kbd>) to flip it. Arrow keys move between cards.</p></div>
    <div class="row"><select id="sel" aria-label="Topic">${['All topics',...TOPICS].map(t=>`<option ${t===topic?'selected':''}>${t}</option>`).join('')}</select>
    <span class="mute">Card ${i+1} of ${list.length} · ${esc(q.topic)}</span><button id="sh">🔀 Shuffle</button></div>
    <div class="pbar"><i style="width:${Math.round(100*(i+1)/list.length)}%"></i></div>
    <button class="flip" id="f" aria-label="Flashcard, activate to flip"><span class="flip-in">
      <span class="face front"><span class="tag">❓ Question · tap to flip</span>${esc(q.q)}</span>
      <span class="face back"><span class="tag">✅ Answer</span><b>${esc(q.o[q.a])}</b><span class="why">${esc(q.why)}</span></span>
    </span></button>
    <div class="row" style="margin-top:16px"><button id="p">← Previous</button>
    <span><button id="know">✅ Got it</button> <button id="dont">🤔 Still learning</button></span>
    <button class="primary" id="n">Next →</button></div>`;
    $('#sel').onchange=e=>cards(e.target.value);
    const flipIt=()=>{flip=!flip;$('#f').classList.toggle('flipped',flip)};
    const go=d=>{i=(i+list.length+d)%list.length;flip=false;show()};
    on('#f',flipIt);on('#n',()=>go(1));on('#p',()=>go(-1));on('#sh',()=>cards(topic));
    on('#know',()=>{record(q,true);save();toast('Marked as known ✅');go(1)});
    on('#dont',()=>{record(q,false);save();toast('Saved to your mistakes for practice 🤔');go(1)});
    setKeys(e=>{if(e.key===' '){e.preventDefault();flipIt()}else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)});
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
  setKeys(e=>{if(e.key==='/'&&document.activeElement!==inp){e.preventDefault();inp.focus()}});
  render();
}

function plan(){
  const P=[["23–27 Dec","Submit application; take Mock 1 cold"],["28–31 Dec","Foundations, biology, sensation and perception"],["1–3 Jan","Learning, memory, thinking, motivation, emotion"],["4–5 Jan","Intelligence, personality, development"],["6–8 Jan","Social and abnormal psychology"],["9–10 Jan","Research methods and statistics"],["11–12 Jan","Counselling and industrial-organisational"],["13 Jan","Mock 2 and review errors"],["14 Jan","Mock 3, confused pairs, admit card"]];
  const render=()=>{const done=P.filter((_,i)=>S.plan[i]).length,pct=Math.round(100*done/P.length);
    $('#planHead').innerHTML=`<div class="row"><span><b data-count="${pct}" data-suffix="%">0%</b> complete · ${done}/${P.length} steps</span><span>${pct===100?'🎉 Plan complete — you are exam-ready!':pct>=50?'🔥 Over halfway there!':'🌱 Small steps daily win.'}</span></div><div class="pbar"><i style="width:${pct}%"></i></div>`;animateCounts()};
  app.innerHTML=`<div class="hero"><span class="chip light">🗓️ Study plan</span><h1>Your road to 1 Magh</h1><p>A focused day-by-day plan. Tick steps off as you finish — your progress bar fills as you go.</p></div>
  <div class="card" id="planHead"></div>
  ${P.map((p,i)=>`<label class="card planitem ${S.plan[i]?'done':''}"><input type="checkbox" data-i="${i}" ${S.plan[i]?'checked':''}><span><b>${p[0]}</b><br>${p[1]}</span></label>`).join('')}`;
  $$('[data-i]').forEach(c=>c.onchange=()=>{S.plan[c.dataset.i]=c.checked;save();c.closest('.planitem').classList.toggle('done',c.checked);
    if(c.checked)toast('Step done — keep the streak alive! ✅');if(P.every((_,i)=>S.plan[i]))confetti();render()});
  render();
}

const PAGES={home,syllabus,notes,practice,mock,cards,plan};
const ORDER=['home','syllabus','notes','practice','mock','cards','plan'];
function route(){clearInterval(tick);setKeys(null);const k=location.hash.slice(1)in PAGES?location.hash.slice(1):'home';
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+k));
  app.style.animation='none';void app.offsetWidth;app.style.animation='';PAGES[k]();animateCounts();scrollTo({top:0,behavior:'instant'})}
document.querySelectorAll('nav a').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)route()});
addEventListener('hashchange',route);
/* Theme toggle */
const themeBtn=document.getElementById('themeBtn');
const syncTheme=()=>themeBtn.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';
themeBtn.onclick=()=>{const next=document.documentElement.dataset.theme==='dark'?'light':(document.documentElement.dataset.theme==='light'?'dark':(matchMedia('(prefers-color-scheme: dark)').matches?'light':'dark'));
  document.documentElement.dataset.theme=next;try{localStorage.setItem('mapsych-theme',next)}catch{}syncTheme();toast(next==='dark'?'🌙 Dark theme on':'☀️ Light theme on')};
syncTheme();
/* Back-to-top + global shortcuts (1–7 tabs) */
const toTop=document.getElementById('toTop');
addEventListener('scroll',()=>toTop.classList.toggle('show',scrollY>600),{passive:true});
toTop.onclick=()=>scrollTo({top:0,behavior:'smooth'});
addEventListener('keydown',e=>{const tag=(document.activeElement||{}).tagName;
  if(keyFn||S.exam||tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||e.metaKey||e.ctrlKey||e.altKey)return;
  const n=parseInt(e.key,10);if(n>=1&&n<=7&&location.hash.slice(1)!==ORDER[n-1]){location.hash='#'+ORDER[n-1]}});
route();
