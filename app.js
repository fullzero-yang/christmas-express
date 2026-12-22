const $=s=>document.querySelector(s),ui=$('main'),canvas=$('canvas'),ctx=canvas.getContext('2d')
const treeStyles=['极光巨树','水晶霓裳','极光冰殿']
const wishes=['愿你在每一个飘雪的夜晚，都有热茶和拥抱。','愿新的一年，惊喜比雪花还多。','隔着两座城市，送你一整片会发光的森林。','愿你始终有勇气出发，也有一盏等你回家的灯。','愿你喜欢的事，都慢慢有了回音。','今年的最后一场雪，替我轻轻抱抱你。']
const example=['茯玲','杭州','小鱼','北京',0,'即使相隔很远，也希望今晚的雪，能替我抱抱你。\n圣诞快乐！','',0]
let data=example,draft=['','','','',0,'','',0],mode='',start=0,turn=0,scene='',muted=true,audioStarted=false
let activeTree=0,treeStart=0,treeSwitched=false
const getTreeStyle=(a=data)=>Number.isInteger(a[7])&&a[7]>=0&&a[7]<treeStyles.length?a[7]:0
const syncTreeTheme=()=>{document.body.dataset.tree=String(activeTree)}
if(window.TreeStage)TreeStage.preload()
const note=(n,d=.9,v=.055)=>window.StarAudio?.note(n,d,v)
const chime=()=>window.StarAudio?.chime()
const wind=()=>window.StarAudio?.wind()
function sound(on){
 muted=!on;$('#audio').textContent=on?'♫':'♪̸'
 if(on)audioStarted=true
 window.StarAudio?.setEnabled(on)
}
$('#audio').onclick=()=>sound(muted)
function show(m,html){if(m!=='reveal')window.StarAudio?.resetTree();document.body.classList.remove("workshop","stage","grand","letterView");ui.inert=false;ui.classList.remove("packing","unseal");document.body.classList.toggle("mail",m==="receive");document.body.classList.toggle('moon',m==='home');document.body.classList.toggle('compose',m==='edit'||m==='share');document.body.classList.toggle('stage',m==='reveal');document.body.classList.toggle('grand',m==='reveal');document.body.classList.toggle('letterView',m==='letter');mode=m;start=performance.now();scene='';ui.innerHTML=html}
function home(){
 show('home','<section><small>CHRISTMAS EXPRESS</small><h1>圣诞星递</h1><p>今夜，所有的思念都有了目的地</p></section><footer><button class="gold" onclick="edit()">制作圣诞礼物</button><button onclick="data=example;receive()">体验示例旅程</button></footer>')
}
$('#brand').onclick=()=>{if(location.hash)location.hash='';else home()}
function edit(){
 show('edit','<section class="invitation"><small>✦　STAR POST　✦</small><h2>今年，你想让我<br>替你去见谁？</h2><p>直到最后一封信，才揭晓你的名字。</p></section><article><small>CHRISTMAS EXPRESS</small><h2>委托圣诞老人</h2><form><div><label>你的昵称<input placeholder="填写昵称" maxlength="12" required></label><label>出发城市<input list="places" required placeholder="杭州"></label></div><div><label>收礼人昵称<input placeholder="填写昵称" maxlength="12" required></label><label>抵达城市<input list="places" required placeholder="北京"></label></div><label>星光圣诞树<select id="treeStyle">'+treeStyles.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label><div class="wish"><button type="button" id="random">✧ 换一句</button><label for="wish">圣诞信</label><textarea id="wish" rows="3" maxlength="200" required placeholder="写几句话，或点换一句"></textarea></div><aside>链接包含未加密的信件与昵称，请勿填写敏感信息。</aside><aside role="alert" id="error"></aside><button class="gold">封装礼物　→</button></form><datalist id="places">'+Object.keys(cities).map(c=>'<option value="'+c+'">').join('')+'</datalist></article>')
 const inputs=[...ui.querySelectorAll('form input')]
 const wishEl=$('#wish'),styleEl=$('#treeStyle')
 inputs.forEach((f,i)=>f.value=draft[i]||'')
 wishEl.value=draft[5]||''
 styleEl.value=draft[7]??0
 $('#random').onclick=()=>{const a=wishes.filter(w=>w!==wishEl.value);wishEl.value=a[Math.floor(Math.random()*a.length)]}
 $('form').oninput=()=>$('#error').textContent=''
 $('form').onsubmit=e=>{
 e.preventDefault();if(mode!=='edit')return
 draft=[inputs[0].value.trim(),inputs[1].value.trim(),inputs[2].value.trim(),inputs[3].value.trim(),0,wishEl.value.trim(),'',+styleEl.value||0]
 for(const i of [1,3])draft[i]=draft[i].replace(/市$/,'')
 if(!valid(draft))return $('#error').textContent='请填写完整，并从已有城市中选择出发地与目的地。'
 data=[...draft];activeTree=getTreeStyle(data)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return share()
 mode='pack';start=performance.now();scene=''
 ui.inert=true;ui.classList.add('packing')
 note(24)
 }
}
function valid(a){return Array.isArray(a)&&(a.length===7||a.length===8)&&[0,1,2,3,5,6].every(i=>typeof a[i]==='string'&&a[i].length<=[12,30,12,30,0,200,20][i]&&(i===6||a[i].trim()))&&[1,3].every(i=>Object.hasOwn(cities,a[i]))&&a[4]===0&&(a.length===7||Number.isInteger(a[7])&&a[7]>=0&&a[7]<treeStyles.length)}
function share(){
 const url=location.href.split('#')[0]+'#gift='+btoa(unescape(encodeURIComponent(JSON.stringify(data))))
 const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 show('share',`<section class="invitation"><small>✦　SEALED WITH LOVE　✦</small>
  <h2>星递已封装</h2><p>你的署名，会在最后一封信里揭晓。</p></section>
  <article class="parcel">
   <small>CHRISTMAS EXPRESS</small>
   <h2>圣诞星递单</h2>
   <div class="route"><span id="origin"></span><i>✦</i><span id="destination"></span></div>
   <p id="recipient"></p>
   <div class="linkBox">
    <details><summary>${local?'查看本机预览链接':'查看专属礼物链接'}</summary>
    <textarea id="giftUrl" aria-label="礼物链接" readonly rows="2" spellcheck="false"></textarea></details>
    <aside>${local?'仅能在这台电脑打开。网站上线后，请重新制作再分享。':'链接包含可解码的昵称和信件，请只私发给收礼人。'}</aside>
   </div>
   <button class="gold" onclick="receive()">预览旅程　→</button>
   <div class="actions"><button onclick="edit()">返回修改</button><button id="copy" aria-live="polite">复制链接</button></div>
  </article>`)
 $('#origin').textContent=data[1]
 $('#destination').textContent=data[3]
 $('#recipient').textContent='送给 '+data[2]+' 的圣诞礼物'
 const field=$('#giftUrl'),copy=$('#copy')
 field.value=url
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(url);copy.textContent='已复制'}
  catch{field.parentElement.open=true;field.focus();field.select();copy.textContent='请手动复制选中文字'}
 }
}
function receive(){
 activeTree=getTreeStyle(data);syncTreeTheme()
 show('receive','<section><small>✦　YOU HAVE MAIL　✦</small><h2></h2><p>有人为你预约了一场圣诞奇遇</p></section><footer><p>戴上耳机，听见远方的铃声</p><button class="gold" onclick="openMail()">开启圣诞之旅</button></footer>')
 $('h2').textContent='Dear '+data[2]
}
function openMail(){
 if(mode!=='receive')return
 if(!audioStarted)sound(true)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return play()
 mode='unseal';start=performance.now()
 ui.inert=true;ui.classList.add('unseal')
 note(36);wind()
}
function play(){if(!audioStarted)sound(true);activeTree=getTreeStyle(data);show('play','<section></section><footer></footer>')}
function treeTabsHtml(){
 return '<nav class="treeTabs" aria-label="切换圣诞树风格">'+treeStyles.map((name,i)=>'<button type="button" class="'+(i===activeTree?'active':'')+'" onclick="switchTree('+i+')">'+name+'</button>').join('')+'</nav>'
}
function updateRevealFooter(){
 const hint=activeTree===2?'<p>拖动冰晶巨塔，可轻轻旋转欣赏</p>':''
 $('footer').innerHTML=hint+'<button class="gold" onclick="letter()">打开圣诞信</button>'
}
function switchTree(i){
 if(i<0||i>=treeStyles.length||i===activeTree)return
 activeTree=i;treeStart=performance.now();treeSwitched=true;turn=0;syncTreeTheme()
 window.StarAudio?.resetTree()
 if(mode==='letter')note(31)
 ui.querySelectorAll('.treeTabs button').forEach((b,idx)=>b.classList.toggle('active',idx===i))
 if(mode==='reveal'&&scene==='done')updateRevealFooter()
}
function reveal(){
 treeSwitched=false;treeStart=performance.now();turn=0;syncTreeTheme()
 window.StarAudio?.resetTree()
 show('reveal','<section><small>✦　MERRY CHRISTMAS　✦</small><h2>送你一整棵星光</h2><p>今晚，有人为你种下了一整棵星光</p></section>'+treeTabsHtml()+'<footer></footer>')
 note(31)
}
function letter(){
 syncTreeTheme()
 show('letter','<article class="letterCard"><div class="crest">✧</div><small>✦　MERRY CHRISTMAS　✦</small><h2></h2><div id="message"></div><strong></strong><hr class="divider"><div class="actions"><button onclick="play()">重播旅程</button><button onclick="reveal()">欣赏礼物</button></div><button class="gold" onclick="edit()">我也要送一份</button></article>'+treeTabsHtml())
 $('h2').textContent='亲爱的 '+data[2];$('#message').textContent=data[5];$('strong').textContent='来自 '+data[0]
}
function loadGift(){
 if(!location.hash)return home()
 try{const a=JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(6)))));if(!valid(a))throw Error();data=a;receive()}
 catch{show('error','<article>礼物链接不完整，请重新复制。<br><button onclick="home()">返回首页</button></article>')}
}
window.onhashchange=loadGift;loadGift();sound(false)
// All coordinates below are CSS pixels. Sprites cache the light falloff.
const {sin,cos,PI,random:R}=Math,tau=2*PI,rad=PI/180,clamp=x=>Math.min(1,Math.max(0,x))
let W,H,S,X,Y,T,drag,mob=false,dpr=1
const moonCounts=[]
function resize(){
 W=innerWidth;H=innerHeight;X=W/2;Y=H*.52;S=Math.min(W*.94,H*.56)
 mob=W<800||matchMedia('(pointer:coarse)').matches
 dpr=Math.min(mob?1.5:2,devicePixelRatio||1)
 canvas.style.width=W+'px';canvas.style.height=H+'px'
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
 ctx.setTransform(dpr,0,0,dpr,0,0)
 moonCounts.length=0
}
window.onresize=resize;resize()
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag!=null){turn+=(e.clientX-drag)*.013;drag=e.clientX}}
canvas.onpointerup=canvas.onpointercancel=()=>drag=null
const colors=['#fff2c6','#f6c572','#d45c6a','#6be8d4','#6bc6ee','#a49af0','#e6f7ff','#2a958c','#f0b4c9']
const lights=colors.map(c=>{
 const b=document.createElement('canvas');b.width=b.height=48
 const g=b.getContext('2d'),f=g.createRadialGradient(24,24,0,24,24,24)
 for(const [p,a] of [[0,'ff'],[.12,'f0'],[.25,'7a'],[.52,'1e'],[1,'00']])f.addColorStop(p,c+a)
 g.fillStyle=f;g.fillRect(0,0,48,48);return b
})
function dot(x,y,r,c=0,a=1){
 if(a<=0)return
 ctx.globalAlpha=Math.min(1,a);ctx.drawImage(lights[c],x-r,y-r,r*2,r*2)
}
function sparkle(x,y,r,c=0,a=1){
 if(a<=0)return
 dot(x,y,r*1.85,c,.48*a)
 for(let i=-10;i<=10;i++){let k=1-Math.abs(i)/11;dot(x+i*r*.08,y,1.8*k,c,.9*a);dot(x,y+i*r*.125,2.1*k,c,.9*a)}
}
const seeds=n=>Array.from({length:n},()=>[R(),R(),R(),R()])
const sky=seeds(640),needles=seeds(4200),bursts=seeds(125),bokeh=seeds(16)
// 预生成 22 层、约 240 根茂密丰盈的三维下垂松枝点云（内暖金、中冷松绿、外翡翠银霜），塑造饱满华盖。
const boughs=[]
for(let tier=0;tier<22;tier++){
 const h=.05+(tier/21)**.95*.92
 const count=Math.round(6+tier*.78)
 const baseAngle=tier*2.39996
 for(let b=0;b<count;b++){
  const ang=baseAngle+b/count*tau+(R()-.5)*.26
  const maxR=(.045+.395*(h**.88))*(.84+.28*R())
  const droop=.028+.062*h
  const pts=Math.round(16+h*28)
  for(let j=0;j<pts;j++){
   const f=j/(pts-1)
   const fan=(R()-.5)*(.025+.068*h)*f
   const r=maxR*f
   const y=h+droop*f*f-.022*Math.max(0,f-.68)/.32*h+(R()-.5)*.015
   const col=f>.86?(R()>.35?6:0):f<.25&&R()>.42?1:(R()>.42?3:7)
   boughs.push([ang+fan,r,y,col,.85+R()*1.75,f,h,R()])
  }
 }
}
// 沿松枝外梢预生成 36 颗克制的香槟金与冰钻微星吊坠。
const ornaments=[]
for(let i=0;i<36;i++){
 const h=.12+(i/35)*.82,ang=i*2.39996*1.35
 const r=(.045+.385*(h**.88))*(.88+.14*R())
 ornaments.push([ang,r,h+.034*h,i%3===0?6:0,R()])
}
function background(snow){
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
 const g=ctx.createRadialGradient(W*.52,H*.42,0,W*.52,H*.42,Math.max(W,H)*.78)
 g.addColorStop(0,'#0b3644');g.addColorStop(.46,'#041c30');g.addColorStop(1,'#010a19')
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 const mist=ctx.createRadialGradient(W*.78,H*.16,0,W*.78,H*.16,Math.max(W,H)*.52)
 mist.addColorStop(0,'rgba(255,224,168,.10)')
 mist.addColorStop(.38,'rgba(104,200,222,.05)')
 mist.addColorStop(1,'rgba(2,12,28,0)')
 ctx.fillStyle=mist;ctx.fillRect(0,0,W,H)
 ctx.globalCompositeOperation='lighter'
 const skyStep=mob?2:1
 for(let i=0;i<sky.length;i+=skyStep){
  const [a,b,c,d]=sky[i]
  const drift=snow?sin(T*.55+d*42)*18-T*13*c:sin(T*.32+70*d)*8
  const x=((a*W+drift)%W+W)%W,y=((b+T*(snow?.052:.006)*(.35+c))%1)*H
  if(!snow&&d>.986)sparkle(x,y,c*6+2.5,6,.75)
  else dot(x,y,snow?1.0+c*c*4.2:.8+c*c*3.1,d>.84?0:6,(.11+.46*(.5+.5*sin(T*1.3+d*56)))*(snow?.86:.74))
 }
}
// 贴近镜头的大光圈虚化前景散景（第三层景深），赋予画面空气包裹感。
function foregroundBokeh(alpha=1){
 if(alpha<=0)return
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(const [a,b,c,d] of bokeh){
  const x=((a*W-T*(9+c*16)+sin(T*.45+d*19)*24)%W+W)%W
  const y=((b*H+T*(8+d*14))%H+H)%H
  const r=(16+c*c*34)*Math.min(1.2,W/1000)
  const pulse=.65+.35*sin(T*1.1+d*28)
  dot(x,y,r,d>.58?1:6,(.032+.052*c)*pulse*alpha)
 }
 ctx.restore()
}
// 极夜镜面冰湖：给巨树、3D 星盒与水晶礼物提供真实的空间落点与幽蓝波光。
function drawLake(cx,lakeY,glowA=1,warmA=1){
 ctx.save()
 ctx.globalCompositeOperation='source-over'
 const water=ctx.createLinearGradient(0,lakeY-24,0,H)
 water.addColorStop(0,'rgba(4,24,38,0)')
 water.addColorStop(.12,'rgba(3,20,34,.58)')
 water.addColorStop(.38,'rgba(2,14,26,.88)')
 water.addColorStop(1,'rgba(1,8,18,.98)')
 ctx.fillStyle=water;ctx.fillRect(0,lakeY-24,W,H-lakeY+24)
 // 极柔化地平线冰雾，自然融进深蓝夜空不留生硬横杠
 ctx.globalCompositeOperation='lighter'
 const hFog=ctx.createLinearGradient(0,lakeY-36,0,lakeY+46)
 hFog.addColorStop(0,'rgba(120,210,232,0)')
 hFog.addColorStop(.45,'rgba(136,218,238,.055)')
 hFog.addColorStop(1,'rgba(120,210,232,0)')
 ctx.globalAlpha=glowA;ctx.fillStyle=hFog;ctx.fillRect(0,lakeY-36,W,82)
 // 湖面微光反射椭圆与细波纹
 ctx.save();ctx.translate(cx,lakeY+4);ctx.scale(1,.20)
 dot(0,0,Math.min(W*.34,H*.52),3,.16*glowA)
 dot(0,0,Math.min(W*.22,H*.34),1,.22*warmA)
 ctx.restore()
 const rippleN=mob?75:150
 for(let i=0;i<rippleN;i++){
  const [a,b,c,d]=sky[i+200]
  const z=b*b,y=lakeY+4+z*(H-lakeY-6)
  const wave=sin(a*24+T*1.8+d*10)
  const x=((a*W+wave*12)%W+W)%W
  const near=Math.exp(-(((x-cx)/(W*.28))**2))
  const len=(6+z*28)*(0.5+near)
  ctx.fillStyle=near>.45&&d>.45?'#f7d693':'#8ee6f5'
  ctx.globalAlpha=(.04+.16*near)*(.4+.6*z)*(.55+.45*sin(T*2.4+c*30))*glowA
  ctx.fillRect(x-len*.5,y,len,.8+z*1.1)
 }
 ctx.restore()
}
function stageCenter(){
 return mode==='letter'&&W>=800&&W>H?W*.30:X
}
function tree(p,cx=X,starDrop=1){
 const isLetter=mode==='letter'&&W>=800&&W>H
 const lakeY=H*(isLetter?.81:.80)
 const treeH=H*(isLetter?.60:.65)
 const top=lakeY-treeH
 const scaleR=treeH
 const theta=T*.28+turn
 drawLake(cx,lakeY,.55+.45*p,.35+.65*p)
 // 第一阶段：星落触冰与横扫湖面的双层金色星光冲击涟漪。
 if(starDrop<1){
  const dropY=top-H*.06+ease(starDrop)*(treeH+H*.06)
  for(let k=1;k<=14;k++){
   const q=Math.max(0,starDrop-k*.028)
   const ty=top-H*.06+ease(q)*(treeH+H*.06)
   dot(cx,ty,2+(1-k/15)*4,k<5?0:1,(1-k/15)*.85)
  }
  sparkle(cx,dropY,16,0,1)
  return
 }
 const rippleAge=clamp(p*3.2)
 if(rippleAge>0&&rippleAge<1){
  const r1=ease(rippleAge)*Math.min(W*.44,treeH*.92)
  const r2=ease(clamp((rippleAge-.18)/.82))*Math.min(W*.32,treeH*.68)
  for(let i=0;i<96;i++){
   const ang=i/96*tau
   dot(cx+cos(ang)*r1,lakeY+sin(ang)*r1*.18,2.2,1,(1-rippleAge)*.82)
   if(r2>4)dot(cx+cos(ang)*r2,lakeY+sin(ang)*r2*.18,1.8,6,(1-rippleAge)*.55)
  }
 }
 // 冰湖真实水波倒影（先画倒影再画巨树本体）。
 ctx.save()
 ctx.beginPath();ctx.rect(0,lakeY,W,H-lakeY);ctx.clip()
 ctx.globalCompositeOperation='lighter'
 // 倒影暖金内核柱与冷松翠影
 for(let i=0;i<6;i++){
  const f=i/5,ry=lakeY+f*treeH*.38
  const sway=sin(T*2.2+i*1.6)*6*(.3+f)
  dot(cx+sway,ry,treeH*(.18-.10*f),i<2?1:3,(.16-.09*f)*p)
 }
 for(let i=0;i<boughs.length;i+=4){
  const [ang,r,y,col,sz,,h]=boughs[i]
  const grow=clamp((p+h-1)*5.5+1)
  if(grow<=0)continue
  const a=ang+theta,z=cos(a),x=sin(a)*r*scaleR
  const distFromBase=(1-y)*treeH
  const ry=lakeY+distFromBase*.44
  if(ry>H)continue
  const shimmer=sin(ry*.18-T*3.8+ang*3)*(2+distFromBase*.035)
  const refAlpha=(1-distFromBase/treeH)**1.35*(.18+.16*(z*.5+.5))*grow
  dot(cx+x+shimmer,ry,sz*1.45,col,refAlpha)
 }
 ctx.restore()
 // 树体深翠剪影薄层 + 树心暖琥珀内核光，让巨树丰盈挺拔、内暖外冷。
 if(p>.08){
  for(let i=0;i<9;i++){
   const f=.10+i*.10
   if(1-f>p)continue
   const cy=top+treeH*f,rad=treeH*(.07+f*.24)
   dot(cx,cy,rad*1.15,7,(.11+.08*f)*p)
   dot(cx,cy,rad*.72,1,(.075+.065*f)*p)
   dot(cx,cy,rad*.38,0,(.07+.05*f)*p)
  }
 }
 // 树底冰湖环绕星尘光环。
 for(let i=0;i<280;i++){
  const [a,b,c,d]=needles[i],ang=a*tau+theta*.32
  const rr=scaleR*(.12+.46*Math.sqrt(b))*p
  dot(cx+cos(ang)*rr,lakeY+sin(ang)*rr*.17,1+c*2.0,d>.50?1:6,.28*(1-b)*p)
 }
 // 茂密 3D 分层下垂松枝点云（带透视投影与前后景深明暗）。
 const fov=treeH*2.8
 for(let i=0;i<boughs.length;i++){
  const [ang,r,y,col,sz,f,h,seed]=boughs[i]
  const grow=clamp((p+h-1)*5.2+1)
  if(grow<=0)continue
  const spread=1-grow
  const a=ang+theta,cz=cos(a),sx=sin(a)
  const x3=sx*r*scaleR,z3=cz*r*scaleR
  const persp=fov/(fov-z3)
  const px=cx+x3*persp+spread*cos(seed*tau)*scaleR*.24
  const py=top+(y*treeH+z3*.09)*persp+spread*treeH*.12
  const depth=.38+.62*(cz*.5+.5)
  const twinkle=.74+.26*sin(T*2.2+seed*90)
  const alpha=grow*depth*twinkle*(col===0||col===6?.90:col===1?.86:.82)
  dot(px,py,sz*persp*(f>.84?1.2:1.08),col,alpha)
 }
 // 内部丰盈翡翠星雾层，让树冠浑厚饱满有华盖气场。
 for(let i=0;i<2400;i++){
  const [a,b,c,d]=needles[i+400],h=Math.sqrt(a),phase=b*tau+theta
  const grow=clamp((p+h-1)*5.5+1)
  if(grow<=0)continue
  const tierWave=.88+.12*sin(h*42)
  const radius=(.02+.355*(h**.9))*Math.sqrt(c)*tierWave*scaleR
  const cz=cos(phase),x3=sin(phase)*radius,z3=cz*radius
  const persp=fov/(fov-z3)
  dot(cx+x3*persp,top+(h*treeH+z3*.085)*persp,(1.15+d*2.1)*persp,i%13===0?1:i%4?7:3,grow*(.24+.30*(cz*.5+.5)))
 }
 // 双股璀璨香槟金螺旋光瀑丝带。
 for(let band=0;band<2;band++){
  const steps=band===0?860:580
  for(let i=0;i<steps;i++){
   const [a,b,c]=needles[i+band*860],h=i/steps
   if(1-h>p)continue
   const angle=h*27+theta*(band===0?1:1.06)+band*PI
   const r=(.032+.398*(h**.89))*scaleR
   const cz=cos(angle),x3=sin(angle)*r,z3=cz*r
   const persp=fov/(fov-z3)
   const px=cx+x3*persp+(a-.5)*5,py=top+(h*treeH+z3*.09)*persp+(b-.5)*5
   const depth=.28+.72*(cz*.5+.5)
   dot(px,py,(1.3+c*2.5)*persp,band===0?1:0,depth*.92)
   if(band===0&&i%22===0&&cz>0)dot(px,py,5.6*persp,0,.38*depth)
  }
 }
 // 36 颗悬垂松枝外梢的精致香槟金／冰钻星芒吊坠。
 for(const [ang,r,h,col,seed] of ornaments){
  if(1-h>p)continue
  const a=ang+theta,cz=cos(a)
  if(cz<-.15)continue
  const x3=sin(a)*r*scaleR,z3=cz*r*scaleR
  const persp=fov/(fov-z3)
  const px=cx+x3*persp,py=top+(h*treeH+z3*.09)*persp
  const blink=.62+.38*sin(T*2.8+seed*40)
  sparkle(px,py,(5.2+seed*3.2)*persp,col,blink*(.45+.55*cz))
 }
 // 环绕巨树缓缓升腾的流金星屑。
 for(let i=0;i<140;i++){
  const [a,b,c,d]=sky[i],rise=(a+T*.085*(.5+c))%1,ang=b*tau+T*.36
  const rr=scaleR*(.12+.46*(1-rise*.55))
  dot(cx+cos(ang)*rr,lakeY-rise*treeH*1.04,1.1+d*2.3,d>.42?1:6,.44*sin(PI*rise)*p)
 }
 // 树顶珠宝级清透锐利八芒星冠（细长菱形星针 + 柔金大气晕，绝不过曝成白球）。
 if(p>.90){
  const revealStar=ease((p-.90)/.10)
  const r=treeH*.088*(1+.04*sin(T*2.6))*revealStar
  dot(cx,top,r*3.2,1,.26*revealStar)
  dot(cx,top,r*1.15,0,.38*revealStar)
  ctx.save();ctx.translate(cx,top);ctx.globalCompositeOperation='lighter'
  const drawRay=(ang,len,halfW,col,a)=>{
   ctx.save();ctx.rotate(ang)
   const rg=ctx.createLinearGradient(0,-len,0,len)
   rg.addColorStop(0,'rgba(255,244,206,0)')
   rg.addColorStop(.5,col)
   rg.addColorStop(1,'rgba(255,244,206,0)')
   ctx.fillStyle=rg;ctx.globalAlpha=a
   ctx.beginPath();ctx.moveTo(0,-len);ctx.lineTo(halfW,0);ctx.lineTo(0,len);ctx.lineTo(-halfW,0);ctx.closePath();ctx.fill()
   ctx.restore()
  }
  drawRay(0,r*1.48,r*.11,'rgba(255,246,214,.95)',revealStar)
  drawRay(PI/2,r*1.22,r*.095,'rgba(255,246,214,.92)',revealStar)
  drawRay(PI/4,r*.78,r*.065,'rgba(246,204,124,.88)',revealStar)
  drawRay(-PI/4,r*.78,r*.065,'rgba(246,204,124,.88)',revealStar)
  // 精致外围细金星环
  ctx.strokeStyle='rgba(255,226,158,.42)';ctx.lineWidth=1.1;ctx.globalAlpha=revealStar
  ctx.beginPath();ctx.arc(0,0,r*.36,0,tau);ctx.stroke()
  ctx.restore()
  dot(cx,top,r*.34,6,.92*revealStar)
  const pulse=clamp((p-.90)/.10)
  if(pulse>0&&pulse<1){
   const wr=r*(1.2+pulse*5.2)
   for(let i=0;i<64;i++){
    const ang=i/64*tau
    dot(cx+cos(ang)*wr,top+sin(ang)*wr,2.0,0,(1-pulse)*.82)
   }
  }
 }else if(p>0){
  const tipY=lakeY-treeH*p
  dot(cx,tipY,22,1,.40);sparkle(cx,tipY,16,0,.95)
 }
}
function fireworks(t,cx=X){
 // 盛大宽屏暖金柳叶冷焰火（升空金丝 + 璀璨双层香槟金瀑 + 冰湖金色水波倒影）。
 const isLetter=mode==='letter'&&W>=800&&W>H
 const lakeY=H*(isLetter?.81:.80)
 const span=isLetter?W*.22:Math.min(W*.34,H*.56)
 const spots=[[-1.08,-.31],[1.06,-.27],[-.78,-.43],[.84,-.39],[1.24,-.14]]
 const tints=[1,0,1,0,6]
 for(let i=0;i<spots.length;i++){
  const cycle=3.6,age=(t+7.2-i*.74)%cycle
  const x=cx+span*spots[i][0],y=H*.50+H*spots[i][1]
  // 0.0 -> 0.45s 优雅细金丝升空
  if(age<.45){
   const rise=ease(age/.45),sy=lakeY-20-(lakeY-20-y)*rise
   for(let k=0;k<7;k++){
    const q=Math.max(0,rise-k*.045),ty=lakeY-20-(lakeY-20-y)*q
    dot(x+sin(q*12+i)*3,ty,1.8*(1-k/8),0,.75*(1-k/8))
   }
   continue
  }
  const bAge=age-.45
  if(bAge>2.65)continue
  const f=bAge/2.65,fade=(1-f)**1.32
  const radius=Math.min(W,H)*(.21+(i%2)*.05)
  // 炸裂初期用细锐星芒取代圆糊灯笼，过渡极优雅。
  if(bAge<.26){
   const flash=1-bAge/.26
   sparkle(x,y,24*flash,0,.88*flash)
   dot(x,y,radius*.22*flash,1,.32*flash)
  }
  // 冰湖同步映出温暖的烟花金色波光倒影
  const refY=lakeY+(lakeY-y)*.28
  if(refY<H){
   dot(x+sin(T*3+i)*8,refY,radius*.52,1,.18*fade)
   dot(x+sin(T*3+i)*8,refY+14,radius*.32,0,.12*fade)
  }
  for(const [a,b,c,d] of bursts){
   const ang=a*tau,layer=b>.26?1:.52
   const spd=layer*(.62+.42*Math.sqrt(b))
   const col=layer<.6?0:(d>.78?6:tints[i])
   const segs=layer<.6?4:8
   for(let seg=0;seg<segs;seg++){
    const past=Math.max(0,bAge-seg*.052)
    const rr=radius*spd*(1-Math.exp(-past*2.8))
    const px=x+rr*cos(ang),py=y+rr*sin(ang)+past*past*radius*.38
    const twinkle=.68+.32*sin(T*10+c*48)
    const tailFade=(1-seg/segs)*fade*twinkle
    dot(px,py,(2.2+d*2.4)*(1-seg*.10)*(layer<.6?.85:1),col,tailFade)
   }
  }
 }
}
// 真 3D 透视旋转水晶星盒：半透明深海琉璃棱面 + 盒缝暖金光柱与飘升星尘 + 立体四面丝带蝴蝶结。
function silkBox(cx,cy,size,burst=0,alpha=1,withLake=false){
 if(alpha<=0)return
 const lakeY=H*.80
 if(withLake)drawLake(cx,lakeY,.85*alpha*(1-burst*.4),.95*alpha*(1-burst*.2))
 const s=size/165,yaw=T*.42+turn+burst*1.55,pitch=.34+sin(T*1.1)*.04
 const cyaw=cos(yaw),syaw=sin(yaw),cp=cos(pitch),sp=sin(pitch),fov=560
 const proj=(x,y,z)=>{
  const rx=x*cyaw-z*syaw,rz=x*syaw+z*cyaw
  const ry=y*cp-rz*sp,z2=y*sp+rz*cp
  const p=fov/(fov-z2)
  return [cx+rx*s*p,cy+ry*s*p,z2,p]
 }
 const lidLift=burst*125,lidTilt=burst*.52
 const pLid=(x,y,z)=>{
  const ly=y-(-38),ny=-38+ly*cos(lidTilt)-z*sin(lidTilt),nz=ly*sin(lidTilt)+z*cos(lidTilt)
  return proj(x,ny-lidLift,nz)
 }
 // 半透明水晶盒身切面（按正面深度绘制，赋予宝石般的实体体积）。
 if(burst<.82){
  const bodyA=alpha*(1-burst/.82)
  const hb=56,topY=-32,botY=56
  const faces=[
   [[-hb,topY,hb],[hb,topY,hb],[hb,botY,hb],[-hb,botY,hb]],
   [[-hb,topY,-hb],[hb,topY,-hb],[hb,botY,-hb],[-hb,botY,-hb]],
   [[hb,topY,-hb],[hb,topY,hb],[hb,botY,hb],[hb,botY,-hb]],
   [[-hb,topY,-hb],[-hb,topY,hb],[-hb,botY,hb],[-hb,botY,-hb]],
   [[-hb,topY,-hb],[hb,topY,-hb],[hb,topY,hb],[-hb,topY,hb]]
  ].map(f=>{
   const pts=f.map(([x,y,z])=>proj(x,y,z))
   const avgZ=pts.reduce((a,p)=>a+p[2],0)/4
   return {pts,avgZ}
  }).sort((a,b)=>a.avgZ-b.avgZ)
  ctx.save();ctx.globalCompositeOperation='source-over'
  for(const {pts,avgZ} of faces){
   const front=avgZ>0
   const grad=ctx.createLinearGradient(pts[0][0],pts[0][1],pts[2][0],pts[2][1])
   grad.addColorStop(0,front?'rgba(24,84,108,.32)':'rgba(8,36,54,.24)')
   grad.addColorStop(1,front?'rgba(6,28,46,.52)':'rgba(3,16,30,.36)')
   ctx.fillStyle=grad;ctx.globalAlpha=bodyA
   ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1])
   for(let i=1;i<4;i++)ctx.lineTo(pts[i][0],pts[i][1])
   ctx.closePath();ctx.fill()
  }
  ctx.restore()
 }
 // 盒内呼吸暖金星核 + 盒盖缝隙向上溢出的温暖光柱（拆盒瞬间轰然喷涌）。
 ctx.save();ctx.globalCompositeOperation='lighter'
 const core=proj(0,-20,0),pulse=.82+.18*sin(T*2.8)
 const coreGlow=alpha*(1-burst*.35)
 dot(core[0],core[1],size*(.28+burst*.48)*pulse,1,.34*coreGlow)
 dot(core[0],core[1],size*(.15+burst*.28)*pulse,0,.52*coreGlow)
 // 从盒盖缝隙射出的 6 束柔和金色微光柱
 for(let ray=0;ray<6;ray++){
  const spread=(ray-2.5)*.22,beamH=size*(.48+burst*.78)*(.85+.15*sin(T*2.1+ray))
  const beamW=size*(.07+burst*.06)
  ctx.save();ctx.translate(core[0],core[1]-size*.06);ctx.rotate(spread)
  const bg=ctx.createLinearGradient(0,0,0,-beamH)
  bg.addColorStop(0,`rgba(255,226,154,${(.16+burst*.28)*alpha*(1-burst*.75)})`)
  bg.addColorStop(.55,`rgba(246,197,114,${(.05+burst*.12)*alpha*(1-burst*.82)})`)
  bg.addColorStop(1,'rgba(246,197,114,0)')
  ctx.fillStyle=bg;ctx.beginPath()
  ctx.moveTo(-beamW*.35,0);ctx.lineTo(-beamW*1.6,-beamH);ctx.lineTo(beamW*1.6,-beamH);ctx.lineTo(beamW*.35,0)
  ctx.closePath();ctx.fill();ctx.restore()
 }
 // 从盒缝缓缓飘升的金色星尘气泡（拆盒时加速喷涌成旋涡）。
 for(let i=0;i<68;i++){
  const [a,b,c,d]=sky[i+120]
  const life=(a+T*(.22+burst*.85))%1
  const ang=b*tau+T*.8+burst*4
  const rad=(12+life*(48+burst*145))*c
  const [px,py]=proj(cos(ang)*rad,-34-life*(75+burst*155),sin(ang)*rad)
  dot(px,py,(1.1+d*2.1)*(1-life*.4),d>.4?0:1,sin(PI*life)*(.65+burst*.35)*alpha*(1-burst*.6))
 }
 const drawEdge3D=(p1,p2,col,density,spreadW,isLid=false)=>{
  const a=isLid?pLid(...p1):proj(...p1),b=isLid?pLid(...p2):proj(...p2)
  const n=Math.max(mob?8:12,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])*density*(mob?.52:1)))
  const avgZ=(a[2]+b[2])*.5,depth=.42+.58*clamp((avgZ+80)/160)
  for(let i=0;i<n;i++){
   const f=i/(n-1),[ph,r,h,sz]=moonDust[(i*17+Math.abs(Math.round(p1[0]+p2[1]*3)))%moonDust.length]
   let px=a[0]+(b[0]-a[0])*f+(r-.5)*spreadW,py=a[1]+(b[1]-a[1])*f+(h-.5)*spreadW
   if(burst>0){
    const ang=ph*tau+burst*2.8,dist=burst*(60+sz*185)
    px+=cos(ang)*dist;py+=sin(ang)*dist*.72-burst*burst*45
   }
   dot(px,py,(.9+sz*1.65)*((a[3]+b[3])*.5),col,alpha*(1-burst*.92)*depth*(.46+.44*sz))
  }
 }
 const hb=56,hl=62,topY=-32,botY=56,lidTop=-54,lidBot=-28
 const bodyV=[[-hb,topY,-hb],[hb,topY,-hb],[hb,topY,hb],[-hb,topY,hb],[-hb,botY,-hb],[hb,botY,-hb],[hb,botY,hb],[-hb,botY,hb]]
 const lidV=[[-hl,lidTop,-hl],[hl,lidTop,-hl],[hl,lidTop,hl],[-hl,lidTop,hl],[-hl,lidBot,-hl],[hl,lidBot,-hl],[hl,lidBot,hl],[-hl,lidBot,hl]]
 const pairs=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]
 // 水晶高光玻璃棱边 + 高密度冰银星尘微粒，塑造 Swarovski 水晶质感。
 const strokeEdge=(p1,p2,isLid)=>{
  if(burst>.55)return
  const a=isLid?pLid(...p1):proj(...p1),b=isLid?pLid(...p2):proj(...p2)
  const depth=.32+.68*clamp(((a[2]+b[2])*.5+80)/160)
  ctx.strokeStyle='rgba(205,244,255,'+(.36*depth*alpha*(1-burst/.55))+')'
  ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()
 }
 for(const [i,j] of pairs){
  strokeEdge(bodyV[i],bodyV[j],false);strokeEdge(lidV[i],lidV[j],true)
  drawEdge3D(bodyV[i],bodyV[j],6,.44,3.6,false)
  drawEdge3D(lidV[i],lidV[j],6,.44,3.6,true)
 }
 // 丰盈宽幅香槟金丝缎（半透明柔金光带 + 密集金粉边线）。
 const drawRibbonQuad=(quad,isLid)=>{
  if(burst>.65)return
  const pts=quad.map(p=>isLid?pLid(...p):proj(...p))
  const avgZ=pts.reduce((a,p)=>a+p[2],0)/4
  const depth=.38+.62*clamp((avgZ+75)/150)
  const g=ctx.createLinearGradient(pts[0][0],pts[0][1],pts[2][0],pts[2][1])
  g.addColorStop(0,'rgba(255,226,154,'+(.42*depth*alpha*(1-burst/.65))+')')
  g.addColorStop(.5,'rgba(246,192,102,'+(.28*depth*alpha*(1-burst/.65))+')')
  g.addColorStop(1,'rgba(255,226,154,'+(.42*depth*alpha*(1-burst/.65))+')')
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1])
  for(let i=1;i<4;i++)ctx.lineTo(pts[i][0],pts[i][1])
  ctx.closePath();ctx.fill()
 }
 const rw=10
 drawRibbonQuad([[-rw,topY,hb],[rw,topY,hb],[rw,botY,hb],[-rw,botY,hb]],false)
 drawRibbonQuad([[-rw,topY,-hb],[rw,topY,-hb],[rw,botY,-hb],[-rw,botY,-hb]],false)
 drawRibbonQuad([[hb,topY,-rw],[hb,topY,rw],[hb,botY,rw],[hb,botY,-rw]],false)
 drawRibbonQuad([[-hb,topY,-rw],[-hb,topY,rw],[-hb,botY,rw],[-hb,botY,-rw]],false)
 drawRibbonQuad([[-rw,lidTop,-hl],[rw,lidTop,-hl],[rw,lidTop,hl],[-rw,lidTop,hl]],true)
 drawRibbonQuad([[-hl,lidTop,-rw],[hl,lidTop,-rw],[hl,lidTop,rw],[-hl,lidTop,rw]],true)
 for(const o of [-rw,0,rw]){
  drawEdge3D([o,topY,hb],[o,botY,hb],o===0?0:1,.46,2.8,false)
  drawEdge3D([o,topY,-hb],[o,botY,-hb],o===0?0:1,.46,2.8,false)
  drawEdge3D([hb,topY,o],[hb,botY,o],o===0?0:1,.46,2.8,false)
  drawEdge3D([-hb,topY,o],[-hb,botY,o],o===0?0:1,.46,2.8,false)
  drawEdge3D([o,lidTop,-hl],[o,lidTop,hl],o===0?0:1,.48,2.8,true)
  drawEdge3D([-hl,lidTop,o],[hl,lidTop,o],o===0?0:1,.48,2.8,true)
  drawEdge3D([o,lidTop,hl],[o,lidBot,hl],1,.44,2.4,true)
  drawEdge3D([o,lidTop,-hl],[o,lidBot,-hl],1,.44,2.4,true)
  drawEdge3D([hl,lidTop,o],[hl,lidBot,o],1,.44,2.4,true)
  drawEdge3D([-hl,lidTop,o],[-hl,lidBot,o],1,.44,2.4,true)
 }
 // 顶盖中央丰盈多层立体 3D 香槟金丝绸蝴蝶结 + 飘逸垂落飘带。
 const bowSteps=mob?28:56,bowLayers=mob?2:3
 for(let lobe=0;lobe<4;lobe++){
  const ang=lobe*PI/2+PI/4,ca=cos(ang),sa=sin(ang)
  for(let layer=0;layer<bowLayers;layer++){
   const scaleL=.76+layer*.18
   for(let i=0;i<bowSteps;i++){
    const f=i/bowSteps,loop=sin(PI*f)
    const rad=loop*(54+6*sin(T*2+lobe))*scaleL
    const up=(-42*sin(PI*f)+10*(1-f))*scaleL
    const widthRibbon=(f-.5)*(24+layer*6)*loop
    const lx=ca*rad-sa*widthRibbon,lz=sa*rad+ca*widthRibbon
    const [px,py,,ps]=pLid(lx,lidTop+up,lz)
    const sp=burst*(95+f*150)
    dot(px+cos(ang+burst*2)*sp,py+sin(ang+burst*2)*sp*.6-burst*40,(1.35+loop*1.75)*ps,layer===1?0:1,alpha*(1-burst*.92)*(.68+.26*loop))
   }
  }
 }
 // 两条优雅飘扬的金丝飘带尾
 for(const side of [-1,1]){
  for(let i=0;i<36;i++){
   const f=i/36,ang=side*.8+PI/2
   const rad=12+f*56,up=-14*sin(f*PI)+f*20+sin(T*2.4+f*4)*3
   const [px,py,,ps]=pLid(cos(ang)*rad,lidTop+up,sin(ang)*rad)
   dot(px,py,(1.2+1.2*(1-f))*ps,0,alpha*(1-burst*.95)*(1-f*.5)*.82)
  }
 }
 // 蝴蝶结顶冠锐利星芒
 const bowTop=pLid(0,lidTop-5,0)
 if(burst<.85)sparkle(bowTop[0],bowTop[1],(12+2.2*sin(T*2.6))*bowTop[3]*(1-burst*.7),0,alpha*(1-burst))
 ctx.restore()
}
function distance(a,b){
 const [x,y]=cities[a],[u,v]=cities[b]
 return Math.round(12742*Math.asin(Math.sqrt(sin((v-y)*rad/2)**2+cos(y*rad)*cos(v*rad)*sin((u-x)*rad/2)**2)))
}
function globe(t){
 const a=cities[data[1]],b=cities[data[3]],same=data[1]===data[3]
 const total=distance(data[1],data[3])
 const p=ease((t-1.15)/4.7),arrival=ease((t-5.85)/1.65),fade=ease((t-6.45)/1.05)
 // 紧凑顺滑的自转与航线跟随（总时长 7.5s）
 const lon=(a[0]+b[0])/2+64*(1-ease(t/2.2))+9*(1-2*p)
 const lat=((a[1]+b[1])/2-9)*rad+.028*sin(t*.85)
 const r=S*(.455+.10*arrival)*(.86+.14*ease(t/.75)),light=ease(t/.65)
 const vis=light*(1-fade)
 const sl=sin(lat),cl=cos(lat)
 function toVec([lo,la]){
  const v=la*rad,k=(lo-lon)*rad
  const x=sin(k)*cos(v),y=sin(v),z=cos(k)*cos(v)
  return [x,z*sl-y*cl,y*sl+z*cl]
 }
 function project(pt,alt=1){
  const [vx,vy,vz]=toVec(pt)
  return [r*alt*vx,r*alt*vy,vz]
 }
 const [x,y]=project(a),[u,v]=project(b)
 const cx=X-u*arrival*.92,cy=Y-v*arrival*.92

 // 1. 外层大气极光晕与倾斜星环（后半弧）
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 const halo=ctx.createRadialGradient(cx,cy,r*.78,cx,cy,r*1.42)
 halo.addColorStop(0,`rgba(98,218,242,${.20*vis})`)
 halo.addColorStop(.38,`rgba(48,166,214,${.11*vis})`)
 halo.addColorStop(1,'rgba(12,56,92,0)')
 ctx.fillStyle=halo;ctx.fillRect(cx-r*1.45,cy-r*1.45,r*2.9,r*2.9)
 const ringN=mob?58:110
 for(let i=0;i<ringN;i++){
  const [sa,sb,sc,sd]=sky[i+220],ang=sa*tau+t*.14
  if(sin(ang)>=0)continue
  const rr=r*(1.18+.18*sb),ox=cos(ang)*rr,oy=sin(ang)*rr*.24
  const rx=ox*cos(-.24)-oy*sin(-.24),ry=ox*sin(-.24)+oy*cos(-.24)
  dot(cx+rx,cy+ry,1+sc*2.2,sd>.55?1:6,vis*(.18+.32*sc))
 }
 ctx.restore()

 // 2. 电影级 3D 球体海洋建模（左上极光冷光 + 右下深邃夜半球 + 锐利大气 Fresnel 边光）
 ctx.save()
 ctx.globalCompositeOperation='source-over'
 ctx.globalAlpha=vis
 ctx.beginPath();ctx.arc(cx,cy,r,0,tau);ctx.clip()
 const ocean=ctx.createRadialGradient(cx-r*.34,cy-r*.32,r*.06,cx,cy,r*1.08)
 ocean.addColorStop(0,'#124f68')
 ocean.addColorStop(.34,'#072c42')
 ocean.addColorStop(.72,'#031426')
 ocean.addColorStop(1,'#010814')
 ctx.fillStyle=ocean;ctx.fillRect(cx-r,cy-r,r*2,r*2)

 // 克制的 3D 经纬网线（赋予立体球面建筑感）
 ctx.strokeStyle='rgba(128,224,244,.11)';ctx.lineWidth=.85
 for(let latDeg=-60;latDeg<=60;latDeg+=30){
  ctx.beginPath();let pen=false
  for(let step=0;step<=72;step++){
   const [px,py,pz]=project([lon-180+step*5,latDeg])
   if(pz>0){if(!pen){ctx.moveTo(cx+px,cy+py);pen=true}else ctx.lineTo(cx+px,cy+py)}
   else pen=false
  }
  ctx.stroke()
 }
 for(let lonDeg=-180;lonDeg<180;lonDeg+=30){
  ctx.beginPath();let pen=false
  for(let step=0;step<=48;step++){
   const [px,py,pz]=project([lonDeg,-84+step*3.5])
   if(pz>0){if(!pen){ctx.moveTo(cx+px,cy+py);pen=true}else ctx.lineTo(cx+px,cy+py)}
   else pen=false
  }
  ctx.stroke()
 }

 // 球面内部 Fresnel 冰青大气边光
 const rim=ctx.createRadialGradient(cx,cy,r*.66,cx,cy,r)
 rim.addColorStop(0,'rgba(82,212,240,0)')
 rim.addColorStop(.78,'rgba(82,212,240,.14)')
 rim.addColorStop(.94,'rgba(148,240,255,.46)')
 rim.addColorStop(1,'rgba(224,252,255,.78)')
 ctx.fillStyle=rim;ctx.fillRect(cx-r,cy-r,r*2,r*2)
 ctx.restore()

 // 3. 球体边缘精致高亮玻璃轮廓线与大气微尘
 ctx.save();ctx.globalCompositeOperation='lighter'
 ctx.strokeStyle=`rgba(165,242,255,${.48*vis})`;ctx.lineWidth=1.25
 ctx.beginPath();ctx.arc(cx,cy,r,0,tau);ctx.stroke()
 const rimN=mob?100:220
 for(let idx=0;idx<rimN;idx++){
  const [i,j,k]=sky[idx]
  const angle=i*tau+t*.035,d=r*(1+.028*j**3)
  dot(cx+d*cos(angle),cy+d*sin(angle),1+2.8*k,4,vis*j*.68)
 }

 // 4. 立体粒子陆地与夜半球暖金城市灯火
 const landStep=mob?2:1
 for(let li=0;li<land.length;li+=landStep){
  const [dx,dy,z]=project(land[li]),[m,n,w]=sky[li%sky.length]
  if(z<=0)continue
  const limb=z**.85
  const size=(1.05+2.05*limb+1.25*m)*Math.min(1.26,S/420)*(mob?1.18:1)
  const warmCity=w>.86&&z>.32
  const col=fade>w?6:warmCity?1:w>.74?6:3
  dot(cx+dx+fade*(n-.5)*W*.9,cy+dy+fade*m*H*.48,size+fade*2.4,col,
   vis*(.20+.66*limb+.12*sin(t*2.2+n*35)))
 }

 // 倾斜星环（前半弧）
 for(let i=0;i<ringN;i++){
  const [sa,sb,sc,sd]=sky[i+220],ang=sa*tau+t*.14
  if(sin(ang)<0)continue
  const rr=r*(1.18+.18*sb),ox=cos(ang)*rr,oy=sin(ang)*rr*.24
  const rx=ox*cos(-.24)-oy*sin(-.24),ry=ox*sin(-.24)+oy*cos(-.24)
  dot(cx+rx,cy+ry,1.1+sc*2.5,sd>.55?1:6,vis*(.26+.42*sc))
 }

 const value=same?'同城 · '+data[1]:Math.round(total*p)+' km'
 if($('footer').textContent!==value)$('footer').textContent=value
 if(t<.85){ctx.restore();return}

 // 5. 出发与抵达城市双层脉冲信标
 function beacon(dx,dy,age){
  if(age<=0)return
  const strength=ease(age/.5)*(1-fade),wave=(age*.88)%1
  for(let i=0;i<54;i++){
   const d=(6+wave*26)*strength
   dot(cx+dx+d*cos(i*tau/54),cy+dy+d*sin(i*tau/54),1.7,1,strength*(1-wave)*.88)
  }
  if(strength>0){
   dot(cx+dx,cy+dy,18*strength,1,.32*strength)
   sparkle(cx+dx,cy+dy,14*strength,0,strength)
  }
 }
 beacon(x,y,t-.85)
 if(!same)beacon(u,v,t-5.15)

 // 6. 真 3D 球面大圆高空航线（异地）与优雅极夜升空星环（同城 / 短途）
 const va=toVec(a),vb=toVec(b)
 const dotAB=Math.max(-1,Math.min(1,va[0]*vb[0]+va[1]*vb[1]+va[2]*vb[2]))
 const omega=Math.acos(dotAB),sinO=Math.sin(omega)
 function route(f){
  const lift=sin(PI*f)
  if(same||total<300){
   // 同城 / 短途：从出发城市腾空而起，在极夜上空划出优雅的 3D 立体香槟金星环再轻落归来
   const ang=f*tau
   const ringR=r*.24*sin(PI*f)
   const h=r*.36*(lift**1.4)
   return [cx+x+(u-x)*f+cos(ang)*ringR,cy+y+(v-y)*f-h+sin(ang)*ringR*.32]
  }
  let px,py,pz
  if(sinO>.001){
   const w1=sin((1-f)*omega)/sinO,w2=sin(f*omega)/sinO
   px=va[0]*w1+vb[0]*w2;py=va[1]*w1+vb[1]*w2;pz=va[2]*w1+vb[2]*w2
  }else{
   px=va[0]+(vb[0]-va[0])*f;py=va[1]+(vb[1]-va[1])*f;pz=va[2]+(vb[2]-va[2])*f
  }
  const len=Math.hypot(px,py,pz)||1
  const alt=1+(.20+.22*Math.min(1,omega/1.8))*lift
  const ux=u-x,uy=v-y,ulen=Math.hypot(ux,uy)||1
  const side=b[0]<a[0]?-1:1
  const arch=r*(.14+.14*Math.min(1,omega/.9))*lift*side
  return [cx+r*alt*(px/len)+uy/ulen*arch,cy+r*alt*(py/len)-ux/ulen*arch]
 }

 // 连续发光丝带路径 + 星尘散落
 const routeAlpha=(1-arrival*.92)*(1-fade)
 if(p>.005&&routeAlpha>.01){
  ctx.save()
  ctx.lineCap='round'
  ctx.strokeStyle=`rgba(255,214,132,${.34*routeAlpha})`;ctx.lineWidth=4.6
  ctx.beginPath()
  for(let i=0;i<=120;i++){
   const f=i/120*p,[hx,hy]=route(f)
   if(i===0)ctx.moveTo(hx,hy);else ctx.lineTo(hx,hy)
  }
  ctx.stroke()
  ctx.strokeStyle=`rgba(255,248,224,${.82*routeAlpha})`;ctx.lineWidth=1.6
  ctx.stroke()
  ctx.restore()

  for(let i=0;i<180;i++){
   const f=i/180;if(f>p)break
   const [hx,hy]=route(f),headGlow=clamp(1-(p-f)*6)
   dot(hx,hy,2.2+headGlow*1.8,headGlow>.35?0:1,(.28+.48*sin(f*PI))*routeAlpha)
   const [m,n]=sky[i]
   dot(hx+(m-.5)*14,hy+(n-.5)*14,.9+m*2.2,m>.5?0:6,clamp(1-(p-f)*4.2)*routeAlpha*.78)
  }
 }

 // 领航香槟金流星彗尾
 const [hx,hy]=route(p)
 const cometAlpha=ease((t-.95)/.45)*(1-ease((t-5.8)/.55))
 if(cometAlpha>0){
  for(let k=1;k<=18;k++){
   const f=Math.max(0,p-k*.010),[tx,ty]=route(f)
   const tail=1-k/19
   dot(tx,ty,1.8+tail*3.6,k<6?0:1,cometAlpha*tail*.78)
  }
  dot(hx,hy,18*cometAlpha,1,.48*cometAlpha)
  sparkle(hx,hy,15*cometAlpha,0,cometAlpha)
 }
 ctx.restore()
}
// 工坊沿用信封的粒子流。每个阶段保持曲线顺序，避免点位在动作间跳变。
function workshop(t,silk,carry){
 const c=ctx,breath=sin(t*2),reach=ease((t-1.5)/1.7),release=ease((t-5.5)/1.1)
 const lift=reach*32-release*24,handX=188+reach*34-release*12,handY=247-lift+breath*4
 const fly=ease((t-6.55)/1.45),fade=1-ease((t-6.9)/1.1)
 const gx=307+fly*113,gy=239-25*reach+4*sin(t*2.4)-fly*130
 c.save()
 c.translate(0,breath*2)
 // 帽檐、侧脸和胡须
 c.save();c.translate(119,142);c.rotate(.09*sin(t*1.9)-.09*release);c.translate(-119,-142)
 const tip=112+9*sin(t*2)
 silk(43,tip,65,52,128,35,158,112,9)
 silk(43,tip,79,64,75,108,81,128,6)
 silk(60,91,108,55,111,104,146,110,17,.65)
 silk(76,124,96,104,136,99,160,112,8)
 silk(76,131,99,115,148,105,161,119,6)
 for(let i=0;i<4;i++){
  const a=PI*i/2
  silk(43+10*cos(a),tip+10*sin(a),43+14*cos(a+.52),tip+14*sin(a+.52),43+12*cos(a+1),tip+12*sin(a+1),43+10*cos(a+PI/2),tip+10*sin(a+PI/2),4)
 }
 silk(147,115,149,132,179,130,151,139,3)
 silk(127,125,136,121,141,122,144,124,2)
 silk(151,139,136,134,133,154,110,147,5)
 silk(150,138,150,146,159,151,166,146,4)
 silk(87,124,64,151,97,189,142,208,9)
 for(let i=0;i<7;i++){
  const end=144+sin(t*2+i*.4)*12
  silk(96+i*9,137,81+i*14,164,153+i*4,162,end,214-i*3,8,.65)
 }
 c.restore()
 // 披风、两条手臂与掌心
 silk(87,145,30,151,62,257,-13,294,13)
 silk(76,169,57,218,64,287,3,304,23,.7)
 silk(80,161,112,189,56,265,105,314,15,.63)
 silk(-19,300,37,336,106,285,164,303,9)
 silk(154,209,174,250,156,262,164,303,9)
 silk(80,182,106,161,112,237,handX-29,handY-10,10)
 silk(72,201,96,286,151,handY+44,handX-24,handY+13,12)
 silk(handX-29,handY-10,handX-34,handY,handX-30,handY+10,handX-24,handY+13,7)
 silk(handX-26,handY+7,handX-10,handY+14,handX+5,handY+4,handX+9,handY-6,5)
 silk(handX-27,handY-6,handX-12,handY-21,handX-19,handY+3,handX+9,handY-6,4)
 const upper=172-lift+breath*3
 silk(157,173,184,176,191,upper-12,handX+8,upper,7)
 silk(159,191,185,204,197,upper+8,handX+8,upper,6)
 silk(handX,upper,handX+6,upper-8,handX+20,upper-8,handX+26,upper+4,4)
 c.restore()
 // 两股星尘从手中绕向盒底与盒盖。
 const magic=ease((t-1.65)/.8)*(1-ease((t-5.1)/1.2))
 for(let i=0;i<5;i++){
  const wave=sin(t*3+i)*10
  silk(handX,handY,233,handY+wave,238,gy+90+wave,gx+30,gy+44,6,.58,magic)
  silk(handX+20,upper,262,upper-42+wave,357,upper+wave,gx+47,gy-22,5,.52,magic)
 }
 carry()
 c.save();c.translate(gx,gy);c.rotate(.035*breath+.34*fly)
 const size=.92-.6*fly
 c.scale(size,size)
 const box=ease((t-2.4)/1.35),lid=ease((t-3.65)/.9),ribbon=ease((t-4.35)/.85)
 function edge(x,y,u,v,progress){
  silk(x,y,(2*x+u)/3,(2*y+v)/3,(x+2*u)/3,(y+2*v)/3,u,v,4,1,progress)
 }
 edge(-58,48,58,48,box)
 for(const side of [-1,1]){
  edge(side*58,48,side*58,48-69*box,box)
  edge(side*64,-43-23*(1-lid),side*64,-22-23*(1-lid),lid)
 }
 edge(-64,-43-23*(1-lid),64,-43-23*(1-lid),lid)
 edge(-64,-22-23*(1-lid),64,-22-23*(1-lid),lid)
 c.fillStyle='#ffd995'
 for(const side of [-1,1]){
  edge(side*8,48,side*8,48-91*ribbon,ribbon)
  edge(side*6,48,side*6,48-91*ribbon,ribbon)
  const loop=ease((t-4.95)/.85)
  silk(0,-43,side*28*loop,-43-60*loop,side*87*loop,-43-19*loop,0,-43,4,1,loop)
  silk(0,-43,side*65*loop,-43-13*loop,side*28*loop,-43-64*loop,0,-43,4,1,loop)
  silk(0,-43,side*25,-35,side*13,-13,side*39,-6,4,.8,loop)
 }
 const star=ease((t-5.35)/.76)
 if(star>0){
  sparkle(0,-43-94*(1-star),star*(12+19*sin(PI*ease((t-6)/.65))),0)
  const ring=ease((t-6)/1.1)
  for(const [a,b,d,f] of sky.slice(0,100)){
   const r=ring*(35+95*b)
   dot(r*cos(a*tau),r*sin(a*tau)-43,1+3*d,0,.72*f*sin(PI*ring)*fade)
  }
 }
 c.restore()
}

