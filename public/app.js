'use strict';
const $=s=>document.querySelector(s), body=document.body, mobile=()=>innerWidth<=740;
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let chats=[], current=null, file='', busy=false, health={}, timer;
const toast=text=>{
 clearTimeout(timer); $('#toast').textContent=text; $('#toast').hidden=false;
 timer=setTimeout(()=>$('#toast').hidden=true,4400);
};
async function api(action,payload={},upload=null){
 if(typeof hosted==='function')return hosted(action,payload,upload);
 const response=await fetch('/api/'+action,upload?{method:'POST',headers:{Chat:current.id,Filename:encodeURIComponent(upload.name)},body:upload}:
 payload===null?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat:current?.id,...payload})});
 const data=await response.json();
 if(!response.ok) throw Error(data.error);
 return data;
}
async function lock(fn){
 if(busy)return toast('Please wait for the current request.');
 busy=true; $('#send').disabled=true; $('#status').textContent='Working…';
 try{await fn()}catch(e){toast(e.message)}
 finally{busy=false; $('#send').disabled=false; $('#status').textContent=health.ai?'Gemini available':'Source search';}
}
function theme(light){
 body.classList.toggle('light',light);localStorage.setItem('appearance',light?'light':'dark');
 $('#theme').textContent=light?'☾　Dark mode':'☀　Light mode';
}
theme(localStorage.getItem('appearance')!=='dark');
$('#theme').onclick=()=>theme(!body.classList.contains('light'));
body.classList.toggle('collapsed',mobile());
$('#close').onclick=$('#menu').onclick=()=>body.classList.toggle('collapsed');
function historyList(){
 const term=$('#filter').value.toLowerCase();
 const items=chats.filter(c=>[c.title,...c.turns.map(t=>t.query+' '+(t.answer||''))].join(' ').toLowerCase().includes(term));
 $('nav').innerHTML=items.map(c=>'<div class="row '+(current?.id===c.id&&!$('#chat').hidden?'active':'')+'"><button title="'+esc(c.title)+'">'+esc(c.title)+'</button><button title="Rename">✎</button><button title="Delete chat">×</button></div>').join('')||'<small>No saved chats here yet.</small>';
 $('nav').querySelectorAll('.row').forEach((r,i)=>{
  const c=items[i], [open,edit,del]=r.children;
  open.onclick=()=>{if(!busy)show(c)};
  edit.onclick=()=>lock(async()=>{
   const title=prompt('Rename chat',c.title);
   if(title?.trim()){Object.assign(c,await api('rename',{chat:c.id,title}));historyList();if(current===c&&!$('#chat').hidden)$('#title').textContent=c.title;}
  });
  del.onclick=()=>lock(async()=>{
   if(!confirm('Delete this chat and all its documents?'))return;
   await api('delete',{chat:c.id});chats=chats.filter(x=>x!==c);
   if(current===c)show(null);else historyList();
  });
 });
}
$('#filter').oninput=historyList;
function show(c){
 current=c;file=c?.turns.at(-1)?.file||'';
 if(!c?.files.some(f=>f.id===file))file=c?.files.at(-1)?.id&& !c.turns.length?c.files.at(-1).id:'';
 $('#chat').hidden=false; $('#lab').hidden=true; $('textarea').value='';resize();
 if(mobile())body.classList.add('collapsed');
 render();
}
$('#new').onclick=()=>{if(!busy){$('#filter').value='';show(null);$('textarea').focus()}};
async function ensure(){
 if(!current){current=await api('new'); chats.unshift(current);}
}
function controls(){
 const files=current?.files||[];
 $('#files').replaceChildren();
 if(files.length){
  for(const f of [{id:'',name:'Constitution'},...files]){
   const btn=document.createElement('button');btn.textContent=f.name;btn.className=file===f.id?'active':'';
   btn.onclick=()=>{if(!busy){file=f.id;controls()}};
   $('#files').append(btn);
   if(f.id){
    const remove=document.createElement('button');remove.textContent='×';remove.title='Remove '+f.name;
    remove.onclick=()=>lock(async()=>{
     if(!confirm('Remove this document? Past messages keep their cited excerpts.'))return;
     Object.assign(current,await api('remove',{file:f.id}));if(file===f.id)file='';controls();
    });$('#files').append(remove);
   }
  }
 }
 const m=$('#method');
 m.options[1].disabled=m.options[2].disabled=!!file||!health.dense_index;
 if(m.options[1].disabled)m.value='bm25';
 $('#ai').disabled=!health.ai;
 $('#follow').disabled=!current?.turns.some(t=>t.file===file);
 if($('#follow').disabled)$('#follow').checked=false;
 $('#hint').textContent=$('#ai').checked?'Gemini receives your question and retrieved passages.':m.value!=='bm25'?'Gemini embeds the query. Answers show retrieved evidence.':file?'Document sent to the server for BM25 search.':'27th Amendment snapshot · Study summaries only · Verify the official text';
}
$('#ai').onchange=$('#method').onchange=controls;
const lang=()=>$('#lang').value;
$('#lang').value=localStorage.getItem('language')||'en';
function translate(){
 const ru=lang()==='ru';
 $('#new').textContent=ru?'＋　Nayi chat':'＋　New chat';
 $('#library').textContent=ru?'▤　Aain ke articles':'▤　Article library';
 $('#filter').placeholder=ru?'Chat talash karein':'Search chats';
 $('textarea').placeholder=ru?'Apna sawal likhein ya file lagayein…':'Ask a question or attach a document…';
 $('h4').textContent=ru?'Pichli guftagu':'Chat history';
}
translate();
$('#lang').onchange=()=>{localStorage.setItem('language',lang());translate();if(!$('#chat').hidden)render()};
$('#dismiss').onclick=()=>$('dialog').close();
const saved = new Set(JSON.parse(localStorage.getItem('savedArticles') || '[]'));
function askArticle(section){
 $('dialog').close();
 if($('#chat').hidden)show(null);
 file='';controls();$('#follow').checked=false;
 $('textarea').value='Article '+section;
 $('form').requestSubmit();
}
async function library(onlySaved=false){
 const docs=await (await fetch('/articles.json')).json();
 const catalog=$('#catalog');
 catalog.innerHTML=`<small>PAKISTAN · 27TH AMENDMENT</small><h2>Article library</h2>
 <input type="search" id="find" placeholder="Search by number, topic or keyword" aria-label="Find article">
 <div class="row selectors"><select id="category" aria-label="Category"><option value="">All topics</option>${[...new Set(docs.map(d=>d.category))].map(c=>'<option>'+esc(c)+'</option>').join('')}</select>
 <label><input type="checkbox" id="favorites"> Saved only</label></div>
 <small id="total" aria-live="polite"></small><div id="entries"></div>`;
 $('#favorites').checked=onlySaved;
 function list(){
  const q=$('#find').value.trim().toLowerCase();
  const category=$('#category').value;
  const rows=docs.filter(d=>(!category||d.category===category)&&(!$('#favorites').checked||saved.has(d.section))&&
   (/^(article\s*)?\d+[a-z]?$/i.test(q)?d.section.toLowerCase()===q.replace(/^article\s*/,''):[d.citation,d.ru,d.text,d.aliases].join(' ').toLowerCase().includes(q)));
  $('#total').textContent=rows.length?rows.length+' of '+docs.length+' entries':'No results. Try another keyword or clear the filters.';
  $('#entries').replaceChildren();
  rows.forEach(d=>{
   const item=document.createElement('details');
   item.innerHTML=`<summary>${esc(d.citation)}</summary><small>${esc(d.category)} · PDF p. ${d.printed_page}</small><p>${esc(lang()==='ru'?d.ru:d.text)}</p>
    <div class="row"><button class="chip">Ask in chat</button><button class="save"></button><a target="_blank" rel="noopener" href="${esc(d.source_url)}">Official PDF →</a></div>`;
   item.querySelector('button').onclick=()=>askArticle(d.section);
   const star=item.querySelector('.save');
   const label=()=>star.textContent=saved.has(d.section)?'★ Saved':'☆ Save';
   label();
   star.onclick=()=>{
    if(saved.has(d.section))saved.delete(d.section);else saved.add(d.section);
    localStorage.setItem('savedArticles',JSON.stringify([...saved]));
    label();if($('#favorites').checked)list();
   };
   if(rows.length===1)item.open=true;
   $('#entries').append(item);
  });
 }
 $('#find').oninput=$('#favorites').onchange=$('#category').onchange=list;
 list();$('dialog').showModal();$('#find').focus();
}
$('#library').onclick=()=>lock(()=>library());
$('#saved').onclick=()=>lock(()=>library(true));
const skyline=`<svg viewBox="0 0 340 216" aria-hidden="true" class="sky">
 <circle cx="220" cy="90" r="64" fill="#efc47b"/>
 <path fill="#417867" d="M0 181L53 132 83 139 145 95 182 125 268 71 303 95 340 80V216H0Z"/>
 <path fill="#285c51" d="M0 196L74 167 135 135 204 159 288 113 340 136V216H0Z"/>
 <g id="spire"><path fill="#f6ecd4" d="M74 193L77 53 80 14 83 53 86 193Z"/><path fill="#9dbab0" d="M80 14L83 53 86 193H80Z"/><path stroke="#275d50" stroke-width="3" d="M74 63H86M74 69H86M74 84H86"/></g>
 <use href="#spire" transform="translate(218 0)"/><use href="#spire" transform="translate(67 46) scale(.75)"/><use href="#spire" transform="translate(190 46) scale(.75)"/>
 <path fill="#faf3df" d="M89 176L189 86 289 176Z"/><path fill="#b4cec0" d="M189 86L145 176H89ZM189 86L289 176H233Z"/>
 <path fill="#1c5146" d="M150 176L189 101 228 176Z"/><path stroke="#b4cec0" stroke-width="3" d="M189 105V176M181 122V176M197 122V176M172 139V176M206 139V176M163 157V176M215 157V176"/>
 <path fill="#fff4db" d="M67 176H314V182H67ZM48 193H330V199H48Z"/><path stroke="#e5dabb" stroke-width="11" stroke-dasharray="4 7" d="M72 187H310"/>
 <path fill="#103f38" d="M0 201Q120 183 236 202L340 186V216H0Z"/><path fill="none" stroke="#f3e9c9" stroke-width="2" d="M105 56q5 -2 9 4q2 -7 9 -7M141 43q4 -1 7 4q2 -5 7 -5"/>
</svg>`;
const icons=['M2 8l10-5 10 5-10 5z M6 10v7q6 5 12 0v-7 M22 8v8','M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M9 12l2 2 4-5','M5 3h10l4 4v14H5z M9 11h6M9 15h5M14 3v5h5','M12 3v18M5 6h14M6 6l-4 9q4 4 8 0L6 6M18 6l-4 9q4 4 8 0L18 6M7 21h10'];
const ur=[['Taleem','Muft taleem kis umar tak milti hai?'],['Raazdari','Ghar ki raazdari ka kya haq hai?'],['Maloomat','Kya shehri sarkari maloomat hasil kar sakte hain?'],['Insaf','Munsifana samaat ka kya matlab hai?']];
const en=[['Education','What ages qualify for free education?'],['Civil liberties','How is privacy at home protected?'],['Public records','Who can access public information?'],['Justice','What does a fair trial involve?']];
function render(){
 historyList();controls();
 $('#title').textContent=current?.title||'New chat';
 const thread=$('#thread');
 thread.replaceChildren();
 if(!current?.turns.length && !current?.files.length){
  const ru=lang()==='ru',ideas=ru?ur:en;
  thread.innerHTML=`<div class="welcome"><div class="hero">${skyline}<div class="eyebrow">CIVICLENS　 /　 PAKISTAN</div>
   <h1>${ru?'Aap ke huqooq kya hain?':'Know your rights<br>in Pakistan.'}</h1>
   <button id="browse">${ru?'Aain dekhein':'Browse the Constitution'}　→</button></div>
   <div class="sectionline"><b>${ru?'Sawal chunein':'Try a question'}</b><small>${health.documents} ${ru?'hawalay':'entries'} · 27th Amendment</small></div>
   <div class="cards">${ideas.map(([a,b],i)=>`<button><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg><span><small>${a}</small>${b}</span><i>→</i></button>`).join('')}</div></div>`;
  $('#browse').onclick=$('#library').onclick;
  thread.querySelectorAll('.cards button').forEach((btn,i)=>btn.onclick=()=>{if(!busy){$('textarea').value=ideas[i][1];$('form').requestSubmit()}});
 }else if(!current.turns.length){thread.innerHTML='<div class="welcome"><b class="logo">◈</b><h1>Your document is ready</h1><p>Choose a source above the message box and ask a question.</p></div>'}else for(const t of current.turns){
  const first=t.results[0],roman=t.lang==='ru';
  const article=document.createElement('article');
  article.innerHTML='<div class="bubble" dir="auto">'+esc(t.query)+'</div><div class="row"><strong>◈ CivicLens</strong> <span class="chip">'+(first?.match==='exact'?'Exact lookup':esc(t.method.toUpperCase()))+(t.follow?' · Follow-up':'')+'</span></div><small>'+esc(t.notice||'')+'</small><div class="response" dir="auto">'+esc(t.answer||(first?(roman?'Qareebi hawala · ':'Top match · ')+first.citation+'\n'+first.text:(roman?'Koi munasib hawala nahi mila. Doosray alfaaz istemal karein.':'No matching passage found. Try another phrase or source.')))+'</div>'+
   (first?'<details><summary>'+t.results.length+' sources · '+(t.file?'Uploaded text':(first.edition||'2024')+' summaries')+'</summary>'+t.results.map((r,j)=>'<p><b>[S'+(j+1)+'] '+esc(r.citation)+'</b><small>Rank '+r.rank+' · Score '+r.score+' · '+esc(r.id)+' · PDF p. '+esc(r.printed_page)+'</small>'+esc(r.text)+(r.source_url?.startsWith('https://')?' <a target="_blank" rel="noopener" href="'+esc(r.source_url)+'">Official PDF →</a>':'')+'</p>').join('')+'</details>':'');
  if(first?.category){
   const badge=document.createElement('small');
   badge.textContent=first.category==='Policy principles'?'Policy principle · See Article 30 for limits on enforcement':first.category;
   article.querySelector('.response').before(badge);
  }
  if(first){
   const links=document.createElement('div');
   t.results.forEach((r,j)=>{
    const btn=document.createElement('button');btn.className='chip';btn.textContent='S'+(j+1)+' · '+(r.section||r.id);
    btn.title=r.citation;btn.onclick=()=>{article.querySelector('details').open=true;const target=article.querySelectorAll('details p')[j];target.scrollIntoView({block:'center'});target.animate([{background:'var(--tint)'},{background:'transparent'}],1400)};
    links.append(btn);
   });
   article.querySelector('details').before(links);
   if(!t.file){
    const next=document.createElement('button');next.className='next';
    next.textContent=roman?'Article '+first.section+' ka khulasa dekhein':'Explore Article '+first.section;
    next.onclick=()=>askArticle(first.section);
    article.append(next);
   }
  }
  thread.append(article);
 }
 $('#scroll').scrollTop=$('#scroll').scrollHeight;
}
$('#attach').onclick=()=>{if(!busy)$('#upload').click()};
$('#upload').onchange=e=>{
 const f=e.target.files[0]; e.target.value='';if(!f)return;
 lock(async()=>{
  if(!f.size||f.size>4000000)throw Error('Select a nonempty file up to 4 MB.');
  await ensure();Object.assign(current,await api('upload',{},f));file=current.files.at(-1).id;
  render();toast(current.files.at(-1).count+' passages ready for search');$('textarea').focus();
 });
};
function resize(){const t=$('textarea');t.style.height='auto';t.style.height=Math.min(t.scrollHeight+2,170)+'px'}
$('textarea').oninput=resize;
$('textarea').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('form').requestSubmit()}};
$('form').onsubmit=e=>{
 e.preventDefault();const query=$('textarea').value.trim();if(!query)return;
 lock(async()=>{
  const options={lang:lang(),query,file,method:$('#method').value,follow:$('#follow').checked},mode=$('#ai').checked?'ask':'search';
  await ensure();Object.assign(current,await api(mode,options));
  chats=[current,...chats.filter(x=>x!==current)];
  if($('textarea').value.trim()===query)$('textarea').value='';
  resize();render();
 });
};
const metrics=['Recall','Precision','MRR','nDCG'];
const colors=['var(--accent)','var(--blue)','var(--gold)'];
function measure(row,k){
 const relevant=row.relevant_ids.split(' | ').filter(Boolean);
 const ranked=row.top_ids.split(' | ').filter(Boolean).slice(0,k);
 const hits=ranked.map(id=>relevant.includes(id));
 const count=hits.filter(Boolean).length;
 const dcg=values=>values.reduce((s,v,i)=>s+Number(v)/Math.log2(i+2),0);
 return [count/relevant.length,count/k,count?1/(1+hits.indexOf(true)):0,dcg(hits)/dcg(relevant.slice(0,k).map(()=>1))];
}
$('#eval').onclick=()=>lock(()=>evaluation(true));
async function evaluation(live){
 const rows=live?await (await fetch('/live.json')).json():await api('evaluation',null);
 const methods=[...new Set(rows.map(x=>x.method))];
 const lab=$('#lab');lab.hidden=false;$('#chat').hidden=true;
 if(mobile())body.classList.add('collapsed');
 historyList();$('#title').textContent='Evaluation';
 lab.innerHTML='<small>RETRIEVAL LAB　/　CONSTITUTION</small><h1>How well did search perform?</h1><select id="dataset" aria-label="Evaluation dataset"><option value="live">Expanded · Bilingual</option><option value="pilot">2024 pilot · Methods</option></select><p class="muted">'+(live?'BM25 with chat aliases · 20 paired development questions in English and Roman Urdu. One target per question. These examples are not a held-out test.':'Archived 2024 pilot · 14 summaries · 20 English questions.')+' Uploads and generated answers are excluded.</p><div class="box"><div class="row"><strong>Average scores</strong><select id="k" aria-label="Results per question">'+[5,4,3,2,1].map(n=>'<option value="'+n+'">Top '+n+'</option>').join('')+'</select></div><div id="bars"></div><small>Select a metric bar to see individual questions. Scores range from 0 to 1.</small></div><div class="box"><div class="row"><select id="met" aria-label="Metric">'+metrics.map(m=>'<option>'+m+'</option>').join('')+'</select><select id="which" aria-label="Method">'+methods.map(m=>'<option>'+esc(m)+'</option>').join('')+'</select></div><p id="desc"></p><div class="plot"></div><div id="detail"></div></div><a download href="'+(live?'/live.csv':'/results.csv')+'" >Download rankings CSV ↓</a><p class="muted">Run python prepare.py to refresh the bilingual scores. The original experiment uses evaluate.py.</p>';
 $('#dataset').value=live?'live':'pilot';
 $('#dataset').onchange=e=>lock(()=>evaluation(e.target.value==='live'));
 let chosen=0;
 function draw(){
  const k=Number($('#k').value),index=$('#met').selectedIndex;
  const bars=$('#bars');bars.replaceChildren();
  methods.forEach((name,j)=>{
   const set=rows.filter(r=>r.method===name);
   const heading=document.createElement('h4');heading.textContent=name.toUpperCase()+' · '+set.length+' questions';bars.append(heading);
   metrics.forEach((metric,i)=>{
    const v=set.reduce((s,r)=>s+measure(r,k)[i],0)/set.length;
    const btn=document.createElement('button');btn.className='bar';
    btn.innerHTML='<span>'+metric+'@'+k+'</span><span class="track"><i style="width:'+v*100+'%;background:'+colors[j%3]+'"></i></span>'+v.toFixed(4);
    btn.onclick=()=>{$('#met').selectedIndex=i;$('#which').selectedIndex=j;draw()};bars.append(btn);
   });
  });
  const set=rows.filter(r=>r.method===$('#which').value);
  chosen=Math.min(chosen,set.length-1);
  $('#desc').textContent=['Share of relevant articles found.','Share of result slots filled by relevant articles.','A first hit at rank two scores 0.5. Missing hits score zero.','Higher scores reward relevant articles closer to the top.'][index];
  const plot=$('.plot');plot.replaceChildren();
  function select(i){
   chosen=i;
   [...plot.children].forEach((b,n)=>b.classList.toggle('selected',n===i));
   const r=set[i];
   $('#detail').innerHTML='<p><b>'+esc(r.query)+'</b></p><p class="accent">'+esc(r.query_id)+' · '+metrics[index]+'@'+k+' = '+measure(r,k)[index].toFixed(4)+'</p><small>Relevant articles</small>'+esc(r.relevant_ids)+'<small>Retrieved in rank order</small>'+esc(r.top_ids.split(' | ').slice(0,k).join(' → ')||'No matches');
  }
  set.forEach((r,i)=>{
   const score=measure(r,k)[index],btn=document.createElement('button');
   btn.title=r.query_id+' · '+score.toFixed(4)+' — '+r.query;
   btn.innerHTML='<span><i style="height:'+score*100+'%;background:'+colors[$('#which').selectedIndex%3]+'"></i></span>'+(i+1);
   btn.onclick=()=>select(i);plot.append(btn);
  });select(chosen);
 }
 $('#k').onchange=$('#met').onchange=$('#which').onchange=draw;draw();
}
lock(async()=>{
 [health,chats]=await Promise.all([api('health',null),api('chats')]);
 show(null);
});
