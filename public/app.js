'use strict';
const glyphs={"scale": "<path d=\"M12 3v18\"/><path d=\"m19 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1\"/><path d=\"m5 8 3 8a5 5 0 0 1-6 0zV7\"/><path d=\"M7 21h10\"/>", "panel-left": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/>", "plus": "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>", "book-open": "<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>", "bookmark": "<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>", "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/>", "moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>", "paperclip": "<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\"/>", "arrow-up": "<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>", "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>", "refresh-cw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>", "printer": "<path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"/><path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\"/><rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\"/>", "columns-3": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"M15 3v18\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>", "search": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>", "x": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>", "user-round": "<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>", "download": "<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>"};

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
 body.classList.add('busy');busy=true; $('#send').disabled=true; $('#status').textContent='Working…';
 try{await fn()}catch(e){toast(e.message)}
 finally{body.classList.remove('busy');busy=false; $('#send').disabled=false; $('#status').textContent=health.ai?'Gemini available':'Source search';}
}
function theme(light){
 body.classList.toggle('light',light);localStorage.setItem('appearance',light?'light':'dark');
 $('#theme').innerHTML=icon(light?'moon':'sun')+(light?'Dark mode':'Light mode');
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
 suggestions();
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
 navigation();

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
async function library(onlySaved=false,recent=false){
 const viewed=JSON.parse(localStorage.getItem('viewed')||'[]');
 const docs=await (await fetch('/articles.json')).json();
 const catalog=$('#catalog');
 catalog.innerHTML=`<small>PAKISTAN · 27TH AMENDMENT</small><h2>${recent?'Recent articles':'Article library'}</h2>
 <input type="search" id="find" placeholder="Search by number, topic or keyword" aria-label="Find article">
 <div class="row selectors"><select id="category" aria-label="Category"><option value="">All topics</option>${[...new Set(docs.map(d=>d.category))].map(c=>'<option>'+esc(c)+'</option>').join('')}</select>
 <label><input type="checkbox" id="favorites"> Saved only</label></div>
 <small id="total" aria-live="polite"></small><div id="entries"></div>`;
 $('#favorites').checked=onlySaved;
 function list(){
  const q=$('#find').value.trim().toLowerCase();
  const category=$('#category').value;
  const rows=docs.filter(d=>(!recent||viewed.includes(d.section))&&(!category||d.category===category)&&(!$('#favorites').checked||saved.has(d.section))&&
   (/^(article\s*)?\d+[a-z]?$/i.test(q)?d.section.toLowerCase()===q.replace(/^article\s*/,''):[d.citation,d.ru,d.text,d.aliases].join(' ').toLowerCase().includes(q)));
  if(recent)rows.sort((a,b)=>viewed.indexOf(a.section)-viewed.indexOf(b.section));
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
   item.ontoggle=()=>{if(item.open)remember(d.section)};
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
function render(animate=false){
 $('#export').hidden=!current?.turns.length;
 historyList();controls();
 $('#title').textContent=current?.title||'New chat';
 const thread=$('#thread');
 thread.replaceChildren();
 if(!current?.turns.length && !current?.files.length){
  const ru=lang()==='ru',ideas=ru?ur:en;
  thread.innerHTML=`<div class="welcome"><div class="hero">${skyline}<div class="eyebrow">PAKISTAN　 /　 RESEARCH DESK</div>
   <h1>${ru?'Aap ke huqooq kya hain?':'Know your rights<br><em>in Pakistan.</em>'}</h1>
   <button id="browse">${ru?'Aain dekhein':'Browse the Constitution'}　→</button></div>
   <div class="sectionline"><b>${ru?'Sawal chunein':'Start exploring'}</b><small>${health.documents} ${ru?'hawalay':'entries'} · 27th Amendment</small></div>
   <div class="cards">${ideas.map(([a,b],i)=>`<button><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg><span><small>${a}</small>${b}</span><i>→</i></button>`).join('')}</div></div>`;
  $('#browse').onclick=$('#library').onclick;
  thread.querySelectorAll('.cards button').forEach((btn,i)=>btn.onclick=()=>{if(!busy){$('textarea').value=ideas[i][1];$('form').requestSubmit()}});
 }else if(!current.turns.length){thread.innerHTML='<div class="welcome"><b class="logo">◈</b><h1>Your document is ready</h1><p>Choose a source above the message box and ask a question.</p></div>'}else for(const t of current.turns){
  const first=t.results[0],roman=t.lang==='ru';
  const article=document.createElement('article');
  article.innerHTML='<div class="bubble" dir="auto">'+esc(t.query)+'</div><div class="row"><strong>◈ CivicLens</strong> <span class="chip">'+(first?.match==='exact'?'Exact lookup':esc(t.method.toUpperCase()))+(t.follow?' · Follow-up':'')+'</span></div><small>'+esc(t.notice||'')+'</small><div class="response" dir="auto">'+esc(t.answer||(first?(roman?'Qareebi hawala · ':'Top match · ')+first.citation+'\n'+first.text:(roman?'Koi munasib hawala nahi mila. Doosray alfaaz istemal karein.':'No matching passage found. Try another phrase or source.')))+'</div>'+
   (first?'<details><summary>'+t.results.length+' sources · '+(t.file?'Uploaded text':(first.edition||'2024')+' summaries')+'</summary>'+'<small>'+legend+'</small>'+sources(t.results,t.trace?.effective||t.query)+'</details>':'');
  if(first?.category){
   const badge=document.createElement('small');
   badge.textContent=first.category==='Policy principles'?'Policy principle · See Article 30 for limits on enforcement':first.category;
   article.querySelector('.response').before(badge);
  }
  if(first){
   article.querySelector('details').className='sources';
   const links=document.createElement('div');
   t.results.forEach((r,j)=>{
    const btn=document.createElement('button');btn.className='chip';btn.textContent='S'+(j+1)+' · '+(r.section||r.id);
    btn.title=r.citation;btn.onclick=()=>{remember(r.section);article.querySelector('details.sources').open=true;const target=article.querySelectorAll('.evidence')[j];target.scrollIntoView({block:'center'});target.animate([{background:'var(--tint)'},{background:'transparent'}],1400)};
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
  enhance(article,t,animate&&t===current.turns.at(-1));
  if(animate&&t===current.turns.at(-1))remember(first?.section);
 }
 $('#scroll').scrollTop=$('#scroll').scrollHeight;
}
function icon(name){
 return `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
}
function navigation(){
 const ru=lang()==='ru';
 for(const [id,name,label] of [
  ['new','plus',ru?'Nayi chat':'New chat'],['library','book-open',ru?'Aain ke articles':'Article library'],
  ['saved','bookmark',ru?'Mehfooz articles':'Saved articles'],['eval','chart-column',ru?'Karkardagi':'Evaluation'],
  ['compare','columns-3',ru?'Muqabla':'Compare search'],['export','printer','Export PDF'],
  ['recent','clock',ru?'Haliya articles':'Recent articles'],['close','panel-left',''],['menu','panel-left',''],
  ['attach','paperclip',''],['send','arrow-up','']]){
  $('#'+id).innerHTML=icon(name)+label;
 }
 $('.brand .logo').innerHTML=icon('scale');
}
function remember(section){
 if(!section)return;
 const ids=JSON.parse(localStorage.getItem('viewed')||'[]');
 localStorage.setItem('viewed',JSON.stringify([section,...ids.filter(x=>x!==section)].slice(0,10)));
}
function highlight(value,query){
 const terms=new Set((query.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>w.length>2&&!['the','and','for','how','what','who','hai','kya','are','can','does','with','that','from','this'].includes(w)));
 return value.split(/([a-z0-9]+)/i).map(w=>terms.has(w.toLowerCase())?'<mark>'+esc(w)+'</mark>':esc(w)).join('');
}
function sources(rows,q){
 const max=rows[0]?.score||0,base=Math.min(0,...rows.map(r=>r.score));
 return rows.map((r,i)=>{
  const width=max===base?0:100*(r.score-base)/(max-base);
  return `<div class="evidence"><b>[S${i+1}] ${esc(r.citation)}</b><small>Rank ${i+1} · ${r.match==='exact'?'Exact match':'Score '+Number(r.score)} · p. ${esc(r.printed_page)}</small>
    <div class="meter"><div style="width:${width}%"></div></div>
    ${highlight(r.text,q)} ${r.source_url?.startsWith('https://')?`<a target="_blank" rel="noopener" href="${esc(r.source_url)}">Official PDF →</a>`:''}</div>`;
 }).join('');
}
const legend='Bars show relative scores within each list, scaled from zero (or the lowest negative score) to the top score. They do not measure confidence.';
function compare(t){
 if(busy)return;
 if(mobile())body.classList.add('collapsed');
 const panel=$('#catalog');
 panel.innerHTML=`<small>RETRIEVAL LAB</small><h2>Compare search</h2>
 <form id="compareForm"><input required maxlength="2000" aria-label="Comparison question" placeholder="Ask about the Constitution"><button>Compare</button></form>
 <p class="muted">${health.dense_index?'Dense and hybrid send this question to Gemini.':'Only BM25 is available here. Enable the Gemini index for all three.'} This runs the rankers without direct article lookup.</p><div id="comparison"></div>`;
 const input=$('#compareForm input');
 input.value=t?.query||(!file&&$('textarea').value)||'How soon after arrest must I see a magistrate?';
 $('dialog').showModal();
 $('#compareForm').onsubmit=async e=>{
  e.preventDefault();
  const query=input.value.trim(),out=panel.querySelector('#comparison'),btn=panel.querySelector('#compareForm button');
  if(!query||btn.disabled)return;
  btn.disabled=true;out.textContent='Ranking passages…';
  try{
   const data=await api('compare',{query,previous:query===t?.query?t.previous||'':''});
   out.innerHTML=`<b>Expanded query</b><p>${esc(data.effective)}</p><small>${legend} Dense includes the embedding request. Hybrid time covers fusion only.</small>
   <div class="columns">${['bm25','dense','hybrid'].map(m=>`<section><h3>${m.toUpperCase()} <small>${data.groups[m]?data.ms[m]+' ms':'Unavailable'}</small></h3>${data.groups[m]?sources(data.groups[m],data.effective)||'No keyword matches':esc(data.reason)}</section>`).join('')}</div>`;
  }catch(err){out.textContent=err.message}finally{btn.disabled=false}
 };
 input.focus();input.select();
}
function enhance(article,t,animate){
 const info=t.trace,answer=article.querySelector('.response'),value=answer.textContent;
 const q=info?.effective||t.query;
 const finish=()=>answer.innerHTML=highlight(value,q);
 answer.dataset.full=value;
 if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const start=performance.now();
  function type(now){
   const n=Math.floor(value.length*(now-start)/450);
   if(n>=value.length||!article.isConnected||matchMedia('print').matches)return finish();
   answer.textContent=value.slice(0,n);requestAnimationFrame(type);
  }
  requestAnimationFrame(type);
 }else finish();
 article.querySelector('strong').innerHTML=icon('scale')+' CivicLens';
 article.querySelector('.bubble').insertAdjacentHTML('beforeend',icon('user-round'));
 if(info){
  answer.insertAdjacentHTML('afterend',`<details class="trace"><summary>${icon('clock')} ${info.ms} ms · ${info.exact?'Direct lookup':info.added.length?'Added '+esc(info.added.join(', ')):'Query details'}</summary><small>Retrieval only · excludes answer generation</small>${esc(info.effective)}</details>`);
 }
 const actions=document.createElement('div');
 actions.className='actions';
 actions.innerHTML=`<button>${icon('copy')}Copy</button><button>${icon('refresh-cw')}Regenerate</button>${t.file?'':'<button>'+icon('columns-3')+'Compare</button>'}`;
 actions.children[0].onclick=async()=>{
  try{await navigator.clipboard.writeText(value);toast('Answer copied')}catch{toast('Select the answer to copy it manually.')}
 };
 actions.children[1].onclick=()=>lock(async()=>{
  if(t.file&&!current.files.some(f=>f.id===t.file))throw Error('This file was removed.');
  if((t.generate||t.method!=='bm25')&&!confirm('Repeat this request using Gemini?'))return;
  const payload={query:t.query,method:t.method,file:t.file,lang:t.lang,retry:current.turns.indexOf(t)};
  Object.assign(current,await api(t.generate?'ask':'search',payload));
  render(true);
 });
 if(!t.file)actions.children[2].onclick=()=>compare(t);
 article.append(actions);
}
function exportChat(){
 if(!current?.turns.length||$('#chat').hidden)return toast('Open a conversation first.');
 document.querySelectorAll('.response').forEach(el=>{el.textContent=el.dataset.full});
 const opened=[...document.querySelectorAll('article details:not([open])')];
 opened.forEach(d=>d.open=true);
 window.addEventListener('afterprint',()=>opened.forEach(d=>d.open=false),{once:true});
 window.print();
}
$('#export').onclick=exportChat;
$('#compare').onclick=()=>compare();
$('#recent').onclick=()=>lock(()=>library(false,true));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&mobile())body.classList.add('collapsed');
 if(busy||$('dialog').open||!(e.ctrlKey||e.metaKey))return;
 const action={k:()=>{if($('#chat').hidden)show(current);$('textarea').focus()},j:()=>$('#new').click(),b:()=>$('#library').click()}[e.key.toLowerCase()];
 if(action){e.preventDefault();action()}
});
function suggestions(){
 const box=$('#prompts');
 box.replaceChildren();
 if(file||current?.turns.length||$('textarea').value)return;
 const prompts=lang()==='ru'?['Giraftari ke baad kya haq hain?','Saaf mahol','Jabri mazdoori']:['Arrest safeguards','Clean environment','Forced labour'];
 prompts.forEach(q=>{
  const b=document.createElement('button');b.textContent=q;
  b.onclick=()=>{if(!busy){$('textarea').value=q;$('form').requestSubmit()}};
  box.append(b);
 });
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
function resize(){suggestions();const t=$('textarea');t.style.height='auto';t.style.height=Math.min(t.scrollHeight+2,170)+'px'}
$('textarea').oninput=resize;
$('textarea').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('form').requestSubmit()}};
$('form').onsubmit=e=>{
 e.preventDefault();const query=$('textarea').value.trim();if(!query)return;
 lock(async()=>{
  const options={lang:lang(),query,file,method:$('#method').value,follow:$('#follow').checked},mode=$('#ai').checked?'ask':'search';
  await ensure();Object.assign(current,await api(mode,options));
  chats=[current,...chats.filter(x=>x!==current)];
  if($('textarea').value.trim()===query)$('textarea').value='';
  resize();render(true);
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
 $('#export').hidden=true;historyList();$('#title').textContent='Evaluation';
 lab.innerHTML='<small>RETRIEVAL LAB　/　CONSTITUTION</small><h1>How well did search perform?</h1><select id="dataset" aria-label="Evaluation dataset"><option value="live">Expanded · Bilingual</option><option value="pilot">2024 pilot · Methods</option></select><p class="muted">'+(live?'BM25 with chat aliases · 20 paired development questions in English and Roman Urdu. One target per question. These examples are not a held-out test.':'Archived 2024 pilot · 14 summaries · 20 English questions.')+' Uploads and generated answers are excluded.</p><div class="box"><div class="row"><strong>Average scores</strong><select id="k" aria-label="Results per question">'+[5,4,3,2,1].map(n=>'<option value="'+n+'">Top '+n+'</option>').join('')+'</select></div><div id="bars"></div><small>Select a metric bar to see individual questions. Scores range from 0 to 1.</small></div><div class="box"><div class="row"><select id="met" aria-label="Metric">'+metrics.map(m=>'<option>'+m+'</option>').join('')+'</select><select id="which" aria-label="Method">'+methods.map(m=>'<option>'+esc(m)+'</option>').join('')+'</select></div><p id="desc"></p><div class="plot"></div><div id="detail"></div></div><a download href="'+(live?'/live.csv':'/results.csv')+'" >Download rankings CSV ↓</a><p class="muted">Run python prepare.py to refresh the bilingual scores. The original experiment uses evaluate.py.</p>';
 $('#dataset').value=live?'live':'pilot';
 $('#dataset').onchange=e=>lock(()=>evaluation(e.target.value==='live'));
 const stats=document.createElement('div');
 stats.className='stats';
 $('#dataset').after(stats);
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
  const top=set.filter(row=>measure(row,1)[2]>0).length;
  const missed=set.filter(row=>!measure(row,k)[0]).length;
  const timings=chats.flatMap(c=>c.turns).filter(t=>!t.file&&!t.trace?.exact&&Number.isFinite(t.trace?.ms)).map(t=>t.trace.ms).sort((a,b)=>a-b);
  const middle=Math.floor(timings.length/2);
  const median=timings.length?((timings[middle]+timings[Math.floor((timings.length-1)/2)])/2).toFixed(2)+' ms':'—';
  stats.innerHTML=`<div><small>${esc($('#which').value)} · First hit at 1</small><b>${top}/${set.length}</b></div><div><small>No hit in top ${k}</small><b>${missed}</b></div><div title="Saved chats across all ranking methods, excluding direct lookups and files"><small>Chat median · ${timings.length} searches</small><b>${median}</b></div>`;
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
