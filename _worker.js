// WHAT THE PET? 後端：誕生編號、跑馬燈、匿名統計。
// 需要 D1 資料庫，綁定名稱 DB；數據頁密碼放在環境變數 STATS_KEY。沒設定時遊戲照常玩，只是沒有這些功能。
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const ID=/^[a-z0-9]{8,40}$/,KEY=/^[a-z0-9_:.-]{1,24}$/i;
let ready=null;const hit=new Map();let cache={t:0};
// 資料表第一次用到時自動建立，不用手動跑 SQL
const init=db=>ready??=db.batch([
 'CREATE TABLE IF NOT EXISTS birth(n INTEGER PRIMARY KEY,pid TEXT UNIQUE,ts INTEGER,sc TEXT,old INTEGER)',
 'CREATE TABLE IF NOT EXISTS dish(n INTEGER PRIMARY KEY,pid TEXT UNIQUE,ts INTEGER,sc TEXT,k TEXT,sp TEXT,f TEXT,ok INTEGER,st INTEGER)',
 'CREATE TABLE IF NOT EXISTS u(a TEXT PRIMARY KEY,d TEXT,ts INTEGER,dev TEXT,src TEXT,old INTEGER)',
 'CREATE TABLE IF NOT EXISTS ev(id INTEGER PRIMARY KEY,ts INTEGER,d TEXT,a TEXT,n TEXT,v TEXT,p TEXT)',
 'CREATE INDEX IF NOT EXISTS ev_d ON ev(d)'
].map(q=>db.prepare(q))).catch(e=>{ready=null;throw e});
// 台灣時間凌晨 4 點換日，和遊戲一致
const day=ts=>new Date(ts+4*36e5).toISOString().slice(0,10);
// 只放在記憶體的次數限制，不存 IP
const busy=(ip,max,k='')=>{const m=Math.floor(Date.now()/6e4);if(hit.m!==m){hit.clear();hit.m=m}const c=(hit.get(ip+k)||0)+1;hit.set(ip+k,c);return c>max};
const body=async r=>{const t=await r.text();if(t.length>24000)throw 0;return JSON.parse(t)};
const key=x=>typeof x==='string'&&KEY.test(x)?x:null;

async function birth(db,r){const b=await body(r);if(!ID.test(b.u)||!key(b.sc))return J({},400);const get=()=>db.prepare('SELECT n,ts FROM birth WHERE pid=?').bind(b.u).first();
 let x=await get();if(!x){await db.prepare('INSERT INTO birth(n,pid,ts,sc,old) SELECT COALESCE(MAX(n),0)+1,?,?,?,? FROM birth WHERE true ON CONFLICT DO NOTHING').bind(b.u,Date.now(),b.sc,b.old?1:0).run();x=await get();cache.t=0}
 // 同一瞬間兩隻搶到同一號時再試一次
 if(!x){await db.prepare('INSERT INTO birth(n,pid,ts,sc,old) SELECT COALESCE(MAX(n),0)+1,?,?,?,? FROM birth WHERE true ON CONFLICT DO NOTHING').bind(b.u,Date.now(),b.sc,b.old?1:0).run();x=await get()}
 return x?J({n:x.n}):J({},500)}
async function dish(db,r){const b=await body(r);if(!ID.test(b.u)||![b.sc,b.k,b.sp].every(key)||(b.f&&!key(b.f)))return J({},400);const get=()=>db.prepare('SELECT n FROM dish WHERE pid=?').bind(b.u).first();
 let x=await get();if(!x){await db.prepare('INSERT INTO dish(pid,ts,sc,k,sp,f,ok,st) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING').bind(b.u,Date.now(),b.sc,b.k,b.sp,b.f||'',b.ok?1:0,Math.max(0,Math.min(5,b.st|0))).run();x=await get();cache.t=0}
 return J({n:x?.n||0})}
async function live(db,q){const now=Date.now();
 if(now-cache.t>15000){const[b,d,t]=await db.batch([db.prepare('SELECT n,ts,sc FROM birth WHERE old=0 ORDER BY n DESC LIMIT 10'),db.prepare('SELECT n,ts,sc,k,sp,f,ok,st FROM dish ORDER BY n DESC LIMIT 10'),db.prepare('SELECT (SELECT MAX(n) FROM birth) b,(SELECT MAX(n) FROM dish) d')]);
  const age=x=>{const o={...x,s:Math.floor((now-x.ts)/1000)};delete o.ts;return o};cache={t:now,o:{total:t.results[0].b||0,dt:t.results[0].d||0,b:b.results.map(age),d:d.results.map(age)}}}
 const o={...cache.o},B=+q.get('b'),D=+q.get('d');
 if(q.has('b')&&B>=0&&D>=0){const c=await db.prepare('SELECT (SELECT COUNT(*) FROM birth WHERE n>? AND old=0) b,(SELECT COUNT(*) FROM dish WHERE n>?) d').bind(B,D).first();o.nb=c.b;o.nd=c.d}
 return J(o)}
