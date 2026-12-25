// 誕生編號、跑馬燈、匿名統計。只在自己的網站上運作；後端沒設定或連不上時全部安靜跳過，不影響遊戲。
const Net=(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},rnd=()=>{const a=new Uint8Array(12);crypto.getRandomValues(a);return[...a].map(x=>x.toString(16).padStart(2,'0')).join('')};
const Q=new URLSearchParams(location.search);if(Q.get('me')==='1')set('wtp.me','1');if(Q.get('me')==='0')set('wtp.me','');
let on=!window.claude&&/^http/.test(location.protocol),VER='',old=0,buf=[],T=0,info=null,cbs=[];
const api=async(p,b)=>{if(!on)return null;try{const r=await fetch('/api/'+p,b?{method:'POST',body:JSON.stringify(b),headers:{'content-type':'application/json'}}:{});if([404,405,503].includes(r.status)||!(r.headers.get('content-type')||'').includes('json')){if(r.status!==500)on=false;return null}return r.ok?await r.json():null}catch(e){return null}};
// ---------- 匿名統計
const me=()=>get('wtp.me')==='1',stat=()=>get('wtp.nostat')!=='1';
const aid=()=>{let a=get('wtp.aid');if(!a){a=rnd();set('wtp.aid',a)}return a};
const dev=(()=>{const u=navigator.userAgent,t=navigator.maxTouchPoints>1;return/iPad/.test(u)||(/Mac/.test(u)&&t)||(/Android/.test(u)&&!/Mobile/.test(u))?'tablet':/iPhone|Android|Mobile/.test(u)?'phone':'pc'})();
const src=(()=>{let s=get('wtp.src');if(s)return s;s=Q.get('utm_source')||Q.get('s')||'';if(!s){try{const h=new URL(document.referrer).hostname;if(h!==location.hostname)s=h.replace(/^(www|l|m|lm)\./,'')}catch(e){}}s=(s||'direct').slice(0,40);set('wtp.src',s);return s})();
function ev(n,p){if(!on||!stat()||me())return;buf.push([n,Date.now(),p||0]);if(buf.length>=20)send();else if(!T)T=setTimeout(send,20000)}
function send(){clearTimeout(T);T=0;if(!buf.length||!on)return;const e=buf.splice(0,80),j=JSON.stringify({a:aid(),v:VER,dev,src,old,now:Date.now(),e});
 if(document.hidden&&navigator.sendBeacon?.('/api/e',new Blob([j],{type:'text/plain'})))return;
 fetch('/api/e',{method:'POST',body:j,keepalive:true}).then(r=>{if([404,405,503].includes(r.status))on=false}).catch(()=>{if(buf.length<200)buf=e.concat(buf)})}
