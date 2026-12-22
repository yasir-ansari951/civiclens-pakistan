const database=new Promise((ok,fail)=>{
 const req=indexedDB.open('civiclens-pk',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('chats',{keyPath:'id'});
 req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);
});
async function storeChat(action,arg){
 const db=await database;
 return new Promise((ok,fail)=>{
  const tx=db.transaction('chats','readwrite'),table=tx.objectStore('chats');
  const req=action==='getAll'?table.getAll():table[action](arg);
  tx.oncomplete=()=>ok(req.result);tx.onabort=()=>fail(tx.error);
 });
}
async function hosted(action,payload,upload){
 async function request(options){
  const r=await fetch('/service?op='+action,options);
  if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Server unavailable or file too large.');
  const data=await r.json();if(!r.ok)throw Error(data.error);return data;
 }
 if(action==='compare')return request({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(payload===null)return request();
 if(action==='chats')return (await storeChat('getAll')).sort((a,b)=>b.updated-a.updated);
 if(action==='new')return {id:crypto.randomUUID(),files:[],turns:[],title:'New chat'};
 if(action==='delete')return storeChat('delete',payload.chat);
 const c=structuredClone(chats.find(x=>x.id===(payload.chat||current?.id)));
 if(action==='rename')c.title=payload.title.trim().slice(0,80);
 if(action==='remove')c.files=c.files.filter(x=>x.id!==payload.file);
 if(action==='upload'){
  if(upload.size>4000000)throw Error('Maximum size is 4 MB.');
  const docs=await request({method:'POST',headers:{Filename:encodeURIComponent(upload.name)},body:upload});
  c.files.push({id:crypto.randomUUID(),name:upload.name,count:docs.length,docs});
 }
 if(['ask','search'].includes(action)){
  const docs=c.files.find(f=>f.id===payload.file)?.docs;
  const previous=payload.retry!==undefined?(c.turns[payload.retry].previous||''):payload.follow?c.turns.filter(t=>t.file===payload.file).at(-1)?.query:'';
  const turn=await request({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,previous,docs,generate:action==='ask'})});
  if(!c.turns.length&&c.title==='New chat')c.title=turn.query.slice(0,56);
  c.turns.push(turn);
 }
 c.updated=Date.now();await storeChat('put',c);return c;
}
