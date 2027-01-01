/* Substitui as capacidades do claude.ai por armazenamento local do navegador */
(function(){
const KEY="bb_lev_";const subs=[];
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY+"docs")||"{}")}catch(e){return{}}};
const wr=o=>localStorage.setItem(KEY+"docs",JSON.stringify(o));
const notify=()=>subs.forEach(f=>f());
const snap=(id,o)=>({exists:o!=null,id,data:()=>o});
const db={
 doc(p){const id=p.split("/")[1];return{
  async set(d){const o=rd();o[id]=d;wr(o);notify()},
  async delete(){const o=rd();delete o[id];wr(o);notify()},
  onSnapshot(f){f(snap(id,rd()[id]||null));return()=>{}}}},
 collection(){let ord="atualizado",lim=100;const q={
  orderBy(k){ord=k;return q},limit(n){lim=n;return q},
  onSnapshot(f){const run=()=>{const o=rd();const docs=Object.keys(o).map(id=>({id,data:()=>o[id]})).sort((a,b)=>String(b.data()[ord]||"").localeCompare(String(a.data()[ord]||""))).slice(0,lim);f({docs})};subs.push(run);run();return()=>{}}};return q}
};
// fotos em IndexedDB
const idb=new Promise((ok,no)=>{const r=indexedDB.open("bb_lev",1);r.onupgradeneeded=()=>r.result.createObjectStore("fotos");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await idb;return new Promise((ok,no)=>{const t=d.transaction("fotos",m),s=t.objectStore("fotos"),r=f(s);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)})};
const urls={};
async function blobUrl(id){if(urls[id])return urls[id];const b=await tx("readonly",s=>s.get(id));if(!b)return"";return urls[id]=URL.createObjectURL(b)}
const assets={
 async upload(b){const id="f"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);await tx("readwrite",s=>s.put(b,id));return{id,url:await blobUrl(id),contentType:b.type,sizeBytes:b.size}},
 async delete(id){await tx("readwrite",s=>s.delete(id));delete urls[id]}
};
const downloads={async save({filename,data}){const b=data instanceof Blob?data:new Blob([data]);
 const f=new File([b],filename,{type:b.type});
 const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000)}};
window.claude={async use(n){return n==="db"?db:n==="assets"?assets:n==="downloads"?downloads:null}};
// /_blob/<id> servido do IndexedDB
const of=window.fetch.bind(window);
window.fetch=async(u,o)=>{const s=String(u);if(s.startsWith("/_blob/")){const id=s.slice(7);const b=await tx("readonly",x=>x.get(id));return new Response(b||new Blob(),{status:b?200:404})}return of(u,o)};
const fix=async img=>{const m=(img.getAttribute("src")||"").match(/^\/_blob\/(.+)$/);if(m){const u=await blobUrl(m[1]);if(u)img.src=u}};
new MutationObserver(ms=>{ms.forEach(m=>{m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.tagName==="IMG")fix(n);else n.querySelectorAll&&n.querySelectorAll("img").forEach(fix)});if(m.type==="attributes"&&m.target.tagName==="IMG")fix(m.target)})}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
})();