const coastStart=21.5,snowStart=coastStart+sceneryDuration,openStart=snowStart+6,sceneryFade=.56
let landscape
function journey(t){
 if(t<8){
  if(!scene){
   scene='pack';document.body.classList.add('workshop')
   $('section').innerHTML='<small>✦　CHRISTMAS ATELIER　✦</small><h2>星光正在打包</h2><p>有人为你准备了一份惊喜</p>'
  }
  if(t>=6&&scene!=='star'){scene='star';chime()}
  else if(t>=3.65&&scene==='pack'){scene='lid';note(28)}
  return moonlight(t)
 }
 if(t<14){
  if(scene!=='fly'){
   scene='fly';document.body.classList.add('workshop')
   $('section').innerHTML='<small>✦　CHRISTMAS EXPRESS　✦</small><h2>驯鹿启程</h2><p>穿过星夜，去见你</p>'
   chime();wind()
  }
  return moonlight(t)
 }
 document.body.classList.remove('workshop')
 if(t>=coastStart&&t<snowStart){
  const elapsed=t-coastStart
  const next=elapsed<sceneryDuration/2?'coast':'alpine'
  if(scene!==next){
   scene=next;chime();document.body.classList.remove('stage')
   if(next==='coast')wind()
   $('section').replaceChildren()
   $('footer').replaceChildren()
   $('footer').className=''
  }
  if(!landscape){
   const image=document.createElement('canvas')
   landscape={image,draw:createScenery(image)}
  }
  landscape.draw(elapsed,W,H,dpr)
  ctx.save()
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=ease(Math.min(elapsed,snowStart-t)/sceneryFade)
  ctx.drawImage(landscape.image,0,0,W,H)
  ctx.restore()
  return
 }
 let next=t<coastStart?'earth':t<openStart?'snow':'open'
 if(scene!==next){
  scene=next;chime();if(next==='snow')wind();$('footer').innerHTML=''
  document.body.classList.add('stage')
  $('section').innerHTML='<small>✦　CHRISTMAS EXPRESS　✦</small><h2></h2><p></p>'
  $('h2').textContent={earth:data[1]===data[3]?'同城星旅':data[1]+' → '+data[3],snow:'抵达 '+data[3],open:data[2]+'，你的圣诞礼物到了'}[next]
  $('p').textContent={earth:data[1]===data[3]?'就在同一片星空下':'原来，想念也可以被丈量',snow:'听，雪落下的声音',open:'有人把一份心意，封存在这束星光里'}[next]
  if(next==='earth')$('footer').className='mileage'
  else $('footer').className=''
  if(next==='open')$('footer').innerHTML='<button class="gold" onclick="reveal()">轻触拆开礼物</button>'
 }
 if(t>=snowStart&&t<openStart){
  if(window.TreeStage){
   TreeStage.renderSnowTransition(ctx,t-snowStart,{
    W,H,T,
    drawBox:revealAlpha=>silkBox(X,Y+H*.045+sin(T*1.8)*7,S*.76,0,revealAlpha,true)
   })
  }else{
   const f=ease((t-snowStart)/6)
   silkBox(X,Y+H*.045+sin(T*1.8)*7,S*.76,0,f,true)
  }
 }else if(t<coastStart)globe(t-14)
 else{
  silkBox(X,Y+H*.045+sin(T*1.8)*7,S*.76,0,1,true)
  foregroundBokeh(1)
 }
}
function frame(now){
 requestAnimationFrame(frame)
 T=now/1000
 const t=(now-start)/1000
 const useTreeStage=(mode==='reveal'||mode==='letter')&&window.TreeStage&&(mode==='letter'||treeSwitched||t>=1.15)
 const treeSec=mode==='letter'?10:useTreeStage?(treeSwitched?(now-treeStart)/1000:t-1.15):-1
 const fwThreshold=activeTree===0?4.45:activeTree===1?4.2:1.8
 const fireworksActive=mode==='letter'||(mode==='reveal'&&treeSec>=fwThreshold)
 window.StarAudio?.update({
  mode,scene,t,
  snowElapsed:mode==='play'&&t>=snowStart?t-snowStart:-1,
  activeTree,treeSec,isTree:true,fireworksActive
 })
 if(landscape&&(mode!=='play'||t<coastStart||t>=snowStart))landscape=null
 if(mode==='receive')return moonlight(matchMedia('(prefers-reduced-motion: reduce)').matches?2:t)
 if(mode==='unseal'){
  if(t<1.32)return moonlight(t)
  return play()
 }
 if(mode==='pack'){
  if(t>=4.1)share()
  else{
   if(t>=2.92&&scene!=='sealed'){scene='sealed';chime()}
   else if(t>=1.48&&!scene){scene='gather';note(31)}
   return moonlight(t)
  }
 }
 if(mode==='home'||mode==='edit'||mode==='share')return moonlight()
 const fullLandscape=mode==='play'&&t>=coastStart+sceneryFade&&t<=snowStart-sceneryFade
 if(!fullLandscape&&!useTreeStage&&(mode!=='play'||t>=14)){
  background(mode==='play'&&t>snowStart-.8||mode==='reveal'||mode==='letter')
 }
 if(mode==='play')journey(t)
 else if(mode==='reveal'||mode==='letter'){
  const f=mode==='letter'?10:t,cx=stageCenter()
  if(useTreeStage){
   const isLetter=mode==='letter'&&W>=800&&W>H
   TreeStage.renderTree(ctx,activeTree,treeSec,{
    W,H,T,cx,turn,isLetter,
    reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches
   })
  }else if(f<1.15){
   silkBox(cx,Y+H*.045+sin(T*1.8)*6,S*.76,ease(f/1.15),1,true)
  }else{
   const dropP=clamp((f-1.05)/.62)
   const growP=clamp((f-1.62)/3.2)
   tree(growP,cx,dropP)
   if(f>4.5)fireworks(f-4.5,cx)
   foregroundBokeh(mode==='letter'?.72:1)
  }
  if(mode==='reveal'&&t>5.2&&!scene){
   scene='done'
   updateRevealFooter()
  }
 }else tree(1,X,1)
}
requestAnimationFrame(frame)

