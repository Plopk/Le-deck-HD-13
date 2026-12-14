import source from './bitmap-data.mjs';
export const glyphs=Object.freeze(Object.fromEntries(Object.entries(source).map(([k,v])=>[k,Object.freeze(v)])));
export const palette=Object.freeze({background:'#102E20',sage:'#B8D0B3',ivory:'#F3ECD9',ink:'#40382F',red:'#9B3034'});
export const scales=Object.freeze({body:2,xp:3,title:6});
export function layout(text,{role='body',maxWidth=Infinity}={}){
 const s=scales[role]; if(!s||!(maxWidth>=5*s))throw Error('Dimensions invalides');
 const advance=5*s+3, lines=[]; let line=[];
 const width=a=>a.length? a.length*advance-3:0;
 function push(){lines.push(line);line=[];}
 for(const paragraph of String(text).normalize('NFC').split('\n')){
 for(const word of paragraph.split(/( +)/)){
 const chars=Array.from(word); if(line.length&&width([...line,...chars])>maxWidth&&word.trim()) {while(line.at(-1)===' ')line.pop();push();}
 for(const c of chars){if(width([...line,c])>maxWidth){while(line.at(-1)===' ')line.pop();push();}if(c===' '&&!line.length)continue;line.push(c);}
 }push();}
 let y=0,w=0;const pixels=[],missing=new Set(),metrics=[];
 for(const a of lines){let top=0,bottom=0;const gs=a.map(c=>{if(!glyphs[c])missing.add(c);const rows=glyphs[c]||glyphs['?'];const offset=rows.length===10?-3:0;top=Math.min(top,offset);bottom=Math.max(bottom,offset+rows.length-7);return {rows,offset};});
 const baseline=y+(7-top)*s; gs.forEach(({rows,offset},i)=>rows.forEach((r,j)=>Array.from(r).forEach((b,k)=>{if(b==='1')pixels.push([i*advance+k*s,baseline+(offset+j-7)*s,s,s]);})));
 metrics.push({baseline,width:width(a),height:(7-top+bottom)*s});w=Math.max(w,width(a));y+=(7-top+bottom)*s+3;
 }return {width:w,height:y-3,pixels,metrics,missing:[...missing]};
}
export function render(text,options={}){const l=layout(text,options),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('width',l.width);svg.setAttribute('height',l.height);svg.setAttribute('viewBox',`0 0 ${Math.max(1,l.width)} ${l.height}`);svg.setAttribute('shape-rendering','crispEdges');svg.setAttribute('role','img');svg.setAttribute('aria-label',text);svg.style.display='block';const p=document.createElementNS(ns,'path');p.setAttribute('fill',options.color||palette.sage);p.setAttribute('d',l.pixels.map(([x,y,s])=>`M${x} ${y}h${s}v${s}h-${s}z`).join(''));svg.append(p);return svg;}