async function events(db,r){const b=await body(r);if(!ID.test(b.a)||!Array.isArray(b.e)||!b.e.length||b.e.length>80)return J({},400);const now=Date.now(),sk=now-(+b.now||now),v=String(b.v||'').slice(0,10);
 // 用伺服器時間校正，玩家手機時間不準也沒關係；太久以前的只往回算 3 天
 const L=b.e.filter(e=>Array.isArray(e)&&key(e[0])).map(e=>{const ts=Math.min(now,Math.max(now-2592e5,(+e[1]||now)+sk)),p=e[2]&&typeof e[2]==='object'?JSON.stringify(e[2]).slice(0,400):'{}';return{ts,d:day(ts),n:e[0],p:p.endsWith('}')?p:'{}'}});if(!L.length)return J({},400);
 const first=Math.min(...L.map(x=>x.ts));
 await db.batch([db.prepare('INSERT INTO u(a,d,ts,dev,src,old) VALUES(?,?,?,?,?,?) ON CONFLICT DO NOTHING').bind(b.a,day(first),first,key(b.dev)||'?',String(b.src||'direct').replace(/[^\w.-]/g,'').slice(0,40)||'direct',b.old?1:0),
  db.prepare("INSERT INTO ev(ts,d,a,n,v,p) SELECT json_extract(value,'$.ts'),json_extract(value,'$.d'),?,json_extract(value,'$.n'),?,json_extract(value,'$.p') FROM json_each(?)").bind(b.a,v,JSON.stringify(L))]);
 return J({ok:1})}

const same=async(a,b)=>{const h=x=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)).then(y=>new Uint8Array(y)),[x,y]=await Promise.all([h(a),h(b)]);let d=0;for(let i=0;i<32;i++)d|=x[i]^y[i];return!d};
async function stats(db,q){const N=Math.max(7,Math.min(90,+q.get('days')||30)),today=day(Date.now()),from=day(Date.now()-(N-1)*864e5),w=day(Date.now()-6*864e5),P=(s,...a)=>db.prepare(s).bind(...a),js=(k)=>`json_extract(p,'$.${k}')`;
 const ret=n=>P(`SELECT COUNT(*) c,SUM(EXISTS(SELECT 1 FROM ev WHERE ev.a=u.a AND ev.d=date(u.d,'+${n} day') AND ev.n='open')) r FROM u WHERE old=0 AND d<=date(?,'-${n} day') AND d>=?`,today,from);
 const has=(n,x='1',k=0)=>`SUM(EXISTS(SELECT 1 FROM ev WHERE ev.a=u.a AND ev.d<=date(u.d,'+${k} day') AND ev.n='${n}' AND ${x}))`;
 const R=await db.batch([
  P(`SELECT d,COUNT(DISTINCT a) dau,SUM(n='open') opens,SUM(CASE WHEN n='leave' THEN ${js('s')} ELSE 0 END) secs,SUM(n='look_end' AND ${js('ok')}=1) looks FROM ev WHERE d>=? GROUP BY d ORDER BY d`,from),
  P('SELECT d,COUNT(*) c FROM u WHERE old=0 AND d>=? GROUP BY d',from),
  P(`SELECT COUNT(*) a,${has('hatch')} b,${has('care',`${js('k')}='w' AND ${js('ok')}=1`)} c,${has('look_end',`${js('ok')}=1`)} d,${has('evolve',`${js('k')}='rev'`,1)} e FROM u WHERE old=0 AND d>=?`,from),
  ret(1),ret(3),ret(7),ret(14),
  P(`SELECT COUNT(*) c FROM (SELECT a FROM ev WHERE d>=? AND n='look_end' AND ${js('ok')}=1 GROUP BY a HAVING COUNT(DISTINCT d)>=3)`,w),
  P('SELECT COUNT(DISTINCT a) c FROM ev WHERE d>=?',w),
  P('SELECT src k,COUNT(*) c FROM u WHERE old=0 AND d>=? GROUP BY src ORDER BY c DESC LIMIT 12',from),
  P('SELECT dev k,COUNT(DISTINCT ev.a) c FROM ev JOIN u ON u.a=ev.a WHERE ev.d>=? GROUP BY dev ORDER BY c DESC',from),
  P(`SELECT ${js('h')} k,SUM(n='wish_ready') r,SUM(n='wish_go') g,SUM(n='wish_end' AND ${js('q')} IS NULL) e,SUM(n='wish_end' AND ${js('q')} IS NOT NULL) q FROM ev WHERE d>=? AND n IN('wish_ready','wish_go','wish_end') GROUP BY 1 ORDER BY g DESC,r DESC`,from),
  P(`SELECT ${js('k')} k,COUNT(*) c,COUNT(DISTINCT a) u FROM ev WHERE d>=? AND n='care' AND ${js('ok')}=1 GROUP BY 1 ORDER BY c DESC`,from),
  P(`SELECT SUM(n='look_start') s,SUM(n='look_end' AND ${js('ok')}=1) e,SUM(n='look_end' AND ${js('ok')}=0) q FROM ev WHERE d>=? AND n IN('look_start','look_end')`,from),
  P(`SELECT ${js('k')} k,SUM(n='hint') c,SUM(n='hint_ok') o FROM ev WHERE d>=? AND n IN('hint','hint_ok') GROUP BY 1 ORDER BY c DESC`,from),
  P(`SELECT COUNT(DISTINCT CASE WHEN ${js('i')}=1 THEN a END) a,COUNT(DISTINCT CASE WHEN ${js('i')}>=2 THEN a END) b,COUNT(DISTINCT CASE WHEN ${js('i')}>=3 THEN a END) c FROM ev WHERE n='hatch' AND d>=?`,from),
  P(`SELECT ${js('w')} k,COUNT(*) c,ROUND(AVG(${js('age')})+1,1) g FROM ev WHERE d>=? AND n='pet_end' GROUP BY 1`,from),
  P(`SELECT ${js('v')} k,COUNT(DISTINCT a) c FROM ev WHERE d>=? AND n='remind' GROUP BY 1`,from),
  P(`SELECT ${js('m')} k,v,COUNT(*) c,COUNT(DISTINCT a) u FROM ev WHERE d>=? AND n='error' GROUP BY 1,2 ORDER BY c DESC LIMIT 10`,from),
  P('SELECT (SELECT MAX(n) FROM birth) b,(SELECT MAX(n) FROM dish) d,(SELECT COUNT(*) FROM u) u,(SELECT COUNT(*) FROM ev) e'),
  P(`SELECT COUNT(DISTINCT a) c FROM ev WHERE d>=? AND n='news'`,from),
  P(`SELECT ${js('k')} k,COUNT(*) c,SUM(${js('ok')}=1) y FROM ev WHERE d>=? AND n='share' GROUP BY 1 ORDER BY c DESC`,from),
  P(`SELECT ${js('g')} g,SUM(CASE WHEN n='seen' THEN ${js('n')} ELSE 0 END) c,SUM(n='news') y FROM ev WHERE d>=? AND n IN('seen','news') AND ${js('g')} IS NOT NULL GROUP BY 1 ORDER BY 1`,from)
 ]),r=R.map(x=>x.results);
 return J({from,today,days:r[0],neu:r[1],fun:r[2][0],ret:[1,3,7,14].map((n,i)=>({n,...r[3+i][0]})),star:r[7][0].c,wau:r[8][0].c,src:r[9],dev:r[10],wish:r[11],care:r[12],look:r[13][0],hint:r[14],pets:r[15][0],end:r[16],rem:r[17],err:r[18],all:r[19][0],news:r[20][0].c,share:r[21],ans:r[22]})}