// 每颗星尘保留自己的位置和相位，避免逐帧随机产生闪烁。
const moonDust=seeds(2048)
// 转场复用信封和礼盒的实时粒子坐标，不依赖截图或定时器。
const sealPoints=new Float32Array(32000)
function ease(x){
 const u=clamp(x)
 return u*u*(3-2*u)
}
function moonlight(age=0){
 const packing=mode==='pack',sealed=mode==='share'
 const focus=packing?ease((age-.18)/.88)*(1-ease((age-3.25)/.85)):0
 const gather=ease((age-.8)/.78)
 const burst=ease((age-2.9)/.9)
 const desktop=W>=800&&W>H
 const c=ctx,scale=desktop?Math.min(W/790,H/424):Math.min(W/427,H/825),time=T*.85
 c.save()
 c.globalCompositeOperation="source-over";c.globalAlpha=1
 const flight=mode==='play'&&age>=8,atelier=mode==='play'&&!flight
 const elapsed=age-8,air=flight?ease((elapsed-1.45)/1.7):0
 const distant=flight?ease((elapsed-3.35)/2.65):0
 const visible=flight?ease(elapsed/.85)*(1-ease((elapsed-5)/.95)):1
 const opening=mode==='unseal',mail=mode==='receive'||opening
 const writing=mode==='edit'||sealed||packing||mail
 const center=flight?X+Math.min(W*.15,H*.24)*(1-2*ease((elapsed-.65)/4))*(1-distant):desktop&&!mail&&!atelier?W*(writing?.265+.235*focus:.705):X
 const skyGlow=c.createRadialGradient(center,Y,0,center,Y,Math.max(H,W)*.69)
 skyGlow.addColorStop(0,'#10414a');skyGlow.addColorStop(.56,'#01212c');skyGlow.addColorStop(1,'#00121e')
 if(distant>0)background(false)
 c.globalCompositeOperation="source-over";c.globalAlpha=1-distant
 c.fillStyle=skyGlow;c.fillRect(0,0,W,H)
 c.globalCompositeOperation='lighter'
 for(const [u,v,a,b] of sky.slice(0,310)){
  c.globalAlpha=(1-distant)*(.12+.65*a*a*(.5+.5*sin(time*2+b*80)))
  const size=2+9*b*b
  c.drawImage(lights[6],(u*W+T*a*3)%W,v*H+sin(time+u*24)*5,size,size)
 }
 // 雪橇先横向加速，再仰起并向地球中心收远。
 const flightY=H*(.67-.048*air-.102*distant)
 c.translate(center,flight?flightY:atelier?H*.60:mail?H*.512:writing?H*(.625-.125*focus):desktop?H*.545:Y+7);
 const zoom=flight?Math.min(W/655,H/480)*(.82+.08*air-.76*distant):atelier?Math.min(W/505,H/438):mail?Math.min(W/420,H/395):scale*(1+.32*focus)
 c.scale(zoom,zoom);c.translate(-200,-200)
 // 月晕和远处星云
 for(const [x,y,r,opacity] of [[310,59,105,.14],[134,155,130,.06],[210,315,180,.04]]){
  const glow=c.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,'#9bdff9');glow.addColorStop(1,'#9bdff900')
  c.globalAlpha=opacity;c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.fillStyle='#d5efff'
 let bundle=flight?400:atelier?256:mail?200:sealed?160:writing?128:0
 let source=0,target=0,turns=0,collect=false,morph=false,delay=0
 let letterDust=false,carrying=false
 function silk(x,y,a,b,d,e,u,v,width=4,opacity=1,visibility=1){
  // 沿三次贝塞尔曲线铺开粒子，中心密集，外围随风逸散。
  const offset=bundle*317
  const density=mob?.42:1
  const count=moonCounts[bundle++]??=Math.max(16,Math.round((75+Math.hypot(u-x,v-y)*4+width*14)*Math.sqrt(opacity)*density))
  const wind=sin(time*1.6+x*.03)
  if(!visibility)return
  c.globalAlpha=visibility*opacity*(width<6?.36:.54)
  for(let i=0;i<count;i++){
   const [phase,r,h,size]=moonDust[(offset+i)%moonDust.length]
   const t=(phase+time*(.08+.14*size))%1,k=1-t,m=3*k*t
   const spread=(.20+m)*width*r*(.24+.76*r)+r**6*7*(1-k*k)
   const angle=h*tau+.85*sin(time*1.6+t*5+r*6)
   let px=x*k*k*k+m*(k*a+t*d)+u*t*t*t+spread*cos(angle)
   let py=y*k*k*k+m*(k*b+t*e)+v*t*t*t+spread*sin(angle)+m*wind*width*.15
   if(flight){
    const presence=carrying&&elapsed<1?1:visible
    px+=(1-presence)*230*cos(phase*tau)*size
    py+=(1-presence)*160*sin(phase*tau)*size
    c.globalAlpha=visibility*opacity*.46*presence
   }
   if(atelier&&!(carrying&&age>6)){
    const scatter=1-ease((age-.54*r)/1.25)+ease((age-6.88-.34*r)/.75)
    px+=scatter*(120+275*size)*cos(phase*tau+scatter*2)
    py+=scatter*(95+164*size)*sin(phase*tau+scatter*2)
    c.globalAlpha=visibility*opacity*.47*(1-scatter*.96)
   }
   if(letterDust){
    const scatter=opening?ease((age-.36-.3*h)/.65):1-ease((age-.54*r)/1.14)
    const direction=phase*tau+scatter*(opening?1.4:-1.4)
    const travel=scatter*(110+size*285)
    px+=cos(direction)*travel
    py+=sin(direction)*travel*.67-(opening?scatter*118:0)
    c.globalAlpha=opacity*.53*(1-scatter*.92)
   }
   if(collect){
    sealPoints[source++]=px*cos(turns)-py*sin(turns)
    sealPoints[source++]=px*sin(turns)+py*cos(turns)
    continue
   }
   if(morph){
    const index=target++*2%source
    const q=ease((age-.65-.3*r)/.7)
    const arrive=ease((age-1.44-delay-.26*h)/.68)
    const swirl=q*(1-arrive),angle=phase*tau+age*4
    const orbit=(size*27+sin(PI*q)*60+sin(PI*arrive)*35)*swirl
    px=sealPoints[index]*(1-q)+orbit*cos(angle)+px*arrive
    py=sealPoints[index+1]*(1-q)+orbit*sin(angle)*.68+py*arrive-34*swirl*ease((age-1.5)/.8)
   }
   const radius=(.48+.78*size*size)*(.84+.24*sin(time*3+h*53))*(.52+m)
   c.fillRect(px,py,radius,radius)
   if(size>.989)c.drawImage(lights[6],px-4,py-4,9,9)
  }
 }
 if(atelier){workshop(age,silk,()=>{carrying=true});c.restore();return}
 if(writing){
  if(!desktop&&!packing&&!mail){c.restore();return}
  const blend=mail?0:sealed?1:gather
  c.translate(200,200+blend*2+5*sin(time*1.5))
  c.rotate(mail?.024*sin(time):-.14+.06*blend+.025*sin(time))
  if(mail){
   // 两股细星尘在信封背后交汇，中心留给封印。
   const fade=opening?1-ease(age):ease(age/1.35)
   for(const side of [-1,1]){
    for(let i=0;i<5;i++){
     const wave=sin(time+i*.5)*14
     silk(side*380,-52+i*9,side*242,112+wave,side*166,-30+i*12,side*68,22,12,.23,fade)
    }
   }
   letterDust=true
  }else for(let i=0;i<7;i++){
   silk(-300+9*blend,85+i*9+17*blend,-80+12*blend,80+12*i+10*blend,118-28*blend,65+i*3+12*blend,211+3*blend,-40+sin(time+i*.4)*(26+2*blend),9,.24,1-focus)
  }
  if(!sealed){
   collect=packing
   const flap=opening?10-98*ease(age/.58):10
   // 信封的折痕和边缘共用首页的粒子流。
   for(const [x,y,u,v] of [[-86,-52,86,-52],[86,-52,86,52],[86,52,-86,52],[-86,52,-86,-52],[-86,-52,0,flap],[86,-52,0,flap],[-86,52,-20,-4],[86,52,20,-4]]){
    silk(x,y,(2*x+u)/3,(2*y+v)/3,(x+2*u)/3,(y+2*v)/3,u,v,3)
   }
   for(let i=0;i<4;i++){
    silk(0,22,0,8,1,2,14,0,2)
    if(collect)turns+=PI/2;else c.rotate(PI/2)
   }
   collect=false
   if(mail){
    const light=opening?1-ease(age/.8):ease((age-.86)/.75)
    if(light>0)sparkle(0,0,light*(opening?22+age*48:15+2*sin(time*2)),6)
   }else{
    c.globalAlpha=.85*(1-gather);c.drawImage(lights[6],-20,-20,40,40)
   }
   if(!packing){c.restore();return}
  }
  bundle=167
  morph=packing
  // 用同一股粒子流勾勒盒盖、盒身和缎带。
  for(const [x,y,u,v] of [[-83,-34,83,-34],[-83,-12,83,-12],[-83,-34,-83,-12],[83,-34,83,-12],[-76,-12,-76,73],[76,-12,76,73],[-76,73,76,73],[-11,-34,-11,73],[11,-34,11,73]]){
   delay=(y===-34 && v===73) ? .49 : (y===-34 || v===-12) ? .29 : 0
   silk(x,y,(2*x+u)/3,(2*y+v)/3,(x+2*u)/3,(y+2*v)/3,u,v,3)
  }
  delay=.71
  for(const side of [-1,1]){
   const flutter=sin(time*2+side)*4
   silk(0,-34,side*22,-88+flutter,side*73,-86,side*55,-52,6)
   silk(side*55,-52,side*48,-39,side*24,-34,0,-34,5)
   silk(0,-34,side*32,-22,side*28,6,side*53,14+flutter,6,.68)
  }
  const glow=sealed?1:ease((age-2.55)/.42)
  for(const [a,b,d,f] of sky.slice(0,230)){
   const t=(a+time*.12)%1
   dot((b-.5)*(175+64*t),69-175*t,2+f*4,6,d*sin(PI*t)*glow)
   if(packing&&burst>0&&burst<1){
    const radius=(30+110*b)*Math.sqrt(burst)
    dot(radius*cos(a*tau),-34+radius*sin(a*tau),3+6*d,6,(1-burst)*f)
   }
  }
  if(packing){
   const pulse=sin(PI*ease((age-.98)/1.05))
   if(pulse>0)sparkle(0,0,36*pulse,6)
  }
  if(glow>0)sparkle(0,-34,(12+sin(time*2)*3)*glow+26*sin(PI*Math.sqrt(burst)),6)
  c.restore();return
 }
 if(!flight){
 c.save()
 c.globalAlpha=.94;c.fillStyle='#e8f8ff'
 c.fill(new Path2D('M310 30 C354 55 318 112 279 85 C322 104 341 51 310 30'))
 c.restore()


 for(const [x,y] of [[-244,35],[-42,64],[207,35],[273,90],[364,80],[238,153],[23,280],[188,329],[367,340]]){
  const r=3+1.6*sin(time*1.4+x)
  c.globalAlpha=.48;c.drawImage(lights[6],x-r*2,y-r*2,r*4,r*4)
  c.beginPath();c.moveTo(x,y-r);c.lineTo(x+.6,y-.5);c.lineTo(x+r*.7,y)
  c.lineTo(x+.6,y+.5);c.lineTo(x,y+r);c.lineTo(x-.6,y+.5)
  c.lineTo(x-r*.7,y);c.lineTo(x-.6,y-.5);c.fill()
 }
 }
 const beat=flight?elapsed*5.2+elapsed*elapsed*.36:time*2.65
 const lift=8*sin(beat),bob=5*sin(beat-.9)
 if(flight){
  // 高速星流长尾与汇聚成地球大气晕的自然过渡（启程 -> 星球旅行无缝衔接）
  c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  for(const [u,v,a,b] of sky){
   const q=(u+elapsed*(.04+.19*b)+air*.36)%1
   const theta=u*tau+elapsed*1.8
   const x=q*W,y=(v*H+air*H*.16*b)%H
   const radius=S*.455*(.84+.16*distant)
   const gx=x+(X+radius*cos(theta)-x)*distant,gy=y+(Y+radius*sin(theta)-y)*distant
   if(distant<.65&&b>.45){
    const streak=(10+b*b*42)*(.3+.7*air)*(1-distant/.65)
    c.strokeStyle=a>.76?'rgba(255,230,170,.36)':'rgba(150,226,252,.32)'
    c.lineWidth=.8+b*1.2;c.beginPath();c.moveTo(gx,gy);c.lineTo(gx+streak,gy-streak*.14);c.stroke()
   }
   dot(gx,gy,1.8+a*5.5,distant>.45?4:6,a*(.12+.48*air)*clamp((6-elapsed)*5))
  }
  // 启程末段在画面中心预先浮现柔和极光地球光晕，与 t=14 的星球旅行丝滑对接
  if(distant>.25){
   const pre=ease((distant-.25)/.75),pr=S*.455*.84
   const pg=c.createRadialGradient(X,Y,pr*.68,X,Y,pr*1.32)
   pg.addColorStop(0,`rgba(16,74,104,${.24*pre})`)
   pg.addColorStop(.55,`rgba(92,216,242,${.18*pre})`)
   pg.addColorStop(1,'rgba(12,56,92,0)')
   c.fillStyle=pg;c.fillRect(X-pr*1.35,Y-pr*1.35,pr*2.7,pr*2.7)
  }
  c.restore()
  c.translate(200,200);c.rotate(.19*air+.025*sin(beat));c.translate(-200,-200)
  // 缎带礼盒沿抛物线落到雪橇后座。
  const land=ease(elapsed/1.25)
  carrying=true
  c.save();c.translate(361+14*(1-land),198+bob-147*(1-land)-22*sin(land*PI))
  c.rotate(.36*(1-land));c.fillStyle='#ffe5ad'
  for(const [x,y,u,v] of [[-16,-14,16,-14],[16,-14,16,13],[16,13,-16,13],[-16,13,-16,-14],[-17,-8,17,-8],[0,-14,0,13]]){
   silk(x,y,(x*2+u)/3,(y*2+v)/3,(x+2*u)/3,(y+2*v)/3,u,v,2)
  }
  for(const side of [-1,1])silk(0,-14,side*10,-30,side*25,-17,0,-14,2)
  dot(0,-14,10,0,elapsed<1?1:visible)
  carrying=false
  c.restore()
 }

 // 守护神丝绸轻烟风带（连续流光薄纱 + 零星暖金微星，统一全片风格）
 c.save();c.lineCap='round'
 for(let s=0;s<9;s++){
  const f=(s/8-.5)*2,wv=sin(time*1.6+s*.7)*14
  const aSilk=(flight?.24+.14*air:.20)*visible*(1-Math.abs(f)*.55)
  c.strokeStyle=s===4?`rgba(225,248,255,${aSilk*1.35})`:`rgba(135,214,244,${aSilk})`
  c.lineWidth=s===4?1.3:2.8+Math.abs(f)*3.2
  c.beginPath();c.moveTo(328,248+bob+f*5)
  if(flight)c.bezierCurveTo(442,250+f*9,536,223+wv+f*18,860,198+f*32)
  else c.bezierCurveTo(435+f*12,325+f*8,215-f*28,319+wv+f*10,30-f*45,385+f*12)
  c.stroke()
 }
 c.restore()

 for(let i=0;i<14;i++){
  if(flight) silk(328,248+bob,442,250+i*1.7,536,223+i*7+25*sin(time+i*.1),880,200+i*17,13,.16+.11*air)
  else silk(328,248+bob,435+i*6,325+i*3,215-i*17,319+i*4+12*sin(time),30-i*31,385+i*4,14,.19)
 }
 c.save();c.translate(0,lift)
 // 守护神轻烟体积内光 + 顺滑丝绸轮廓（让烟雾驯鹿更有立体呼吸感）
 c.save()
 const deerGlow=c.createRadialGradient(118,164,12,132,172,110)
 deerGlow.addColorStop(0,`rgba(202,244,255,${.20*visible})`)
 deerGlow.addColorStop(.5,`rgba(120,204,238,${.09*visible})`)
 deerGlow.addColorStop(1,'rgba(70,150,200,0)')
 c.fillStyle=deerGlow;c.beginPath();c.ellipse(130,172,88,42,-.12,0,tau);c.fill()
 c.restore()
 for(let i=0;i<26;i++){
  const [sa,sb,sc,sd]=sky[i+360]
  dot(45+sa*200+sin(time*1.3+sd*18)*6,80+sb*170+cos(time+sc*18)*6,1.2+sc*2.6,sd>.35?0:1,visible*(.32+.46*sin(time*2.6+sd*40)))
 }
 c.fillStyle='#d5efff'
 // 肩部先抬起，脊背和后胯依次跟随。所有光点沿身体流向尾端。
 const arch=6*sin(beat-.8),hip=6*sin(beat-1.5)-lift
 const nod=5*cos(beat),neck=4*sin(beat+.6)
 silk(65+neck,114+nod,66+neck,135,48,157,80,184,4,.85)
 silk(75+neck,110+nod,80+neck,137,92,149,115,154+arch,5,.78)
 silk(66+neck,112+nod,42,165,78,214+arch,141,195+hip*.5,10,.85)
 silk(76+neck,107+nod,85,161,117,165+arch,180,159+hip,7,.84)
 silk(71+neck,110+nod,62,174,132,147+arch,199,178+hip,17,.78)
 silk(67+neck,120+nod,49,205,119,182+arch,182,193+hip,21,.72)
 silk(77+neck,127+nod,74,212,150,154+arch,192,204+hip,22,.64)
 silk(82,176,126,218+arch,162,186+hip,192,205+hip,9,.69)
 silk(144,162+arch,189,149+hip,204,172+hip,198,201+hip,10)
 silk(189,179+hip,208,180+hip,215,163+hip,229,160+hip+nod,7,.72)
 for(let i=0;i<3;i++){
  const drift=20*sin(time*1.6+i)
  silk(69,146,127,109+i*25,185,186+hip+drift,258,152+i*22+drift,9,.23)
 }
 // 两侧腿错开步幅，膝和蹄共用相邻曲线的端点。
 for(const side of [-1,1]){
  const stride=sin(beat+side*.94),ground=flight?1-air:0
  const k=28+side*9+stride*9+ground*(45+stride*12),h=205+side*9+stride*10+ground*5
  const a=side===1?.95:.55,ankle=51+side*8+stride*16+ground*(24+stride*24)
  silk(82,175,80,196,k+4,h-14,k,h,8,a)
  silk(k,h,k-3,h+8,ankle-11,238+stride*14,ankle,248+stride*14,4,a)
  silk(ankle,248+stride*14,ankle+3,250+stride*14,ankle+5,254+stride*14,ankle+5,257+stride*14,3,a)
  const heel=220+side*14+stride*8-ground*36,foot=262+side*13+stride*12-ground*(83+stride*48)
  silk(177,184+hip,162,214+hip,heel-14,218,heel,238+stride*15,12,a)
  silk(heel,238+stride*15,heel+6,253+stride*15,foot-4,262+side*9,foot,273+side*9,4,a)
 }
 c.save();c.translate(72+neck,113+nod);c.rotate(.085*cos(beat+.4));c.translate(-72,-113)
 silk(43,123,51,110,63,100,78,103,10,.9)
 silk(58,118,75,118,82,106,79,100,6,.8)
 silk(73,103,84,87,94,97,104,83,4)
 silk(43,124,43,119,62,90,78,99,2,.85)
 silk(44,126,56,127,64,117,70,116,2,.7)
 silk(59,100,36,105,45,92,32,88,4)
 c.globalAlpha=visible;c.drawImage(lights[6],52,99,17,17)
 for(const side of [-1,1]){
  c.save();c.translate(side<0?64:74,98);c.scale(side*(side<0?.53:1),1)
  silk(0,0,10,-46,69,-25,80,-83,6)
  silk(13,-23,-1,-44,32,-56,18,-77,3)
  silk(32,-36,55,-61,34,-54,49,-80,3)
  silk(50,-44,85,-46,99,-58,104,-72+sin(time)*6,3)
  silk(64,-55,84,-76,58,-68,65,-92,2)
  silk(25,-33,17,-47,4,-41,2,-60,2,.7)
  silk(77,-49,93,-59,99,-41,118,-64,2,.8)
  silk(6,-16,23,-51,110,-9,136,-75+sin(time)*12,7,.32)
  c.restore()
 }


 c.restore()
 c.restore()
 const lean=7*sin(beat-1.6),hand=292+lean*.5
 silk(75,148+lift,157,234,247,212,hand,192+bob,1.2,.66)
 silk(75,145+lift,164,211,228,211,hand,192+bob,1,.49)
 c.save();c.translate(0,bob)
 // 身体重心围绕座位前后移动，手和缰绳相连。
 silk(hand,192,298,200,314+lean,207,331+lean,185,8)
 silk(284+lean*.5,187,292,198,313+lean,191,330+lean,183,5)
 silk(326+lean,179,344+lean,175,354,197,355,219,12)
 silk(327+lean,180,310,211,299,194,293,219,10)
 silk(294,218,305,198,341+lean,209,354,221,14)
 silk(329+lean,181,326,212,370,181,391,198+nod,8,.43)
 c.save();c.translate(lean,2*cos(beat))
 silk(307,173,296,188,329,193,334,168,9,.64)
 silk(309,175,294,188,308,201,342,195+nod,8,.64)
 silk(306,178,322,182,329,164,334,171,5,.55)
 silk(308,174,312,168,324,164,335,169,4)
 const tip=151+6*sin(time*2)
 silk(308,171,326,131,359,180,385,tip,9)
 silk(309,180,320,201,352,183,365,190+sin(time)*6,5,.47)
 silk(304,180,313,192,321,195,348,198+sin(time*2)*4,4,.46)
 c.globalAlpha=visible;c.drawImage(lights[6],374,tip-10,21,21)
 c.restore()
 silk(265,203,295,241,353,223,376,210,5)
 silk(265,203,282,246,314,244,369,227,6)
 silk(278,218,308,242,338,219,370,221,9,.76)
 silk(353,226,372,219,369,185,396,201,5)
 silk(367,227,382,213,376,202,396,201,4)
 silk(267,206,257,192,282,194,276,205,3)
 silk(264,230,265,271,342,242,398,242,3)
 silk(264,230,263,214,280,224,273,230,2)
 silk(294,235,300,246,290,247,285,249,2)
 silk(360,229,353,242,372,242,377,243,2)
 c.restore()

 for(const [u,v,a,b] of sky.slice(0,40)){
  const size=10+38*b
  c.globalAlpha=.045+.09*a
  c.drawImage(lights[6],(u*W+time*14)%W,H*(.78+.23*v)+sin(time+u*18)*15,size,size)
 }
 c.restore()
}
