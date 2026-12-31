'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),ctx=stage.getContext('2d');
let W=1080,H=1080,bg='#0a0a0b',els=[],sel=null,uid=1,zoom=.58,hist=[],future=[],guides=[],clipboard=null,editArmed=false;
const COLORS=['#0a0a0b','#ffffff','#f4f1ea','#1c1c1f','#3b3b40','#c8102e','#0a0f2e','#14532d','#f59e0b','#2563eb','#7c3aed','#ec4899','#84cc16','#06b6d4','#f97316','#fef3c7'];
const FONTS=['Inter','Poppins','Montserrat','Bebas Neue','Anton','Archivo Black','Oswald','Playfair Display','Merriweather','DM Sans','Space Grotesk','Roboto','Lato','Raleway','Rubik','Nunito','Work Sans','Dancing Script','Pacifico','Caveat','Georgia','Impact','Courier New','Verdana'];
const FORMATS=[['Instagram Post',1080,1080],['Instagram Portrait',1080,1350],['Instagram Story / Reel',1080,1920],['YouTube Thumbnail',1280,720],['YouTube Banner',2560,1440],['Facebook Post',1200,630],['X / Twitter Post',1600,900],['LinkedIn Post',1200,627],['Pinterest Pin',1000,1500],['A4 Poster',1240,1754],['Presentation 16:9',1920,1080],['Logo Square',1000,1000]];
const FDEF={brightness:100,contrast:100,saturate:100,grayscale:0,sepia:0,hue:0,blur:0};
const FILTERS=[['brightness','Brightness',0,200],['contrast','Contrast',0,200],['saturate','Saturation',0,250],['grayscale','B&W',0,100],['sepia','Sepia',0,100],['hue','Hue shift',0,360],['blur','Blur',0,20]];
function T(cat,name,w,h,bgc,elsArr){return{cat,name,w,h,bg:bgc,els:elsArr}}
const TEMPLATES=[
T('Instagram','Bold Free Tool',1080,1080,'#0a0a0b',[['badge','FREE TOOL',70,70,300,64,'#ffffff'],['heading','Stop paying\nfor design.',70,210,900,300,'#ffffff'],['text','Make posts, stories and thumbnails\nin your browser. ₹0. No watermark.',70,560,850,130,'#cccccc'],['rect','',70,760,180,12,'#ffffff'],['text','KARYON CANVAS',70,820,600,60,'#ffffff']]),
T('Instagram','Sale Announcement',1080,1080,'#c8102e',[['heading','50% OFF\nTODAY',70,120,900,320,'#ffffff'],['badge','LIMITED TIME',70,520,420,80,'#ffffff'],['text','Use code KARYON at checkout',70,700,850,80,'#ffffff']]),
T('Instagram','Quote Post',1080,1080,'#f4f1ea',[['emoji','❝',70,60,180,180,'#000000'],['heading','Design is\nintelligence\nmade visible.',90,300,900,420,'#0a0a0b'],['text','— Your Name',90,820,600,70,'#555555']]),
T('Instagram','New Drop Story',1080,1920,'#ffffff',[['heading','NEW\nDROP',80,240,900,360,'#0a0a0b'],['text','Swipe up to see it',80,700,800,80,'#444444'],['badge','TODAY ONLY',80,1500,360,80,'#0a0a0b']]),
T('Instagram','Reel Cover Free',1080,1920,'#0a0a0b',[['badge','₹0 REPLACEMENT',70,520,460,76,'#ffffff'],['heading','This paid\ntool is\nFREE now',70,650,920,520,'#ffffff'],['text','Watch till the end →',70,1300,800,80,'#cccccc']]),
T('Instagram','Reel Cover Tips',1080,1920,'#14532d',[['badge','5 TIPS',70,480,300,80,'#ffffff'],['heading','Grow faster\non Instagram',70,620,920,360,'#ffffff'],['text','Save this reel 📌',70,1150,800,80,'#d1fae5']]),
T('Instagram','Portrait Promo',1080,1350,'#0a0f2e',[['heading','Your product,\nfront & centre',70,100,920,300,'#ffffff'],['text','Add your photo below — remove its background with one click.',70,470,880,140,'#bfdbfe'],['badge','SHOP NOW',70,1120,340,80,'#ffffff']]),
T('Instagram','Minimal White',1080,1080,'#ffffff',[['text','LESS, BUT BETTER',90,90,700,60,'#888888'],['heading','Clean.\nSimple.\nYours.',90,300,850,480,'#0a0a0b']]),
T('YouTube','Thumbnail Shock',1280,720,'#ffffff',[['heading','I REPLACED\nCANVA FREE!',60,90,900,300,'#0a0a0b'],['badge','NO WATERMARK',60,500,420,84,'#c8102e'],['emoji','🔥',980,180,240,240,'#000000']]),
T('YouTube','Thumbnail Tutorial',1280,720,'#0a0a0b',[['badge','TUTORIAL',60,60,340,72,'#f59e0b'],['heading','Learn design\nin 10 minutes',60,190,950,300,'#ffffff'],['text','Beginner friendly →',60,560,700,70,'#cccccc']]),
T('YouTube','Thumbnail Versus',1280,720,'#1c1c1f',[['heading','PAID',80,200,420,180,'#ffffff'],['emoji','⚔️',520,220,220,220,'#000000'],['heading','FREE',800,200,420,180,'#84cc16'],['text','Which one wins?',80,520,900,80,'#cccccc']]),
T('YouTube','Channel Banner',2560,1440,'#0a0a0b',[['heading','KARYON AI LABS',480,520,1600,220,'#ffffff'],['text','Free tools · No paid bills · New video every day',480,800,1600,90,'#cccccc']]),
T('Business','LinkedIn Announcement',1200,627,'#ffffff',[['badge','ANNOUNCEMENT',60,60,400,64,'#0a0f2e'],['heading','We just launched\nsomething new',60,170,1000,240,'#0a0a0b'],['text','Read the full story →',60,480,700,60,'#555555']]),
T('Business','Facebook Event',1200,630,'#7c3aed',[['heading','Live Workshop\nThis Saturday',60,80,1000,260,'#ffffff'],['badge','FREE ENTRY',60,430,360,76,'#ffffff']]),
T('Business','Presentation Title',1920,1080,'#0a0a0b',[['text','QUARTERLY REVIEW',140,180,900,70,'#888888'],['heading','Results that\nspeak for\nthemselves',140,300,1400,520,'#ffffff'],['rect','',140,900,220,14,'#ffffff']]),
T('Business','Price List',1080,1350,'#f4f1ea',[['heading','Price List',80,80,800,150,'#0a0a0b'],['text','Basic — ₹499\nPro — ₹999\nPremium — ₹1,999',80,320,850,320,'#333333'],['badge','BOOK NOW',80,1050,360,80,'#0a0a0b']]),
T('Business','Job Hiring',1080,1080,'#2563eb',[['badge','WE ARE HIRING',70,80,440,76,'#ffffff'],['heading','Join our\nteam',70,230,850,340,'#ffffff'],['text','Send your resume today',70,700,800,80,'#dbeafe']]),
T('Poster','A4 Event Poster',1240,1754,'#0a0a0b',[['badge','LIVE EVENT',90,110,380,80,'#f59e0b'],['heading','Music\nNight',90,280,1000,420,'#ffffff'],['text','Saturday · 7 PM\nCity Hall Grounds',90,850,900,180,'#cccccc'],['badge','TICKETS ₹299',90,1400,440,90,'#ffffff']]),
T('Poster','Workshop Poster',1240,1754,'#ffffff',[['heading','Free\nWorkshop',90,120,1000,380,'#0a0a0b'],['text','Learn design, video & AI tools\nwith live practice.',90,600,950,180,'#444444'],['badge','REGISTER FREE',90,1400,480,90,'#c8102e']]),
T('Poster','Pinterest Recipe',1000,1500,'#fef3c7',[['heading','5-Minute\nBreakfast',70,90,850,300,'#0a0a0b'],['text','Healthy · Easy · Tasty\nSave this pin 📌',70,500,820,170,'#555555'],['badge','FULL RECIPE →',70,1200,440,84,'#0a0a0b']]),
T('Gaming','Esports Match',1080,1080,'#0a0a0b',[['badge','MATCH DAY',70,70,380,76,'#c8102e'],['heading','NEWGEN\nvs ALL',70,240,920,360,'#ffffff'],['text','Tonight 8 PM · Live on YouTube & Kick',70,760,920,90,'#cccccc']]),
T('Gaming','Stream Starting',1920,1080,'#050506',[['heading','STREAM\nSTARTING SOON',240,300,1450,400,'#ffffff'],['badge','LIVE',240,780,260,84,'#c8102e']]),
T('Gaming','Winner Post',1080,1080,'#14532d',[['emoji','🏆',390,90,300,300,'#000000'],['heading','CHAMPIONS!',90,460,900,190,'#ffffff'],['text','GG WP — see you next tournament',90,720,900,80,'#d1fae5']]),
T('Blank','Blank Square',1080,1080,'#ffffff',[]),
T('Blank','Blank Story',1080,1920,'#ffffff',[]),
T('Blank','Blank Wide',1920,1080,'#ffffff',[]),
];
function mk(type,text,x,y,w,h,color){return{id:uid++,type,text:text||'',x,y,w,h,color:color||'#ffffff',font:'Inter',size:type==='heading'?110:type==='emoji'?180:44,bold:type==='heading'||type==='badge',align:'left',opacity:1,rot:0,src:null,spacing:0,lineH:1.12,shadow:0,outline:0,outlineColor:'#000000',curve:0,radius:0,flip:false,cropZoom:1,filters:{...FDEF}}}
function snapshot(){hist.push(JSON.stringify({W,H,bg,els:els.map(strip)}));if(hist.length>80)hist.shift();future=[]}
function strip(e){const{_img,...r}=e;return r}
const TYPES=['heading','text','rect','circle','triangle','star','line','badge','emoji','image'];
const num=(v,d,lo,hi)=>{v=Number(v);return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
function restore(s,undoable){const d=JSON.parse(s); /* throws before any state changes on corrupt saves */
 if(!d||typeof d!=='object'||!Array.isArray(d.els))throw new Error('bad design');
 const nW=num(d.W,1080,50,10000),nH=num(d.H,1080,50,10000),nBg=typeof d.bg==='string'?d.bg:'#0a0a0b';
 let nextId=1;const seen=new Set();
 const nEls=d.els.map(raw=>{const e=(raw&&typeof raw==='object')?raw:{};
  const base=mk(TYPES.includes(e.type)?e.type:'text');
  const el={...base,...e,type:base.type,text:typeof e.text==='string'?e.text:'',
   x:num(e.x,0,-10000,10000),y:num(e.y,0,-10000,10000),w:num(e.w,base.w,1,10000),h:num(e.h,base.h,1,10000),
   size:num(e.size,base.size,1,1000),opacity:num(e.opacity,1,0,1),rot:num(e.rot,0,-360,360),
   color:typeof e.color==='string'?e.color:'#ffffff',src:typeof e.src==='string'?e.src:null,
   filters:{...FDEF,...(e.filters&&typeof e.filters==='object'?e.filters:{})}};
  el.id=(Number.isFinite(e.id)&&e.id>0&&!seen.has(e.id))?e.id:nextId;seen.add(el.id);nextId=Math.max(nextId,el.id+1);
  delete el._img;return el});
 if(undoable)snapshot(); /* loading a saved design must itself be undoable */
 W=nW;H=nH;bg=nBg;els=nEls;sel=null;uid=nextId;els.forEach(loadImg);sync();draw();return true}
function loadImg(e){if(e.type==='image'&&e.src&&!e._img){e._img=new Image();e._img.crossOrigin='anonymous';e._img.onload=draw;e._img.src=e.src}}
function applyTpl(t){snapshot();W=t.w;H=t.h;bg=t.bg;els=t.els.map(a=>mk(...a));sel=null;sync();draw()}
function fit(){stage.width=W;stage.height=H;stage.style.width=(W*zoom)+'px';stage.style.height=(H*zoom)+'px';$('sizeLabel').textContent=W+' × '+H+' px'}
function wrap(c,text,maxW){const out=[];text.split('\n').forEach(p=>{let line='';p.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(c.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});return out}
function filterStr(e){const f=e.filters||FDEF;return`brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) grayscale(${f.grayscale}%) sepia(${f.sepia}%) hue-rotate(${f.hue}deg) blur(${f.blur}px)`}
function round(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function lum(hex){if(!hex||hex[0]!=='#')return 0;const n=parseInt(hex.slice(1),16);return(.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))/255}
function drawText(c,e){
 c.font=(e.bold?'800 ':'400 ')+e.size+'px "'+e.font+'", Arial, sans-serif';
 try{c.letterSpacing=(e.spacing||0)+'px'}catch(_){}
 if(e.shadow){c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=e.shadow;c.shadowOffsetY=e.shadow/3}
 const lines=wrap(c,e.text,e.w),lh=e.size*(e.lineH||1.12);
 lines.forEach((l,li)=>{
  if(e.curve){ // curved text along an arc
   const bend=e.curve/100,R=Math.max(220,e.w/(Math.abs(bend)*1.6+0.001));
   const total=c.measureText(l).width;let a=-total/(2*R);
   [...l].forEach(ch=>{const cw=c.measureText(ch).width,ang=a+cw/(2*R);
    c.save();c.translate(e.w/2+Math.sin(ang)*R,li*lh+e.size/2+(bend>0?1:-1)*(R-Math.cos(ang)*R));c.rotate(bend>0?ang:-ang);
    c.textAlign='center';c.textBaseline='middle';
    if(e.outline){c.lineWidth=e.outline;c.strokeStyle=e.outlineColor;c.strokeText(ch,0,0)}
    c.fillText(ch,0,0);c.restore();a+=cw/R});
  }else{
   c.textBaseline='top';c.textAlign=e.align;
   const x=e.align==='center'?e.w/2:e.align==='right'?e.w:0;
   if(e.outline){c.lineWidth=e.outline;c.strokeStyle=e.outlineColor;c.lineJoin='round';c.strokeText(l,x,li*lh)}
   c.fillText(l,x,li*lh);
  }});
 try{c.letterSpacing='0px'}catch(_){}
}
function drawEl(c,e){
 c.save();c.globalAlpha=e.opacity;c.translate(e.x+e.w/2,e.y+e.h/2);c.rotate(e.rot*Math.PI/180);if(e.flip)c.scale(-1,1);c.translate(-e.w/2,-e.h/2);
 if(e.shadow&&(e.type==='image'||e.type==='rect'||e.type==='circle')){c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=e.shadow;c.shadowOffsetY=e.shadow/3}
 if(e.type==='rect'||e.type==='badge'){c.fillStyle=e.color;round(c,0,0,e.w,e.h,e.type==='badge'?e.h/2:Math.max(14,e.radius*e.w/100));c.fill();
  if(e.type==='badge'){c.fillStyle=lum(e.color)>.6?'#000':'#fff';c.font='800 '+Math.min(40,e.h*.48)+'px Inter, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(e.text,e.w/2,e.h/2+2)}}
 else if(e.type==='circle'){c.fillStyle=e.color;c.beginPath();c.ellipse(e.w/2,e.h/2,e.w/2,e.h/2,0,0,7);c.fill()}
 else if(e.type==='triangle'){c.fillStyle=e.color;c.beginPath();c.moveTo(e.w/2,0);c.lineTo(e.w,e.h);c.lineTo(0,e.h);c.closePath();c.fill()}
 else if(e.type==='star'){c.fillStyle=e.color;c.beginPath();for(let i=0;i<10;i++){const r=i%2?e.w*.22:e.w*.5,a=-Math.PI/2+i*Math.PI/5,x=e.w/2+Math.cos(a)*r,y=e.h/2+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fill()}
 else if(e.type==='line'){c.fillStyle=e.color;c.fillRect(0,e.h/2-4,e.w,8)}
 else if(e.type==='image'){if(e._img&&e._img.complete&&e._img.naturalWidth){
   c.save();round(c,0,0,e.w,e.h,e.radius/100*Math.min(e.w,e.h));c.clip();c.filter=filterStr(e);
   const iw=e._img.naturalWidth,ih=e._img.naturalHeight,z=e.cropZoom||1;
   const sw=iw/z,sh=ih/z,sx=(iw-sw)/2,sy=(ih-sh)/2;
   c.drawImage(e._img,sx,sy,sw,sh,0,0,e.w,e.h);c.restore();
  }else{c.fillStyle='#ddd';c.fillRect(0,0,e.w,e.h)}}
 else{c.fillStyle=e.color;drawText(c,e)}
 c.restore();
}
function draw(){fit();ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);els.forEach(e=>drawEl(ctx,e));
 ctx.save();ctx.strokeStyle='#ff2d78';ctx.lineWidth=2/zoom;ctx.setLineDash([8/zoom,6/zoom]);
 guides.forEach(g=>{ctx.beginPath();if(g.x!==undefined){ctx.moveTo(g.x,0);ctx.lineTo(g.x,H)}else{ctx.moveTo(0,g.y);ctx.lineTo(W,g.y)}ctx.stroke()});ctx.restore();
 if(sel){ctx.save();ctx.strokeStyle='#fff';ctx.lineWidth=3/zoom;ctx.setLineDash([10/zoom,7/zoom]);
  ctx.translate(sel.x+sel.w/2,sel.y+sel.h/2);ctx.rotate(sel.rot*Math.PI/180);
  ctx.strokeRect(-sel.w/2,-sel.h/2,sel.w,sel.h);ctx.setLineDash([]);ctx.fillStyle='#fff';
  ctx.fillRect(sel.w/2-14/zoom,sel.h/2-14/zoom,28/zoom,28/zoom);ctx.restore()}
 renderLayers();syncProps()}
function renderLayers(){$('layers').innerHTML=[...els].reverse().map(e=>
 `<div class="layer ${e===sel?'sel':''}" data-id="${e.id}"><span>${icon(e)} ${esc(label(e))}</span><span><button data-up="${e.id}">↑</button><button data-down="${e.id}">↓</button></span></div>`).join('')||'<p class="muted">No elements yet.</p>';
 document.querySelectorAll('.layer').forEach(n=>n.onclick=ev=>{const id=+n.dataset.id;const i=els.findIndex(e=>e.id===id);
  if(ev.target.dataset.up&&i<els.length-1){snapshot();[els[i],els[i+1]]=[els[i+1],els[i]]}
  else if(ev.target.dataset.down&&i>0){snapshot();[els[i],els[i-1]]=[els[i-1],els[i]]}
  else sel=els[i];draw()})}
const icon=e=>({heading:'T',text:'t',rect:'▭',circle:'●',triangle:'▲',star:'★',line:'—',badge:'⬣',emoji:'★',image:'🖼'}[e.type]||'•');
const label=e=>e.text?e.text.split('\n')[0]:e.type;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function setVal(id,v){const n=$(id);if(n&&document.activeElement!==n)n.value=v}
function syncProps(){const e=sel;$('noSel').hidden=!!e;$('props').hidden=!e;if(!e)return;
 setVal('pText',e.text);setVal('pFont',e.font);setVal('pSize',e.size);setVal('pColor',e.color);
 setVal('pOpacity',e.opacity*100);setVal('pRotate',e.rot);$('pAlign').textContent='Align: '+e.align;
 setVal('pSpacing',e.spacing||0);setVal('pLineH',(e.lineH||1.12)*100);
 setVal('pShadow',e.shadow||0);setVal('pOutline',e.outline||0);setVal('pOutlineColor',e.outlineColor||'#000000');
 setVal('pCurve',e.curve||0);setVal('pRadius',e.radius||0);setVal('pCropZoom',(e.cropZoom||1)*100);
 FILTERS.forEach(([k])=>{const n=$('f_'+k);if(n&&document.activeElement!==n)n.value=(e.filters||FDEF)[k]})}
function sync(){$('bgCustom').value=bg}
function status(msg){const s=$('status');if(!msg){s.hidden=true;return}s.hidden=false;s.textContent=msg}
function add(type,text){snapshot();const c=lum(bg)>.6?'#0a0a0b':'#ffffff';
 const e=type==='heading'?mk(type,'Your heading',90,120,Math.min(W-180,900),220,c)
 :type==='text'?mk(type,'Write something useful here',90,380,Math.min(W-180,850),110,c)
 :type==='rect'?mk(type,'',90,520,420,260,c):type==='circle'?mk(type,'',90,520,300,300,c)
 :type==='triangle'?mk(type,'',90,520,320,300,c):type==='star'?mk(type,'',90,520,300,300,'#f59e0b')
 :type==='line'?mk(type,'',90,560,520,30,c):type==='badge'?mk(type,'NEW',90,90,260,70,c)
 :mk('emoji',text,W/2-110,H/2-110,220,220,'#000000');
 els.push(e);sel=e;draw()}
/* pointer + snapping */
let drag=null;
function pos(ev){const r=stage.getBoundingClientRect();return{x:(ev.clientX-r.left)/zoom,y:(ev.clientY-r.top)/zoom}}
function snap(e){guides=[];const tol=14/zoom;
 const xs=[0,W/2,W],ys=[0,H/2,H];
 els.forEach(o=>{if(o!==e){xs.push(o.x,o.x+o.w/2,o.x+o.w);ys.push(o.y,o.y+o.h/2,o.y+o.h)}});
 [[e.x,'x',0],[e.x+e.w/2,'x',e.w/2],[e.x+e.w,'x',e.w]].forEach(([v,ax,off])=>{const t=xs.find(t=>Math.abs(t-v)<tol);if(t!==undefined){e.x=t-off;guides.push({x:t})}});
 [[e.y,'y',0],[e.y+e.h/2,'y',e.h/2],[e.y+e.h,'y',e.h]].forEach(([v,ax,off])=>{const t=ys.find(t=>Math.abs(t-v)<tol);if(t!==undefined){e.y=t-off;guides.push({y:t})}})}
function localPt(e,p){const dx=p.x-(e.x+e.w/2),dy=p.y-(e.y+e.h/2),a=-e.rot*Math.PI/180;
 return{x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a)}}
stage.addEventListener('pointerdown',ev=>{const p=pos(ev);
 if(sel){const lp=localPt(sel,p);
  if(Math.abs(lp.x-sel.w/2)<36/zoom&&Math.abs(lp.y-sel.h/2)<36/zoom){drag={mode:'resize',e:sel,snapped:false};return}}
 const hit=[...els].reverse().find(e=>{const lp=localPt(e,p);return Math.abs(lp.x)<=e.w/2&&Math.abs(lp.y)<=e.h/2});
 sel=hit||null;if(hit)drag={mode:'move',e:hit,dx:p.x-hit.x,dy:p.y-hit.y,snapped:false};draw()});
stage.addEventListener('pointermove',ev=>{if(!drag)return;const p=pos(ev),e=drag.e;
 /* snapshot lazily on first real change: a selection click must not eat history or clear redo */
 if(drag.mode==='move'){const nx=p.x-drag.dx,ny=p.y-drag.dy;
  if(!drag.snapped&&(nx!==e.x||ny!==e.y)){snapshot();drag.snapped=true}
  e.x=nx;e.y=ny;snap(e)}
 else{const lp=localPt(e,p),nw=Math.max(30,lp.x+e.w/2),nh=Math.max(24,lp.y+e.h/2);
  if(!drag.snapped&&(nw!==e.w||nh!==e.h)){snapshot();drag.snapped=true}
  e.w=nw;e.h=nh;if(e.type==='emoji')e.size=e.w*.85}
 draw()});
addEventListener('pointerup',()=>{drag=null;guides=[];draw()});
stage.addEventListener('dblclick',()=>{if(sel&&(sel.type==='text'||sel.type==='heading'||sel.type==='badge')){const t=prompt('Edit text',sel.text);if(t!==null){snapshot();sel.text=t;draw()}}});
stage.addEventListener('dragover',e=>e.preventDefault());
stage.addEventListener('drop',e=>{e.preventDefault();const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(f)addImageFile(f)});
/* templates UI */
function renderTemplates(q=''){let html='',lastCat='';
 TEMPLATES.forEach((t,i)=>{if(q&&!(t.name+' '+t.cat).toLowerCase().includes(q))return;
  if(t.cat!==lastCat){html+=`<div class="tplCat">${t.cat}</div>`;lastCat=t.cat}
  html+=`<button class="tpl" data-i="${i}">${t.name}<small>${t.w} × ${t.h}</small></button>`});
 $('templates').innerHTML=html||'<p class="muted small">No template matches.</p>';
 $('tplCount').textContent='('+TEMPLATES.length+')';
 document.querySelectorAll('.tpl').forEach(b=>b.onclick=()=>applyTpl(TEMPLATES[+b.dataset.i]))}
renderTemplates();$('tplSearch').oninput=e=>renderTemplates(e.target.value.toLowerCase());
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>add(b.dataset.add));
$('stickers').innerHTML=['🔥','⭐','❤️','👍','🎉','💡','🚀','✅','⚡','🎯','👀','💯','📌','🎁','🏆','😂','🙏','💪','🎮','📸'].map(s=>`<button data-s="${s}">${s}</button>`).join('');
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>add('emoji',b.dataset.s));
$('bgColors').innerHTML=COLORS.map(c=>`<button data-c="${c}" style="background:${c}" title="${c}"></button>`).join('');
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{snapshot();bg=b.dataset.c;sync();draw()});
$('bgCustom').oninput=e=>{armSnapshot();bg=e.target.value;draw()};
/* fonts + filters UI */
$('pFont').innerHTML=FONTS.map(f=>`<option value="${f}" style="font-family:'${f}'">${f}</option>`).join('');
$('filters').innerHTML=FILTERS.map(([k,label,min,max])=>`<label>${label}<input id="f_${k}" type="range" min="${min}" max="${max}" value="${FDEF[k]}"></label>`).join('');
FILTERS.forEach(([k])=>$('f_'+k).addEventListener('input',e=>{if(sel){armSnapshot();sel.filters=sel.filters||{...FDEF};sel.filters[k]=+e.target.value;draw()}}));
$('filterReset').onclick=()=>{if(sel){snapshot();sel.filters={...FDEF};draw()}};
let presetI=0;const PRESETS=[['Vivid',{brightness:105,contrast:115,saturate:160,grayscale:0,sepia:0,hue:0,blur:0}],['Mono',{brightness:100,contrast:120,saturate:0,grayscale:100,sepia:0,hue:0,blur:0}],['Warm',{brightness:105,contrast:105,saturate:130,grayscale:0,sepia:35,hue:0,blur:0}],['Cool',{brightness:100,contrast:110,saturate:110,grayscale:0,sepia:0,hue:15,blur:0}],['Vintage',{brightness:95,contrast:90,saturate:70,grayscale:0,sepia:55,hue:0,blur:0}]];
$('filterPreset').onclick=()=>{if(!sel)return;snapshot();const[name,f]=PRESETS[presetI++%PRESETS.length];sel.filters={...f};$('filterPreset').textContent='Preset: '+PRESETS[presetI%PRESETS.length][0];status('Filter preset applied: '+name);draw()};
/* image upload / paste */
function addImageSrc(src){const im=new Image();im.onload=()=>{snapshot();const s=Math.min((W*.8)/im.width,(H*.6)/im.height,1);
 const el=mk('image','',W*.1,H*.2,Math.max(60,im.width*s),Math.max(60,im.height*s),'#ffffff');el.src=src;el._img=im;els.push(el);sel=el;draw()};im.src=src}