// 停留時間：只算畫面看得到的時候。離開 30 分鐘以上再回來，算新的一次
let seen=0,gone=0,where=()=>'home';
function leave(){if(!seen)return;const s=Math.round((Date.now()-seen)/1000);seen=0;gone=Date.now();if(s>0)ev('leave',{s:Math.min(s,7200),w:where()});send()}
function back(){if(seen)return;seen=Date.now();if(!gone||seen-gone>18e5)ev('open')}
let errN=0;const err=m=>{if(errN++<3)ev('error',{m:String(m||'?').slice(0,160)})};
addEventListener('error',e=>err(e.message&&`${e.message} ${String(e.filename||'').split('/').pop()}:${e.lineno||''}`));addEventListener('unhandledrejection',e=>err(e.reason?.message||e.reason));
// ---------- 跑馬燈文案。地點用遊戲場景
const AT={bus:'公車上',desk:'某人的辦公桌底下',tower:'屋頂水塔上',park:'公園裡',cave:'山洞裡',forest:'魔法森林裡',toilet:'廁所裡',office:'辦公室裡',store:'便利商店裡',wedding:'別人的婚禮上',city:'都市裡',space:'太空中'},at=s=>AT[s]||Scenes.S[s].name;
const ONE={dump:'一團東西在垃圾場誕生。差點被收走。',forest:'魔法森林裡誕生了一團東西。沒有人唸咒語。',bus:'公車上誕生了一團東西。牠還沒刷卡。',city:'一團東西在都市裡誕生。房租從今天開始算。',toilet:'廁所裡誕生了一團東西。外面有人在敲門。',cave:'山洞裡誕生了一團東西。回音說恭喜，說了三次。',grave:'墓仔埔誕生了一團東西。順序好像反了。',stall:'路邊攤誕生了一團東西。老闆問要不要切。',broom:'一團東西在會飛的掃帚上誕生。請繫好安全帶。',office:'辦公室裡誕生了一團東西。已經被排進下午的會議。',park:'公園裡誕生了一團東西。鴿子表示知情。',sea:'海底誕生了一團東西。牠先吐了一個泡泡。',fridge:'冰箱裡誕生了一團東西。請盡快關門。',store:'便利商店裡誕生了一團東西。有第二件六折。',clinic:'醫院候診室誕生了一團東西。號碼還沒叫到牠。',space:'太空中誕生了一團東西。沒有人聽到。',wedding:'別人的婚禮上誕生了一團東西。座位要重排。',tower:'屋頂水塔上誕生了一團東西。今天的水有點怪。',cinema:'戲院最後一排誕生了一團東西。牠錯過了開頭。',desk:'某人的辦公桌底下誕生了一團東西。那個人還在打字。'};
const BT=['{at}有一團東西誕生了。目前沒有人負責。','有人在{at}孵出一團東西。形狀待確認。','{at}有一顆蛋裂了。旁邊的人表示沒聽到。','第 {n} 隻在{at}報到。牠沒有帶行李。','有一團東西選擇在{at}出生。沒有說明原因。','{at}多了一隻，是第 {n} 隻。沒有獎品。','{at}傳來一聲「等一下」。然後第 {n} 隻就出來了。'];
const DT=['有人在{at}端出「{d}」。評價 {st} 顆星。','{at}傳來香味。是「{d}」。{p}沒有回應。','「{d}」在{at}上桌。大家先拍照。','{at}今日特餐：「{d}」。限量一份，原料也只有一份。','有一隻{p}變成了「{d}」。牠說早就有心理準備。'];
const DF=['{at}冒煙了。端出來的是「{d}」。','有人在{at}做出「{d}」。已經請大家不要問。','「{d}」在{at}誕生。這不算誕生。','{at}傳來一聲巨響。菜名是「{d}」。'];
const V=x=>Math.floor(PetArt.hash('tk'+x)*1e6);
const birthText=x=>{if(!Scenes.S[x.sc])return'';if(x.n%100===0)return`第 ${x.n.toLocaleString()} 隻在${at(x.sc)}誕生。大家拍了一下手。`;return(V(x.n)%5<2&&ONE[x.sc]||BT[V(x.n+'b')%BT.length]).replace('{at}',at(x.sc)).replace('{n}',x.n.toLocaleString())};
const dishText=x=>{const L=Dishes.L[x.k],s=PetArt.SPECIES[x.sp];if(!L||!s||!Scenes.S[x.sc])return'';const f=PetArt.FORMS2[x.f]?.n||PetArt.FORMS[x.f]||'',a=x.ok?DT:DF;return a[V('d'+x.n)%a.length].replace('{at}',at(x.sc)).replace('{d}',f+L.n(s.name)).replace('{p}',s.name).replace('{st}',x.st)};
const sumText=(b,d)=>b&&d?`你不在的時候，多了 ${b} 隻，少了 ${d} 隻。`:b?`你不在的時候，多了 ${b} 隻。牠們都還不認識你。`:`你不在的時候，有 ${d} 隻進了廚房。`;
// ---------- 跑馬燈
const own=()=>{try{return JSON.parse(get('wtp.own'))||{b:[],d:[]}}catch(e){return{b:[],d:[]}}},mine=(k,n)=>{const o=own();if(!o[k].includes(n)){o[k]=[...o[k],n].slice(-60);set('wtp.own',JSON.stringify(o))}};
let line=[],lastShow=0,mb=0,md=0,can=()=>false,el=null,calm=0;
async function poll(first){const pb=+(get('wtp.lb')??-1),pd=+(get('wtp.ld')??-1),known=pb>=0,r=await api('live'+(first&&known?`?b=${pb}&d=${pd}`:''));if(!r)return;info=r;cbs.forEach(f=>f(r.total));
 const o=own(),items=[...r.b.filter(x=>!o.b.includes(x.n)).map(x=>({...x,t:birthText(x),k2:'b'})),...r.d.filter(x=>!o.d.includes(x.n)).map(x=>({...x,t:dishText(x),k2:'d'}))].filter(x=>x.t).sort((a,b)=>a.s-b.s);
 if(first){const nb=known?Math.max(0,(r.nb||0)-o.b.filter(n=>n>pb).length):0,nd=known?Math.max(0,(r.nd||0)-o.d.filter(n=>n>pd).length):0;
  if(nb+nd>1)line.push(sumText(nb,nd));else{const x=items.find(x=>x.s<6048e2);if(x)line.push(x.t)}}
 else for(const x of items.filter(x=>x.n>(x.k2==='b'?mb:md)).slice(0,3).reverse())line.push(x.t);
 line=line.slice(-4);mb=Math.max(mb,r.total);md=Math.max(md,r.dt);set('wtp.lb',mb);set('wtp.ld',md)}
function show(t){lastShow=Date.now();const s=el.firstElementChild;s.textContent=t;el.classList.remove('on','still');el.getBoundingClientRect();if(calm){el.classList.add('on','still');setTimeout(()=>el.classList.remove('on','still'),9000);return}
 el.classList.add('on');const W=el.clientWidth,w=s.offsetWidth,rem=parseFloat(getComputedStyle(document.documentElement).fontSize);s.style.animation='none';s.getBoundingClientRect();s.style.setProperty('--a',W+'px');s.style.setProperty('--b',-w+'px');s.style.animation=`tkr ${((W+w)/(rem*4.6)).toFixed(1)}s linear both`}
const hide=()=>el?.classList.remove('on','still');
function beat(){if(!on||!el||document.hidden)return;const ok=can();if(!ok){hide();return}if(line.length&&!el.classList.contains('on')&&Date.now()-lastShow>=6e4)show(line.shift())}
function start(o){VER=o.ver;if(o.old)set('wtp.old','1');old=get('wtp.old')==='1'?1:0;where=o.where;can=o.can;el=o.el;calm=o.calm;if(!on)return;el.firstElementChild.addEventListener('animationend',hide);back();
 document.addEventListener('visibilitychange',()=>document.hidden?leave():back());addEventListener('pagehide',leave);
 poll(1);let n=0;setInterval(()=>{if(document.hidden)return;beat();if(++n%30===0)poll()},2000)}
return{start,ev,send,rnd,birthText,dishText,sumText,onTotal:f=>{cbs.push(f);if(info)f(info.total)},total:()=>on&&info?info.total:0,live:()=>on,me,
 stat,setStat:v=>{if(!v){buf=[];set('wtp.nostat','1')}else set('wtp.nostat','')},
 birth:async p=>{const r=await api('birth',{u:p.uid,sc:p.bs||'park',old:p.uo?1:0});if(r?.n){mine('b',r.n);if(info)info.total=Math.max(info.total,r.n)}return r?.n||0},
 dish:async d=>{const r=await api('dish',d);if(r?.n)mine('d',r.n)}}
})();
