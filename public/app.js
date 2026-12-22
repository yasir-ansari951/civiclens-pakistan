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
theme(localStorage.getItem('appearance')==='light');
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
 $('#hint').textContent=$('#ai').checked?'Gemini receives your question and retrieved passages.':m.value!=='bm25'?'Gemini embeds the query. Answers show retrieved evidence.':file?'Document sent to the server for BM25 search.':'2024 constitutional summaries · Educational use only';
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
$('#library').onclick=()=>lock(async()=>{
 const docs=await (await fetch('/articles.json')).json();
 $('#catalog').innerHTML='<h2>Pakistan · 2024</h2>'+docs.map(d=>'<details><summary>'+esc(d.citation)+'</summary><p>'+esc(lang()==='ru'?d.ru:d.text)+'</p><a href="'+esc(d.source_url)+'" target="_blank" rel="noopener">Pakistan Code</a></details>').join('');
 $('dialog').showModal();
});
const ur=[['Taleem','Muft taleem kis umar tak milti hai?'],['Raazdari','Ghar ki raazdari ka kya haq hai?'],['Maloomat','Kya shehri sarkari maloomat hasil kar sakte hain?'],['Insaf','Munsifana samaat ka kya matlab hai?']];
const en=[['Education','What ages qualify for free education?'],['Civil liberties','How is privacy at home protected?'],['Public records','Who can access public information?'],['Justice','What does a fair trial involve?']];
function render(){
 historyList();controls();
 $('#title').textContent=current?.title||'New chat';
 const thread=$('#thread');
 thread.replaceChildren();
 if(!current?.turns.length && !current?.files.length){
  const ru=lang()==='ru',ideas=ru?ur:en;
  thread.innerHTML='<div class="welcome"><div class="accent">PAKISTAN　 /　 2024</div><h1>'+(ru?'Aap ka qanooni sawal kya hai?':'What are your rights in Pakistan?')+'</h1><div class="muted">'+(ru?'Aain ke 14 articles ke khulasay parhein ya apni file mein talash karein.':'Explore 14 constitutional summaries or search your own document.')+'</div><div class="cards">'+ideas.map(([a,b])=>'<button><small>'+a+'</small>'+b+'</button>').join('')+'</div></div>';
  thread.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{file='';controls();$('textarea').value=ideas[i][1];$('textarea').focus()});
 }else if(!current.turns.length){thread.innerHTML='<div class="welcome"><b class="logo">◈</b><h1>Your document is ready</h1><p>Choose a source above the message box and ask a question.</p></div>'}else for(const t of current.turns){
  const first=t.results[0],roman=t.lang==='ru';
  const article=document.createElement('article');
  article.innerHTML='<div class="bubble" dir="auto">'+esc(t.query)+'</div><div class="row"><strong>◈ CivicLens</strong> <span class="chip">'+esc(t.method.toUpperCase())+(t.follow?' · Follow-up':'')+'</span></div><small>'+esc(t.notice||'')+'</small><div class="response" dir="auto">'+esc(t.answer||(first?(roman?'Qareebi hawala · ':'Top match · ')+first.citation+'\n'+first.text:(roman?'Koi munasib hawala nahi mila. Doosray alfaaz istemal karein.':'No matching passage found. Try another phrase or source.')))+'</div>'+
   (first?'<details><summary>'+t.results.length+' sources · '+(t.file?'Uploaded text':'2024 article summaries')+'</summary>'+t.results.map((r,j)=>'<p><b>[S'+(j+1)+'] '+esc(r.citation)+'</b><small>Rank '+r.rank+' · Score '+r.score+' · '+esc(r.id)+' · Page '+esc(r.printed_page)+'</small>'+esc(r.text)+(r.source_url?.startsWith('https://')?' <a target="_blank" rel="noopener" href="'+esc(r.source_url)+'">Official PDF ↗</a>':'')+'</p>').join('')+'</details>':'');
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
    next.onclick=()=>{file='';controls();$('textarea').value='Article '+first.section;$('textarea').focus()};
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
$('#eval').onclick=()=>lock(async()=>{
 const rows=await api('evaluation',null);
 const methods=[...new Set(rows.map(x=>x.method))];
 const lab=$('#lab');lab.hidden=false;$('#chat').hidden=true;
 if(mobile())body.classList.add('collapsed');
 historyList();$('#title').textContent='Evaluation';
 lab.innerHTML='<small>RETRIEVAL LAB　/　CONSTITUTION</small><h1>How well did search perform?</h1><p class="muted">Saved pilot rankings from the bundled questions. Uploads and generated answers are excluded.</p><div class="box"><div class="row"><strong>Average scores</strong><select id="k" aria-label="Results per question">'+[5,4,3,2,1].map(n=>'<option value="'+n+'">Top '+n+'</option>').join('')+'</select></div><div id="bars"></div><small>Select a metric bar to see individual questions. Scores range from 0 to 1.</small></div><div class="box"><div class="row"><select id="met" aria-label="Metric">'+metrics.map(m=>'<option>'+m+'</option>').join('')+'</select><select id="which" aria-label="Method">'+methods.map(m=>'<option>'+esc(m)+'</option>').join('')+'</select></div><p id="desc"></p><div class="plot"></div><div id="detail"></div></div><a download href="/results.csv">Download rankings CSV ↓</a><p class="muted">Run python evaluate.py and reopen Evaluation to load new scores. Dense and hybrid results require a built index and Gemini access.</p>';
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
});
lock(async()=>{
 [health,chats]=await Promise.all([api('health',null),api('chats')]);
 show(null);
});