function addImageFile(f){const r=new FileReader();r.onload=()=>addImageSrc(r.result);r.readAsDataURL(f)}
$('upload').onchange=e=>{if(e.target.files[0])addImageFile(e.target.files[0]);e.target.value=''};
/* background remover: AI in-browser, chroma fallback */
async function chromaRemove(e){ // fallback: make corner colour transparent
 const im=e._img,c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
 const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;
 const corners=[[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]].map(([cx,cy])=>{const i=(cy*c.width+cx)*4;return[p[i],p[i+1],p[i+2]]});
 const avg=[0,1,2].map(k=>corners.reduce((s,v)=>s+v[k],0)/4);
 for(let i=0;i<p.length;i+=4){const dist=Math.hypot(p[i]-avg[0],p[i+1]-avg[1],p[i+2]-avg[2]);
  const f=dist<42?0:dist<95?(dist-42)/53:1;p[i+3]=Math.round(p[i+3]*f)} /* keep original transparency */
 x.putImageData(d,0,0);return c.toDataURL('image/png')}
$('bgRemove').onclick=async()=>{const e=sel;
 if(!e||e.type!=='image'||!e.src){status('Select an uploaded image first, then tap Remove background.');return}
 snapshot();status('✂ Removing background… first time downloads the AI model (~30–80 MB, then cached). Photo stays on your device.');
 try{
  const mod=await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm');
  const removeBackground=mod.removeBackground||mod.default;
  const blob=await(await fetch(e.src)).blob();
  const out=await removeBackground(blob,{progress:(key,cur,total)=>{if(total)status('✂ AI model: '+key+' '+Math.round(cur/total*100)+'%')}});
  const url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(out)});
  e.src=url;e._img=null;loadImg(e);status('✅ Background removed with AI (in-browser).');draw();
 }catch(err){console.warn('AI bg removal failed, using colour-key fallback',err);
  try{e.src=await chromaRemove(e);e._img=null;loadImg(e);
   status('⚠ AI model could not load (offline/CDN), so colour-key fallback removed the plain background. Works best on solid backgrounds.');draw();
  }catch(e2){status('Background removal failed for this image. Try a JPG/PNG photo.')}}
};
/* props: one undo snapshot per edit burst (armed on focus, taken on first input) */
function armSnapshot(){if(editArmed){snapshot();editArmed=false}}
['pText','pFont','pSize','pColor','pOpacity','pRotate','pSpacing','pLineH','pShadow','pOutline','pOutlineColor','pCurve','pRadius','pCropZoom','bgCustom']
 .forEach(id=>{const n=$(id);if(n)n.addEventListener('focus',()=>editArmed=true)});
