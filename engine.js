// 規則引擎：不碰畫面。所有函式吃 state 與 now(毫秒)，方便模擬與測試。
const Engine=(()=>{
const D=Data,A=PetArt,h=A.hash,MIN=6e4,DAY=864e5,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dayNum=t=>{const o=new Date(t).getTimezoneOffset()*MIN;return Math.floor((t-o-4*36e5)/DAY)};// 凌晨 4 點換日
const hour=t=>new Date(t).getHours(),R=(s,k)=>h(s.sid+':'+(s.r=(s.r|0)+1)+':'+k),pick=(a,r)=>a[Math.floor(r*a.length)];
const uid=()=>Math.random().toString(36).slice(2,10);
const fresh=now=>({v:1,sid:uid(),r:0,t:now,pets:[],cards:{},total:0,act:null,scene:'park',day:{n:dayNum(now),c:{},last:{}},boost:{},sp:{n:0,t:0,until:0,lv:0},queue:[],inbox:[],recent:[],eggs:[],dex:{sp:{},f1:{},f2:{},scene:{park:1},card:{},wish:{},dish:[]},set:{t1:'10:30',t2:'15:00',snd:1,bk:0,intro:0}});
const home=s=>s.pets.filter(p=>p.at==='home'),pet=(s,id)=>s.pets.find(p=>p.id===id),act=s=>pet(s,s.act)||home(s)[0];
const wish=p=>p&&(p.hob.find(x=>x.id===p.want&&!x.done)||p.hob.find(x=>!x.done));
const log=(p,d,t)=>{p.log.push([d,t]);if(p.log.length>60)p.log.splice(1,1)};
// 遺傳：k = pers 個性 / part 零件 / hob 嗜好 / rand 隨機
function inherit(s,p,g,k){const r=R(s,'inh'),opts=['pers','hob','col'].concat(g.parts.length?['part']:[]);let ks=k==='burnt'?[pick(opts.filter(x=>x!=='col'),r)]:k==='rand'?(r<.12?opts:[pick(opts,r)]):[k];const got=[];
 for(const x of ks){if(x==='pers'){const v=pick(g.pers,R(s,'i1'));if(!p.pers.includes(v))p.pers[0]=v;got.push('個性：'+D.P[v].n)}
  if(x==='hob'){const v=pick(g.hob,R(s,'i2'));if(!p.hob.some(o=>o.id===v))p.hob[0]={id:v,done:0};p.want=v;got.push('嗜好：'+D.H[v].n)}
  if(x==='part'){const ok=g.parts.filter(m=>!A.MICRO[m].only||A.MICRO[m].only===p.species),v=ok.length&&pick(ok,R(s,'i3'));if(v){p.micro.push({id:v,d:0,inh:1});got.push('零件')}else got.push('零件，但長不出來')}
  if(x==='col'){p.col=g.col;got.push('顏色')}}
 p.from=g.who;log(p,0,`遺傳自${g.who}：${got.join('、')}。`);return got}
function hatch(s,now,seed,inh){if(home(s).length>=2)return null;if(home(s).length>=2)return null;seed=String(seed||s.sid+s.total+uid());const mate=home(s)[0],mh=mate?mate.hob.map(x=>x.id):[],ks=Object.keys(D.H).filter(k=>!mh.includes(k)),ps=Object.keys(D.P).filter(k=>!mate||!mate.pers.includes(k)),lastSp=s.pets.slice(-2).map(p=>p.species).concat(s.lastSp||[]);let sp=Object.keys(A.SPECIES).sort((a,b)=>h(seed+a)-h(seed+b));sp=sp.find(x=>!lastSp.includes(x));
 const b=A.roll(seed,{species:sp}),lk=k=>D.H[k].c.filter(c=>!s.cards[c]).length>=2?0:1,sn=had(s),hs=ks.sort((a,b)=>(!!sn[a]-!!sn[b])*20+(lk(a)-lk(b))*2+(endN(s,a)-endN(s,b))*(perk(s)>2?9:.6)+h(seed+'h'+a)-h(seed+'h'+b)).slice(0,2),pp=ps.sort((a,b)=>h(seed+'p'+a)-h(seed+'p'+b)).slice(0,2);
 const p={id:uid(),seed,species:sp,tint:b.tint,sx:b.sx,sy:b.sy,micro:[],form1:null,form2:null,mem:[],pers:pp,hob:hs.map(id=>({id,done:0})),want:hs[0],miss:0,hid:pick(Object.keys(D.HID).filter(k=>!mate||mate.hid!==k),h(seed+'hid')),hidOn:0,nb:1,rev:null,born:dayNum(now),age:0,at:'home',hab:{},evDay:-1,seen:[],log:[],nick:''};
 log(p,0,'孵化。看不出是什麼。');const eg=inh&&(s.eggs||[]).find(e=>e.id===inh.id);if(eg){p.got=inherit(s,p,eg,inh.k);s.eggs=s.eggs.filter(e=>e!==eg)}for(const x of p.hob)sn[x.id]=1;s.pets.push(p);s.lastSp=[sp];s.total++;s.act=p.id;return p}
// ---- 習慣統計
function feat(p,from,to){let n=0,q={w:0,l:0,m:0,e:0,r:0},nt=0,hs=[];for(let d=from;d<=to;d++){n++;const b=p.hab[d];if(!b)continue;for(const k in q)q[k]+=b[k]||0;nt+=b.nt||0;if(b.h!=null)hs.push(b.h)}
 const T={w:4,l:3,m:3,e:2,r:.6},x={};for(const k in q)x[k]=clamp(q[k]/(T[k]*n),0,1);x.low=clamp(1-(x.w+x.l+x.m+x.e+x.r)/5*2.2,0,1);x.nt=clamp(nt/2,0,1);const m=hs.reduce((a,b)=>a+b,0)/(hs.length||1),sd=Math.sqrt(hs.reduce((a,b)=>a+(b-m)**2,0)/(hs.length||1));x.reg=hs.length>=3?clamp(1.4-sd/2,0,1):0;return{x,q,n}}
const fit=(a,x)=>{let v=0;for(const k in a)v+=a[k]*(k==='low'||k==='nt'||k==='reg'?x[k]*1.6-.4:(x[k]-.45)*2);return clamp(Math.exp(v*1.8),.25,6)};
const cap=(w,c=.45)=>{const ks=Object.keys(w);let q={...w};for(let i=0;i<60;i++){const S=ks.reduce((a,k)=>a+q[k],0);for(const k of ks)q[k]/=S;const over=ks.filter(k=>q[k]>c+1e-9);if(!over.length)break;const rest=ks.filter(k=>!over.includes(k)),sr=rest.reduce((a,k)=>a+q[k],0),left=1-over.length*c;for(const k of over)q[k]=c;for(const k of rest)q[k]*=left/sr}return q};
const sig=p=>Object.keys(p.hab).map(d=>d+':'+['w','l','m','e','r'].map(k=>p.hab[d][k]||0).join('')).join('|'),avoid=(s,p,f)=>(s.rf||[]).includes(f)?.1:1,note=(s,f)=>{s.rf=[...(s.rf||[]),f].slice(-8)};
function odds1(s,p){const {x}=feat(p,0,Math.max(1,p.age-1)),w={};for(const f in A.FORMS){let i=1;if(p.hob.some(o=>D.H[o.id].f===f))i*=1.5;if(p.hob.some(o=>o.done&&D.H[o.id].f===f))i*=1.6;if(p.pers.some(q=>D.P[q].f.includes(f)))i*=1.35;if(p.hidOn&&D.HID[p.hid].f.includes(f))i*=1.5;w[f]=fit(D.FA[f],x)*clamp(i,.5,2.4)*(s.dex.f1[f]?.4:1)*avoid(s,p,f)}return cap(w)}
function odds2(s,p){const {x}=feat(p,0,Math.max(3,p.age-1)),w={};for(const f in A.FORMS2){const F=A.FORMS2[f],rel=F.from.includes(p.form1);let i=rel?6:.16;const m=Math.max(...F.m.map(v=>fit(D.FA[v[0]]||{},x)));if(p.hob.some(o=>o.done&&F.m.some(v=>v[0]===D.H[o.id].f)))i*=1.6;if(p.hidOn&&F.from.concat(f).some(v=>D.HID[p.hid].f.includes(v)))i*=1.4;w[f]=i*Math.sqrt(m)*(s.dex.f2[f]?.4:1)*avoid(s,p,f)}return cap(w)}
const draw=(w,r)=>{let a=0;for(const k in w){a+=w[k];if(r<=a)return k}return Object.keys(w)[0]};
function why(p,to,now){const L={w:'杯水',l:'次遠方',m:'次動一動',e:'頓飯',r:'次休息'},T={w:14,l:10,m:10,e:9,r:7},wk=to>=3?'這週':'這幾天',q={},top={};for(let d=Math.max(0,to-6);d<=to;d++)for(const k in L){const v=(p.hab[d]||{})[k]||0;q[k]=(q[k]||0)+v;if(v>((top[k]||{}).v||0))top[k]={v,d}}
 const k=Object.keys(L).filter(k=>q[k]).sort((a,b)=>q[b]/T[b]-q[a]/T[a])[0];if(!k)return'原因不明。你不在的時候，牠自己決定的。';if(q[k]===1)return`牠似乎受到${wk}唯一那 1 ${L[k]}的影響。`;const dt=new Date((p.born+top[k].d)*DAY+new Date(now).getTimezoneOffset()*MIN+12*36e5);return`牠似乎受到${wk} ${q[k]} ${L[k]}的影響${top[k].v>1?`，尤其是星期${'日一二三四五六'[dt.getDay()]}`:''}。`}
// ---- 每日推進。END：最終進化的內部天數（畫面上是第 5 天）
const END=4;
// 自動長零件：看習慣
function grow(s,p,d){const q=s.queue,sd=p.seed+'d'+d;
const {q:hq}=feat(p,Math.max(0,d-2),d-1),dom=Object.keys(hq).sort((a,b)=>hq[b]/({w:4,l:3,m:3,e:2,r:1})[b]-hq[a]/({w:4,l:3,m:3,e:2,r:1})[a])[0];
  if(h(sd+'g')<(d<END?.9:.7)||(d===3&&!p.micro.length)){const used=p.micro.map(m=>A.MICRO[m.id].p),pool=Object.keys(A.MICRO).filter(k=>{const m=A.MICRO[k];return(!m.only||m.only===p.species)&&!used.includes(m.p)});
   if(pool.length){const sc=k=>h(sd+k)+(s.recent.includes(k)?1:0)-(hq[dom]&&D.PW[dom].includes(k)?.35:0)-(A.MICRO[k].only?.15:0);const id=pool.sort((a,b)=>sc(a)-sc(b))[0];p.micro.push({id,d});s.recent.push(id);if(s.recent.length>14)s.recent.shift();q.push({k:'grow',p:p.id,d,t:A.MICRO[id].t});log(p,d,A.MICRO[id].t)}}
  else log(p,d,'什麼都沒長。牠請你不要一直看。');
  if(h(sd+'pz')<.28){const M={w:'calm',l:'curious',m:'proud',e:'greedy',r:'lazy'},n=hq[dom]?M[dom]:'forget';shift(s,p,n,d,1)}}
function step(s,p,d,now){const sd=p.seed+'d'+d;
 if(p.rev==null)reveal(s,p,d);
 if([1,3,5].includes(d)||(d>5&&(d-5)%4===0))grow(s,p,d);
 if(d>=2&&!p.form1)evo1(s,p,d,now);else if(d>=END&&!p.form2)evo2(s,p,d,now);
 if(d>=2&&!wish(p)&&p.hob.length<20)newHobby(s,p,d,1);
 else if(d>=2&&p.hob.filter(x=>!x.done).length<2&&p.hob.length<20&&h(sd+'nh')<.4)newHobby(s,p,d,1)}
function reveal(s,p,d){if(p.rev!=null)return;p.rev=d;(s.dex.sp=s.dex.sp||{})[p.species]=1;const t=D.REV[p.species];s.queue.push({k:'rev',p:p.id,d,t});log(p,d,'揭曉：牠是'+A.SPECIES[p.species].name+'。')}
function evo1(s,p,d,now){const f=draw(odds1(s,p),h(p.seed+'d'+d+'e1'+sig(p)));p.form1=f;p.d1=d;note(s,f);s.dex.f1[f]=p.species;s.queue.push({k:'evo',n:1,p:p.id,d,t:D.F1[f],y:why(p,d-1,now)});log(p,d,'第二次進化：'+A.FORMS[f]+A.SPECIES[p.species].name+'。')}
function evo2(s,p,d,now){const f=draw(odds2(s,p),h(p.seed+'d'+d+'e2'+sig(p)));p.form2=f;p.d2=d;note(s,f);s.dex.f2[f]=p.species;s.queue.push({k:'evo',n:2,p:p.id,d,t:D.F2[f],y:why(p,d-1,now)});log(p,d,'最終進化：'+A.FORMS2[f].n+A.SPECIES[p.species].name+'。');}
// 舊存檔：14 天制 → 7 天制
// 下鍋後留下的蛋：記下鍋當下的樣子；料理失敗會有點焦（burnt）。1.15 以前第 5 天就留過的，換成新的這顆
function lay(s,p,burnt){const L=s.eggs||[],o=L.find(e=>!e.ck&&e.sp===p.species&&e.f===p.form2),g={id:uid(),ck:1,who:title(p,p.age),ft:form(p),sp:p.species,f:p.form2,pers:[...p.pers],hob:p.hob.map(x=>x.id),parts:p.micro.map(m=>m.id),col:p.col||A.hue(A.SPECIES[p.species].color,p.tint||0),...(burnt?{burnt:1}:{})};s.eggs=[...L.filter(e=>e!==o),g].slice(-12);return g}
function mig(s){s.eggs=s.eggs||[];s.dex.sp=s.dex.sp||{};for(const p of s.pets){if(p.rev===undefined)p.rev=0;if(p.rev!=null)s.dex.sp[p.species]=1;if(p.form1&&p.d1==null)p.d1=Math.min(7,p.age);if(p.form2&&p.d2==null)p.d2=Math.min(14,p.age)}return s}
function shift(s,p,n,d,show){if(p.pers.includes(n))return false;const o=p.pers.shift();p.pers.push(n);const t=`牠變得比較${D.P[n].n}了。以前那個「${D.P[o].n}」的牠搬走了。`;log(p,d,t);if(show)s.queue.push({k:'note',p:p.id,d,t});return t}
// 還缺結局的願望優先
const endPool=(s,L)=>{const q=L.filter(k=>endN(s,k)<2);return q.length?q:L};
// 所有養過的寵物喜歡過什麼（1.6 起記在 dex.hob）
const had=s=>{const o=s.dex.hob=s.dex.hob||{};for(const k in s.dex.wish)o[k]=1;for(const p of s.pets)for(const x of p.hob)o[x.id]=1;for(const e of s.eggs||[])for(const k of e.hob||[])o[k]=1;return o};
function newHobby(s,p,d,show,force){const have=p.hob.map(x=>x.id).concat(force?[]:home(s).filter(x=>x!==p).flatMap(x=>x.hob.filter(o=>!o.done).map(o=>o.id))),lack=k=>D.H[k].c.filter(c=>!s.cards[c]).length,p0=Object.keys(D.H).filter(k=>!have.includes(k)),sn=had(s),p1=p0.filter(k=>!sn[k]),P=p1.length?p1:p0,mx=Math.max(0,...P.map(lack)),pool=P.filter(k=>lack(k)>=Math.min(2,mx));const n=force&&!have.includes(force)?force:pool.length?pick(endPool(s,pool),R(s,'nh')):null;if(!n)return null;p.hob.push({id:n,done:0});sn[n]=1;const t=`牠開始喜歡${D.H[n].n}。${D.H[n].w}。`;log(p,d,t);if(show)s.queue.push({k:'note',p:p.id,d,t});return t}
function hidden(s,p,now){if(p.hidOn||p.age<1||p.rev==null)return;let c={w:0,l:0,m:0,e:0,r:0,nt:0};for(const d in p.hab)for(const k in c)c[k]+=p.hab[d][k]||0;const ok={humid:c.w>=7,monday:new Date(now).getDay()===1,magnet:c.l+c.m>=7,night:c.nt>=2,gravity:c.l>=5,clone:c.m>=5,royal:c.e>=4,cold:c.r>=3||p.gap>=2}[p.hid];if(ok){p.hidOn=p.age||1;const H=D.HID[p.hid];s.queue.push({k:'hid',p:p.id,d:p.age,n:H.n,t:H.t});log(p,p.age,`隱藏特質顯現：${H.n}。`)}}
function events(s,p,now){const td=p.age,H=hour(now),nt=H>=23||H<4;if(p.evDay!==td){const gap=p.evDay<0?0:td-p.evDay-1;p.gap=gap;p.evDay=td;p.evN=0;{const mine=s.inbox.filter(x=>x.p===p.id),keep=mine.filter(x=>!x.done&&x.d>=td-2).slice(-2);s.inbox=s.inbox.filter(x=>x.p!==p.id||keep.includes(x)||(x.done&&x.d>=td-2))}if(gap>0)push(s,p,now,true)}
 const fu=(s.fu||[]).filter(f=>f.p===p.id&&f.d<=td);if(fu.length){s.fu=s.fu.filter(f=>!fu.includes(f));for(const f of fu)if(clash(s,p,f.k,1))s.fu.push(f);else add(s,p,f.k,H,0,f.w)}}
// ---- 一天的事件排程：剛打開先 2 則，其餘平均排到 23:00，前後隨機差一點
const CAP=[0,8,10],KIND=[1,0,1,1,0,1,1,0,1,1];
const at23=now=>{const d=new Date(now-4*36e5);d.setHours(23,0,0,0);return+d};
function spread(s,now,n){const end=Math.max(at23(now),now+90*MIN),k=Math.min(n,Math.floor((end-now)/(45*MIN))),gap=(end-now)/Math.max(k,1);return Array.from({length:k},(_,i)=>Math.round(now+gap*(i+1-(i===k-1?.15:0)+(R(s,'sp'+i)-.5)*.35)))}
// 平均分給家裡的寵物：今天比較少的先
function drop(s,now,p){const L=home(s),q=p||[...L].sort((a,b)=>(a.evN||0)-(b.evN||0)||(a.id===s.act?-1:1))[0];if(!q)return 0;const n=q.evN||0;push(s,q,now,false,KIND[s.plan.c%10]);if(q.evN===n)push(s,q,now,false);if(q.evN===n)return 0;s.plan.c++;return 1}
function plan(s,now){const L=home(s);if(!L.length)return;
 // 第一隻的第一天：等看完一次遠方、揭曉完物種，才開始有近況
 if(!s.plan&&s.total<=1&&L[0].age<1&&(s.set.intro<3||s.queue.length))return;
const cap=CAP[Math.min(2,L.length)];
 if(!s.plan||s.plan.n!==s.day.n){const had=L.reduce((a,p)=>a+(p.evN||0),0);s.plan={n:s.day.n,c:had,x:0,q:[],ids:L.map(p=>p.id)};for(let i=had;i<2;i++)drop(s,now);s.plan.q=spread(s,now,cap-Math.max(2,had));return}
 const P=s.plan;for(const p of L)if(!P.ids.includes(p.id)){P.ids.push(p.id);if(!p.evN)drop(s,now,p);P.q=spread(s,now,Math.max(1,cap-P.c))}
 P.q=P.q.filter(t=>t<now+DAY);const due=P.q.filter(t=>t<=now).length;if(!due)return;P.q=P.q.slice(due);for(let i=0;i<Math.min(2,due);i++)drop(s,now);if(due>2)P.q=spread(s,now,P.q.length+due-2)}
// 喝水、看遠方、動一動之後，有機會多一則，一天最多 2 則
function extra(s,k,now){const P=s.plan;if(!P||P.n!==s.day.n||!'wlm'.includes(k)||P.x>=2||R(s,'xt')>=.4)return 0;const p=act(s);if(!p||p.rev==null)return 0;if(!drop(s,now,p))return 0;P.x++;return 1}
const nextEv=(s,now)=>{const P=s.plan;return P&&P.q.length?Math.max(0,P.q[0]-now):null};
const ev=i=>typeof i==='string'?D.FU[i]:D.E[i],live=i=>!!(ev(i).c||ev(i).g);
// 題目會改變什麼（s 體型、c 顏色、p 個性）。今天變過、或同類的還沒回答，就不出
const opts=i=>{const e=ev(i);return(e.c?e.c.map(c=>c[2]):['w','l','d'].map(k=>e[k]&&e[k][1])).filter(Boolean)},kinds=i=>[...new Set(opts(i).filter(x=>x[1]===':').map(x=>x[0]))];
const used=p=>[p.fs&&p.fs.d===p.age?'s':'',p.fc&&p.fc.d===p.age?'c':'',p.pd===p.age?'p':''];
function clash(s,p,i,story){const K=kinds(i),U=used(p);if(!story&&opts(i).some(x=>x[1]===':'&&x[0]==='p'&&p.pers.includes(x.slice(2)))||(p.ttl&&opts(i).includes('經理')))return true;if(!K.length)return false;for(const x of s.inbox)if(x.p===p.id&&!x.done)U.push(...kinds(x.i));return K.some(k=>U.includes(k))}
// 會長零件的近況（頭貼會發抖）只從看遠方來（bring），或前一天看過遠方的後續；第一隻的第一則保證長（gf=2）
function gift(s,p,i,away){if(!live(i)||away||p.rev==null)return{};if(s.total<=1&&!s.set.g1){s.set.g1=1;p.gd=p.age;return{gf:2}}if(typeof i!=='string'||!D.PG[i]||p.gd===p.age||!(p.hab[p.age-1]||{}).l||R(s,'gf')>=.3)return{};p.gd=p.age;return{gf:1}}
// 看完遠方帶回來的：平均看 4 次一則，最慢第 5 次一定有，每隻一天最多一則
function bring(s,p,now){const P=s.plan;if(!P||P.n!==s.day.n||p.rev==null||p.gd===p.age)return 0;p.gc=(p.gc||0)+1;if(p.gc<5&&R(s,'gf')>=.15)return 0;const b=new Set(s.inbox);push(s,p,now,false,1);const x=s.inbox.find(x=>!b.has(x));if(!x||x.done||!D.PG[x.i])return 0;x.gf=x.gf||1;p.gc=0;p.gd=p.age;return 1}
// 決定長哪個；同部位已經有東西就先問要不要換（x.sw）
const OCC='牠多了一樣東西，但那個位置已經有人了。';
function part(s,p,x,G){const M=A.MICRO,has=k=>p.micro.some(m=>m.id===k);let id=G&&!has(G[0])?G[0]:null;if(!id){const used=p.micro.map(m=>M[m.id].p),L=Object.keys(M).filter(k=>!used.includes(M[k].p)&&(!M[k].only||M[k].only===p.species)&&!s.recent.includes(k));id=pick(L,R(s,'pt'));if(!id)return null}
 const t=G&&id===G[0]?G[1]:M[id].t,o=p.micro.find(m=>M[m.id].p===M[id].p);if(o){x.sw={n:id,o:o.id,t};return OCC}put(s,p,id,t);x.pt=id;return t}
function put(s,p,id,t){p.micro.push({id,d:p.age});s.recent.push(id);if(s.recent.length>14)s.recent.shift();log(p,p.age,t||A.MICRO[id].t)}
function swap(s,x,yes){const p=pet(s,x.p),w=x.sw;if(!w)return null;delete x.sw;if(!p||!yes){x.re+=pick(D.KEEP,R(s,'kp'));return x.re}p.micro=p.micro.filter(m=>A.MICRO[m.id].p!==A.MICRO[w.n].p);put(s,p,w.n,w.t);x.pt=w.n;x.re=x.re.replace(OCC,'')+(w.t||'牠換上了。');return x.re}
function add(s,p,i,H,away,w){s.inbox.push({p:p.id,i,d:p.age,hh:H%12||12,away:away?1:0,done:live(i)?0:1,...(w?{w}:{}),...gift(s,p,i,away)});if(s.inbox.length>14){const o=s.inbox.findIndex(x=>x.done);s.inbox.splice(o<0?0:o,1)}}
function push(s,p,now,away,want){const H=hour(now),nt=H>=23||H<4,hob=p.hob.map(x=>x.id),base=D.E.map((e,i)=>i).filter(i=>{const e=D.E[i];return!s.inbox.some(x=>x.i===i)&&(!e.p||p.pers.includes(e.p))&&(!e.h||hob.includes(e.h))&&(!e.sp||(e.sp===p.species&&p.rev!=null))&&(!e.s||e.s===s.scene)&&(!e.a||p.age>=e.a)&&(!e.n||nt)&&!clash(s,p,i)&&(away||want===undefined||live(i)===!!want)&&!(away&&live(i))});s.seen=s.seen||[];let pool=base.filter(i=>!s.seen.includes(i));if(!pool.length){s.seen=s.seen.filter(i=>!base.includes(i)).concat(s.seen.filter(i=>base.includes(i)).slice(-Math.floor(base.length/2)));pool=base.filter(i=>!s.seen.includes(i));if(!pool.length)return}
 const lg=s.lg,wt=pool.map(i=>{const e=D.E[i];return e.n?6:e.g?(e.g===lg?.5:2.2):e.sp?4:e.p||e.h||e.s?2.2:1});let r=R(s,'ev')*wt.reduce((a,b)=>a+b,0),j=0;while((r-=wt[j])>0&&j<pool.length-1)j++;const i=pool[j];if(D.E[i].g)s.lg=D.E[i].g;s.seen.push(i);p.evN=(p.evN||0)+(away?0:1);if(!away)p.evT=now;add(s,p,i,H,away)}
// 回答近況：o = c 的序號或小遊戲的 'w'|'l'|'d'；w = 填的詞
function answer(s,x,o,w){const e=ev(x.i),c=e.c?e.c[o].slice(1):e[o];if(!c||x.done)return null;const p=pet(s,x.p),fill=t=>t.replace(/\{w\}/g,w||x.w||'');x.done=1;const G=x.gf&&p?(D.PG[x.i]||{})[o]:null,m=G||(x.gf>1&&p)?part(s,p,x,G):null,own=['經理','scene'].includes(c[1]);let r=p&&(m==null||own)?effect(s,p,x.gf&&!own?'card':c[1]):null;if(r?.fx){x.fx=r.fx;x.fd=p.age}
 answer.last=r?.card||null;if(c[2]&&p)s.fu=[...(s.fu||[]),{p:p.id,k:c[2],d:p.age+1,...(w?{w}:{})}];x.re=fill(m!=null&&!x.sw&&G?.[2]&&x.pt===G[0]?G[2]:c[0])+(m!=null?m:'')+(r?.card?`得到「${Cards.C[r.card.id].n}」。`:r?.t||'');return x.re}
function sync(s,now){mig(s);const n=dayNum(now);if(n>s.day.n)s.day={n,c:{},last:s.day.last};else if(n<s.day.n){const back=s.day.n-n;for(const p of s.pets)if(p.at==='home')p.born-=back;s.day.n=n}
 for(const k in s.day.last)if(s.day.last[k]>now)s.day.last[k]=now;if(s.sp.until>now+6e4)s.sp.until=0;
 for(const p of home(s)){const to=Math.max(p.age,n-p.born);while(p.age<to){p.age++;step(s,p,p.age,now)}if(p.age>=END&&p.form1&&!p.form2&&p.d1<p.age)evo2(s,p,p.age,now);hidden(s,p,now);events(s,p,now)}
 plan(s,now);if(!home(s).some(p=>p.id===s.act))s.act=(home(s)[0]||{}).id||null;s.t=now;return s}
// ---- 照顧
function status(s,k,now){const C=D.CARE[k],c=s.day.c[k]||0;if(c>=C.cap)return{st:'full',c};const w=(s.day.last[k]||0)+C.cd*MIN-now;return w>0?{st:'cool',c,wait:Math.ceil(w/MIN)}:{st:'ok',c}}
function spam(s,now){const q=s.sp;q.n=now-q.t<2500?q.n+1:1;q.t=now;if(q.n>=5){q.lv=now-(q.lt||0)<3e5?Math.min(q.lv+1,3):1;q.lt=now;q.until=now+q.lv*1e4;q.n=0;return q.lv*10}return 0}
function care(s,k,now){if(s.sp.until>now)return{ok:0,why:'lock'};if(!home(s).length)return{ok:0,why:'none'};const st=status(s,k,now);if(st.st!=='ok'){const lock=spam(s,now);return{ok:0,why:lock?'spam':st.st,wait:st.wait,lock}}
 if(k==='l')return{ok:1,look:1};count(s,k,now);const r={ok:1};r.ev=extra(s,k,now);
 if(k==='w')s.boost.w=1;if(k==='e')s.boost.e=1;
 if(k==='m'){s.day.mv=s.day.mv||0;if(s.day.mv<2){s.day.mv++;const was=s.dex.scene;r.scene=roam(s,act(s),0,now,r)}else if(R(s,'rm')<.4)r.card=trip(s,act(s));else{s.boost.w=1;r.rum=1}}
 if(k==='r'&&R(s,'dr')<.7){r.card=gain(s,s.ld=pick(Cards.DREAMS.filter(c=>c!==s.ld),R(s,'dc')))}
 return r}
// 換場景：約一半機率是新場景，連續 2 次沒遇到，第 3 次必定是新的；新場景優先給有線索的
const open=(id,now)=>{const w=Scenes.S[id].when,H=hour(now),d=new Date(now-4*36e5).getDay();return!w||(w==='night'?H>=22||H<4:d%6===0)};
function roam(s,p,any,now=s.t,r={}){const ids=Object.keys(D.F).filter(x=>x!==s.scene&&(s.dex.scene[x]||open(x,now))),nw=ids.filter(x=>!s.dex.scene[x]),old=ids.filter(x=>s.dex.scene[x]),m=p?missing(s,p):[];let go=nw.length&&(old.length<3||(s.dry||0)>=2||R(s,'sc0')<.5)?nw:old;if(!go.length)go=ids;
 s.dry=go===nw?0:(s.dry||0)+1;const wt=go.map(x=>(Scenes.S[x].when?3:1)*(D.F[x].some(c=>m.includes(c))?3:1));let q=R(s,'sc')*wt.reduce((a,b)=>a+b,0),j=0;while((q-=wt[j])>0&&j<go.length-1)j++;r.first=!s.dex.scene[go[j]];s.scene=go[j];s.dex.scene[go[j]]=1;return go[j]}
function count(s,k,now){s.day.c[k]=(s.day.c[k]||0)+1;s.day.last[k]=now;s.sp.n=0;const H=hour(now);for(const p of home(s)){const b=p.hab[p.age]=p.hab[p.age]||{};b[k]=(b[k]||0)+1;if(b.h==null)b.h=H+new Date(now).getMinutes()/60;if(H>=23||H<4)b.nt=(b.nt||0)+1;for(const d in p.hab)if(+d<p.age-20)delete p.hab[d];if(p.rev==null&&Object.keys(b).reduce((a,x)=>a+('wlmer'.includes(x)?b[x]:0),0)>=2)reveal(s,p,p.age);hidden(s,p,now)}}
const gain=(s,c)=>{const first=!s.dex.card[c];s.cards[c]=(s.cards[c]||0)+1;s.dex.card[c]=(s.dex.card[c]||0)+1;s.rc=[...(s.rc||[]),c].slice(-8);return{id:c,first}};
const missing=(s,p)=>{const w=wish(p);return w?D.H[w.id].c.filter(c=>!s.cards[c]):[]};
function trip(s,p,sure){const m=missing(s,p),here=m.filter(c=>D.F[s.scene].includes(c)),pr=(here.length?.35:.13)+(s.boost.w?.2:0);
 if(m.length&&(sure||p.miss>=3||R(s,'tr')<pr)){p.miss=0;return{...gain(s,pick(here.length?here:m,R(s,'tc'))),need:1}}
 if(m.length)p.miss++;const pool=D.F[s.scene].filter(c=>!m.includes(c)),n1=pool.filter(c=>!s.cards[c]),nw=n1.length?n1:pool.filter(c=>!(s.rc||[]).includes(c));return{...gain(s,pick(nw.length?nw:pool.length?pool:['tooth'],R(s,'tj'))),need:0}}
function look(s,now,sure){if(status(s,'l',now).st!=='ok')return[];count(s,'l',now);const p=act(s);if(!p)return[];const out=[trip(s,p,sure)];if(s.boost.e)out.push(trip(s,p));s.boost={};out.gift=bring(s,p,now);out.ev=out.gift||extra(s,'l',now);return out}
const needs=(s,p,c)=>p.hob.some(h=>!h.done&&D.H[h.id].c.includes(c)),needers=(s,c)=>home(s).filter(p=>needs(s,p,c));
const missingOf=(s,id)=>D.H[id].c.filter(c=>!s.cards[c]);
const ready=(s,p)=>!!wish(p)&&!missing(s,p).length;
// 實現願望：e 結局 0/1、v 當時的樣子（相簿用）。卡片在這一步才扣，中途離開不會損失
function fulfil(s,p,e,v){const w=wish(p);if(!w||!ready(s,p))return null;for(const c of D.H[w.id].c)if(!--s.cards[c])delete s.cards[c];w.done=Math.max(1,p.age);p.mem.push(w.id);p.miss=0;s.dex.wish[w.id]=(s.dex.wish[w.id]||0)+1;log(p,p.age,`願望實現：${D.H[w.id].n}。`);const n=p.hob.find(x=>!x.done);p.want=n?n.id:null;const o={id:w.id,t:null};if(e!=null){const E1=s.dex.end=s.dex.end||{},L=E1[w.id]=E1[w.id]||[];o.first=!L.includes(e);if(o.first)L.push(e);s.dex.ph=s.dex.ph||{};s.dex.ph[w.id+e]={...v,who:full(p),d:p.age};w.e=e;const c=Ep.EP[w.id].o[e];if(R(s,'fs')<.4)shift(s,p,c[2].slice(2),p.age,0);s.fu=[...(s.fu||[]),{p:p.id,k:'w:'+w.id+':'+e,d:p.age+1}]}return o}
// 紀念品：每隻每天第一次點會帶一張卡，優先給缺的線索
const perk=s=>{const n=Object.keys(s.dex.wish).length;return D.PERK.filter(k=>n>=k[0]).length};
const endN=(s,k)=>((s.dex.end||{})[k]||[]).length;
function toy(s,p,m){const T=s.day.toy=s.day.toy||{};if(T[p.id])return{t:D.TOY[m],x:pick(D.TOYX,R(s,'tx'))};T[p.id]=1;const all=home(s).flatMap(q=>q.hob.filter(x=>!x.done).flatMap(x=>D.H[x.id].c)).filter(c=>!s.cards[c]);const lv=perk(s),out=[];for(let i=0;i<(lv>1?2:1);i++){const L=all.filter(c=>!s.cards[c]);out.push(gain(s,L.length&&(lv>0||R(s,'ty')<.5)?pick(L,R(s,'tz')):pick(Object.keys(Cards.C).filter(c=>!Cards.DREAMS.includes(c)&&!out.some(o=>o.id===c)),R(s,'tz'))))}return{t:D.TOY[m],cards:out}}
const toyReady=(s,p)=>!(s.day.toy||{})[p.id];
function give(s,p,c){if(!s.cards[c])return null;if(!--s.cards[c])delete s.cards[c];let t=pick(D.GIVE,R(s,'gv')),x=null;if(R(s,'gh')<.3){const hb=Object.keys(D.H).find(k=>D.H[k].c.includes(c)&&!p.hob.some(o=>o.id===k));if(hb&&p.hob.length<20)x=newHobby(s,p,p.age,0,hb)}log(p,p.age,`你塞給牠「${Cards.C[c].n}」。`);return{t,x}}
// 餵食：c 是卡片或 'rice'。肚子鼓出形狀，隔天消失
const foods=s=>Object.keys(s.cards).filter(c=>!needers(s,c).length);
function feed(s,p,c){const rice=c==='rice';if(!p||(!rice&&!s.cards[c]))return null;const r=rice?null:give(s,p,c),f=rice?pick(D.RICE,R(s,'rc')):D.FEED[c];if(!rice){p.log.pop();log(p,p.age,`吃了「${Cards.C[c].n}」。`)}p.tum={c,d:p.age};return{t:f[0],b:f[1],x:r?r.x:null}}
function effect(s,p,e){if(!e||!p)return null;if(e==='card')return{card:gain(s,pick(Object.keys(Cards.C).filter(c=>!Cards.DREAMS.includes(c)||c==='dream'),R(s,'ec')))};if(e==='scene'){const x=roam(s,p,1);return{t:`牠們現在在${Scenes.S[x].name}。`}}if(e==='經理'){p.ttl='經理';return{t:`牠現在是${title(p)}。`}}if(e==='hobby'){const t=newHobby(s,p,p.age,0);return t?{t}:effect(s,p,'card')}
 const[k,t0='']=e.slice(2).split('|');if(e[0]==='s'){p.fs={k,d:p.age};return{t:t0,fx:'s'}}if(e[0]==='c'){p.fc={k,d:p.age};return{t:t0,fx:'c'}}
 p.pd=p.age;return{t:shift(s,p,k,p.age,0)||`牠本來就很${D.P[k].n}，現在更是了。`}}
function freeze(s,p){p.at='pod';s.queue=s.queue.filter(q=>q.p!==p.id);p.word=pick(D.FREEZE,R(s,'fz'));log(p,p.age,'進入太空艙。');s.act=(home(s)[0]||{}).id||null}
function thaw(s,p,now){if(home(s).length>=2)return false;p.at='home';p.born=dayNum(now)-p.age;p.evDay=p.age;p.evN=0;s.act=p.id;log(p,p.age,'解凍。牠問現在是哪一年。');return true}
const cookOdds=cs=>clamp(65+cs.reduce((a,c)=>a+Cards.C[c].o*2,0),10,96);
// 改過名的寵物，另外附上型態
const form=(p,d=p.age)=>p.nick?title({...p,nick:'',ttl:''},d):'',full=p=>p.nick?`${title(p)}（${form(p)}）`:title(p);
const title=(p,d=p.age)=>(p.nick||(p.rev==null||d<p.rev?'一團東西':(p.form2&&d>=(p.d2??14)?A.FORMS2[p.form2].n:p.form1&&d>=(p.d1??7)?A.FORMS[p.form1]:'')+A.SPECIES[p.species].name))+(p.ttl||'');
function cook(s,p,cs){if(p.age<END)return null;cs=cs.filter(c=>s.cards[c]).slice(0,2);const od=cookOdds(cs);for(const c of cs)if(!--s.cards[c])delete s.cards[c];const ok=R(s,'ck'+cs.join())*100<od?1:0,ids=Object.keys(Dishes.L).filter(i=>Dishes.L[i].ok===ok),got=s.dex.dish.map(d=>d.id),nw=ids.filter(i=>!got.includes(i)),id=pick(nw.length&&R(s,'cn')<.7?nw:ids,R(s,'cd')),L=Dishes.L[id],n=A.SPECIES[p.species].name,v=A.history(p,p.age),stars=ok?(od>=78?4+Math.floor(R(s,'st')*2):od>=60?3+Math.floor(R(s,'st')*3):2+Math.floor(R(s,'st')*3)):Math.floor(R(s,'st')*3);
 const w=p.hob.filter(x=>x.done).map(x=>D.H[x.id].n),nm=(cs[0]?Cards.C[cs[0]].z:p.form2?A.FORMS2[p.form2].n:A.FORMS[p.form1]||'')+L.n(n);
 const d={id,ok,sp:p.species,c:A.hue(p.col||A.SPECIES[p.species].color,p.col?0:v.tint),m:v.mods.map(x=>x[0]),n:nm,who:full(p),s:L.s+(cs[1]?`吃得出「${Cards.C[cs[1]].n}」。`:cs[0]?`調味來自「${Cards.C[cs[0]].n}」。`:''),st:stars,life:`活了 ${p.age+1} 天${w.length?`，${w.length>2?`實現過${w.slice(0,2).join('、')}等 ${w.length} 個願望`:`實現過${w.join('和')}的願望`}`:''}。最後一句話是：「${pick(D.LAST,R(s,'lw'))}」`};
 const egg=lay(s,p,!ok).id;s.dex.dish.push(d);if(s.dex.dish.length>80)s.dex.dish.shift();s.pets=s.pets.filter(x=>x!==p);s.queue=s.queue.filter(q=>q.p!==p.id);s.inbox=s.inbox.filter(q=>q.p!==p.id);s.act=(home(s)[0]||{}).id||null;return{...d,egg}}
return{kinds,used,form,swap,foods,feed,END,nextEv,had,perk,toy,toyReady,missingOf,mig,answer,ev,live,open,needs,needers,fresh,hatch,sync,status,care,look,trip,ready,missing,wish,fulfil,give,effect,freeze,thaw,cook,cookOdds,title,home,pet,act,odds1,odds2,feat,dayNum,MIN,DAY}})();
if(typeof module!=='undefined')module.exports=Engine;
