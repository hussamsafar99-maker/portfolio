// run after changing the works in index.html:  node tour-build.js
const fs=require('fs');const t=fs.readFileSync('index.html','utf8');
const code=t.slice(t.indexOf('const PROFILE'),t.indexOf('const subL='))+';return {byId,clientList,thumb}';
const x=new Function('document','localStorage','location','matchMedia',code)({querySelector:()=>null,querySelectorAll:()=>[]},{getItem:()=>null},{search:''},()=>({matches:false}));
const m=t.match(/const FEAT="([^"]*)"|const FEAT=(\[[\s\S]*?\])/);const F=m?(m[1]?m[1].split(/\s+/):eval(m[2])):[];
const rank=i=>{const k=F.indexOf(i.src.split('/').pop().replace(/\.\w+$/,''));return k<0?999:k};
const all=list=>[...list].map((i,n)=>[i,n]).sort((a,b)=>rank(a[0])-rank(b[0])||a[1]-b[1]).map(([i])=>({v:i.type==='video'?1:0,src:i.src,th:x.thumb(i.poster||i.src),title:i.title}));
const d={fp:all(x.clientList('Factory Price')),satari:all(x.clientList('Al Satari')),mandi:all(x.clientList('Mandi Al Deera')),express:all(x.clientList('Al Deera Express')),
 ai:all(x.byId('reels').list.filter(i=>['AI video','My products','Tadawul','EXA'].includes(i.f)))};
fs.writeFileSync('tour-data.js','window.TOUR='+JSON.stringify(d)+';\n');
for(const k in d){const bad=d[k].filter(i=>!fs.existsSync(i.th)||!fs.existsSync(i.src));console.log(k,'videos',d[k].filter(i=>i.v).length,'images',d[k].filter(i=>!i.v).length,bad.length?bad.map(i=>i.th):'')}
