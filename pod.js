// 太空艙：直立時中心在 (0,0)，外殼約 156×244。同一張圖用在卡片和冷凍動畫
const Pod=(()=>{
const I='#17130f',k=PetArt.kit('pod',5,0),rr=(w,h,r)=>{const o=[];for(const[cx,cy,a]of[[w-r,-h+r,-90],[w-r,h-r,0],[-w+r,h-r,90],[-w+r,-h+r,180]])for(let i=0;i<=3;i++){const t=(a+i*30)*Math.PI/180;o.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}return o};
const win=rr(56,84,50),wd=k.curve(win,true);
// 外殼、管線、艙底
const back=()=>k.ln('h1',[[-70,-40],[-94,-30],[-94,50],[-70,62]],9)+k.ln('h1b',[[-70,-40],[-94,-30],[-94,50],[-70,62]],3,'#7fe3f5')+k.ln('h2',[[70,-40],[94,-30],[94,50],[70,62]],9)+k.ln('h2b',[[70,-40],[94,-30],[94,50],[70,62]],3,'#7fe3f5')
+k.shape('sh',rr(78,122,64),'#c5ccd9',{a:.6,off:6})+k.shape('cap',[[-52,-98],[-40,-116],[0,-124],[40,-116],[52,-98],[0,-104]],'#ff7a3d',{a:.5,off:3})
+`<path d="${wd}" fill="#22305e" stroke="${I}" stroke-width="5"/>`;
const panel=(cold=1,t='-196°C')=>k.box('pn',-40,92,80,22,'#1c2547',{off:0,w:4,a:.4})+`<text class="pt" x="-4" y="108" font-size="14" font-weight="900" text-anchor="middle" fill="${cold?'#7fe3f5':'#ffd21f'}">${t}</text><circle class="pl" cx="30" cy="103" r="4.5" fill="${cold?'#7fe3f5':'#ff5a47'}"/>`;
const slot=(p,z=.6)=>`<clipPath id="pw"><path d="${wd}"/></clipPath><g clip-path="url(#pw)"><g transform="scale(${z}) translate(-130 -152)">${p}</g></g>`;
const flake=(x,y,s,i)=>`<g transform="translate(${x} ${y}) scale(${s})" class="fl" style="--i:${i}">${[0,60,120].map(a=>`<path d="M-10 0H10M-7 -3L-10 0L-7 3M7 -3L10 0L7 3" transform="rotate(${a})" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</g>`;
// 霜：從艙口邊緣往內結
const frost=()=>`<g clip-path="url(#pw)" class="fr"><path d="${wd}" fill="#bfeeff" opacity=".3"/><path d="M-70 -100H70V-52C52 -66 44 -44 28 -58S4 -74 -10 -58S-40 -46 -70 -62Z" fill="#fff" opacity=".9"/><path d="M-70 100H70V44C54 60 46 38 26 56S2 70 -14 52S-46 44 -70 34Z" fill="#fff" opacity=".92"/><path d="M-70 -100V100H-48C-40 60 -54 40 -46 10S-54 -40 -46 -70L-50 -100Z" fill="#fff" opacity=".75"/><path d="M70 -100V100H50C42 64 54 44 47 6S55 -44 47 -74L50 -100Z" fill="#fff" opacity=".75"/>${flake(-26,-34,.8,0)+flake(30,-14,.6,1)+flake(24,-62,.5,2)+flake(-30,30,.55,3)}</g>`;
const glass=()=>`<g class="gl"><path d="${wd}" fill="#d8f6ff" opacity=".22"/><path d="M-36 -46C-32 -64 -22 -72 -10 -76" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".9"/><path d="${wd}" fill="none" stroke="${I}" stroke-width="5"/></g>`;
const card=svg=>back()+slot(svg)+frost()+glass()+panel();
const stars=(n,w,h)=>Array.from({length:n},(_,i)=>`<circle cx="${(i*73)%w}" cy="${(i*41)%h}" r="${1+i%3*.7}" fill="#fff" opacity="${.4+i%3*.25}"/>`).join('');
return{back,slot,frost,glass,panel,card,stars}})();