FILTERS.forEach(([k])=>{const n=$('f_'+k);if(n)n.addEventListener('focus',()=>editArmed=true)});
const prop=(id,fn)=>$(id).addEventListener('input',e=>{if(sel){armSnapshot();fn(sel,e.target);draw()}});
prop('pText',(e,t)=>e.text=t.value);prop('pFont',(e,t)=>e.font=t.value);
prop('pSize',(e,t)=>{const v=+t.value;if(t.value!==''&&Number.isFinite(v))e.size=Math.min(500,Math.max(8,v))});prop('pColor',(e,t)=>e.color=t.value);
prop('pOpacity',(e,t)=>e.opacity=t.value/100);prop('pRotate',(e,t)=>e.rot=+t.value);
prop('pSpacing',(e,t)=>e.spacing=+t.value);prop('pLineH',(e,t)=>e.lineH=t.value/100);
prop('pShadow',(e,t)=>e.shadow=+t.value);prop('pOutline',(e,t)=>e.outline=+t.value);
prop('pOutlineColor',(e,t)=>e.outlineColor=t.value);prop('pCurve',(e,t)=>e.curve=+t.value);
prop('pRadius',(e,t)=>e.radius=+t.value);prop('pCropZoom',(e,t)=>e.cropZoom=t.value/100);
$('pBold').onclick=()=>{if(sel){snapshot();sel.bold=!sel.bold;draw()}};
$('pAlign').onclick=()=>{if(sel){snapshot();sel.align={left:'center',center:'right',right:'left'}[sel.align];draw()}};
$('flipH').onclick=()=>{if(sel){snapshot();sel.flip=!sel.flip;draw()}};
$('cropBtn').onclick=()=>{if(!sel)return;const on=(sel.cropZoom||1)>1;snapshot();sel.cropZoom=on?1:1.6;
 $('cropBtn').textContent='Crop: '+(on?'off':'on');status(on?'Crop off.':'Crop on — use Crop zoom slider to zoom into the photo.');draw()};
