// dev helper: node tools/help/scan-page.js Page.aspx  -> ids of interactive elements + visible headings/buttons text
const fs=require('fs');const f=process.argv[2];const t=fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const out=[];
for(const m of t.matchAll(/<(button|input|select|textarea|a|section|table|form|div)\b([^<>]*?)>([^<]{0,60})/g)){
 const a=m[2];const id=(/\sid="([^"]+)"/.exec(a)||[])[1];const oc=(/onclick="([^"]{0,50})/.exec(a)||[])[1];const da=(/data-action="([^"]+)"/.exec(a)||[])[1];
 if(m[1]==='div'&&!(id&&/(app|filter|list|table|summary|panel|modal|kpi|empty|toolbar|grid)/i.test(id)))continue;
 if(!id&&!oc&&!da)continue; out.push(`${m[1]}${id?'#'+id:''}${oc?' onclick='+oc:''}${da?' data-action='+da:''} «${m[3].replace(/\s+/g,' ').trim().slice(0,30)}»`);}
console.log(out.slice(0,70).join('\n'));
console.log('--h:',[...t.matchAll(/<h[1-4][^>]*>([^<]{2,60})/g)].map(m=>m[1].trim()).slice(0,16).join(' | '));
