// 產生 h/業務代碼/編號.html：LINE 預覽用，寫「為您推薦 大樓」、業務姓名、租金和照片，點開就轉到 s.html。由 .github/workflows/preview.yml 定時執行
import fs from 'fs';
import net from 'net';
net.setDefaultAutoSelectFamilyAttemptTimeout(3000);
// 網路偶爾連不上，最多試 4 次
const get=async(u,o={})=>{for(let i=0;;i++)try{return await fetch(u,{...o,signal:AbortSignal.timeout(30000)})}catch(e){if(i>2)throw e;await new Promise(k=>setTimeout(k,4000*(i+1)))}};
const API='https://script.google.com/macros/s/AKfycbwM0uge3Lla5j55zlI-HeeCGC7DKRu6CPO7jLcU7Maonno5lEahBE9ayooHBPnsH4v6hg/exec',WEB='https://goodhouse-rental.com';
function shParse_(h){const t=s=>String(s||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|h\d)>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&amp;/g,'&').replace(/\u00a0/g,' ').trim(),one=s=>t(s).replace(/\s+/g,' ');
const ti=/og:title" content="([^"]*)"/.exec(h),b0=h.indexOf('slider-big'),b1=h.indexOf('slider-small'),x0=h.indexOf('text-info-box'),x1=h.indexOf('map-box',x0);if(!ti||b0<0||x0<0||x1<0)return null;
const pics=[];(h.slice(b0,b1).match(/\/storage\/upload\/product\/[\w\/.-]+\.(?:jpe?g|png|webp)/gi)||[]).forEach(p=>{if(pics.indexOf(p)<0)pics.push(p)});
const info=[];let m,r=/<div class="title\s+title_\w+[^"]*">([\s\S]*?)<\/div>\s*<div class="text\s+text_\w+[^"]*">([\s\S]*?)<\/div>/g;while(m=r.exec(h)){const k=one(m[1]),v=one(m[2]).replace(/^新台幣 ?/,'').replace(/^(\d{4,})元/,(_,n)=>n.replace(/\B(?=(\d{3})+$)/g,',')+' 元').replace(/^(\d+)$/,k==='樓層'?'$1 樓':'$1');if(v&&!/^0坪$/.test(v))info.push([k,v])}
const eq=[];r=/<li class="landlord-item[^"]*">([\s\S]*?)<\/li>/g;while(m=r.exec(h))eq.push(one(m[1]));
const pr=/class="price[^"]*">\s*<span class="fs-25[^"]*">([\s\S]*?)<\/span>/.exec(h)||/fs-25[^>]*>([\s\S]*?)</.exec(h);
let d=t(h.slice(h.indexOf('>',x0)+1,h.lastIndexOf('<',x1))).replace(/^特色簡介\s*/,'').split(/\n?\s*[－\-—_=─]{5,}/)[0];d=d.split('\n').map(l=>l.trim()).filter(l=>l&&!/09\d{2}[-\s]?\d{3}[-\s]?\d{3}|0\d[-\s]?\d{3,4}[-\s]?\d{4}|line\s*id|@|統一編號|固德豪|營業員|經紀人|https?:/i.test(l)).join('\n');
return {title:one(ti[1]).replace(/^固豪\s*👍?\s*/,'').replace(/-?\s*GH\d+$/i,''),gh:(/GH\d+/i.exec(ti[1])||[''])[0],price:pr?one(pr[1]).replace(/[^\d]/g,''):'',pics:pics.slice(0,30),info,eq,desc:d}}
const E=t=>String(t??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const GEN=/^(店面|辦公室?|透天|公寓|套房|雅房|土地|倉庫|工作室|住辦|廠房|別墅|無|-)+$/;
export const page=(u,k,n,d,img)=>{const g=x=>(d.info.find(y=>y[0]===x)||[])[1]||'',b=g('大樓名稱'),t='為您推薦 '+(b&&!GEN.test(b)?b:d.title.replace(/-?\s*GH[A-Z]*\d+\s*$/i,'')),s=`固豪專屬顧問 ${n}｜`+[`月租 ${Number(d.price).toLocaleString('en-US')} 元`,(/^(\d+ ?房)(?: ?\/ ?(\d+ ?廳))?/.exec(g('格局'))||[]).slice(1).filter(Boolean).join('').replace(/ /g,''),g('地址')].filter(Boolean).join('・');
 const to=`../../s.html?p=${u}&a=${k}`;return `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta property="og:type" content="website"><meta property="og:title" content="${E(t)}"><meta property="og:description" content="${E(s)}"><meta property="og:image" content="${E(img)}"><title>${E(t)}</title><script>location.replace('${to}')</script></head><body><a href="${E(to)}">${E(t)}，點這裡看照片</a></body></html>\n`};
async function main(){
 const r=await(await get(API,{method:'POST',body:JSON.stringify({action:'shList',data:{}})})).json();if(!r.ok||!Array.isArray(r.list)||r.list.length<50||!Array.isArray(r.who)||!r.who.length)throw new Error('清單讀不到');
 const L=r.list.filter(u=>/^\d{1,2}-\d{1,6}$/.test(u)),W=r.who.filter(x=>/^[0-9a-f]{8}$/.test(x[0])&&x[1]),bad=[],gone=[],Q=L.slice(),D={};
 const w=async()=>{for(let u;u=Q.shift();){try{const x=await get(WEB+'/tw/search/'+u.replace('-','/'),{redirect:'manual'}),h=x.status===200?await x.text():'',d=h&&shParse_(h);if(!d||!d.pics.length){(x.status<500?gone:bad).push(u+':'+x.status);continue}D[u]=[d,(/og:image" content="(https:\/\/goodhouse-rental\.com\/[^"]+)"/.exec(h)||[])[1]||WEB+d.pics[0]]}catch(e){bad.push(u+':'+e.message)}}};
 await Promise.all([w(),w(),w(),w()]);const ok=Object.keys(D);console.log('物件',ok.length,'／',L.length,'業務',W.length,'官網沒有',gone.join(' '),'暫時讀不到',bad.join(' '));if(ok.length<L.length*0.5)throw new Error('失敗太多，不更新');
 const keep=new Set(W.flatMap(([k])=>ok.concat(bad.map(x=>x.split(':')[0])).map(u=>k+'/'+u+'.html')));
 for(const [k,n] of W){fs.mkdirSync('h/'+k,{recursive:true});for(const u of ok)fs.writeFileSync(`h/${k}/${u}.html`,page(u,k,n,...D[u]))}
 for(const k of fs.readdirSync('h'))for(const f of fs.readdirSync('h/'+k))if(!keep.has(k+'/'+f))fs.unlinkSync(`h/${k}/${f}`)}
if(process.argv[1]&&process.argv[1].endsWith('preview.mjs'))await main();