document.querySelectorAll('[data-align]').forEach(b=>b.onclick=()=>{if(!sel)return;snapshot();const a=b.dataset.align;
 if(a==='left')sel.x=40;if(a==='right')sel.x=W-sel.w-40;if(a==='center')sel.x=(W-sel.w)/2;if(a==='middle')sel.y=(H-sel.h)/2;draw()});
$('del').onclick=()=>{if(sel){snapshot();els=els.filter(e=>e!==sel);sel=null;draw()}};
function duplicate(){if(sel){snapshot();const c={...strip(sel),id:uid++,x:sel.x+36,y:sel.y+36,filters:{...(sel.filters||FDEF)}};loadImg(c);els.push(c);sel=c;draw()}}
$('dup').onclick=duplicate;
function copySel(){if(sel){clipboard=JSON.stringify(strip(sel));status('Copied ✓ Ctrl+V to paste')}}
function pasteClip(){if(!clipboard)return;snapshot();const c={...mk('text'),...JSON.parse(clipboard),id:uid++};c.x+=36;c.y+=36;loadImg(c);els.push(c);sel=c;draw()}
$('copyBtn').onclick=copySel;$('pasteBtn').onclick=pasteClip;
$('undo').onclick=()=>{if(hist.length){future.push(JSON.stringify({W,H,bg,els:els.map(strip)}));restore(hist.pop())}};
$('redo').onclick=()=>{if(future.length){hist.push(JSON.stringify({W,H,bg,els:els.map(strip)}));restore(future.pop())}};
addEventListener('keydown',e=>{const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?$('redo').click():$('undo').click();return}
 if(typing)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='c')copySel();
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='v'){/* image paste handled below; element paste if no image */setTimeout(()=>{if(!window._pastedImg)pasteClip();window._pastedImg=false},60)}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'){e.preventDefault();duplicate()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('save').click()}
 if((e.key==='Delete'||e.key==='Backspace')&&sel)$('del').click();
 if(sel&&e.key.startsWith('Arrow')){e.preventDefault();const s=e.shiftKey?20:4;
  if(e.key==='ArrowLeft')sel.x-=s;if(e.key==='ArrowRight')sel.x+=s;if(e.key==='ArrowUp')sel.y-=s;if(e.key==='ArrowDown')sel.y+=s;draw()}});
