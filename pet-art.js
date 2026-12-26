// 寵物外觀組合器：同一個 seed 永遠畫出同一隻。零件抖動以名稱雜湊，加上新零件不會改變舊零件。
const PetArt=(()=>{
const INK='#17130f';
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return(h>>>0)/4294967296};
let uid=0;
const SPECIES={
 candy:{belly:[130, 176],name:'棉花糖',color:'#ff9ec2',eye:[130,132],gap:17,top:[128,70],L:[70,140],R:[190,138],bottom:196,mid:[130,140],stick:1},
 dog:{belly:[130, 188],name:'狗',color:'#d99a5b',eye:[130,122],gap:20,top:[130,84],L:[75,150],R:[186,150],bottom:198,mid:[130,150],legs:1},
 cat:{belly:[130, 182],name:'貓',color:'#93a4d8',eye:[130,126],gap:19,top:[130,84],L:[76,152],R:[184,152],bottom:200,mid:[130,150],legs:1},
 jelly:{belly:[130, 88],name:'水母',color:'#8fd3ff',eye:[130,124],gap:18,top:[130,66],L:[70,126],R:[190,126],bottom:162,mid:[130,120]},
 potato:{belly:[138, 178],name:'馬鈴薯',color:'#e0b766',eye:[124,122],gap:15,top:[134,74],L:[80,150],R:[184,140],bottom:202,mid:[130,145],legs:1},
 toast:{belly:[150, 176],name:'吐司',color:'#f6c98a',eye:[130,132],gap:20,top:[130,76],L:[76,150],R:[184,150],bottom:196,mid:[130,146],legs:1},
 sock:{belly:[112, 168],name:'襪子',color:'#ff6b57',eye:[116,122],gap:14,top:[116,62],L:[84,120],R:[196,176],bottom:204,mid:[120,140]},
 cactus:{belly:[130, 172],name:'仙人掌',color:'#6fc276',eye:[130,118],gap:14,top:[130,62],L:[98,130],R:[162,130],bottom:192,mid:[130,130]},
 goblin:{belly:[130, 190],name:'哥布林',color:'#8fbf4d',eye:[130,110],gap:22,top:[130,76],L:[86,170],R:[174,170],bottom:204,mid:[130,148],legs:1}
};
// 第一次進化 16 種：mods=[[模組,強度]]。第二次進化 24 種在 FORMS2，from=由哪些第一次型態延伸
const BABY={name:'一團',color:'#fff',eye:[130,176],gap:13,top:[130,142],L:[92,186],R:[168,186],bottom:212,mid:[130,184],belly:[130,204],legs:0};
const FORMS={wet:'潮濕的',shroom:'被香菇寄宿的',bin:'可回收的',sofa:'沙發同化的',muscle:'過度健身的',ghost:'半透明的',robot:'機械化的',plant:'盆栽化的',office:'上班族化的',star:'有引力的',shell:'背著房子的',spicy:'中辣的',multi:'分裂中的',frozen:'結凍的',king:'過度尊貴的',lamp:'會發光的'};
const FORMS2={wet2:{n:'自帶天氣的',m:[['wet',2]],from:['wet']},shroom2:{n:'香菇住戶大會',m:[['shroom',2]],from:['shroom']},bin2:{n:'準時收運的',m:[['bin',2]],from:['bin']},sofa2:{n:'與沙發無法區分的',m:[['sofa',2]],from:['sofa']},muscle2:{n:'啞鈴長在身上的',m:[['muscle',2]],from:['muscle']},ghost2:{n:'已經不在的',m:[['ghost',2]],from:['ghost']},robot2:{n:'保固過期的',m:[['robot',2]],from:['robot']},plant2:{n:'可以採收的',m:[['plant',2]],from:['plant']},office2:{n:'永遠在開會的',m:[['office',2]],from:['office']},star2:{n:'自成星系的',m:[['star',2]],from:['star']},shell2:{n:'附管理費的',m:[['shell',2]],from:['shell']},spicy2:{n:'地獄辣的',m:[['spicy',2]],from:['spicy']},multi2:{n:'人數不詳的',m:[['multi',2]],from:['multi']},frozen2:{n:'有企鵝作證的',m:[['frozen',2]],from:['frozen']},king2:{n:'已登基的',m:[['king',2]],from:['king']},lamp2:{n:'蛾類之友',m:[['lamp',2]],from:['lamp']},
 mold:{n:'發霉客廳型',m:[['sofa',1],['shroom',1]],from:['sofa','shroom']},spring:{n:'自製火鍋型',m:[['wet',1],['spicy',1]],from:['wet','spicy']},trash:{n:'垃圾王',m:[['bin',1],['king',1]],from:['bin','king']},kpi:{n:'績效怪獸型',m:[['muscle',1],['office',2]],from:['muscle','office']},night:{n:'夜間照明型',m:[['ghost',1],['lamp',1]],from:['ghost','lamp']},smart:{n:'智慧盆栽型',m:[['plant',1],['robot',1]],from:['plant','robot']},orbit:{n:'移動星球型',m:[['shell',1],['star',1]],from:['shell','star']},cold:{n:'冷處理型',m:[['office',2],['frozen',1]],from:['office','frozen','multi']}};
// 部位 p：一隻寵物同一部位最多長一樣。only：物種限定
const MICRO={
 stripes:{p:'skin',t:'身上出現紋路。牠說一直都有。'},spots:{p:'skin',t:'出現斑點，共 7 個。昨天是 6 個。'},moss:{p:'skin',t:'長出青苔。牠最近確實沒怎麼動。'},stitch:{p:'skin',t:'身上多了縫線。沒有人承認。'},check:{p:'skin',t:'身上浮現格紋。像某間咖啡廳的桌布。'},
 sprout:{p:'top',t:'頭頂發芽。經確認，不是裝飾。'},hair:{p:'top',t:'長出三根頭髮。牠已預約理髮。'},horn:{p:'top',t:'長出一對角。目前只有左邊有自信。'},egg:{p:'top',t:'頭上出現一顆荷包蛋。半熟。'},antenna:{p:'top',t:'長出天線。收得到隔壁的電視。'},propeller:{p:'top',t:'長出螺旋槳。飛不起來，但很涼。'},halo:{p:'top',t:'頭上出現光環。牠沒有做任何好事。'},flag:{p:'top',t:'頭頂插上旗子。領土範圍不明。'},
 brow:{p:'eye',t:'多了一根眉毛。只有一根。'},patch:{p:'eye',t:'眼睛周圍變白。牠表示睡得很好。'},third:{p:'eye',t:'睜開第三隻眼睛。它在看別的地方。'},bags:{p:'eye',t:'出現黑眼圈。牠昨晚在想一件小事。'},lash:{p:'eye',t:'長出睫毛。牠開始慢慢眨眼。'},monocle:{p:'eye',t:'長出單片眼鏡。牠開始對你的早餐發表意見。'},
 tooth:{p:'mouth',t:'長出一顆牙。牠尚未決定要拿來做什麼。'},tongue:{p:'mouth',t:'舌頭收不回去了。牠說這樣比較透氣。'},mustache:{p:'mouth',t:'長出鬍子。說話突然變慢。'},snot:{p:'mouth',t:'流鼻涕。牠堅稱是裝飾。'},cheek:{p:'mouth',t:'臉頰變紅。牠否認。'},
 window:{p:'belly',t:'肚子上多了一扇窗。裡面有人開燈。'},zipper:{p:'belly',t:'長出拉鍊。請勿拉開。'},tattoo:{p:'belly',t:'出現刺青。內容是牠自己。'},faucet:{p:'belly',t:'長出水龍頭。轉開是溫的。請不要轉開。'},keyhole:{p:'belly',t:'出現鑰匙孔。晚上會漏光。'},
 wings:{p:'side',t:'長出翅膀。尺寸不足以離職。'},plug:{p:'side',t:'尾巴變成插頭。牠在找插座。'},devil:{p:'side',t:'長出惡魔尾巴。行為沒有改變。'},bandage:{p:'side',t:'貼了一塊 OK 繃。傷口不在牠身上。'},hand:{p:'side',t:'長出一隻手。一直在比一個手勢。'},
 scales:{p:'skin',t:'長出鱗片。摸起來像在摸一張發票。'},stars:{p:'skin',t:'身上多了星星。拿放大鏡看是貼紙。'},bruise:{p:'skin',t:'長出瘀青。形狀是一個箭頭，指向冰箱。'},
 candle:{p:'top',t:'頭上長出蠟燭。每天都是牠的生日。'},bow:{p:'top',t:'長出蝴蝶結。牠說是頭髮。'},nest:{p:'top',t:'頭上被築了巢。裡面有一顆蛋，不是牠的。'},umb:{p:'top',t:'長出一把小傘。像飲料裡的那種。'},lid:{p:'top',t:'頭上長出鍋蓋。牠說這只是預防。'},
 glasses:{p:'eye',t:'長出紅藍眼鏡。牠終於看到立體的你。'},tear:{p:'eye',t:'眼角長出一滴淚。乾不掉，也沒有原因。'},eyepatch:{p:'eye',t:'長出眼罩。底下的眼睛完全正常。'},
 straw:{p:'mouth',t:'嘴邊長出吸管。另一頭不知道插在哪裡。'},fangs:{p:'mouth',t:'長出兩顆獠牙。只用來開信。'},whistle:{p:'mouth',t:'長出哨子。每次呼吸都像犯規。'},
 clock:{p:'belly',t:'肚子上多了時鐘。永遠是下午 3 點。'},barcode:{p:'belly',t:'出現條碼。掃出來是「特價」。'},socket:{p:'belly',t:'長出插座。你的手機好像在看牠。'},mail:{p:'belly',t:'長出投信口。已經收到三張帳單。'},
 arrow:{p:'side',t:'身上插了一支箭。牠說不痛，是裝飾。'},windkey:{p:'side',t:'背後長出發條。請不要轉太多圈。'},tag:{p:'side',t:'長出價標。被劃掉三次了。'},fishtail:{p:'side',t:'長出魚尾巴。牠不會游泳，也不打算學。'},
 mint:{p:'top',only:'candy',t:'頭上插了薄荷葉。突然變成 180 元。'},tie2:{p:'side',only:'dog',t:'長出第二條尾巴。兩條的意見不同。'},yarn:{p:'side',only:'cat',t:'身上纏了毛線。牠說是毛線先動手的。'},goldfish:{p:'belly',only:'jelly',t:'體內住進一條金魚。房租面議。'},burn:{p:'belly',only:'toast',t:'烤出一張臉。比牠自己的臉有精神。'},
 sprinkle:{p:'skin',only:'candy',t:'長出彩色糖珠。會掉。'},bell:{p:'belly',only:'dog',t:'長出鈴鐺。牠嚇到自己三次。'},bone:{p:'top',only:'dog',t:'頭上長出骨頭。牠搆不到。'},fishbone:{p:'mouth',only:'cat',t:'嘴邊多了魚骨。家裡沒有魚。'},bulb:{p:'belly',only:'jelly',t:'體內出現燈泡。電費正常。'},fries:{p:'top',only:'potato',t:'頭上長出薯條。牠不願意討論。'},butter:{p:'top',only:'toast',t:'頭頂出現奶油。正在慢慢滑落。'},toe:{p:'belly',only:'sock',t:'破了一個洞，露出一根腳趾。不是你的。'},flower:{p:'top',only:'cactus',t:'開花了。牠要求大家保持距離。'},sack:{p:'side',only:'goblin',t:'背上多了一個麻袋。裡面在動。'},plate:{p:'belly',only:'goblin',t:'掛上了 36 號門牌。36 號現在沒有門牌。'},nosering:{p:'mouth',only:'goblin',t:'戴上鼻環。是你鑰匙圈上少的那一個。'},balloon:{p:'side',only:'cactus',t:'牠得到一顆氣球。氣氛很緊張。'}};

const kit=(sd,line=6,frame=0)=>{
 const n=(k,a)=>(hash(sd+k)-.5)*2*a+(hash(frame+'b'+k)-.5)*1.3;
 const jit=(k,p,a=2.4)=>p.map(([x,y],i)=>[x+n(k+i+'x',a),y+n(k+i+'y',a)]);
 const f=v=>v.toFixed(1);
 const curve=(p,closed)=>{const N=p.length,g=i=>closed?p[(i+N)%N]:p[Math.max(0,Math.min(N-1,i))];let d=`M${f(p[0][0])} ${f(p[0][1])}`;
  for(let i=0;i<(closed?N:N-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);d+=`C${f(b[0]+(c[0]-a[0])/6)} ${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(e[0]-b[0])/6)} ${f(c[1]-(e[1]-b[1])/6)} ${f(c[0])} ${f(c[1])}`}return d+(closed?'Z':'')};
 const ell=(x,y,rx,ry=rx,c=9)=>Array.from({length:c},(_,i)=>{const t=i/c*6.2832-1.57;return[x+Math.cos(t)*rx,y+Math.sin(t)*ry]});
 // 白底 + 錯位色塊 + 粗線
 const shape=(k,p,c,o={})=>{const q=jit(k,p,o.a),d=o.s?'M'+q.map(v=>f(v[0])+' '+f(v[1])).join('L')+'Z':curve(q,true),id='c'+(++uid);const off=o.off??6;
  return`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#fff"/><g clip-path="url(#${id})"><path d="${d}" fill="${c}" transform="translate(${off} ${off})"/>${o.inner||''}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${o.w||line}" stroke-linejoin="round"/>`};
 const ln=(k,p,w=line,c=INK,a=1.6)=>`<path d="${curve(jit(k,p,a),false)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const dot=(k,x,y,r,c=INK)=>`<path d="${curve(jit(k,ell(x,y,r,r,7),r*.12),true)}" fill="${c}"/>`;
 const box=(k,x,y,w,h,c,o={})=>shape(k,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,{s:1,a:1.4,off:4,...o});
 const poly=(k,p,c,o={})=>shape(k,p,c,{s:1,a:1.4,off:4,...o});
 return{n,jit,curve,ell,shape,ln,dot,box,poly,f};
};
const hue=(hex,d)=>{if(!d)return hex;let[r,g,b]=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255);const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,c=M-m,s=c?c/(1-Math.abs(2*l-1)):0;let h=c?(M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4)*60:0;h=(h+d+360)%360;const k=n=>(n+h/30)%12,A=s*Math.min(l,1-l),q=n=>Math.round(255*(l-A*Math.max(-1,Math.min(k(n)-3,9-k(n),1)))).toString(16).padStart(2,'0');return'#'+q(0)+q(8)+q(4)};
function draw({species='candy',baby=0,seed='1',mods=[],mem=[],memL=0,rdy=0,micro=[],line=6,frame=0,color,eyes,tint=0,sx:SX=1,sy:SY=1,gulp=0,tum=null,blk=null}={}){
 const S=baby?BABY:SPECIES[species],col=hue(color||SPECIES[species].color,tint),sd=String(seed);
 const {n,jit,curve,ell,shape,ln,dot,box,poly}=kit(sd,line,frame);
 const txt=(x,y,s,t,c)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" fill="${c}">${t}</text>`;let late0='';const g0=S.gap,mY0=S.eye[1]+(species==='dog'?39:species==='goblin'?43:21);
 const [ex,ey]=S.eye,[tx,ty]=S.top,[lx,ly]=S.L,[rx,ry]=S.R,[mx,my]=S.mid,bot=S.bottom;
 let back='',front='',inner='',body='';const M=m=>mods.some(v=>v[0]===m),L=m=>(mods.find(v=>v[0]===m)||[0,0])[1];
 const bb=!baby&&species==='jelly'?204:bot,bx=!baby&&species==='sock'?140:mx,bw=!baby&&species==='sock'?1.2:1,based=['bin','sofa','ghost','plant','robot'].some(M);
 // 上班族：襯衫畫在身體裡面，領口才不會浮在臉上
 const [tieX,tieY,tieZ]={candy:[130,167,.72],dog:[130,177,.7],cat:[130,164,.9],jelly:[130,154,.8],potato:[128,162,.95],toast:[130,166,.8],sock:[115,160,.95],cactus:[130,157,.85],goblin:[130,171,.8]}[species],shirt=M('office')&&!['jelly','sock','goblin'].includes(species);
 const has=m=>micro.includes(m);

 const G=S.belly||[mx+4,bot-24];let top='',face0='',late='';
 if(has('stripes'))for(let i=0;i<4;i++)inner+=ln('st'+i,[[mx-80,my+14+i*17],[mx-30,my+24+i*17],[mx+30,my+16+i*17],[mx+80,my+26+i*17]],line*1.1,'rgba(23,19,15,.42)');
 if(has('spots'))for(let i=0;i<7;i++)inner+=dot('sp'+i,mx-56+hash(sd+'sx'+i)*112,my-46+hash(sd+'sy'+i)*96,5+hash(sd+'sr'+i)*6,'rgba(23,19,15,.38)');
 if(has('moss'))for(let i=0;i<7;i++)inner+=dot('ms'+i,mx-62+i*20,bot-4-hash(sd+'mm'+i)*16,14,'#4c9a3f');
 if(has('check'))for(let i=0;i<6;i++)inner+=ln('ca'+i,[[mx-70+i*28,my-90],[mx-70+i*28,my+90]],line*1.2,'rgba(255,255,255,.55)')+ln('cb'+i,[[mx-90,my-70+i*28],[mx+90,my-70+i*28]],line*1.2,'rgba(255,255,255,.55)');
 if(has('sprinkle'))for(let i=0;i<16;i++){const x=mx-58+hash(sd+'kx'+i)*116,y=my-52+hash(sd+'ky'+i)*104;inner+=ln('sk'+i,[[x,y],[x+7,y+5]],line,['#2f5bff','#ffd21f','#fff','#36b37e'][i%4],1)}
 if(has('stitch')){inner+=ln('sz',[[mx+58,my-50],[mx+36,my-14],[mx+48,my+26],[mx+34,my+60]],line*.7);for(let i=0;i<6;i++)inner+=ln('sy'+i,[[mx+36,my-38+i*17],[mx+54,my-41+i*17]],line*.6)}
 if(has('scales'))for(let i=0;i<24;i++)inner+=ln('sc'+i,[[mx-62+(i%6)*22+((i/6|0)%2)*11,my-30+(i/6|0)*24],[mx-51+(i%6)*22+((i/6|0)%2)*11,my-20+(i/6|0)*24],[mx-40+(i%6)*22+((i/6|0)%2)*11,my-30+(i/6|0)*24]],line*.6,'rgba(23,19,15,.5)',.6);
 if(has('stars'))for(let i=0;i<8;i++){const x=mx-54+hash(sd+'tx'+i)*108,y=my-46+hash(sd+'ty'+i)*96;inner+=poly('ts'+i,Array.from({length:10},(_,j)=>{const a=j*.628-1.57,r=j%2?4:9;return[x+Math.cos(a)*r,y+Math.sin(a)*r]}),'#ffe24a',{w:2.5,a:.4,off:0})}
 if(has('bruise'))inner+=`<g opacity=".6">${shape('bz',[[mx+14,my+14],[mx+40,my+18],[mx+38,my+8],[mx+60,my+26],[mx+36,my+44],[mx+38,my+34],[mx+12,my+32]],'#7b5cd6',{w:.01,off:0})}</g>`;
 if(has('patch'))inner+=`<path d="${curve(jit('pt',ell(ex+S.gap+3,ey,20,22),3),true)}" fill="#fff" />`;

 if(M('star')){for(let i=0;i<9;i++)inner+=dot('sr'+i,mx-54+hash(sd+'ax'+i)*108,my-50+hash(sd+'ay'+i)*96,2.5+hash(sd+'az'+i)*2.5,'#fff');}
 if(shirt)inner+=`<path d="M0 ${tieY+1}Q130 ${tieY+9} 260 ${tieY+1}V260H0Z" fill="#fff" stroke="${INK}" stroke-width="${line*.75}"/>`;
 // 腳
 if(S.legs&&!based)back+=[-24,24].map((o,i)=>ln('lg'+i,[[mx+o,bot-8],[mx+o+(i?1:-1)*2,bot+16],[mx+o+(i?12:-12),bot+19]])).join('');

 if(baby){species='baby';body=shape('b',[[130,140],[156,146],[172,170],[176,196],[160,211],[130,214],[100,211],[84,196],[88,170],[104,146]],col,{a:5,inner});late+=ln('bq',[[104,204],[116,208]],line*.7)}
 if(species==='candy'){
  if(!based)back+=shape('stk',[[124,185],[137,185],[136,244],[125,244]],'#fff',{a:1.4});
  const p=[],B=7;for(let i=0;i<B;i++){const k=n('cr'+i,4);for(const[u,r]of[[0,55],[.13,65+k],[.36,73+k],[.64,73+k],[.87,65+k]]){const t=(i+u)/B*6.2832+.3;p.push([130+Math.cos(t)*r,136+Math.sin(t)*r*.94])}}
  body=shape('b',p,col,{a:1,inner:inner+ln('sw',[[84,164],[98,172],[108,164]],line*.75)+ln('sw2',[[152,92],[164,96],[168,108]],line*.75)});
 }
 if(species==='dog'){
  back+=ln('tl',[[182,172],[206,164],[212,142]],line*1.6);
  body=shape('b',[[130,82],[166,92],[184,124],[190,165],[172,198],[130,203],[88,198],[70,165],[76,124],[94,92]],col,{inner});
  front+=shape('e1',[[92,88],[72,88],[56,112],[58,142],[74,146],[86,122]],'#8a5a35')+shape('e2',[[168,88],[190,88],[206,112],[202,144],[186,146],[174,122]],'#8a5a35');
  front+=shape('sn',ell(130,150,25,18),'#fff',{w:line*.8})+dot('ns',130,141,8);
 }
 if(species==='cat'){
  back+=ln('tl',[[180,186],[212,184],[220,156],[204,142],[196,156]],line*1.5);
  body=shape('b',[[86,58],[104,84],[130,88],[156,84],[176,58],[184,112],[190,164],[172,200],[130,205],[88,200],[70,164],[76,112]],col,{inner,a:1.6});
  for(const s of[-1,1])for(const j of[0,1])front+=ln('wh'+s+j,[[130+s*36,150+j*10],[130+s*74,144+j*17]],line*.6);
 }
 if(species==='jelly'){
  for(let i=0;i<5;i++){const x=88+i*21;back+=ln('tn'+i,[[x,152],[x+9,176],[x-9,200],[x+7,222+(i%2)*14]],line*1.25)}
  body=shape('b',[[130,64],[170,76],[193,110],[196,150],[176,162],[158,152],[143,164],[128,153],[112,164],[96,153],[78,162],[64,150],[67,110],[90,76]],col,{inner,a:2});
 }
 if(species==='potato')body=shape('b',[[140,72],[172,86],[184,120],[182,162],[164,196],[126,206],[90,196],[74,164],[86,128],[96,92]],col,{a:5,inner:inner+[[98,170],[160,178],[158,96],[108,104]].map((p,i)=>ln('pt'+i,[[p[0],p[1]],[p[0]+9,p[1]+3]],line*.7)).join('')});
 if(species==='toast'){const o=[[130,76],[168,72],[194,88],[190,112],[180,122],[183,160],[182,197],[130,200],[78,197],[77,160],[80,122],[70,112],[66,88],[92,72]];
  body=shape('b',o,'#c47a35',{a:1.8,inner:`<path d="${curve(jit('in',o.map(([x,y])=>[130+(x-130)*.8,138+(y-138)*.8]),1.6),true)}" fill="${col}"/>`+inner})}
 if(species==='sock')body=shape('b',[[86,64],[116,62],[146,64],[147,104],[150,142],[182,154],[202,176],[196,202],[156,208],[110,204],[86,184],[84,140],[85,100]],col,{a:2,inner:`<path d="M60 40H170V84H60Z" fill="#fff"/><path d="M168 130L230 160V230H172Z" fill="#fff"/>`+ln('cf',[[76,86],[116,89],[156,85]])+inner})+ln('cr1',[[102,66],[102,78]],line*.7)+ln('cr2',[[116,66],[116,78]],line*.7)+ln('cr3',[[131,66],[131,78]],line*.7);
 if(species==='cactus'){
  back+=shape('a1',[[104,152],[74,152],[62,134],[64,104],[78,102],[84,130],[104,132]],col,{a:1.6})+shape('a2',[[156,136],[176,134],[182,108],[194,104],[202,118],[196,146],[180,158],[156,158]],col,{a:1.6});
  body=shape('b',[[130,60],[154,72],[164,104],[164,160],[162,200],[130,204],[98,200],[96,160],[96,104],[106,72]],col,{a:2,inner:inner+[[110,92],[150,94],[108,164],[130,176],[152,160],[130,82]].map((p,i)=>ln('sp'+i,[p,[p[0],p[1]+8]],line*.6)).join('')});
  if(!M('bin')&&!M('sofa')&&!M('robot')&&!M('ghost'))front+=shape('pot',[[88,190],[130,193],[172,190],[166,216],[158,240],[130,242],[102,240],[94,216]],'#e2703a',{a:1.6});
 }

 // 哥布林：大耳朵、長鼻子、一顆牙，披著一塊破布
 if(species==='goblin'){
  for(const q of[-1,1]){const X=x=>130+q*x;back+=shape('er'+q,[[X(46),92],[X(80),70],[X(118),60],[X(101),98],[X(78),124],[X(50),134]],col,{a:1.6})+shape('ei'+q,[[X(60),100],[X(82),82],[X(101),74],[X(88),98],[X(72),113]],'#e58f8a',{w:.01,a:1,off:0})}
  body=shape('b',[[130,74],[168,82],[190,110],[184,142],[162,166],[172,186],[168,205],[130,208],[92,205],[88,186],[98,166],[76,142],[70,110],[92,82]],col,{a:2,inner:inner+[[90,98],[170,96],[96,142]].map((p,i)=>dot('wt'+i,p[0],p[1],3.4,'rgba(23,19,15,.3)')).join('')});
  const rag='#b39a6b',dk='rgba(23,19,15,.4)',threads=(k,q)=>q.map((p,i)=>ln(k+i,[[p[0],p[1]],[p[0]+p[2],p[1]+p[3]]],line*.45,dk,.8)).join('');
  const cy=y=>y<190?y:190+(y-190)*(M('ghost')?.75:based?.35:1),Cp=p=>p.map(([x,y])=>[x,cy(y)]);
  front+=poly('cp',Cp([[129,169],[97,158],[79,178],[60,214],[73,210],[79,226],[90,211],[100,223],[107,203],[119,184]]),rag,{a:1.6,inner:threads('ct',[[90,170,-8,20],[78,196,-3,9],[108,178,-6,14]])})
   +poly('cq',Cp([[131,169],[163,158],[181,178],[201,209],[189,209],[184,228],[172,212],[162,221],[154,202],[141,184]]),rag,{a:1.6,inner:threads('cu',[[168,170,8,18],[152,180,4,10],[184,196,3,8]])+dot('ch',173,cy(197),5.5,'#5d4a2a')});
  if(!M('robot'))front+=`<g transform="rotate(-10 92 190)">`+box('pc',83,cy(188)-6,19,17,'#d9694a',{w:line*.55,off:2,a:.8})+'</g>'+[[80,-1],[98,-4]].map((p,i)=>ln('pq'+i,[[p[0],cy(188)+p[1]],[p[0]+8,cy(188)+p[1]-1]],line*.45,'#fff',.4)).join('');
  if(!M('office'))front+=ln('kn1',[[130,172],[121,186]],line*.75)+ln('kn2',[[131,172],[141,185]],line*.75)+shape('kn',ell(130,171,7,6),'#e8d9b0',{w:line*.6,a:.5,off:2});
  if(has('plate'))front+=box('pl',100,188,60,27,'#2f5bff',{w:line*.8})+txt(130,208,18,'36 號','#fff');
  front+=shape('no',[[123,110],[137,110],[150,132],[139,142],[125,137]],'#6f9d36',{w:line*.85,a:1.2});
  if(!M('king2'))late+=shape('tt',[[139,152],[149,152],[144,140]],'#fff',{w:line*.6,a:.4,off:0});
  if(has('nosering'))late+=shape('nr',ell(143,146,7),'#ffd21f',{w:line*.6,a:.3,off:0});
  if(has('sack'))back+=shape('sk',[[178,150],[200,136],[226,146],[244,178],[238,212],[200,218],[176,206]],'#a5794a',{a:2})+ln('sk2',[[194,152],[218,154]],line*.8)+shape('sk3',[[200,136],[206,118],[220,124],[216,138]],'#bfe9ff',{w:line*.8,a:1});
 }

 if(M('ghost')){body+=front;front='';const T={candy:[66,194,150],dog:[72,188,168],cat:[72,188,168],potato:[78,181,166],toast:[79,182,186],sock:[85,199,178],cactus:[97,163,160],goblin:[89,171,188]}[species];
  if(T){const[x0,x1,y0]=T,w=x1-x0,N=w<90?2:3,P=[[x0,y0],[x1,y0],[x1+2,bot+8]];for(let i=0;i<N;i++){P.push([x1-w*(i+.3)/N,bot+25]);if(i<N-1)P.push([x1-w*(i+.85)/N,bot+7])}P.push([x0-2,bot+10]);
   const d='M'+P[0]+'L'+P[1]+curve([P[1],...jit('gw',P.slice(2),1.4),P[0]],false).replace(/^M[^C]*/,''),d0=body.match(/<path d="([^"]+)"/)[1],st=`fill="none" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>`;
   const out=q=>`<path d="${q}" fill="none" stroke="${INK}" stroke-width="${line*1.7}" stroke-linejoin="round"/>`;
   const cut=body.indexOf(`<path d="${d0}" ${st}`),len=`<path d="${d0}" ${st}`.length;
   body=out(d0)+out(d+'Z')+body.slice(0,cut)+`${species==='sock'?`<linearGradient id="g${++uid}" gradientUnits="userSpaceOnUse" x1="0" x2="260" y1="0" y2="0"><stop offset=".665" stop-color="${col}"/><stop offset=".665" stop-color="#fff"/></linearGradient>`:''}<path d="${d}Z" fill="${species==='toast'?'#c47a35':species==='sock'?`url(#g${uid})`:col}"/>`+body.slice(cut+len)}}
 // 進化型態
 let head='',cover='';
 for(const [form,level] of mods){
 if(form==='wet'){
  back=`<path d="${curve(jit('pd',ell(130,240,level>1?98:70,level>1?16:11),3),true)}" fill="#3f8cff"/>`+back;
  const N=level>1?6:3;for(let i=0;i<N;i++){const x=mx-46+i*(92/(N-1)),y=bot-8+((i%2)*10);front+=shape('dr'+i,[[x,y-12],[x+8,y+6],[x,y+14],[x-8,y+6]],'#7fc4ff',{w:line*.75,a:1,off:3})}
  if(level>1){head+=[0,1,2,3].map(i=>ln('rn'+i,[[tx-36+i*24,ty-16],[tx-41+i*24,ty+4]],line*.75,'#3f8cff')).join('')+shape('cl',[[tx-50,ty-26],[tx-42,ty-46],[tx-20,ty-46],[tx-4,ty-60],[tx+20,ty-48],[tx+44,ty-44],[tx+50,ty-24],[tx,ty-20]],'#c9d2e6');
   front+=shape('fs',[[196,232],[208,224],[222,232],[232,225],[232,241],[222,234],[208,241]],'#ff7a3d',{w:line*.7,a:.8,off:3})+dot('fe',205,231,2.2)}
 }
 const shroom=(k,x,y,s,r,face)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">`+shape(k+'s',[[-7,4],[7,4],[8,-22],[-8,-22]],'#fff',{w:line/s,a:.8})+shape(k+'c',[[-25,-18],[-20,-37],[0,-47],[20,-37],[25,-18],[0,-14]],'#e8452f',{w:line/s,a:1.4,inner:dot(k+'1',-8,-32,5,'#fff')+dot(k+'2',10,-27,4,'#fff')})+(face?dot(k+'e',-3,-7,2.2)+dot(k+'f',4,-7,2.2):'')+'</g>';
 if(form==='shroom'){
  head+=shroom('m1',tx-6,ty+7,level>1?1.45:1.05,-6,level>1);front+=shroom('m2',rx-8,ry-14,.8,58);
  if(level>1)front+=shroom('m3',lx+7,ly+4,.95,-66)+shroom('m4',tx+36,ty+20,.75,26)+shroom('m5',tx-40,ty+22,.65,-34)+shroom('m6',mx+38,bot-2,.6,12);
 }
 if(form==='bin'){
  for(const s of[-1,1])back+=shape('wl'+s,ell(bx+s*38*bw,bb+16,18),'#4b4f5c',{a:.9})+dot('wd'+s,bx+s*38*bw+1,bb+17,5,'#fff');
  head+=shape('ld',[[tx-54,ty+14],[tx-48,ty-3],[tx,ty-13],[tx+48,ty-3],[tx+54,ty+14],[tx,ty+18]],'#2f9e6e',{a:1.6})+ln('hd',[[tx-14,ty-12],[tx-11,ty-25],[tx+11,ty-25],[tx+14,ty-12]]);
  if(level>1){head+=shape('sr',[[tx+24,ty-9],[tx+25,ty-28],[tx+34,ty-34],[tx+43,ty-27],[tx+44,ty-5]],'#ff4a3d',{a:.8,off:3});
   for(const[i,x,y]of[[0,34,92],[1,216,82]])front+=ln('nt'+i,[[x,y],[x,y-27],[x+14,y-21]],line*.9)+dot('nd'+i,x-5,y,7);
   front+=shape('bg',[[lx-22,bot-26],[lx-14,bot-36],[lx-18,bot-47],[lx+2,bot-47],[lx-3,bot-36],[lx+12,bot-22],[lx+12,bot+8],[lx-28,bot+8]],'#a6adbd')}
 }
 if(form==='sofa'){
  const c='#7b5cd6';back=shape('sb',[[46,104],[130,level>1?84:98],[214,104],[220,160],[218,214],[130,220],[42,214],[40,160]],c)+back;
  front+=shape('ss',[[52,202],[130,196],[208,202],[210,232],[130,236],[50,232]],c,{a:1.6})+shape('al',[[28,160],[42,146],[58,158],[62,206],[58,238],[32,238],[26,204]],c)+shape('ar',[[202,158],[218,146],[232,160],[234,204],[228,238],[202,238],[198,206]],c);
  if(level>1){front+=shape('cu',[[160,170],[192,164],[200,196],[168,204]],'#ffd21f',{a:1.4})+shape('rm',[[66,190],[78,186],[94,218],[82,224]],'#4b4f5c',{w:line*.8,a:.8})+dot('rb',78,198,2.6,'#ff4a3d');
   head+=shape('ct',[[tx-24,ty+8],[tx-21,ty-7],[tx+21,ty-7],[tx+24,ty+8]],'#ff9ec2',{w:line*.8,a:1})}
 }
 if(form==='muscle'){
  const gb=species==='goblin',k=level>1?(gb?1.16:1.28):1,FX=gb?98:27,FY=gb?-34:-64;for(const s of[-1,1]){const X=gb?mx+s*2:s<0?lx+6:rx-6,Y=gb?178:s<0?ly:ry;const q=(x,y)=>gb?[mx+s*(40+(x-40)*k),178+y*k]:[X+s*x*k,Y+y*k];
   // 哥布林的手臂往外舉，避開耳朵和臉
   if(gb)back+=shape('ar'+s,[q(38,-10),q(58,-14),q(76,-8),q(82,-34),q(96,-36),q(104,-10),q(98,12),q(76,20),q(40,14)],col)+ln('bc'+s,[q(58,4),q(72,-2),q(84,3)],line*.8);
   else back+=shape('ar'+s,[q(-14,8),q(10,-14),q(24,-26),q(20,-58),q(34,-62),q(44,-30),q(40,2),q(18,20),q(-10,24)],col)+ln('bc'+s,[q(8,0),q(20,-9),q(31,-2)],line*.8);
   const[hx,hy]=gb?q(90,-40):[X+s*27*k,Y-64*k];head+=shape('fi'+s,ell(hx,hy,13*k),col,{a:1.4})}
  if(level>1){const X=gb?mx-40-50*k:lx+6-27*k,Y=gb?178-40*k:ly-64*k;head+=ln('db',[[X-30,Y],[X+30,Y]],line*1.3)+shape('d1',[[X-42,Y-20],[X-27,Y-20],[X-27,Y+20],[X-42,Y+20]],'#4b4f5c',{a:1})+shape('d2',[[X+27,Y-20],[X+42,Y-20],[X+42,Y+20],[X+27,Y+20]],'#4b4f5c',{a:1})}
  if(!['jelly','dog','goblin'].includes(species)&&!M('office')){const x=species==='sock'?114:mx,y=bot-(species==='sock'?46:36);front+=ln('ab',[[x,y],[x,y+27]],line*.55,INK,.6)+[0,1].map(i=>[-1,1].map(s=>ln('ac'+i+s,[[x+s*4,y+7+i*12],[x+s*9,y+10+i*12],[x+s*15,y+6+i*12]],line*.5,INK,.4)).join('')).join('')}
 }

 const flame=(k,x,y,s,c='#ff7a1f',c2='#ffe24a')=>`<g transform="translate(${x} ${y}) scale(${s})">`+shape(k,[[0,14],[-17,6],[-19,-12],[-9,-24],[-6,-12],[2,-40],[13,-18],[17,-24],[19,-4],[14,10]],c,{w:line/s*.85,a:1.4,off:3})+shape(k+'i',[[0,10],[-7,2],[-3,-10],[2,-16],[8,-4],[6,7]],c2,{w:.01,a:.6,off:0})+'</g>';
 if(form==='ghost'){
  if(level>1)front+=flame('g1',34,96,.8,'#7ff0ff','#fff')+flame('g2',226,72,.65,'#7ff0ff','#fff')+flame('g3',232,186,.9,'#7ff0ff','#fff')+[34,232].map((x,i)=>dot('g4'+i,x-4,(i?182:92),2.4)+dot('g5'+i,x+4,(i?182:92),2.4)).join('');}
 if(form==='robot'){const[ax,ay]={candy:[142,160],dog:[146,170],cat:[146,166],jelly:[138,82],potato:[134,166],toast:[142,166],sock:[112,170],cactus:[128,160],goblin:[150,75]}[species];front+=box('rp',ax,ay,30,24,'#c5ccd9',{w:line*.7})+[[5,5],[25,5],[5,19],[25,19]].map((p,i)=>dot('rq'+i,ax+p[0],ay+p[1],2)).join('')+box('r1',lx-10,ly-13,15,24,'#8b93a5',{w:line*.8})+box('r2',rx-5,ry-13,15,24,'#8b93a5',{w:line*.8});
  back+=shape('tr',[[bx-58*bw,bb-2],[bx+58*bw,bb-2],[bx+70*bw,bb+14],[bx+58*bw,bb+30],[bx-58*bw,bb+30],[bx-70*bw,bb+14]],'#4b4f5c',{a:1})+[-40,-13,14,41].map((o,i)=>dot('tw'+i,bx+o*bw,bb+15,8,'#c5ccd9')).join('');
  head+=ln('ra',[[tx-22,ty+8],[tx-22,ty-20]],line*.8)+dot('rb',tx-22,ty-24,7,'#e8452f');
  if(level>1)for(const s of[-1,1]){const X=s<0?lx-8:rx+8,Y=s<0?ly:ry;back+=ln('rc'+s,[[X,Y],[X+s*24,Y+4],[X+s*28,Y-24]],line*1.5,'#4b4f5c')+ln('rd'+s,[[X+s*16,Y-46],[X+s*14,Y-30],[X+s*28,Y-22],[X+s*42,Y-30],[X+s*40,Y-46]],line*1.4)}
  if(level>1)head+=box('rs',tx+2,ty-26,40,28,'#2b2f3a',{w:line*.8,off:0})+txt(tx+22,ty-6,14,'404','#7ff0ff')}
 if(form==='plant'){if(species!=='cactus')front+=shape('pp',[[-54,-14],[0,-9],[54,-14],[48,8],[38,38],[0,41],[-38,38],[-48,8]].map(([x,y])=>[bx+x*bw,bb+y]),'#e2703a',{a:1.4});
  const leaf=(k,x,y,r,z=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})">`+shape(k,[[0,0],[-13,-16],[-9,-40],[0,-52],[9,-40],[13,-16]],'#59b947',{a:1.2,w:line/z*.85})+ln(k+'v',[[0,-8],[0,-34]],line*.5)+'</g>';
  back+=leaf('l1',lx+8,ly,-58)+leaf('l2',rx-8,ry,58)+leaf('l3',lx+12,ly+26,-86,.9)+leaf('l4',rx-12,ry+26,86,.9);
  if(level>1){back+=leaf('l5',lx+10,ly-26,-34,1.1)+leaf('l6',rx-10,ry-26,34,1.1);front+=[[lx-6,ly+18],[rx+4,ry-6],[mx+34,bot-26]].map(([x,y],i)=>shape('to'+i,ell(x,y,13),'#e8452f',{w:line*.8,a:1})+ln('tp'+i,[[x-6,y-12],[x,y-9],[x+6,y-13]],line*.7,'#2f7d3a')).join('')}}
 if(form==='office'){const tie=`<g transform="translate(${tieX} ${tieY}) scale(${tieZ})">`+poly('oe',[[-5,2],[5,2],[9,31],[0,41],[-9,31]],'#2f5bff',{w:line*.7/tieZ})+poly('oc',[[-26,-6],[-4,3],[-18,15]],'#fff',{w:line*.7/tieZ})+poly('od',[[26,-6],[4,3],[18,15]],'#fff',{w:line*.7/tieZ})+poly('of',[[-6,-1],[6,-1],[4,8],[-4,8]],'#2f5bff',{w:line*.6/tieZ,off:0})+'</g>';if(species==='goblin')front+=tie;else late0+=tie;
  if(level>1)front+=box('ob',rx+2,bot-26,46,36,'#7a4d2b')+ln('oh',[[rx+16,bot-26],[rx+18,bot-37],[rx+32,bot-37],[rx+34,bot-26]],line*.9)+[0,1,2,3].map(i=>box('op'+i,lx-46+(i%2)*4,bot-4-i*11,46,11,'#fff',{w:line*.6,off:0})).join('')+box('om',lx-36,bot-58,20,21,'#e8452f',{w:line*.7})+ln('on',[[lx-26,bot-64],[lx-22,bot-72],[lx-28,bot-80]],line*.5,'#8b93a5')}
 if(form==='star'){const rg=(k,a,rx2,ry2,c)=>[`<path d="M${mx-rx2} ${my} A${rx2} ${ry2} 0 0 1 ${mx+rx2} ${my}" transform="rotate(${a} ${mx} ${my})" fill="none" stroke="${INK}" stroke-width="${line*2.4}"/><path d="M${mx-rx2} ${my} A${rx2} ${ry2} 0 0 1 ${mx+rx2} ${my}" transform="rotate(${a} ${mx} ${my})" fill="none" stroke="${c}" stroke-width="${line*1.1}"/>`,`<path d="M${mx+rx2} ${my} A${rx2} ${ry2} 0 0 1 ${mx-rx2} ${my}" transform="rotate(${a} ${mx} ${my})" fill="none" stroke="${INK}" stroke-width="${line*2.4}"/><path d="M${mx+rx2} ${my} A${rx2} ${ry2} 0 0 1 ${mx-rx2} ${my}" transform="rotate(${a} ${mx} ${my})" fill="none" stroke="${c}" stroke-width="${line*1.1}"/>`];
  const q=rg('a',-14,94,34,'#ffe24a');back+=q[0];front+=q[1];if(level>1){const w=rg('b',22,104,28,'#ff9ec2');back+=w[0];front+=w[1];front+=shape('pn',ell(36,92,17),'#7fc4ff',{a:1})+dot('p1',31,91,2.4)+dot('p2',41,91,2.4)+shape('pm',ell(228,84,12),'#ff7a3d',{a:1})+dot('p3',225,83,2)+dot('p4',232,83,2)}}
 if(form==='shell'){const z=level>1?1.25:1,X=rx+14,Y=ry+6;back+=`<g transform="translate(${X} ${Y}) scale(${z})">`+shape('sh',ell(0,0,46,48),'#e8a05a',{a:1.5})+ln('sp',[[-34,14],[-30,-22],[2,-34],[30,-10],[20,20],[-6,22],[-14,2],[2,-10],[12,2]],line*.9)+'</g>';
  if(level>1)back+=box('sc',X+4,Y-86,20,30,'#b04a3a')+ln('ss',[[X+14,Y-92],[X+20,Y-102],[X+12,Y-112]],line*.6,'#8b93a5')+box('sd',X+14,Y+14,22,34,'#7a4d2b',{w:line*.8})+dot('se',X+31,Y+32,2.5,'#ffe24a')+box('sw',X+4,Y-32,24,20,'#ffe98a',{w:line*.8,off:0})}
 if(form==='spicy'){head+=flame('f1',tx,ty+2,level>1?1.35:1.05);if(level>1){back+=flame('f2',lx-4,ly+6,1.2)+flame('f3',rx+6,ry+6,1.25)+flame('f4',lx+16,bot+6,.95)+flame('f5',rx-14,bot+8,1);front+=shape('ch',[[ex-4,mY0+4],[ex+8,mY0+2],[ex+20,mY0+14],[ex+34,mY0+18],[ex+16,mY0+24],[ex,mY0+16]],'#e8452f',{w:line*.7,a:.6,off:2})}
  front+=[-1,1].map(s=>shape('sw'+s,[[ex+s*(g0+24),ey-14],[ex+s*(g0+24)+5,ey-4],[ex+s*(g0+24),ey+1],[ex+s*(g0+24)-5,ey-4]],'#7fc4ff',{w:line*.6,a:.4,off:0})).join('')}
 if(form==='multi'){const mini=(k,x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})">`+shape(k,[[0,-22],[17,-14],[22,6],[12,20],[-12,20],[-22,6],[-17,-14]],col,{w:line/z*.85,a:2})+dot(k+'a',-7,-2,3.4)+dot(k+'b',8,-2,3.4)+ln(k+'c',[[-4,8],[5,8]],line*.6)+'</g>';
  front+=mini('n1',lx-14,bot-4,1)+mini('n2',rx+16,bot-2,.85);if(level>1){front+=mini('n3',lx-26,bot-46,.75)+mini('n4',rx+26,bot-44,.9)+mini('n5',mx+6,bot+6,.7);head+=mini('n6',tx,ty-10,.95)}}
 if(form==='frozen'){const T0=Math.max(ty-22,24);cover+=`<g opacity=".5">${poly('ic',[[lx-22,T0+8],[mx,T0-6],[rx+20,T0+6],[rx+26,bot+16],[mx,bot+26],[lx-26,bot+18]],'#a8e2ff',{w:line,off:0})}</g>`+ln('i1',[[lx-6,T0+40],[lx+16,T0+18]],line*1.2,'#fff')+ln('i2',[[lx-6,T0+62],[lx+30,T0+24]],line*.9,'#fff')+ln('i3',[[rx+10,bot-24],[rx-6,bot-6]],line,'#fff');
  if(level>1){cover+=shape('sn',[[lx-28,T0+14],[lx-12,T0-10],[mx-24,T0-20],[mx+10,T0-14],[rx,T0-20],[rx+28,T0+10],[rx+4,T0+18],[mx,T0+10],[lx+10,T0+20]],'#fff',{a:2,off:0})+`<g transform="translate(${rx+38} ${bot+4})">`+shape('pg',ell(0,-14,19,27),'#2b2f3a',{off:3,a:1})+shape('ph',ell(1,-9,11,18),'#fff',{w:.01,off:0,a:.6})+dot('pi',-5,-28,2.6,'#fff')+dot('pj',6,-28,2.6,'#fff')+poly('pk',[[-4,-24],[6,-24],[1,-17]],'#ff9d2e',{w:2,off:0})+'</g>'}}
 if(form==='king'){const o=M('bin')?-26:0;head+=poly('kc',[[tx-30,ty+10+o],[tx-34,ty-24+o],[tx-15,ty-8+o],[tx,ty-32+o],[tx+15,ty-8+o],[tx+34,ty-24+o],[tx+30,ty+10+o]],'#ffd21f')+[-18,0,18].map((v,i)=>dot('kd'+i,tx+v,ty+1+o,4,['#e8452f','#2f5bff','#36b37e'][i])).join('');
  if(level>1){back=shape('kp',[[tx-20,ty+30],[tx+20,ty+30],[rx+18,ry+10],[rx+34,bot+24],[mx,bot+16],[lx-34,bot+24],[lx-18,ly+10]],'#c8102e',{a:2})+[0,1,2,3,4,5,6].map(i=>dot('ku'+i,lx-20+(rx-lx+40)*i/6,bot+20-(i%6?3:0),6,'#fff')).join('')+back;front+=ln('ks',[[lx-22,bot+18],[lx-14,ly-34]],line*1.7,'#c98a00')+shape('kt',ell(lx-14,ly-46,13),'#ff6fae',{a:1})}}
 if(form==='lamp'){back=`<path d="M${tx-40} ${ty} L${tx-112} ${bot+30} L${tx+112} ${bot+30} L${tx+40} ${ty}Z" fill="#fff3a0" opacity="${level>1?.75:.55}"/>`+back;
  head+=poly('lh',[[tx-26,ty-34],[tx+26,ty-34],[tx+50,ty+16],[tx-50,ty+16]],level>1?'#ff9d6b':'#ffe98a')+ln('lp',[[tx+34,ty+18],[tx+36,ty+42]],line*.55)+dot('lq',tx+36,ty+45,5,'#e8452f');
  if(level>1){const moth=(k,x,y)=>shape(k,[[x,y],[x-15,y-14],[x-18,y+2],[x-6,y+8],[x,y+4],[x+6,y+8],[x+18,y+2],[x+15,y-14]],'#d9c9a8',{w:line*.65,a:1,off:2})+dot(k+'a',x-9,y-3,2.4)+dot(k+'b',x+9,y-3,2.4);front+=moth('o1',40,78)+moth('o2',224,58)+moth('o3',228,136)}}
 }

 // 臉
 const E=eyes||['dot','dot','wide','lid'][Math.floor(hash(sd+'eye')*4)],g=S.gap;let face='';
 for(const s of[-1,1]){const x=ex+s*g,r=s<0?6.4:7.4,y=ey+(s>0?1.5:0);
  if(E==='dot')face+=dot('ey'+s,x,y,r);
  if(E==='shut'){face+=ln('ez'+s,[[x-9,y],[x,y+5],[x+9,y]],line*.85,INK,.6);continue}
  if(E==='wide')face+=shape('ew'+s,ell(x,y,r+4.5),'#fff',{w:line*.75,a:.8})+dot('ep'+s,x+2,y+1,3.8);
  if(E==='lid')face+=dot('ey'+s,x,y+1,r)+`<path d="M${x-10} ${y-9}h20v7h-20z" fill="${col}"/>`+ln('el'+s,[[x-10,y-1.5],[x+10,y-1.5]],line*.8,INK,.8)}
 const mY=ey+(species==='dog'?39:species==='goblin'?43:21),MO=Math.floor(hash(sd+'mo')*4);
 face+=species==='dog'?ln('mo',[[122,mY-2],[130,mY-8],[138,mY-2]],line*.75,INK,.8):MO===0?ln('mo',[[ex-9,mY],[ex+10,mY+1]],line*.85,INK,1):MO===1?ln('mo',[[ex-11,mY],[ex-5,mY+5],[ex,mY],[ex+6,mY+5],[ex+11,mY]],line*.75,INK,.6):MO===2?shape('mo',ell(ex,mY+3,5,6.5),'#a3223a',{w:line*.75,a:.5}):ln('mo',[[ex-9,mY+4],[ex,mY],[ex+10,mY+3]],line*.85,INK,1);
 if(has('brow'))face+=ln('br',[[ex+g-12,ey-19],[ex+g+1,ey-25],[ex+g+13,ey-17]],line*1.35);
 if(has('bags'))for(const s of[-1,1])face0+=dot('bg'+s,ex+s*g,ey+7,12,'rgba(60,30,90,.45)');
 if(has('lash'))for(const s of[-1,1])for(const j of[0,1,2])face+=ln('la'+s+j,[[ex+s*g+(j-1)*5,ey-8],[ex+s*g+(j-1)*9+s*3,ey-19]],line*.55);
 if(has('third'))face+=shape('t3',ell(ex+2,ey-27,12,9),'#fff',{w:line*.75,a:.7})+dot('t4',ex+6,ey-27,4.5,'#d2203c');
 if(has('monocle'))face+=`<circle cx="${ex+g}" cy="${ey+1}" r="16" fill="rgba(255,255,255,.35)" stroke="#c98a00" stroke-width="${line*.8}"/>`+ln('mc',[[ex+g+14,ey+9],[ex+g+22,ey+30],[ex+g+18,ey+52]],line*.55,'#c98a00');
 if(has('tooth'))face+=shape('to',[[ex+2,mY+2],[ex+10,mY+2],[ex+9,mY+13],[ex+3,mY+13]],'#fff',{w:line*.65,a:.5});
 if(has('tongue'))face+=shape('tg',[[ex-6,mY+1],[ex+7,mY+1],[ex+9,mY+20],[ex+1,mY+26],[ex-7,mY+20]],'#ff4f6d',{w:line*.7,a:.8,off:2});
 if(has('mustache'))face+=shape('mu',[[ex,mY-6],[ex+16,mY-11],[ex+30,mY-3],[ex+14,mY+3],[ex,mY-1],[ex-14,mY+3],[ex-30,mY-3],[ex-16,mY-11]],'#3a2a20',{w:line*.5,a:.8,off:0});
 if(has('snot'))face+=shape('sn2',[[ex-5,mY-9],[ex+1,mY-9],[ex+2,mY+8],[ex-2,mY+15],[ex-7,mY+8]],'#a8e05f',{w:line*.6,a:.6,off:2});
 if(has('cheek'))face+=[-1,1].map(s=>dot('ck'+s,ex+s*(g+(species==='sock'?7:17)),ey+15,7,'#ff4f6d')).join('');
 if(has('fishbone'))face+=ln('fb',[[ex+4,mY+2],[ex+44,mY+12]],line*.7,'#fff')+[14,24,34].map(o=>ln('fb'+o,[[ex+o-1,mY-6+o*.25],[ex+o-3,mY+10+o*.25]],line*.6,'#fff')).join('');
 const [gx,gy]=G;
 if(has('glasses')){for(const s of[-1,1])face+=`<rect x="${ex+s*g-13}" y="${ey-9}" width="26" height="20" rx="4" fill="${s<0?'#e8452f':'#2f5bff'}" fill-opacity=".62" stroke="${INK}" stroke-width="${line*.8}"/>`;face+=ln('gl',[[ex-g+13,ey-1],[ex+g-13,ey-1]],line*.8)}
 if(has('tear'))face+=shape('tr',[[ex+g+7,ey+6],[ex+g+14,ey+19],[ex+g+7,ey+27],[ex+g,ey+19]],'#7fc4ff',{w:line*.6,a:.5,off:2});
 if(has('eyepatch'))face+=ln('ep',[[ex-g-26,ey-22],[ex+g,ey-4],[ex+g+22,ey-22]],line*.7)+shape('eq',ell(ex+g,ey+1,13,13),INK,{w:line*.5,off:0});
 if(has('straw'))face+=ln('sw1',[[ex+4,mY+4],[ex+30,mY-8],[ex+38,mY-38],[ex+54,mY-44]],line*1.7)+ln('sw2',[[ex+4,mY+4],[ex+30,mY-8],[ex+38,mY-38],[ex+54,mY-44]],line*.7,'#ff6fae');
 if(has('fangs'))face+=[-8,8].map((o,i)=>poly('fg'+i,[[ex+o-5,mY+2],[ex+o+5,mY+2],[ex+o,mY+18]],'#fff',{w:line*.6,a:.4,off:0})).join('');
 if(has('whistle'))face+=shape('ws',[[ex+2,mY-2],[ex+26,mY-4],[ex+34,mY+6],[ex+24,mY+17],[ex+12,mY+9],[ex+2,mY+7]],'#ffd21f',{w:line*.7,a:.6,off:2})+dot('wt',ex+23,mY+6,3)+ln('wu',[[ex+40,mY-6],[ex+50,mY-12]],line*.6)+ln('wv',[[ex+43,mY+4],[ex+55,mY+4]],line*.6);
 if(has('clock'))late+=shape('ck1',ell(gx,gy,17),'#fff',{w:line*.75,a:.6,off:0})+ln('ck2',[[gx,gy-9],[gx,gy],[gx+10,gy]],line*.6);
 if(has('barcode')){late+=box('bc',gx-22,gy-13,44,26,'#fff',{w:line*.6,off:0});[0,5,8,14,18,22,27,31].forEach((o,i)=>late+=`<rect x="${gx-17+o}" y="${gy-8}" width="${1.5+i%3}" height="16" fill="${INK}"/>`)}
 if(has('socket'))late+=box('so',gx-15,gy-17,30,34,'#fff',{w:line*.7,off:3})+ln('sp1',[[gx-5,gy-9],[gx-5,gy-1]],line*.7)+ln('sp2',[[gx+5,gy-9],[gx+5,gy-1]],line*.7)+dot('sp3',gx,gy+8,3);
 if(has('mail'))late+=box('ml',gx-21,gy-10,42,17,'#4b4f5c',{w:line*.7,off:0})+poly('mm',[[gx-13,gy-1],[gx+11,gy-4],[gx+14,gy+19],[gx-10,gy+21]],'#fff',{w:line*.6,off:0});
 if(has('goldfish'))late+=shape('gf',[[gx-14,gy],[gx-2,gy-9],[gx+10,gy],[gx+20,gy-8],[gx+20,gy+8],[gx+10,gy+1],[gx-2,gy+9]],'#ff7a3d',{w:line*.6,a:.6,off:2})+dot('gh',gx-7,gy-1,2.4);
 if(has('burn'))late+=`<g opacity=".72">${dot('b1',gx-12,gy-9,5,'#7a4322')+dot('b2',gx+10,gy-10,5,'#7a4322')+ln('b3',[[gx-16,gy+4],[gx-6,gy+13],[gx+6,gy+13],[gx+16,gy+3]],line,'#7a4322')}</g>`;
 if(has('arrow'))late+=ln('aw',[[mx+22,my+10],[rx+34,my-26]],line)+poly('ax',[[rx+28,my-34],[rx+48,my-42],[rx+52,my-24],[rx+36,my-16]],'#e8452f',{w:line*.7,off:2});
 if(has('windkey'))back+=ln('wk',[[rx-10,ry+6],[rx+20,ry+2]],line*1.4)+shape('wl1',ell(rx+30,ry-12,12,13),'#ffd21f',{w:line*.9,a:.8})+shape('wl2',ell(rx+32,ry+15,12,13),'#ffd21f',{w:line*.9,a:.8});
 if(has('tag'))back+=ln('tg1',[[rx-8,ry-8],[rx+12,ry-16]],line*.6)+`<g transform="rotate(14 ${rx+30} ${ry-4})">`+poly('tg2',[[rx+10,ry-12],[rx+20,ry-22],[rx+54,ry-22],[rx+54,ry+10],[rx+20,ry+10]],'#ffe24a',{w:line*.8})+`<text x="${rx+36}" y="${ry}" font-size="15" font-weight="900" text-anchor="middle" fill="${INK}">99</text>`+ln('tg3',[[rx+24,ry-1],[rx+49,ry-10]],line*.6,'#e8452f')+'</g>';
 if(has('fishtail'))back+=shape('ft',[[rx-14,bot-32],[rx+12,bot-18],[rx+38,bot-46],[rx+34,bot-14],[rx+42,bot+14],[rx+12,bot-4],[rx-14,bot-6]],'#3fd0c9',{a:1.2});
 if(has('tie2'))back+=ln('t9',[[rx-8,ry+4],[rx+20,ry-10],[rx+22,ry-38]],line*1.6);
 if(has('yarn'))late+=ln('y1',[[lx+2,my-4],[mx,my+20],[rx-2,my+2]],line*.8,'#e8452f')+ln('y2',[[lx+4,my+22],[mx,my+36],[rx-2,my+20]],line*.8,'#e8452f')+shape('y3',ell(rx+22,bot-2,17),'#e8452f',{w:line*.8,a:1})+ln('y4',[[rx+10,bot-6],[rx+24,bot-10],[rx+34,bot]],line*.5)+ln('y5',[[rx-4,my+20],[rx+12,my+40],[rx+16,bot-18]],line*.8,'#e8452f');
 if(has('window'))late+=box('wi',gx-14,gy-14,28,26,'#ffe066',{w:line*.75,off:0})+ln('wa',[[gx,gy-14],[gx,gy+12]],line*.5)+ln('wb',[[gx-14,gy-1],[gx+14,gy-1]],line*.5)+dot('wc',gx-7,gy+7,4);
 if(has('zipper')){late+=ln('zp',[[gx,gy-24],[gx-1,gy+16]],line*.6);for(let i=0;i<5;i++)late+=ln('zq'+i,[[gx-6,gy-20+i*8],[gx+6,gy-20+i*8]],line*.5);late+=box('zr',gx-4,gy+14,8,14,'#ffd21f',{w:line*.55,off:0})}
 if(has('tattoo'))late+=shape('ta',[[gx,gy-5],[gx+8,gy-13],[gx+16,gy-5],[gx,gy+13],[gx-16,gy-5],[gx-8,gy-13]],'#e8452f',{w:line*.6,a:.8,off:0})+dot('tb',gx-4,gy-3,2)+dot('tc',gx+4,gy-3,2);
 if(has('faucet'))late+=shape('fa',[[gx-10,gy-10],[gx+12,gy-10],[gx+18,gy-2],[gx+18,gy+8],[gx+9,gy+8],[gx+7,gy],[gx-10,gy]],'#c5ccd9',{w:line*.7,a:.6,off:3})+ln('fc',[[gx-6,gy-18],[gx+8,gy-18]],line)+shape('fd',[[gx+13,gy+13],[gx+18,gy+23],[gx+13,gy+28],[gx+8,gy+23]],'#7fc4ff',{w:line*.55,a:.5,off:0});
 if(has('keyhole'))late+=dot('ka',gx,gy-6,8)+poly('kb',[[gx-3,gy-4],[gx+3,gy-4],[gx+7,gy+12],[gx-7,gy+12]],INK,{w:2,off:0});
 if(has('bell'))late+=ln('ba',[[mx-44,ey+58],[mx,ey+66],[mx+44,ey+58]],line*1.3,'#e8452f')+shape('bb',ell(mx,ey+76,11),'#ffd21f',{w:line*.7,a:.6,off:3})+ln('bd',[[mx,ey+77],[mx,ey+85]],line*.6);
 if(has('bulb'))late+=shape('bu',ell(gx,gy,14,15),'#fff3a0',{w:line*.6,a:.6,off:2})+box('bv',gx-6,gy+13,12,9,'#c5ccd9',{w:line*.55,off:0})+ln('bw',[[gx-5,gy+3],[gx,gy-4],[gx+5,gy+3]],line*.5);
 if(has('toe'))late+=dot('ho',gx,gy,17)+shape('te',ell(gx+1,gy+3,11,12),'#ffcfa8',{w:line*.6,a:.6,off:2})+box('tn',gx-4,gy-6,9,6,'#fff',{w:line*.4,off:0});
 if(has('bandage'))late+=`<g transform="rotate(-24 ${mx-38} ${my+34})">`+box('bn',mx-56,my+26,36,15,'#ffcfa8',{w:line*.7})+dot('bm',mx-38,my+33,3)+'</g>';
 if(has('wings'))for(const s of[-1,1]){const X=s<0?lx+8:rx-8,Y=(s<0?ly:ry)-14;back+=shape('wg'+s,[[X,Y+8],[X+s*20,Y-22],[X+s*42,Y-26],[X+s*38,Y-8],[X+s*44,Y+2],[X+s*32,Y+10],[X+s*32,Y+20],[X,Y+20]],'#fff',{a:1.2,off:0})}
 if(has('plug'))back+=ln('pl',[[rx-10,bot-16],[rx+18,bot+2],[rx+36,bot-20],[rx+22,bot-42]],line*1.1)+box('pm',rx+12,bot-62,21,20,'#4b4f5c')+ln('pn',[[rx+17,bot-62],[rx+17,bot-73]],line*.8)+ln('po',[[rx+28,bot-62],[rx+28,bot-73]],line*.8);
 if(has('devil'))back+=ln('dv',[[rx-10,bot-18],[rx+20,bot-4],[rx+34,bot-28],[rx+24,bot-52]],line*1.1)+poly('dw',[[rx+24,bot-74],[rx+38,bot-51],[rx+11,bot-50]],'#e8452f');
 if(has('hand'))back+=ln('ha',[[rx-8,ry],[rx+22,ry-6],[rx+32,ry-34]],line*1.7)+[-7,0,7].map((o,i)=>ln('hf'+i,[[rx+33+o*.4,ry-42],[rx+33+o,ry-58+(i===1?-5:0)]],line)).join('')+dot('hp',rx+33,ry-40,9);
 if(has('balloon'))back+=ln('bl',[[rx-2,ry-10],[rx+20,ry-50],[rx+18,ry-76]],line*.5)+shape('bo',ell(rx+18,ry-98,19,23),'#ff4f6d',{a:1});
 const hatted=['bin','shroom','king','lamp','spicy'].some(M)||(M('wet')&&L('wet')>1)||(M('sofa')&&L('sofa')>1)||(M('multi')&&L('multi')>1);
 const sx=hatted?tx+26:tx,sy=ty+(hatted?14:7);
 if(has('candle'))top+=box('cn',sx-7,sy-26,14,34,'#fff',{w:line*.8,off:3})+ln('co',[[sx-6,sy-14],[sx+6,sy-20]],line*.5,'#e8452f')+shape('cp',[[sx,sy-52],[sx+8,sy-36],[sx,sy-29],[sx-8,sy-36]],'#ffb400',{w:line*.6,a:.8,off:2});
 if(has('bow'))top+=shape('bw1',[[sx,sy-4],[sx-28,sy-20],[sx-30,sy+10]],'#ff4f6d',{w:line*.8,a:1})+shape('bw2',[[sx,sy-4],[sx+28,sy-20],[sx+30,sy+10]],'#ff4f6d',{w:line*.8,a:1})+dot('bw3',sx,sy-4,6);
 if(has('nest'))top+=shape('ns2',ell(sx+4,sy-14,10,13),'#d8fbff',{w:line*.7,a:.6})+shape('ns',[[sx-30,sy-8],[sx,sy-3],[sx+30,sy-8],[sx+22,sy+9],[sx,sy+13],[sx-22,sy+9]],'#a5662f',{w:line*.8,a:2})+ln('nt',[[sx-24,sy],[sx-4,sy+6],[sx+22,sy]],line*.5);
 if(has('umb'))top+=ln('um',[[sx,sy+4],[sx+6,sy-30]],line*.7)+shape('un',[[sx-24,sy-24],[sx-8,sy-42],[sx+12,sy-46],[sx+32,sy-34],[sx+36,sy-20],[sx+6,sy-26]],'#ff6fae',{w:line*.8,a:1});
 if(has('lid'))top+=shape('ld1',[[sx-36,sy+7],[sx-26,sy-10],[sx,sy-17],[sx+26,sy-10],[sx+36,sy+7],[sx,sy+10]],'#c5ccd9',{w:line*.85,a:1})+dot('ld2',sx,sy-22,7);
 if(has('mint'))top+=[-1,1].map(s=>shape('mi'+s,[[sx,sy+3],[sx+s*10,sy-16],[sx+s*30,sy-24],[sx+s*24,sy-4]],'#3fb87a',{w:line*.75,a:1,off:3})).join('');
 if(has('hair'))back+=[-14,0,14].map((o,i)=>ln('hr'+i,[[tx+o,ty+12],[tx+o*1.7,ty-14-(i%2)*8]],line*.8)).join('');
 if(has('sprout'))top+=ln('sg',[[sx,sy+4],[sx+2,sy-19]],line*.9)+shape('s1',[[sx+2,sy-18],[sx-10,sy-32],[sx-21,sy-27],[sx-12,sy-16]],'#59b947',{w:line*.75,a:.8,off:3})+shape('s2',[[sx+2,sy-18],[sx+10,sy-35],[sx+24,sy-31],[sx+15,sy-18]],'#59b947',{w:line*.75,a:.8,off:3});
 if(has('horn'))for(const s of[-1,1]){const X=tx+s*24;top+=shape('hn'+s,[[X-s*11,ty+12],[X+s*10,ty+16],[X+s*(s<0?20:14),ty-(s<0?34:16)]],'#efe6d0',{a:1,off:3})}
 if(has('egg'))top+=shape('eg',[[sx-28,sy-3],[sx-14,sy-14],[sx+4,sy-13],[sx+24,sy-10],[sx+30,sy+2],[sx+10,sy+9],[sx-16,sy+8]],'#fff',{w:line*.8,a:1})+shape('ek',ell(sx,sy-8,10,8),'#ffb400',{w:line*.6,a:.6,off:2});
 if(has('antenna'))back+=[-1,1].map(s=>ln('an'+s,[[sx+s*8,sy+6],[sx+s*18,sy-32]],line*.7)+dot('ao'+s,sx+s*18,sy-34,6,'#e8452f')).join('');
 if(has('propeller'))top+=ln('pr',[[sx,sy+2],[sx,sy-18]],line*.8)+`<g class="prop">`+shape('p1',[[sx,sy-20],[sx+18,sy-28],[sx+32,sy-21],[sx+18,sy-15]],'#2f5bff',{w:line*.7,a:.8,off:2})+shape('p2',[[sx,sy-20],[sx-18,sy-26],[sx-32,sy-19],[sx-18,sy-13]],'#ffd21f',{w:line*.7,a:.8,off:2})+'</g>';
 if(has('halo'))top+=`<ellipse cx="${sx}" cy="${sy-24}" rx="26" ry="8" fill="none" stroke="${INK}" stroke-width="${line*2}"/><ellipse cx="${sx}" cy="${sy-24}" rx="26" ry="8" fill="none" stroke="#ffe24a" stroke-width="${line*.9}"/>`;
 if(has('flag'))top+=ln('fl',[[sx,sy+4],[sx+1,sy-40]],line*.8)+poly('fm',[[sx+1,sy-40],[sx+31,sy-32],[sx+1,sy-20]],'#e8452f');
 if(has('bone'))top+=shape('bx',[[sx-26,sy-14],[sx-34,sy-6],[sx-24,sy-1],[sx+22,sy-3],[sx+31,sy+2],[sx+36,sy-7],[sx+28,sy-12],[sx+31,sy-20],[sx+20,sy-18],[sx+16,sy-12],[sx-18,sy-10],[sx-22,sy-21],[sx-31,sy-18]],'#fff',{w:line*.8,a:.8});
 if(has('fries'))back+=[-20,-10,0,10,20].map((o,i)=>box('fr'+i,tx+o-4,ty-18-(i*7%13),9,40,'#ffd21f',{w:line*.7,off:3})).join('');
 if(has('butter'))top+=poly('bt',[[sx-18,sy-8],[sx+12,sy-14],[sx+20,sy],[sx-10,sy+7]],'#ffe24a',{w:line*.8})+shape('bu2',[[sx+6,sy+2],[sx+16,sy],[sx+15,sy+20],[sx+9,sy+22]],'#ffe24a',{w:line*.6,a:.6,off:0});
 if(has('flower'))top+=[0,1,2,3,4].map(i=>shape('fo'+i,ell(sx+Math.cos(i*1.257-1.57)*13,sy-9+Math.sin(i*1.257-1.57)*13,9),'#ff6fae',{w:line*.65,a:.6,off:2})).join('')+dot('fp',sx,sy-9,7,'#ffd21f');
 const mm=mem.slice(-3).map((id,i)=>`<g class="mm" data-m="${id}" transform="translate(${(memL?[28,8,30]:[28,234,250])[i]} ${(memL?[222,176,132]:[222,224,172])[i]}) scale(.44)"><rect x="-64" y="-64" width="128" height="128" fill="#fff" fill-opacity="0"/>${Props.draw(id,kit(sd+id,line*1.55,frame))}${rdy?'<circle cx="44" cy="-46" r="15" fill="#ffd21f" stroke="#17130f" stroke-width="7"/>':''}</g>`).join('');
 if(gulp)late+=`<ellipse cx="${ex}" cy="${mY0+4}" rx="19" ry="16" fill="${INK}"/><path d="M${ex-12} ${mY0+12}Q${ex} ${mY0+2} ${ex+12} ${mY0+12}Q${ex+8} ${mY0+18} ${ex} ${mY0+18}Q${ex-8} ${mY0+18} ${ex-12} ${mY0+12}Z" fill="#ff6b57"/>`;
 // 剛吃下去的東西，在肚子上鼓出形狀
 if(tum){const u=shape('tum',ell(gx,gy,30,21),col,{w:line*.9,a:1,off:0,inner:'<rect width="260" height="260" fill="#fff" opacity=".5"/>'})+`<g transform="translate(${gx} ${gy}) rotate(-6) scale(.31) translate(-60 -58)">${tum}</g>`+ln('tu1',[[gx-38,gy-13],[gx-46,gy-18]],line*.7)+ln('tu2',[[gx+38,gy-13],[gx+46,gy-18]],line*.7);if(species==='goblin')cover+=u;else late+=u}
 if(blk){const y=Math.min(mY0+13,bot-44);cover+=shape('blk',[[lx-12,y+8],[mx-24,y],[mx+22,y+5],[rx+12,y],[rx+18,bot-10],[rx+8,bot+8],[mx+18,bot+3],[mx-22,bot+9],[lx-10,bot+4],[lx-18,bot-12]],blk.g,{a:1.4,off:3})+`<g transform="translate(${mx} ${(y+bot)/2+4}) rotate(5) scale(${Math.min(.62,(bot-y)/118)}) translate(-60 -58)">${blk.s}</g>`}
 const gh=M('ghost')?`<g opacity=".62">${back+body}</g>`:back+body,out=gh+face0+late0+face+late+front+top+head+cover;
 return (SX===1&&SY===1?out:`<g transform="translate(130 238) scale(${SX} ${SY}) translate(-130 -238)">${out}</g>`)+mm;
}
// micro: [{id,d}]，d=長出來的那一天。體型與體色會慢慢偏移。
const history=(p,day)=>{const q=Math.max(0,Math.min(day/4,1));return{seed:p.seed,species:p.species,baby:p.rev==null||day<p.rev?1:0,mods:p.form2&&day>=(p.d2??14)?FORMS2[p.form2].m:p.form1&&day>=(p.d1??7)?[[p.form1,1]]:[],micro:p.micro.filter(m=>day>=m.d||m.inh).map(m=>m.id),mem:p.show?p.show.filter(m=>(p.mem||[]).includes(m)):p.mem||[],color:p.col,tint:p.col?0:(p.tint||0)*q,sx:1+((p.sx||1)-1)*q,sy:1+((p.sy||1)-1)*q}};
// avoid：最近出現過的零件（避免每隻都長一樣）
const roll=(seed,o={})=>{const s=String(seed),r=k=>hash(s+k),pick=(a,k)=>a[Math.floor(r(k)*a.length)],species=o.species||pick(Object.keys(SPECIES),'sp'),av=new Set(o.avoid||[]),used=new Set(),micro=[];
 const pool=Object.keys(MICRO).filter(k=>!MICRO[k].only||MICRO[k].only===species).sort((a,b)=>(av.has(a)-av.has(b))||(r(a)-(MICRO[a].only?.25:0))-(r(b)-(MICRO[b].only?.25:0)));
 [3,6,9,12].forEach((d,i)=>{if(r('g'+d)<.32&&!(i===3&&!micro.length))return;const id=pool.find(k=>!used.has(MICRO[k].p)&&!micro.some(m=>m.id===k));used.add(MICRO[id].p);micro.push({id,d})});
 return{seed:s,species,form1:o.form||pick(Object.keys(FORMS),'fm'),micro,tint:Math.round((r('ti')-.5)*90),sx:+(.86+r('sx')*.3).toFixed(2),sy:+(.84+r('sy')*.28).toFixed(2)}};
return{draw,history,roll,kit,hue,SPECIES,FORMS,FORMS2,MICRO,hash};
})();
if(typeof module!=='undefined')module.exports=PetArt;
