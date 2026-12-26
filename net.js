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
// 每個場景的專屬句，公園最多：第一隻都在公園誕生
const ONE={dump:['一團東西在垃圾場誕生。差點被收走。', '垃圾場多了一團東西。這次是活的。', '垃圾場的紙箱動了一下，裡面有一團東西。回收日是星期四。'],forest:['魔法森林裡誕生了一團東西。沒有人唸咒語。', '魔法森林裡多了一團東西。樹假裝沒看到。', '一團東西從魔法森林的樹洞滾出來。精靈說不是他們的。'],bus:['公車上誕生了一團東西。牠還沒刷卡。', '一團東西在公車上誕生。有人讓了座。', '公車上有一顆蛋裂了。司機請牠抓好扶手。'],city:['一團東西在都市裡誕生。房租從今天開始算。', '都市裡多了一團東西。紅燈多等了牠 3 秒。', '一團東西在斑馬線中間誕生。牠覺得位置不錯。'],toilet:['廁所裡誕生了一團東西。外面有人在敲門。', '一團東西在第三間廁所誕生。衛生紙剛好用完。', '廁所裡多了一團東西。烘手機替牠歡呼。'],cave:['山洞裡誕生了一團東西。回音說恭喜，說了三次。', '一團東西在山洞裡誕生。蝙蝠請牠小聲一點。', '山洞裡有一顆蛋裂了。回音也裂了一次。'],grave:['墓仔埔誕生了一團東西。順序好像反了。', '一團東西在墓仔埔誕生。鄰居都很安靜。', '墓仔埔多了一位新住戶。牠是活的，正在解釋。'],stall:['路邊攤誕生了一團東西。老闆問要不要切。', '一團東西在路邊攤誕生。香菜先幫牠加了。', '路邊攤的蛋裂了一顆。老闆說那顆不是滷的。'],broom:['一團東西在會飛的掃帚上誕生。請繫好安全帶。', '一團東西在半空中誕生。牠往下看了一眼，決定不看了。', '會飛的掃帚上多了一團東西。油錢要重算。'],office:['辦公室裡誕生了一團東西。已經被排進下午的會議。', '一團東西在辦公室誕生。牠還沒報到就被標記了。', '影印機旁邊多了一團東西。大家以為是卡紙。'],park:['公園裡誕生了一團東西。鴿子表示知情。', '公園的長椅上多了一團東西。旁邊的人往旁邊挪了一點。', '一團東西在公園誕生。溜滑梯是牠看到的第一個人。', '公園裡有一顆蛋裂了。慢跑的人沒有停。', '一團東西在盪鞦韆上誕生。落點不錯。', '公園的草皮多了一團東西。告示牌沒有寫不行。', '一團東西在公園的樹下誕生。樹說不是它生的。', '公園裡多了一團東西。鴿子開會後決定不處理。'],sea:['海底誕生了一團東西。牠先吐了一個泡泡。', '一團東西在海底誕生。魚群繞了一圈，沒有留言。', '海底有一顆蛋裂了。聲音過了很久才傳上來。'],fridge:['冰箱裡誕生了一團東西。請盡快關門。', '一團東西在冰箱第二層誕生。保存期限不明。', '冰箱裡的蛋裂了一顆。其他的蛋很緊張。'],store:['便利商店裡誕生了一團東西。有第二件六折。', '一團東西在便利商店誕生。店員問牠需不需要袋子。', '便利商店的自動門開了。沒有人，只有一團東西。'],clinic:['醫院候診室誕生了一團東西。號碼還沒叫到牠。', '一團東西在候診室誕生。牠拿到 87 號。', '候診室多了一團東西。護士請牠先量體溫，找不到地方量。'],space:['太空中誕生了一團東西。沒有人聽到。', '一團東西在太空中誕生。牠正在慢慢飄走。', '太空中有一顆蛋裂了。兩半都還在轉。'],wedding:['別人的婚禮上誕生了一團東西。座位要重排。', '一團東西在婚禮上誕生。新人以為是表演。', '婚禮第 8 桌多了一團東西。兩邊親戚都說不認識。'],tower:['屋頂水塔上誕生了一團東西。今天的水有點怪。', '一團東西在水塔上誕生。牠已經看到明天了。', '屋頂水塔上有一顆蛋裂了。樓下有人抬頭，又低頭。'],cinema:['戲院最後一排誕生了一團東西。牠錯過了開頭。', '一團東西在戲院誕生。前面的人回頭了一次。', '戲院最後一排多了一團東西。牠沒有買票，也沒有眼睛。'],desk:['某人的辦公桌底下誕生了一團東西。那個人還在打字。', '一團東西在辦公桌底下誕生。旁邊有一雙脫掉的鞋。', '辦公桌底下有一顆蛋裂了。上面的人說「請說」。']};
const BT=['{at}有一團東西誕生了。目前沒有人負責。','有人在{at}孵出一團東西。形狀待確認。','{at}有一顆蛋裂了。旁邊的人表示沒聽到。','第 {n} 隻在{at}報到。牠沒有帶行李。','有一團東西選擇在{at}出生。沒有說明原因。','{at}多了一隻，是第 {n} 隻。沒有獎品。','{at}傳來一聲「等一下」。然後第 {n} 隻就出來了。'];
const DT=['有人在{at}端出「{d}」。評價 {st} 顆星。','{at}傳來香味。是「{d}」。{p}沒有回應。','「{d}」在{at}上桌。大家先拍照。','{at}今日特餐：「{d}」。限量一份，原料也只有一份。','有一隻{p}變成了「{d}」。牠說早就有心理準備。'];
const DF=['{at}冒煙了。端出來的是「{d}」。','有人在{at}做出「{d}」。已經請大家不要問。','「{d}」在{at}誕生。這不算誕生。','{at}傳來一聲巨響。菜名是「{d}」。'];
const V=x=>Math.floor(PetArt.hash('tk'+x)*1e6);
// 最近 8 則用過的句子先不用；used 記的是還沒填地點和編號的句型
const pickT=(L,k,used)=>{const q=L.map((t,i)=>[V(k+'/'+i),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),t=q.find(x=>!used?.includes(x))||q[0];if(used){used.push(t);used.splice(0,used.length-8)}return t};
const birthText=(x,used)=>{if(!Scenes.S[x.sc])return'';if(x.n%100===0)return`第 ${x.n.toLocaleString()} 隻在${at(x.sc)}誕生。大家拍了一下手。`;return pickT([...(ONE[x.sc]||[]),...BT],x.n,used).replace('{at}',at(x.sc)).replace('{n}',x.n.toLocaleString())};
const dishText=(x,used)=>{const L=Dishes.L[x.k],s=PetArt.SPECIES[x.sp];if(!L||!s||!Scenes.S[x.sc])return'';const f=PetArt.FORMS2[x.f]?.n||PetArt.FORMS[x.f]||'';return pickT(x.ok?DT:DF,'d'+x.n,used).replace('{at}',at(x.sc)).replace('{d}',f+L.n(s.name)).replace('{p}',s.name).replace('{st}',x.st)};
const sumText=(b,d)=>b&&d?`你不在的時候，多了 ${b} 隻，少了 ${d} 隻。`:b?`你不在的時候，多了 ${b} 隻。牠們都還不認識你。`:`你不在的時候，有 ${d} 隻進了廚房。`;
// ---------- 跑馬燈
const own=()=>{try{return JSON.parse(get('wtp.own'))||{b:[],d:[]}}catch(e){return{b:[],d:[]}}},mine=(k,n)=>{const o=own();if(!o[k].includes(n)){o[k]=[...o[k],n].slice(-60);set('wtp.own',JSON.stringify(o))}};
// 播過的編號記起來，同一則不播第二次
const js=k=>{try{return JSON.parse(get(k))||[]}catch(e){return[]}},key=x=>x.k2+x.n,played=x=>js('wtp.tp').includes(key(x)),mark=L=>set('wtp.tp',JSON.stringify([...js('wtp.tp'),...L.map(key)].slice(-80)));
let line=[],lastShow=0,mb=0,md=0,can=()=>false,el=null,calm=0;
async function poll(first){const pb=+(get('wtp.lb')??-1),pd=+(get('wtp.ld')??-1),known=pb>=0,r=await api('live'+(first&&known?`?b=${pb}&d=${pd}`:''));if(!r)return;info=r;cbs.forEach(f=>f(r.total));
 const o=own(),items=[...r.b.filter(x=>!o.b.includes(x.n)).map(x=>({...x,k2:'b'})),...r.d.filter(x=>!o.d.includes(x.n)).map(x=>({...x,k2:'d'}))].filter(x=>!played(x)&&(x.k2==='b'?birthText(x):dishText(x))).sort((a,b)=>a.s-b.s);
 if(first){const nb=known?Math.max(0,(r.nb||0)-o.b.filter(n=>n>pb).length):0,nd=known?Math.max(0,(r.nd||0)-o.d.filter(n=>n>pd).length):0;
  if(nb+nd>1){line.push({t:sumText(nb,nd)});mark(items)}else{const x=items.find(x=>x.s<6048e2);if(x)line.push(x)}}
 else for(const x of items.filter(x=>x.n>(x.k2==='b'?mb:md)).slice(0,3).reverse())line.push(x);
 line=line.slice(-4);mb=Math.max(mb,r.total);md=Math.max(md,r.dt);set('wtp.lb',mb);set('wtp.ld',md)}
function show(t){lastShow=Date.now();const s=el.firstElementChild;s.textContent=t;el.classList.remove('on','still');el.getBoundingClientRect();if(calm){el.classList.add('on','still');setTimeout(()=>el.classList.remove('on','still'),9000);return}
 el.classList.add('on');const W=el.clientWidth,w=s.offsetWidth,rem=parseFloat(getComputedStyle(document.documentElement).fontSize);s.style.animation='none';s.getBoundingClientRect();s.style.setProperty('--a',W+'px');s.style.setProperty('--b',-w+'px');s.style.animation=`tkr ${((W+w)/(rem*4.6)).toFixed(1)}s linear both`}
const hide=()=>el?.classList.remove('on','still');
function beat(){if(!on||!el||document.hidden)return;const ok=can();if(!ok){hide();return}if(line.length&&!el.classList.contains('on')&&Date.now()-lastShow>=6e4){const x=line.shift();if(x.t)return show(x.t);if(played(x))return;const u=js('wtp.tx'),t=x.k2==='b'?birthText(x,u):dishText(x,u);mark([x]);set('wtp.tx',JSON.stringify(u));show(t)}}
function start(o){VER=o.ver;if(o.old)set('wtp.old','1');old=get('wtp.old')==='1'?1:0;where=o.where;can=o.can;el=o.el;calm=o.calm;if(!on)return;el.firstElementChild.addEventListener('animationend',hide);back();
 document.addEventListener('visibilitychange',()=>document.hidden?leave():back());addEventListener('pagehide',leave);
 poll(1);let n=0;setInterval(()=>{if(document.hidden)return;beat();if(++n%30===0)poll()},2000)}
return{start,ev,send,rnd,birthText,dishText,sumText,onTotal:f=>{cbs.push(f);if(info)f(info.total)},total:()=>on&&info?info.total:0,live:()=>on,me,
 stat,setStat:v=>{if(!v){buf=[];set('wtp.nostat','1')}else set('wtp.nostat','')},
 birth:async p=>{const r=await api('birth',{u:p.uid,sc:p.bs||'park',old:p.uo?1:0});if(r?.n){mine('b',r.n);if(info)info.total=Math.max(info.total,r.n)}return r?.n||0},
 dish:async d=>{const r=await api('dish',d);if(r?.n)mine('d',r.n)}}
})();
