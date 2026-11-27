const acorn=require('/opt/npm-tools/node_modules/acorn'),walk=require('/opt/npm-tools/node_modules/acorn-walk'),fs=require('fs');
const files=['p1_data.js','p2_core.js','p3_systems.js','p4_ui.js','p5_canvas_main.js'];
const keys=new Map(); // core -> {n,files}
const lead=/^[^A-Za-zÀ-ÿ{]*/, trail=/[^A-Za-zÀ-ÿ}.!?:…»"')]*$/;
function addSeg(raw,f){
  raw.split(/<[^>]*>|\n+/).forEach(seg=>{
    let s=seg.replace(/&[a-z]+;/g,' ').trim(); if(!s) return;
    s=s.replace(lead,'').trim(); if(!s) return;
    s=s.replace(/[\s•·—–\-|:,;(]+$/,m=>/[:)]/.test(m)&&false?m:'').trim();
    if(!/[A-Za-zÀ-ÿ]{2}/.test(s.replace(/\{\d+\}/g,''))) return;
    if(/^(?:https?:|data:|[#.][\w-]|[\w-]+\.(?:js|css|html|png|jpg)$)/.test(s)) return;
    const letters=s.replace(/\{\d+\}/g,'');
    // code-like: no space, lowercase/camel/hyphen/underscore ident, no accent, no capital start
    if(!/\s/.test(letters)&&!/[À-ÿ]/.test(letters)&&!/^[A-ZÀ-Ý][a-zà-ÿ]{2,}$/.test(letters)) return;
    if(!keys.has(s)) keys.set(s,new Set()); keys.get(s).add(f);
  });
}
for(const f of files){
  const src=fs.readFileSync(__dirname+'/../'+f,'utf8');
  const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script'});
  walk.full(ast,node=>{
    if(node.type==='Literal'&&typeof node.value==='string') addSeg(node.value,f);
    else if(node.type==='TemplateLiteral'){
      let s=''; node.quasis.forEach((q,i)=>{s+=q.value.cooked; if(i<node.expressions.length) s+='{'+i+'}';}); addSeg(s,f);
    }
  });
}
// HTML
const html=fs.readFileSync('/home/claude/v9/body.html','utf8');
addSeg(html.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,''),'body.html');
for(const m of html.matchAll(/\b(?:title|placeholder|aria-label)="([^"]+)"/g)) addSeg(m[1],'body.html');
const out=[...keys.entries()].map(([k,v])=>({k,f:[...v][0]}));
fs.writeFileSync('keys.json',JSON.stringify(out,null,0));
const w=out.reduce((a,x)=>a+x.k.split(/\s+/).length,0);
console.log(out.length,'clés',w,'mots');
const by={};out.forEach(x=>by[x.f]=(by[x.f]||0)+1);console.log(by);