async function csv(db){const{results}=await db.prepare('SELECT ev.d,ev.ts,ev.a,ev.n,ev.v,ev.p,u.dev,u.src,u.d first,u.old FROM ev LEFT JOIN u ON u.a=ev.a ORDER BY ev.id DESC LIMIT 20000').all();
 // 開頭是 = + - @ 的字串加上單引號，避免試算表當成公式執行
 const q=x=>{let s=String(x??'');if(/^[=+\-@\t]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 return new Response('\ufeff'+['日期','時間','玩家編號','事件','版本','內容','裝置','來源','第一次玩','更新前就在玩'].join()+'\n'+results.map(x=>[x.d,new Date(x.ts+288e5).toISOString().slice(0,19).replace('T',' '),x.a,x.n,x.v,x.p,x.dev,x.src,x.first,x.old].map(q).join()).join('\n'),{headers:{'content-type':'text/csv;charset=utf-8','cache-control':'no-store'}})}

export default{async fetch(r,env){const U=new URL(r.url),p=U.pathname;if(!p.startsWith('/api/'))return env.ASSETS.fetch(r);
 if(!env.DB)return J({why:'db'},503);const o=r.headers.get('origin');if(o&&o!==U.origin)return J({},403);const ip=r.headers.get('cf-connecting-ip')||'-',m=r.method+p;
 try{
  if(m==='GET/api/stats'||m==='GET/api/csv'){if(!env.STATS_KEY)return J({why:'key'},503);if(busy(ip,20,'s'))return J({why:'slow'},429);if(!await same(r.headers.get('x-key')||'',encodeURIComponent(env.STATS_KEY)))return J({why:'pass'},401);await init(env.DB);return p==='/api/csv'?await csv(env.DB):await stats(env.DB,U.searchParams)}
  if(busy(ip,150))return J({},429);
  const f={'POST/api/birth':()=>busy(ip,12,'b')?J({},429):birth(env.DB,r),'POST/api/dish':()=>busy(ip,12,'d')?J({},429):dish(env.DB,r),'POST/api/e':()=>events(env.DB,r),'GET/api/live':()=>live(env.DB,U.searchParams)}[m];
  if(!f)return J({},404);await init(env.DB);return await f()
 }catch(e){return e===0||e instanceof SyntaxError?J({},400):J({why:'err'},500)}}};