addEventListener('paste',e=>{const f=[...(e.clipboardData||{}).files||[]].find(f=>f.type.startsWith('image/'));
 if(f){window._pastedImg=true;addImageFile(f)}});
$('zoom').oninput=e=>{zoom=e.target.value/100;draw()};
$('save').onclick=()=>{try{localStorage.setItem('karyon-canvas',JSON.stringify({W,H,bg,els:els.map(strip)}));status('Saved in this browser ✓')}catch(_){status('Save failed — design too large for browser storage (big photos). Export instead.')}};
$('load').onclick=()=>{const s=localStorage.getItem('karyon-canvas');if(!s){status('No saved design yet.');return}
 try{restore(s,true);status('Loaded saved design ✓ (Undo brings back the previous one)')}
 catch(_){status('Saved design is corrupt and could not be loaded — your current design is untouched.')}};
$('shortcutsBtn').onclick=()=>$('keysDialog').showModal();
/* magic resize */
$('resizeFmt').innerHTML=FORMATS.map((f,i)=>`<option value="${i}">${f[0]} ${f[1]}×${f[2]}</option>`).join('');
$('magicResize').onclick=()=>{const[name,nw,nh]=FORMATS[+$('resizeFmt').value];snapshot();
 const sx=nw/W,sy=nh/H,s=Math.min(sx,sy);
 els.forEach(e=>{e.x=e.x*sx;e.y=e.y*sy;e.w*=s;e.h*=s;e.size=Math.max(10,e.size*s);
  e.x=Math.min(Math.max(0,e.x),Math.max(0,nw-e.w));e.y=Math.min(Math.max(0,e.y),Math.max(0,nh-e.h))});
 W=nw;H=nh;status('Magic Resize done → '+name+' '+nw+'×'+nh);draw()};
