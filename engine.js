// 規則引擎：不碰畫面。所有函式吃 state 與 now(毫秒)，方便模擬與測試。
const Engine=(()=>{
const D=Data,A=PetArt,h=A.hash,MIN=6e4,DAY=864e5,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dayNum=t=>{const o=new Date(t).getTimezoneOffset()*MIN;return Math.floor((t-o-4*36e5)/DAY)};// 凌晨 4 點換日
const hour=t=>new Date(t).getHours(),R=(s,k)=>h(s.sid+':'+(s.r=(s.r|0)+1)+':'+k),pick=(a,r)=>a[Math.floor(r*a.length)];
const uid=()=>Math.random().toString(36).slice(2,10);
const fresh=now=>({v:1,sid:uid(),r:0,t:now,pets:[],cards:{},total:0,act:null,scene:'park',day:{n:dayNum(now),c:{},last:{}},boost:{},sp:{n:0,t:0,until:0,lv:0},queue:[],inbox:[],recent:[],dex:{f1:{},f2:{},scene:{park:1},card:{},wish:{},dish:[]},set:{t1:'10:30',t2:'15:00',snd:1,bk:0,intro:0}});
const home=s=>s.pets.filter(p=>p.at==='home'),pet=(s,id)=>s.pets.find(p=>p.id===id),act=s=>pet(s,s.act)||home(s)[0];
const wish=p=>p&&(p.hob.find(x=>x.id===p.want&&!x.done)||p.hob.find(x=>!x.done));
const log=(p,d,t)=>{p.log.push([d,t]);if(p.log.length>60)p.log.splice(1,1)};
function hatch(s,now,seed){if(home(s).length>=2)return null;seed=String(seed||s.sid+s.total+uid());const mate=home(s)[0],mh=mate?mate.hob.map(x=>x.id):[],ks=Object.keys(D.H).filter(k=>!mh.includes(k)),ps=Object.keys(D.P).filter(k=>!mate||!mate.pers.includes(k)),lastSp=s.pets.slice(-2).map(p=>p.species).concat(s.lastSp||[]);let sp=Object.keys(A.SPECIES).sort((a,b)=>h(seed+a)-h(seed+b));sp=sp.find(x=>!lastSp.includes(x));
 const b=A.roll(seed,{species:sp}),lk=k=>D.H[k].c.filter(c=>!s.cards[c]).length>=2?0:1,hs=ks.sort((a,b)=>(lk(a)-lk(b))*2+(!!s.dex.wish[a]-!!s.dex.wish[b])*.6+h(seed+'h'+a)-h(seed+'h'+b)).slice(0,2),pp=ps.sort((a,b)=>h(seed+'p'+a)-h(seed+'p'+b)).slice(0,2);
 const p={id:uid(),seed,species:sp,tint:b.tint,sx:b.sx,sy:b.sy,micro:[],form1:null,form2:null,mem:[],pers:pp,hob:hs.map(id=>({id,done:0})),want:hs[0],miss:0,hid:pick(Object.keys(D.HID).filter(k=>!mate||mate.hid!==k),h(seed+'hid')),hidOn:0,born:dayNum(now),age:0,at:'home',hab:{},evDay:-1,seen:[],log:[],nick:''};
 log(p,0,'孵化。牠看了你一眼，沒有發表意見。');s.pets.push(p);s.lastSp=[sp];s.total++;s.act=p.id;return p}
// ---- 習慣統計
function feat(p,from,to){let n=0,q={w:0,l:0,m:0,e:0,r:0},nt=0,hs=[];for(let d=from;d<=to;d++){n++;const b=p.hab[d];if(!b)continue;for(const k in q)q[k]+=b[k]||0;nt+=b.nt||0;if(b.h!=null)hs.push(b.h)}
 const T={w:4,l:3,m:3,e:2,r:.6},x={};for(const k in q)x[k]=clamp(q[k]/(T[k]*n),0,1);x.low=clamp(1-(x.w+x.l+x.m+x.e+x.r)/5*2.2,0,1);x.nt=clamp(nt/3,0,1);const m=hs.reduce((a,b)=>a+b,0)/(hs.length||1),sd=Math.sqrt(hs.reduce((a,b)=>a+(b-m)**2,0)/(hs.length||1));x.reg=hs.length>=Math.min(4,n)?clamp(1.4-sd/2,0,1):0;return{x,q,n}}
const fit=(a,x)=>{let v=0;for(const k in a)v+=a[k]*(k==='low'||k==='nt'||k==='reg'?x[k]*1.6-.4:(x[k]-.45)*2);return clamp(Math.exp(v*1.8),.25,6)};
const cap=(w,c=.45)=>{const ks=Object.keys(w);let q={...w};for(let i=0;i<60;i++){const S=ks.reduce((a,k)=>a+q[k],0);for(const k of ks)q[k]/=S;const over=ks.filter(k=>q[k]>c+1e-9);if(!over.length)break;const rest=ks.filter(k=>!over.includes(k)),sr=rest.reduce((a,k)=>a+q[k],0),left=1-over.length*c;for(const k of over)q[k]=c;for(const k of rest)q[k]*=left/sr}return q};
const sig=p=>Object.keys(p.hab).map(d=>d+':'+['w','l','m','e','r'].map(k=>p.hab[d][k]||0).join('')).join('|'),avoid=(s,p,f)=>(s.rf||[]).includes(f)?.1:1,note=(s,f)=>{s.rf=[...(s.rf||[]),f].slice(-8)};
function odds1(s,p){const {x}=feat(p,0,6),w={};for(const f in A.FORMS){let i=1;if(p.hob.some(o=>D.H[o.id].f===f))i*=1.5;if(p.hob.some(o=>o.done&&D.H[o.id].f===f))i*=1.6;if(p.pers.some(q=>D.P[q].f.includes(f)))i*=1.35;if(p.hidOn&&D.HID[p.hid].f.includes(f))i*=1.5;w[f]=fit(D.FA[f],x)*clamp(i,.5,2.4)*(s.dex.f1[f]?.4:1)*avoid(s,p,f)}return cap(w)}
function odds2(s,p){const {x}=feat(p,0,13),w={};for(const f in A.FORMS2){const F=A.FORMS2[f],rel=F.from.includes(p.form1);let i=rel?6:.16;const m=Math.max(...F.m.map(v=>fit(D.FA[v[0]]||{},x)));if(p.hob.some(o=>o.done&&F.m.some(v=>v[0]===D.H[o.id].f)))i*=1.6;if(p.hidOn&&F.from.concat(f).some(v=>D.HID[p.hid].f.includes(v)))i*=1.4;w[f]=i*Math.sqrt(m)*(s.dex.f2[f]?.4:1)*avoid(s,p,f)}return cap(w)}
const draw=(w,r)=>{let a=0;for(const k in w){a+=w[k];if(r<=a)return k}return Object.keys(w)[0]};
function why(p,to,now){const L={w:'杯水',l:'次遠方',m:'次起身',e:'頓飯',r:'次休息'},T={w:14,l:10,m:10,e:9,r:7},q={},top={};for(let d=Math.max(0,to-6);d<=to;d++)for(const k in L){const v=(p.hab[d]||{})[k]||0;q[k]=(q[k]||0)+v;if(v>((top[k]||{}).v||0))top[k]={v,d}}
 const k=Object.keys(L).filter(k=>q[k]).sort((a,b)=>q[b]/T[b]-q[a]/T[a])[0];if(!k)return'原因不明。你不在的時候，牠自己決定的。';if(q[k]===1)return`牠似乎受到這週唯一那 1 ${L[k]}的影響。`;const dt=new Date((p.born+top[k].d)*DAY+new Date(now).getTimezoneOffset()*MIN+12*36e5);return`牠似乎受到這週 ${q[k]} ${L[k]}的影響${top[k].v>1?`，尤其是星期${'日一二三四五六'[dt.getDay()]}`:''}。`}
// ---- 每日推進
function step(s,p,d,now){const q=s.queue,sd=p.seed+'d'+d;
 if([3,6,9,12].includes(d)||(d>14&&(d-14)%4===0)){const {q:hq}=feat(p,Math.max(0,d-3),d-1),dom=Object.keys(hq).sort((a,b)=>hq[b]/({w:4,l:3,m:3,e:2,r:1})[b]-hq[a]/({w:4,l:3,m:3,e:2,r:1})[a])[0];
  if(h(sd+'g')<.7||(d===12&&!p.micro.length)){const used=p.micro.map(m=>A.MICRO[m.id].p),pool=Object.keys(A.MICRO).filter(k=>{const m=A.MICRO[k];return(!m.only||m.only===p.species)&&!used.includes(m.p)});
   if(pool.length){const sc=k=>h(sd+k)+(s.recent.includes(k)?1:0)-(hq[dom]&&D.PW[dom].includes(k)?.35:0)-(A.MICRO[k].only?.15:0);const id=pool.sort((a,b)=>sc(a)-sc(b))[0];p.micro.push({id,d});s.recent.push(id);if(s.recent.length>14)s.recent.shift();q.push({k:'grow',p:p.id,d,t:A.MICRO[id].t});log(p,d,A.MICRO[id].t)}}
  else log(p,d,'什麼都沒長。牠請你不要一直看。');
  if(h(sd+'pz')<.28){const M={w:'calm',l:'curious',m:'proud',e:'greedy',r:'lazy'},n=hq[dom]?M[dom]:'forget';shift(s,p,n,d,1)}}
 if(d===7&&!p.form1){const f=draw(odds1(s,p),h(sd+'e1'+sig(p)));p.form1=f;note(s,f);s.dex.f1[f]=p.species;q.push({k:'evo',p:p.id,d,t:D.F1[f],y:why(p,6,now)});log(p,d,'第一次進化：'+A.FORMS[f]+A.SPECIES[p.species].name+'。')}
 if(d===14&&!p.form2){const f=draw(odds2(s,p),h(sd+'e2'+sig(p)));p.form2=f;note(s,f);s.dex.f2[f]=p.species;q.push({k:'evo',p:p.id,d,t:D.F2[f],y:why(p,13,now)});log(p,d,'第二次進化：'+A.FORMS2[f].n+A.SPECIES[p.species].name+'。')}
 if(d>=2&&!wish(p)&&p.hob.length<8&&h(sd+'nh')<.45)newHobby(s,p,d,1)}
function shift(s,p,n,d,show){if(p.pers.includes(n))return false;const o=p.pers.shift();p.pers.push(n);const t=`牠變得比較${D.P[n].n}了。以前那個「${D.P[o].n}」的牠搬走了。`;log(p,d,t);if(show)s.queue.push({k:'note',p:p.id,d,t});return t}
function newHobby(s,p,d,show,force){const have=p.hob.map(x=>x.id).concat(force?[]:home(s).filter(x=>x!==p).flatMap(x=>x.hob.filter(o=>!o.done).map(o=>o.id))),lack=k=>D.H[k].c.filter(c=>!s.cards[c]).length,p0=Object.keys(D.H).filter(k=>!have.includes(k)),mx=Math.max(0,...p0.map(lack)),pool=p0.filter(k=>lack(k)>=Math.min(2,mx));const n=force&&!have.includes(force)?force:pool.length?pick(pool,R(s,'nh')):null;if(!n)return null;p.hob.push({id:n,done:0});const t=`牠開始喜歡${D.H[n].n}。${D.H[n].w}。`;log(p,d,t);if(show)s.queue.push({k:'note',p:p.id,d,t});return t}
function hidden(s,p,now){if(p.hidOn||p.age<2)return;let c={w:0,l:0,m:0,e:0,r:0,nt:0};for(const d in p.hab)for(const k in c)c[k]+=p.hab[d][k]||0;const ok={humid:c.w>=16,monday:new Date(now).getDay()===1,magnet:c.l+c.m>=18,night:c.nt>=3,gravity:c.l>=12,clone:c.m>=12,royal:c.e>=8,cold:c.r>=4||p.gap>=2}[p.hid];if(ok){p.hidOn=p.age||1;const H=D.HID[p.hid];s.queue.push({k:'hid',p:p.id,d:p.age,n:H.n,t:H.t});log(p,p.age,`隱藏特質顯現：${H.n}。`)}}
function events(s,p,now){const td=p.age,H=hour(now),nt=H>=23||H<4;if(p.evDay!==td){const gap=p.evDay<0?0:td-p.evDay-1;p.gap=gap;p.evDay=td;p.evN=0;p.evT=0;if(gap>0)push(s,p,now,true)}
 const max=2+Math.floor(h(p.seed+'n'+td)*3);if(p.evN<max&&now-(p.evT||0)>(p.evN?100*MIN:0))push(s,p,now)}
function push(s,p,now,away){const H=hour(now),nt=H>=23||H<4,hob=p.hob.map(x=>x.id);let pool=D.E.map((e,i)=>i).filter(i=>{const e=D.E[i];return!p.seen.includes(i)&&!s.inbox.some(x=>x.i===i)&&(!e.p||p.pers.includes(e.p))&&(!e.h||hob.includes(e.h))&&(!e.s||e.s===s.scene)&&(!e.a||p.age>=e.a)&&(!e.n||nt)});if(away)pool=pool.filter(i=>!D.E[i].c);if(!pool.length){p.seen=p.seen.slice(-20);return}
 const wt=pool.map(i=>{const e=D.E[i];return e.n?6:e.p||e.h||e.s?2.4:e.c?1.5:1});let r=R(s,'ev')*wt.reduce((a,b)=>a+b,0),j=0;while((r-=wt[j])>0)j++;const i=pool[j];p.seen.push(i);if(p.seen.length>60)p.seen.shift();p.evN=(p.evN||0)+(away?0:1);if(!away)p.evT=now;
 s.inbox.push({p:p.id,i,d:p.age,hh:H%12||12,away:away?1:0,done:D.E[i].c?0:1});if(s.inbox.length>12)s.inbox.shift()}
function sync(s,now){const n=dayNum(now);if(n>s.day.n)s.day={n,c:{},last:s.day.last};else if(n<s.day.n){const back=s.day.n-n;for(const p of s.pets)if(p.at==='home')p.born-=back;s.day.n=n}
 for(const k in s.day.last)if(s.day.last[k]>now)s.day.last[k]=now;if(s.sp.until>now+6e4)s.sp.until=0;
 for(const p of home(s)){const to=Math.max(p.age,n-p.born);while(p.age<to){p.age++;step(s,p,p.age,now)}hidden(s,p,now);events(s,p,now)}
 if(!home(s).some(p=>p.id===s.act))s.act=(home(s)[0]||{}).id||null;s.t=now;return s}
// ---- 照顧
function status(s,k,now){const C=D.CARE[k],c=s.day.c[k]||0;if(c>=C.cap)return{st:'full',c};const w=(s.day.last[k]||0)+C.cd*MIN-now;return w>0?{st:'cool',c,wait:Math.ceil(w/MIN)}:{st:'ok',c}}
function spam(s,now){const q=s.sp;q.n=now-q.t<2500?q.n+1:1;q.t=now;if(q.n>=5){q.lv=now-(q.lt||0)<3e5?Math.min(q.lv+1,3):1;q.lt=now;q.until=now+q.lv*1e4;q.n=0;return q.lv*10}return 0}
function care(s,k,now){if(s.sp.until>now)return{ok:0,why:'lock'};if(!home(s).length)return{ok:0,why:'none'};const st=status(s,k,now);if(st.st!=='ok'){const lock=spam(s,now);return{ok:0,why:lock?'spam':st.st,wait:st.wait,lock}}
 if(k==='l')return{ok:1,look:1};count(s,k,now);const r={ok:1};
 if(k==='w')s.boost.w=1;if(k==='e')s.boost.e=1;
 if(k==='m'){const ids=Object.keys(D.F).filter(x=>x!==s.scene),need=ids.filter(x=>!s.dex.scene[x]);s.scene=pick(need.length&&R(s,'sc0')<.65?need:ids,R(s,'sc'));r.scene=s.scene;r.first=!s.dex.scene[s.scene];s.dex.scene[s.scene]=1}
 if(k==='r'&&R(s,'dr')<.7){r.card=gain(s,s.ld=pick(Cards.DREAMS.filter(c=>c!==s.ld),R(s,'dc')))}
 return r}
function count(s,k,now){s.day.c[k]=(s.day.c[k]||0)+1;s.day.last[k]=now;s.sp.n=0;const H=hour(now);for(const p of home(s)){const b=p.hab[p.age]=p.hab[p.age]||{};b[k]=(b[k]||0)+1;if(b.h==null)b.h=H+new Date(now).getMinutes()/60;if(H>=23||H<4)b.nt=(b.nt||0)+1;for(const d in p.hab)if(+d<p.age-20)delete p.hab[d];hidden(s,p,now)}}
const gain=(s,c)=>{const first=!s.dex.card[c];s.cards[c]=(s.cards[c]||0)+1;s.dex.card[c]=(s.dex.card[c]||0)+1;s.rc=[...(s.rc||[]),c].slice(-8);return{id:c,first}};
const missing=(s,p)=>{const w=wish(p);return w?D.H[w.id].c.filter(c=>!s.cards[c]):[]};
function trip(s,p){const m=missing(s,p),here=m.filter(c=>D.F[s.scene].includes(c)),pr=(here.length?.35:.13)+(s.boost.w?.2:0);
 if(m.length&&(p.miss>=3||R(s,'tr')<pr)){p.miss=0;return{...gain(s,pick(here.length?here:m,R(s,'tc'))),need:1}}
 if(m.length)p.miss++;const pool=D.F[s.scene].filter(c=>!m.includes(c)),n1=pool.filter(c=>!s.cards[c]),nw=n1.length?n1:pool.filter(c=>!(s.rc||[]).includes(c));return{...gain(s,pick(nw.length?nw:pool.length?pool:['tooth'],R(s,'tj'))),need:0}}
function look(s,now){if(status(s,'l',now).st!=='ok')return[];count(s,'l',now);const p=act(s);if(!p)return[];const out=[trip(s,p)];if(s.boost.e)out.push(trip(s,p));s.boost={};return out}
const ready=(s,p)=>!!wish(p)&&!missing(s,p).length;
function fulfil(s,p){const w=wish(p);if(!w||!ready(s,p))return null;for(const c of D.H[w.id].c)if(!--s.cards[c])delete s.cards[c];w.done=Math.max(1,p.age);p.mem.push(w.id);p.miss=0;s.dex.wish[w.id]=(s.dex.wish[w.id]||0)+1;log(p,p.age,`願望實現：${D.H[w.id].n}。`);const n=p.hob.find(x=>!x.done);p.want=n?n.id:null;return w.id}
function give(s,p,c){if(!s.cards[c])return null;if(!--s.cards[c])delete s.cards[c];let t=pick(D.GIVE,R(s,'gv')),x=null;if(R(s,'gh')<.3){const hb=Object.keys(D.H).find(k=>D.H[k].c.includes(c)&&!p.hob.some(o=>o.id===k));if(hb&&p.hob.length<8)x=newHobby(s,p,p.age,0,hb)}log(p,p.age,`你塞給牠「${Cards.C[c].n}」。`);return{t,x}}
function effect(s,p,e){if(!e||!p)return null;if(e==='card')return{card:gain(s,pick(Object.keys(Cards.C).filter(c=>!Cards.DREAMS.includes(c)||c==='dream'),R(s,'ec')))};if(e==='經理'){p.nick='經理';return{t:'牠現在叫經理。'}}if(e==='hobby'){const t=newHobby(s,p,p.age,0);return t?{t}:null}if(R(s,'ef')<.45)return null;const t=shift(s,p,e.slice(2),p.age,0);return t?{t}:null}
function freeze(s,p){p.at='pod';s.queue=s.queue.filter(q=>q.p!==p.id);p.word=pick(D.FREEZE,R(s,'fz'));log(p,p.age,'進入太空艙。');s.act=(home(s)[0]||{}).id||null}
function thaw(s,p,now){if(home(s).length>=2)return false;p.at='home';p.born=dayNum(now)-p.age;p.evDay=p.age;p.evN=0;s.act=p.id;log(p,p.age,'解凍。牠問現在是哪一年。');return true}
const cookOdds=cs=>clamp(65+cs.reduce((a,c)=>a+Cards.C[c].o*2,0),10,96);
const title=(p,d=p.age)=>p.nick||(d>=14&&p.form2?A.FORMS2[p.form2].n:d>=7&&p.form1?A.FORMS[p.form1]:'')+A.SPECIES[p.species].name;
function cook(s,p,cs){if(p.age<7)return null;cs=cs.filter(c=>s.cards[c]).slice(0,2);const od=cookOdds(cs);for(const c of cs)if(!--s.cards[c])delete s.cards[c];const ok=R(s,'ck'+cs.join())*100<od?1:0,ids=Object.keys(Dishes.L).filter(i=>Dishes.L[i].ok===ok),got=s.dex.dish.map(d=>d.id),nw=ids.filter(i=>!got.includes(i)),id=pick(nw.length&&R(s,'cn')<.7?nw:ids,R(s,'cd')),L=Dishes.L[id],n=A.SPECIES[p.species].name,v=A.history(p,p.age),stars=ok?(od>=78?4+Math.floor(R(s,'st')*2):od>=60?3+Math.floor(R(s,'st')*3):2+Math.floor(R(s,'st')*3)):Math.floor(R(s,'st')*3);
 const w=p.hob.filter(x=>x.done).map(x=>D.H[x.id].n),nm=(cs[0]?Cards.C[cs[0]].z:A.FORMS[p.form1]||'')+L.n(n);
 const d={id,ok,sp:p.species,c:A.hue(A.SPECIES[p.species].color,v.tint),n:nm,who:title(p),s:L.s+(cs[1]?`吃得出「${Cards.C[cs[1]].n}」。`:cs[0]?`調味來自「${Cards.C[cs[0]].n}」。`:''),st:stars,life:`活了 ${p.age} 天${w.length?`，${w.length>2?`實現過${w.slice(0,2).join('、')}等 ${w.length} 個願望`:`實現過${w.join('和')}的願望`}`:''}。最後一句話是：「${pick(D.LAST,R(s,'lw'))}」`};
 s.dex.dish.push(d);if(s.dex.dish.length>80)s.dex.dish.shift();s.pets=s.pets.filter(x=>x!==p);s.queue=s.queue.filter(q=>q.p!==p.id);s.inbox=s.inbox.filter(q=>q.p!==p.id);s.act=(home(s)[0]||{}).id||null;return d}
return{fresh,hatch,sync,status,care,look,trip,ready,missing,wish,fulfil,give,effect,freeze,thaw,cook,cookOdds,title,home,pet,act,odds1,odds2,feat,dayNum,MIN,DAY}})();
if(typeof module!=='undefined')module.exports=Engine;