/* export png/jpg/pdf/svg */
function renderCanvas(){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle=bg;x.fillRect(0,0,W,H);els.forEach(e=>drawEl(x,e));return c}
function download(href,name){const a=document.createElement('a');a.download=name;a.href=href;a.click()}
function exportPDF(){const jpg=renderCanvas().toDataURL('image/jpeg',.92);
 const bin=atob(jpg.split(',')[1]),bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 const pw=(W*72/150).toFixed(2),ph=(H*72/150).toFixed(2);
 const objs=[];
 objs[1]=`<< /Type /Catalog /Pages 2 0 R >>`;
 objs[2]=`<< /Type /Pages /Kids [3 0 R] /Count 1 >>`;
 objs[3]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`;
 const content=`q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
 objs[5]=`<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
 let pdf='%PDF-1.4\n',offsets=[];
 const enc=new TextEncoder();let parts=[];
 const push=s=>parts.push(typeof s==='string'?enc.encode(s):s);
 push(pdf);
 [1,2,3].forEach(n=>{offsets[n]=parts.reduce((s,p)=>s+p.length,0);push(`${n} 0 obj\n${objs[n]}\nendobj\n`)});
 offsets[4]=parts.reduce((s,p)=>s+p.length,0);
 push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
 push(bytes);push('\nendstream\nendobj\n');
 offsets[5]=parts.reduce((s,p)=>s+p.length,0);push(`5 0 obj\n${objs[5]}\nendobj\n`);
 const xref=parts.reduce((s,p)=>s+p.length,0);
 let tail=`xref\n0 6\n0000000000 65535 f \n`;
 for(let n=1;n<=5;n++)tail+=String(offsets[n]).padStart(10,'0')+' 00000 n \n';
 tail+=`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
 push(tail);
 const blob=new Blob(parts,{type:'application/pdf'});download(URL.createObjectURL(blob),'karyon-canvas.pdf')}
function exportSVG(){const x=esc;
 const body=els.map((e,i)=>{const tr=`transform="translate(${e.x+e.w/2} ${e.y+e.h/2}) rotate(${e.rot})${e.flip?' scale(-1 1)':''} translate(${-e.w/2} ${-e.h/2})" opacity="${e.opacity}"`;
  if(e.type==='rect'||e.type==='badge'){const rx=Math.min(e.type==='badge'?e.h/2:Math.max(14,(e.radius||0)*e.w/100),e.w/2,e.h/2);
   return`<g ${tr}><rect width="${e.w}" height="${e.h}" rx="${rx}" fill="${x(e.color)}"/>${e.type==='badge'?`<text x="${e.w/2}" y="${e.h/2}" font-family="Inter,Arial" font-weight="800" font-size="${Math.min(40,e.h*.48)}" fill="${lum(e.color)>.6?'#000':'#fff'}" text-anchor="middle" dominant-baseline="middle">${x(e.text)}</text>`:''}</g>`}
  if(e.type==='circle')return`<ellipse ${tr} cx="${e.w/2}" cy="${e.h/2}" rx="${e.w/2}" ry="${e.h/2}" fill="${x(e.color)}"/>`;
  if(e.type==='triangle')return`<polygon ${tr} points="${e.w/2},0 ${e.w},${e.h} 0,${e.h}" fill="${x(e.color)}"/>`;
  if(e.type==='star'){const pts=Array.from({length:10},(_,j)=>{const r=j%2?e.w*.22:e.w*.5,a=-Math.PI/2+j*Math.PI/5;return(e.w/2+Math.cos(a)*r)+','+(e.h/2+Math.sin(a)*r)}).join(' ');return`<polygon ${tr} points="${pts}" fill="${x(e.color)}"/>`}
  if(e.type==='line')return`<rect ${tr} y="${e.h/2-4}" width="${e.w}" height="8" fill="${x(e.color)}"/>`;
  if(e.type==='image'&&e.src){let href=e.src; /* relative asset paths die once the SVG is downloaded: make absolute */
   if(!/^(data:|https?:|blob:)/.test(href)){try{href=new URL(href,location.href).href}catch(_){}}
   const z=e.cropZoom||1,rx=(e.radius||0)/100*Math.min(e.w,e.h);
   return`<g ${tr}><clipPath id="clip${i}"><rect width="${e.w}" height="${e.h}" rx="${rx}"/></clipPath>`+
    `<image href="${x(href)}" x="${-(e.w*z-e.w)/2}" y="${-(e.h*z-e.h)/2}" width="${e.w*z}" height="${e.h*z}" preserveAspectRatio="none" clip-path="url(#clip${i})" style="filter:${x(filterStr(e))}"/></g>`}
  ctx.font=(e.bold?'800 ':'400 ')+e.size+'px "'+e.font+'", Arial, sans-serif';
  const lines=wrap(ctx,e.text,e.w),anchor=e.align==='center'?'middle':e.align==='right'?'end':'start',tx=e.align==='center'?e.w/2:e.align==='right'?e.w:0;
  const stroke=e.outline?` stroke="${x(e.outlineColor||'#000')}" stroke-width="${e.outline}" paint-order="stroke"`:'';
  return`<text ${tr} x="${tx}" font-family="${x(e.font)},Arial" font-size="${e.size}" font-weight="${e.bold?800:400}" letter-spacing="${e.spacing||0}" fill="${x(e.color)}"${stroke} text-anchor="${anchor}">${lines.map((l,j)=>`<tspan x="${tx}" dy="${j?e.size*(e.lineH||1.12):e.size}">${x(l)}</tspan>`).join('')}</text>`}).join('\n');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${x(bg)}"/>\n${body}\n</svg>`;
 download(URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),'karyon-canvas.svg')}
$('export').onclick=()=>{const fmt=$('exportFmt').value;
 if(fmt==='pdf')return exportPDF();if(fmt==='svg')return exportSVG();
 download(renderCanvas().toDataURL('image/'+fmt,.95),'karyon-canvas.'+(fmt==='png'?'png':'jpg'))};
/* assets */
const ASSETS=['bg-black-grey','bg-white-grey','bg-navy-red','bg-purple-blue','bg-green-teal','bg-orange-pink','bg-sunset','bg-ocean','bg-forest','bg-gold-black','bg-rose','bg-sky','bg-lime-dark','bg-cream','bg-indigo','bg-mono-radial','pattern-dots','pattern-grid','pattern-diagonal','pattern-cross','pattern-waves','pattern-triangles','pattern-circles','shape-star','shape-heart','shape-arrow','shape-burst','shape-ring','shape-blob','shape-frame','shape-underline','shape-sparkle','shape-check','shape-quote'];
function renderAssets(q=''){$('assets').innerHTML=ASSETS.filter(a=>a.includes(q)).map(a=>`<button data-a="${a}" title="${a}"><img src="assets/${a}.svg" alt="${a}" loading="lazy"></button>`).join('');
 document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{snapshot();const a=b.dataset.a;
  const el=a.startsWith('bg-')?mk('image','',0,0,W,H,'#fff'):mk('image','',W/2-220,H/2-220,440,440,'#fff');
  el.src='assets/'+a+'.svg';loadImg(el);if(a.startsWith('bg-'))els.unshift(el);else els.push(el);sel=el;draw()})}
renderAssets();$('assetSearch').oninput=e=>renderAssets(e.target.value.toLowerCase().trim());
applyTpl(TEMPLATES[0]);hist=[];
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);
