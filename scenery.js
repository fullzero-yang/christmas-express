// 海面和雪山各 5.5 秒，主旅程与独立样片共用同一条时间轴。
const sceneryDuration=11
function createScenery(canvas){
// 与首页 moonlight 共用同一套造型坐标、粒子密度和叠色方式。
const c=canvas.getContext('2d')
const layer=document.createElement('canvas'),ink=layer.getContext('2d')
const {sin,cos,PI}=Math,tau=PI*2
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
let state=959
const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
const seeds=n=>Array.from({length:n},()=>[random(),random(),random(),random()])
const moonDust=seeds(2048),moonCounts=[],sky=seeds(340),waves=seeds(12500)
const makeGlow=(rgb,size=48)=>{
 const g=document.createElement('canvas')
 g.width=g.height=size
 const b=g.getContext('2d'),r=size/2,h=b.createRadialGradient(r,r,0,r,r,r)
 for(const [at,alpha] of [[0,1],[.12,.92],[.28,.44],[.56,.11],[1,0]])h.addColorStop(at,`rgba(${rgb},${alpha})`)
 b.fillStyle=h;b.fillRect(0,0,size,size)
 return g
}
const glow=makeGlow('222,248,255')
const warmGlow=makeGlow('255,222,158')
const champagne='#f6c978',crimson='#cf5462',silver='#d8f1ff',iceWhite='#f2fbff'
let W,H,dpr
function light(x,y,r,a,sprite=glow){
 c.globalAlpha=a;c.drawImage(sprite,x-r,y-r,2*r,2*r)
}
function night(t,alpine){
 const x=W*.80,y=H*.16,r=Math.min(W*.082,H*.072)
 const g=c.createRadialGradient(W*.56,H*.42,0,W*.56,H*.42,Math.max(W,H)*.76)
 g.addColorStop(0,'#0b3644');g.addColorStop(.48,'#041d31');g.addColorStop(1,'#020c1d')
 c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H)
 // 极淡的远空月色薄雾，给深蓝夜空留出空气感。
 const skyMist=c.createRadialGradient(x,y,r*.5,x,y,Math.max(W,H)*.55)
 skyMist.addColorStop(0,'rgba(255,224,168,.11)')
 skyMist.addColorStop(.32,'rgba(116,196,214,.05)')
 skyMist.addColorStop(1,'rgba(4,20,38,0)')
 c.fillStyle=skyMist;c.fillRect(0,0,W,H)
 c.globalCompositeOperation='lighter';c.fillStyle=silver
 for(const [u,v,a,b] of sky){
  const sx=(u*W+t*a*7)%W,sy=v*H+sin(t*.9+u*24)*4
  const blink=.5+.5*sin(t*1.5+b*80)
  const dim=alpine>0&&v>.58?1-alpine*.65:1
  light(sx,sy,.9+3.8*b*b,(.1+.58*a*a*blink)*dim)
  if(a>.962&&v<.66){
   const k=2.2+1.8*blink
   light(sx,sy,k*2.1,.45*dim)
   c.globalAlpha=(.55+.35*blink)*dim
   c.beginPath();c.moveTo(sx,sy-k);c.lineTo(sx+.48,sy-.45);c.lineTo(sx+.72*k,sy)
   c.lineTo(sx+.48,sy+.45);c.lineTo(sx,sy+k);c.lineTo(sx-.48,sy+.45)
   c.lineTo(sx-.72*k,sy);c.lineTo(sx-.48,sy-.45);c.fill()
  }
 }
}
function moon(){
 // 新月放在极光之后绘制，确保月牙边缘永远清透锐利，不被极光烧成白团。
 const x=W*.80,y=H*.16,r=Math.min(W*.082,H*.072)
 c.save();c.globalCompositeOperation='lighter'
 c.translate(x,y);c.scale(r/37,r/37);c.translate(-303,-63)
 const outer=c.createRadialGradient(314,60,0,314,60,165)
 outer.addColorStop(0,'rgba(255,226,170,.22)')
 outer.addColorStop(.45,'rgba(148,214,230,.07)')
 outer.addColorStop(1,'rgba(120,180,220,0)')
 c.fillStyle=outer;c.globalAlpha=1;c.fillRect(140,-105,340,340)
 const inner=c.createRadialGradient(316,60,0,316,60,54)
 inner.addColorStop(0,'rgba(255,244,214,.28)')
 inner.addColorStop(1,'rgba(255,220,150,0)')
 c.fillStyle=inner;c.fillRect(256,0,120,120)
 c.globalCompositeOperation='source-over'
 c.fillStyle='#fff1cc';c.globalAlpha=.97
 c.fill(new Path2D('M310 30 C354 55 318 112 279 85 C322 104 341 51 310 30'))
 c.restore()
}
// 以接触海面的高度为坐标原点。镜头只跟随一部分水平和垂直位移。
function motion(t){
 const approach=smooth(t/2.18),rise=smooth((t-4.88)/2.12)
 const beat=t*6.8+.68*sin(t*1.45)
 // 穿入谷底、仰升翻过山口，随后向远处的山谷滑行。
 const descend=smooth((t-7)/1.7),climb=smooth((t-8.72)/2.3),coast=smooth((t-11.26)/2.74)
 const bank=-.33*smooth((t-7)/1.12)+.37*smooth((t-8.41)/1.23)-.34*smooth((t-10.78)/1.62)
 return {beat,lift:8*sin(beat),bob:5*sin(beat-.9),air:1-approach+rise,
  x:62*(1-approach)-95*rise+116*descend-94*climb-62*coast,
  y:-260-82*(1-approach)-148*rise+86*descend-66*climb+72*coast,
  angle:.065-.17*(1-approach)+.17*rise+bank}
}
function frameAt(t){
 const {x,y,angle}=motion(t)
 const zoom=1-.22*(1-smooth(t/2.8))-.29*(smooth((t-4.9)/2.1))+.125*sin(PI*smooth((t-7)/3.8))-.06*smooth((t-11)/3)
 const scale=Math.min(W/542,H/472)*zoom
 const line=H*(.712-.055*smooth((H/W-1)/.9))
 return {scale,line,cx:W*.485-x*scale*.58,cy:line+y*scale,angle}
}
// 蹄尖的位置同时用于绘制腿部与触水判定。
function step(beat,side){
 const phase=beat+side*.97,stride=sin(phase)
 return {knee:32+side*8+stride*16,ankle:61+side*9+stride*39,
  front:242+side*5+19*cos(phase),heel:202+side*12-stride*15,
  foot:217+side*10-stride*32,rear:235+side*5-17*cos(phase)}
}
function actor(t,c){
 const time=t*.85
 const {beat,lift,bob}=motion(t)
 let bundle=0
 function silk(x,y,a,b,d,e,u,v,width=4,opacity=1,spark=glow){
  // 沿三次贝塞尔曲线铺开粒子，中心密集，外围随风逸散。
  const offset=bundle*317
  const mob=W<800
  const count=moonCounts[bundle++]??=Math.max(16,Math.round((75+Math.hypot(u-x,v-y)*4+width*14)*Math.sqrt(opacity)*(mob?.42:1)))
  const wind=sin(time*1.6+x*.03)
  c.globalAlpha=opacity*(width<6?.36:.52)
  for(let i=0;i<count;i++){
   const [phase,r,h,size]=moonDust[(offset+i)%moonDust.length]
   const t=(phase+time*(.08+.14*size))%1,k=1-t,m=3*k*t
   const spread=(.20+m)*width*r*(.24+.76*r)+r**6*7*(1-k*k)
   const angle=h*tau+.85*sin(time*1.6+t*5+r*6)
   const px=x*k*k*k+m*(k*a+t*d)+u*t*t*t+spread*cos(angle)
   const py=y*k*k*k+m*(k*b+t*e)+v*t*t*t+spread*sin(angle)+m*wind*width*.15
   const radius=(.48+.78*size*size)*(.84+.24*sin(time*3+h*53))*(.52+m)
   c.fillRect(px,py,radius,radius)
   if(size>.988)c.drawImage(spark,px-4.5,py-4.5,9,9)
  }
 }
 c.save();c.translate(0,lift)
 // 肩部先抬起，脊背和后胯依次跟随。所有光点沿身体流向尾端。
 const arch=6*sin(beat-.8),hip=6*sin(beat-1.5)-lift
 const nod=5*cos(beat),neck=4*sin(beat+.6)
 c.fillStyle=silver
 silk(65+neck,114+nod,66+neck,135,48,157,80,184,4,.88)
 silk(75+neck,110+nod,80+neck,137,92,149,115,154+arch,5,.82)
 silk(66+neck,112+nod,42,165,78,214+arch,141,195+hip*.5,10,.88)
 silk(76+neck,107+nod,85,161,117,165+arch,180,159+hip,7,.86)
 silk(71+neck,110+nod,62,174,132,147+arch,199,178+hip,17,.78)
 silk(67+neck,120+nod,49,205,119,182+arch,182,193+hip,21,.72)
 silk(77+neck,127+nod,74,212,150,154+arch,192,204+hip,22,.64)
 silk(82,176,126,218+arch,162,186+hip,192,205+hip,9,.72)
 silk(144,162+arch,189,149+hip,204,172+hip,198,201+hip,10)
 silk(189,179+hip,208,180+hip,215,163+hip,229,160+hip+nod,7,.74)
 for(let i=0;i<3;i++){
  const drift=20*sin(time*1.6+i)
  silk(69,146,127,109+i*25,185,186+hip+drift,258,152+i*22+drift,9,.24)
 }
 // 两侧腿错开步幅，膝和蹄共用相邻曲线的端点。
 for(const side of [-1,1]){
  const {knee,ankle,front,heel,foot,rear}=step(beat,side)
  const a=side===1?.95:.55,h=197+side*7+9*sin(beat+side*.97)
  silk(82,175,80,196,knee+4,h-14,knee,h,8,a)
  silk(knee,h,knee-3,h+8,ankle-11,front-18,ankle,front-9,4,a)
  silk(ankle,front-9,ankle+3,front-7,ankle+5,front-3,ankle+5,front,3,a)
  silk(177,184+hip,162,214+hip,heel-14,rear-53,heel,rear-31,12,a)
  silk(heel,rear-31,heel+6,rear-18,foot-4,rear-11,foot,rear,4,a)
 }
 c.save();c.translate(72+neck,113+nod);c.rotate(.085*cos(beat+.4));c.translate(-72,-113)
 silk(43,123,51,110,63,100,78,103,10,.92)
 silk(58,118,75,118,82,106,79,100,6,.82)
 silk(73,103,84,87,94,97,104,83,4)
 silk(43,124,43,119,62,90,78,99,2,.88)
 silk(44,126,56,127,64,117,70,116,2,.72)
 silk(59,100,36,105,45,92,32,88,4)
 c.globalAlpha=.92;c.drawImage(glow,52,99,17,17)
 for(const side of [-1,1]){
  c.save();c.translate(side<0?64:74,98);c.scale(side*(side<0?.53:1),1)
  c.fillStyle=champagne
  silk(0,0,10,-46,69,-25,80,-83,6,1,warmGlow)
  silk(13,-23,-1,-44,32,-56,18,-77,3,1,warmGlow)
  silk(32,-36,55,-61,34,-54,49,-80,3,1,warmGlow)
  silk(50,-44,85,-46,99,-58,104,-72+sin(time)*6,3,1,warmGlow)
  silk(64,-55,84,-76,58,-68,65,-92,2,1,warmGlow)
  silk(25,-33,17,-47,4,-41,2,-60,2,.72,warmGlow)
  silk(77,-49,93,-59,99,-41,118,-64,2,.82,warmGlow)
  silk(6,-16,23,-51,110,-9,136,-75+sin(time)*12,7,.3,warmGlow)
  c.restore()
 }
 c.restore()
 c.restore()
 const lean=7*sin(beat-1.6),hand=292+lean*.5
 c.fillStyle=champagne
 silk(75,148+lift,157,234,247,212,hand,192+bob,1.2,.72,warmGlow)
 silk(75,145+lift,164,211,228,211,hand,192+bob,1,.54,warmGlow)
 c.save();c.translate(0,bob)
 // 圣诞老人主体以星银与香槟金勾勒，仅在披风与帽身点缀克制的暗绯红，避免发粉发腻。
 c.fillStyle=silver
 silk(hand,192,298,200,314+lean,207,331+lean,185,7,.72)
 silk(284+lean*.5,187,292,198,313+lean,191,330+lean,183,4.5,.68)
 c.fillStyle=crimson
 silk(326+lean,179,344+lean,175,354,197,355,219,11,.68,warmGlow)
 silk(327+lean,180,310,211,299,194,293,219,9,.64,warmGlow)
 silk(294,218,305,198,341+lean,209,354,221,12,.58,warmGlow)
 c.fillStyle=champagne
 silk(329+lean,181,326,212,370,181,391,198+nod,7,.44,warmGlow)
 c.save();c.translate(lean,2*cos(beat))
 c.fillStyle=silver
 silk(307,173,296,188,329,193,334,168,9,.72)
 silk(309,175,294,188,308,201,342,195+nod,8,.72)
 silk(306,178,322,182,329,164,334,171,5,.62)
 silk(308,174,312,168,324,164,335,169,4,.82)
 const tip=151+6*sin(time*2)
 c.fillStyle=crimson
 silk(308,171,326,131,359,180,385,tip,8,.72,warmGlow)
 c.fillStyle=silver
 silk(309,180,320,201,352,183,365,190+sin(time)*6,5,.56)
 silk(304,180,313,192,321,195,348,198+sin(time*2)*4,4,.54)
 c.globalAlpha=.96;c.drawImage(warmGlow,373,tip-11,23,23)
 c.globalAlpha=.85;c.drawImage(glow,377,tip-7,15,15)
 c.restore()
 // 雪橇主体以香槟金雕花框架为主，内舱点缀极克制的绯红微光。
 c.fillStyle=champagne
 silk(265,203,295,241,353,223,376,210,5.2,.95,warmGlow)
 silk(265,203,282,246,314,244,369,227,6,.92,warmGlow)
 c.fillStyle=crimson
 silk(278,218,308,242,338,219,370,221,8,.56,warmGlow)
 c.fillStyle=champagne
 silk(353,226,372,219,369,185,396,201,4.8,.84,warmGlow)
 silk(367,227,382,213,376,202,396,201,4,.78,warmGlow)
 silk(267,206,257,192,282,194,276,205,3,.82,warmGlow)
 silk(264,230,265,271,342,242,398,242,3.4,1,warmGlow)
 silk(264,230,263,214,280,224,273,230,2.2,.88,warmGlow)
 silk(294,235,300,246,290,247,285,249,2.2,.85,warmGlow)
 silk(360,229,353,242,372,242,377,243,2.2,.85,warmGlow)
 c.restore()
}
// 用远密近疏的点列描出波峰与月光波道，海天交界自然雾化无硬切边。
function ocean(t,line,alpha){
 const depth=H-line,horizon=line-depth*.34
 const shade=c.createLinearGradient(0,horizon-depth*.65,0,H)
 shade.addColorStop(0,'rgba(3,20,34,0)')
 shade.addColorStop(.26,'rgba(7,38,54,.24)')
 shade.addColorStop(.46,'rgba(2,22,36,.74)')
 shade.addColorStop(1,'rgba(1,11,22,.96)')
 c.globalCompositeOperation='source-over';c.globalAlpha=alpha;c.fillStyle=shade;c.fillRect(0,horizon-depth*.65,W,H-horizon+depth*.65)
 // 用全屏柔光绘制月光在水面的暖金漫射，彻底避免矩形硬切边。
 c.globalCompositeOperation='lighter'
 c.save();c.translate(W*.80,horizon+depth*.34);c.scale(W*.44,depth*.95)
 const moonBand=c.createRadialGradient(0,0,0,0,0,1)
 moonBand.addColorStop(0,'rgba(255,222,158,.20)')
 moonBand.addColorStop(.42,'rgba(110,206,226,.08)')
 moonBand.addColorStop(1,'rgba(0,0,0,0)')
 c.globalAlpha=alpha;c.fillStyle=moonBand;c.fillRect(-1,-1,2,2)
 c.restore()
 // 极柔和的海天薄雾带，取代生硬的发光细线。
 const hMist=c.createLinearGradient(0,horizon-depth*.32,0,horizon+depth*.42)
 hMist.addColorStop(0,'rgba(140,218,236,0)')
 hMist.addColorStop(.46,'rgba(148,224,240,.085)')
 hMist.addColorStop(1,'rgba(140,218,236,0)')
 c.globalAlpha=alpha;c.fillStyle=hMist;c.fillRect(0,horizon-depth*.32,W,depth*.74)
 const glints=c.createLinearGradient(0,0,W,0)
 for(const [u,tint] of [[0,'#6fb4ea'],[.38,'#75e8e6'],[.66,'#8cd4f5'],[.80,'#ffe4ab'],[.91,'#84cef2'],[1,'#7ba8ea']])glints.addColorStop(u,tint)
 c.fillStyle=glints
 const waveStep=W<800?3:1
 for(let wi=0;wi<waves.length;wi+=waveStep){
  const [a,b,k,d]=waves[wi]
  const row=Math.floor(b*42),z=row/42
  const u=(a+7-t*(.03+.33*z*z))%1
  const x=u*W
  const ripple=sin(u*15+row*5+t*1.85)+.38*sin(u*31-row*2+t*3.1)
  const y=horizon+depth*(1.46*z**1.72+.044*z*ripple+.028*z*(k-.5)+.008*k)
  const moonPath=Math.exp(-Math.abs(u-.80+.024*ripple)*(20-9*z))
  const crest=.5+.5*sin(u*22+row*7+t*1.9+d*.3)
  const size=(.44+1.36*d*d)*(.48+z*1.08)*(waveStep>1?1.25:1)
  const shimmer=.035+.32*crest**4+.52*moonPath*(.42+.58*crest)
  c.globalAlpha=alpha*shimmer*(.38+.62*z)
  c.fillRect(x,y,size*(1.15+z*2.3+moonPath*2.1),size*.58)
  if(d>.973)light(x,y,2.4+4.2*z,alpha*(.12+.42*moonPath),moonPath>.28?warmGlow:glow)
 }
}
// 记录起水时的蹄尖和滑轨位置。水珠离开接触点后沿抛物线独立回落。
const drops=[]
for(let i=0;i<700;i++){
 const t=i/100,{beat,lift,bob,x,y,angle}=motion(t)
 const emit=(px,py,strength)=>{
  const dx=px-200,dy=py-260
  const h=y+260+dx*sin(angle)+dy*cos(angle)
  if(h<-12)return
  const origin=x+dx*cos(angle)-dy*sin(angle)
  const jet=110+random()*90
  for(let j=0;j<strength;j++){
   drops.push([t,origin,j%3?72+random()*260:jet+random()*20,j%3?42+random()*168:jet*.86+random()*18,random()])
  }
 }
 for(const side of [-1,1]){
  const {ankle,front,foot,rear}=step(beat,side)
  emit(ankle+5,front+lift,46)
  emit(foot,rear+lift,28)
 }
 emit(302,248+bob,22)
}
function spray(t,scale,line,alpha){
 const {x}=motion(t)
 for(const [start,origin,vx,vy,k] of drops){
  const age=t-start
  if(age<0)break
  if(age>.72)continue
  const h=(vy-252*age)*age
  if(h<0)continue
  const px=W*.485-(origin+vx*age-x*.42)*scale,py=line-h*scale+(k-.5)*6
  c.fillStyle=k>.72?iceWhite:'#8beeff'
  c.globalAlpha=alpha*(1-age/.72)*(.22+.62*k)
  c.fillRect(px,py,.55+k*1.1,.55+k*1.1)
  if(k>.955)light(px,py,4.4,.42*alpha)
 }
}
// 让粒子从滑轨末端逸出，沿雪橇刚刚经过的位置向远处卷起。
const stars=seeds(5200)
function wake(t,scale,line){
 const {x,air}=motion(t)
 for(let i=0;i<stars.length;i++){
  const [u,v,r,k]=stars[i],f=(u+t*(.78+.16*k))%1
  const {x:past,y,angle,bob}=motion(Math.max(0,t-.88*f))
  const dx=141,dy=bob-13
  const ribbon=(r-.5)*(k>.75?18:46)
  const px=W*.485-scale*(past-x*.42+dx*cos(angle)-dy*sin(angle)+315*f)
  const py=line+scale*(y+260+dx*sin(angle)+dy*cos(angle)+f*(22*sin(5*f-2*t+v*.73)+ribbon+10))
  const size=(.38+.92*k*k)*Math.min(1.55,scale)
  c.fillStyle=k>.84?iceWhite:champagne
  c.globalAlpha=(.22+.48*air)*(1-f*f)*(.32+.68*v)
  c.fillRect(px,py,size,size)
  if(k>.986)light(px,py,4.5,.32*(1-f),warmGlow)
 }
}
// 预绘可横向衔接的星尘雪岭：深邃山影融入夜色，仅以细腻银青星尘勾勒受光山脊与稀疏雪松。
function range(depth){
 const tile=document.createElement('canvas'),g=tile.getContext('2d')
 const width=1600
 tile.width=width;tile.height=740
 const ridge=new Float32Array(width+1)
 const noise=()=>random()*2-1
 function divide(a,b,height){
  if(b-a<2)return
  const middle=(a+b)>>1
  ridge[middle]=(ridge[a]+ridge[b])*.5+noise()*height
  divide(a,middle,height*.55);divide(middle,b,height*.55)
 }
 const summits=[]
 ridge[0]=ridge[width]=238
 let valley=0
 const peakCount=depth===0?5:6
 for(let i=1;i<=peakCount;i++){
  const end=i===peakCount?width:Math.round(i*width/peakCount+noise()*52)
  const peak=Math.floor(valley+(end-valley)*(.45+noise()*.2))
  summits.push(peak)
  ridge[peak]=(depth===0?115:depth===1?122:138)+noise()*38
  if(i<peakCount)ridge[end]=(depth===0?222:232)+noise()*26
  divide(valley,peak,24)
  divide(peak,end,24)
  valley=end
 }
 // 山体底色与夜空同源（深墨青到深海夜蓝），彻底摆脱厚重紫蓝实心块。
 const tones=[
  ['rgba(14,48,66,.78)','rgba(4,20,34,.92)','rgba(3,15,28,0)'],
  ['rgba(8,33,50,.88)','rgba(3,16,30,.97)','rgba(2,12,24,0)'],
  ['rgba(4,20,36,.95)','rgba(2,11,22,1)','rgba(2,10,20,1)']
 ][depth]
 const shade=g.createLinearGradient(0,95,0,540)
 shade.addColorStop(0,tones[0]);shade.addColorStop(.62,tones[1]);shade.addColorStop(1,tones[2])
 g.fillStyle=shade;g.beginPath();g.moveTo(0,740)
 for(let x=0;x<=width;x++)g.lineTo(x,ridge[x])
 g.lineTo(width,740);g.fill()
 // 轻盈银青星尘沿受光面（右侧朝向月亮）洒开，背光面深邃克制。
 g.globalCompositeOperation='lighter'
 const ridgeGain=[.64,.88,1][depth]
 for(let x=0;x<width;x++){
  const y=ridge[x],slope=ridge[(x+10)%width]-ridge[(x+width-10)%width]
  const lit=slope>0
  const fall=(lit?132:36)*(.38+random()*.74)
  const particles=lit?(depth===0?24:36):(depth===0?7:11)
  g.fillStyle=lit?(depth===2?'#e2f7ff':'#a8ecfa'):'#5f9bc2'
  for(let j=0;j<particles;j++){
   const f=random()**2.1,h=f*fall
   g.globalAlpha=(1-f)*(.04+.28*random())*(lit?1:.38)*ridgeGain
   g.fillRect(x+h*.44+noise()*(1+h*.06),y+h,random()*1.45,.55+random()*.8)
  }
  // 细锐月光银边，突出雪岭优雅的剪影轮廓。
  g.fillStyle=lit?iceWhite:'#82bede'
  g.globalAlpha=(lit?.64:.22)*ridgeGain
  g.fillRect(x,y+noise()*1.1,1.3,1.05)
  if(lit&&x%7===0){
   g.globalAlpha=.14*ridgeGain;g.drawImage(glow,x-5.5,y-5.5,11,11)
  }
 }
 // 极细的冰银侧脊线从主峰斜向散落，自然融进山谷雾气。
 for(const x of summits){
  for(let j=0;j<6;j++){
   let u=x,v=ridge[x]
   const lit=j%2===0
   const dx=(lit?1:-1)*(.26+random()*.78)
   const len=145+random()*60
   g.fillStyle=lit?'#ccf4ff':'#6ca6cc'
   for(let k=0;k<len;k++){
    u+=dx+noise()*1.05;v+=1.24
    g.globalAlpha=(lit?.52:.18)*ridgeGain*(1-k/len)**1.35
    g.fillRect(u+noise()*k*.04,v,1.15,1.15)
   }
  }
 }
 // 山谷腰部铺一层柔雾渐变，把山脚融化在云雾里，增强层次呼吸感。
 g.globalCompositeOperation='source-over'
 if(depth<2){
  const valleyMist=g.createLinearGradient(0,220,0,500)
  valleyMist.addColorStop(0,'rgba(12,52,68,0)')
  valleyMist.addColorStop(.5,'rgba(18,74,92,.22)')
  valleyMist.addColorStop(1,'rgba(4,20,34,.0)')
  g.fillStyle=valleyMist;g.fillRect(0,220,width,280)
 }
 // 前景雪松改为半透明冷雾 + 粒子落雪点描，彻底取代生硬纯黑三角形。
 if(depth===2)for(let i=0;i<95;i++){
  const x=Math.floor(random()*width),y=ridge[x]+34+random()*95,h=26+random()**2*68
  g.globalCompositeOperation='source-over'
  for(let j=1;j<=5;j++){
   const rw=h*(.045+j*.022),base=y-h+j*h/5
   g.fillStyle='rgba(4,22,36,.68)'
   g.beginPath();g.moveTo(x-rw,base);g.lineTo(x,base-h*.34);g.lineTo(x+rw,base);g.fill()
   g.globalCompositeOperation='lighter'
   g.fillStyle='#a8e8f8'
   for(let k=0;k<7;k++){
    const f=random()
    g.globalAlpha=.16+.38*(1-f)
    g.fillRect(x+rw*f*.9,base-h*.34*(1-f)+random()*3,1.1,1.1)
   }
   g.globalCompositeOperation='source-over'
  }
 }
 return tile
}
const ridges=[0,1,2].map(range)
const powder=seeds(420)
// 预绘水平与垂直双向羽化的丝绸极光羽片，重叠铺陈时彻底无竖条光栅感。
const plumes=[
 ['#2ae8bc','#52c8ff','#7cf7d4'],
 ['#6c96ff','#a87cff','#d292f5'],
 ['#24c8b4','#6ce4ff','#48a8f0']
].map(([low,mid,top])=>{
 const p=document.createElement('canvas'),g=p.getContext('2d')
 p.width=128;p.height=256
 const vert=g.createLinearGradient(0,0,0,256)
 vert.addColorStop(0,'rgba(0,0,0,0)')
 vert.addColorStop(.26,top)
 vert.addColorStop(.68,mid)
 vert.addColorStop(.86,low)
 vert.addColorStop(1,'rgba(0,0,0,0)')
 g.fillStyle=vert;g.fillRect(0,0,128,256)
 // 乘上水平高斯包络，让每片极光左右边缘完全平滑归零。
 g.globalCompositeOperation='destination-in'
 const horiz=g.createLinearGradient(0,0,128,0)
 horiz.addColorStop(0,'rgba(0,0,0,0)')
 horiz.addColorStop(.25,'rgba(0,0,0,.45)')
 horiz.addColorStop(.5,'rgba(0,0,0,1)')
 horiz.addColorStop(.75,'rgba(0,0,0,.45)')
 horiz.addColorStop(1,'rgba(0,0,0,0)')
 g.fillStyle=horiz;g.fillRect(0,0,128,256)
 return p
})
function northernLights(t,amount){
 c.save();c.globalCompositeOperation='lighter'
 // 极光柔和天光漫射：全屏坐标绘制，无任何裁剪切线。
 c.save();c.translate(W*.44,H*.15);c.scale(W*.56,H*.38)
 const wash=c.createRadialGradient(0,0,0,0,0,1)
 wash.addColorStop(0,'rgba(64,228,198,.13)')
 wash.addColorStop(.48,'rgba(92,144,248,.06)')
 wash.addColorStop(1,'rgba(0,0,0,0)')
 c.globalAlpha=amount;c.fillStyle=wash;c.fillRect(-1,-1,2,2)
 c.restore()
 // 三条丝绸极光帷幔：使用双向羽化柔光羽片连续重叠，并在月亮附近温和避让。
 const steps=68
 plumes.forEach((plume,band)=>{
  const drift=t*(.16+band*.06)
  const w=W*(band===0?.095:band===1?.115:.085)
  for(let i=0;i<=steps;i++){
   const u=i/steps,x=u*W
   const fold=sin(u*4.6+drift+band*2.1)+.44*sin(u*8.8-drift*1.2+band*1.4)
   const wave=.5+.5*sin(u*6.2-drift*1.35+band*2.5)
   const shimmer=.5+.5*cos(u*10.4+drift*1.55+band)
   const base=H*(.25+.062*fold+.024*band)
   const high=H*(.29+.105*wave+.035*shimmer)
   const edgeFade=smooth(u/.16)*smooth((1-u)/.14)
   // 在月亮坐标 (0.80, 0.16) 附近柔和降亮，衬托新月而不是烧糊新月。
   const moonAvoid=1-.58*Math.exp(-(((u-.80)/.11)**2))
   const alpha=amount*(band===0?.115:band===1?.082:.058)*(.38+.62*wave)*(.62+.38*shimmer)*edgeFade*moonAvoid
   if(alpha<.002)continue
   c.globalAlpha=alpha
   c.drawImage(plume,x-w*.5,base-high,w,high)
  }
 })
 c.restore()
}
function mountain(t,depth,opacity){
 const tile=ridges[depth],unit=Math.max(H/975,Math.min(W/1000,H/570))
 const s=unit*[.86,1.24,1.58][depth]
 const width=Math.round(tile.width*s)
 const altitude=smooth((t-8.55)/2.7)-.45*smooth((t-11.65)/2.35)
 // 略微下沉中远景雪岭并拉开三层纵深，为主体留出干净的飞行通道。
 const y=H*([.505,.625,.815][depth]+altitude*(.065+depth*.026))+(1-opacity)*H*(.08+depth*.05)
 const shift=(t-6)*[.034,.095,.22][depth]+[.18,.56,.09][depth]
 c.save();c.globalCompositeOperation='source-over';c.globalAlpha=opacity
 for(let x=-Math.round((shift%1)*width);x<W;x+=width)c.drawImage(tile,x,y,width,Math.max(H-y,tile.height*s*.72))
 c.restore()
}
function cloudBridge(t,amount){
 if(amount<=.005)return
 // 海转山过渡期升起的云海星雾，让两幕衔接如一镜穿云。
 c.save();c.globalCompositeOperation='screen'
 for(let i=0;i<5;i++){
  const u=((i*.23+t*.03)%1.2)-.1
  const cx=W*u,cy=H*(.64+.06*sin(i*2.1+t))
  const rx=W*.34,ry=H*.18
  c.save();c.translate(cx,cy);c.scale(rx,ry)
  const fog=c.createRadialGradient(0,0,0,0,0,1)
  fog.addColorStop(0,'rgba(130,214,234,.22)')
  fog.addColorStop(.55,'rgba(44,124,152,.11)')
  fog.addColorStop(1,'rgba(0,0,0,0)')
  c.globalAlpha=amount;c.fillStyle=fog;c.fillRect(-1,-1,2,2)
  c.restore()
 }
 c.restore()
}
function flakes(t,amount){
 c.save();c.globalCompositeOperation='lighter';c.fillStyle=silver
 for(const [u,v,z,k] of powder){
  const x=W*((u+20-t*(.058+z*z*.46))%1),y=H*((v+t*(.012+.055*z)+.016*sin(u*31+t*2))%1)
  const r=.52+z*z*1.3
  c.globalAlpha=amount*(.1+.54*k)*(.38+.62*z)
  c.fillRect(x,y,r*(1+z*z*1.6),r*.68)
  if(k>.92)light(x,y,r*3.8,.28*amount)
 }
 c.restore()
}
function pose(t){
 const {line,scale,cx,cy,angle}=frameAt(t)
 const alpine=smooth((t-5.85)/1.75)
 const auroraIn=smooth((t-5.45)/2.1)
 const nearIn=smooth((t-6.35)/1.55)
 const bridge=sin(PI*alpine)
 night(t,alpine)
 if(alpine<1)ocean(t,line+alpine*H*.09,1-alpine)
 if(auroraIn>0){
  northernLights(t,auroraIn*(.56+.44*smooth((t-8.4)/2.4)))
 }
 moon()
 if(alpine>0){
  mountain(t,0,alpine)
  cloudBridge(t,bridge*.72)
  mountain(t,1,alpine)
  // 降低飞行路径后方的山脊亮度，确保驯鹿、细腿与金色缰绳时刻通透清晰。
  c.save();c.globalCompositeOperation='source-over'
  c.translate(cx,cy+175*scale);c.scale(290*scale,148*scale)
  const veil=c.createRadialGradient(0,0,.38,0,0,1)
  veil.addColorStop(0,'#03182a');veil.addColorStop(1,'#03182a00')
  c.globalAlpha=.72*alpine;c.fillStyle=veil;c.fillRect(-1,-1,2,2)
  c.restore()
 }
 wake(t,scale,line)
 ink.clearRect(0,0,W,H)
 ink.save()
 ink.globalCompositeOperation='lighter';ink.fillStyle=silver
 ink.translate(cx,cy+260*scale);ink.scale(-scale,scale);ink.rotate(angle);ink.translate(-200,-260)
 actor(t,ink)
 ink.restore()
 c.globalAlpha=1
 c.drawImage(layer,0,0,W,H)
 // 水面反射以细腻交错波纹打散，柔化扫描线感。
 c.save()
 c.globalCompositeOperation='lighter'
 if(alpine<1){
  const seaLine=line+alpine*H*.09
  const maxRef=Math.min(seaLine,H-seaLine)
  const refStep=W<800?4:2
  for(let j=1;j<maxRef;j+=refStep){
   const fade=(1-j/maxRef)**2.1
   c.globalAlpha=.34*(1-alpine)*fade
   const shift=sin(j*1.12+t*5.4)*(2.4+j*.14)+sin(j*.15-t*3.6)*3.6
   c.drawImage(layer,0,(line-j)*dpr,W*dpr,dpr*1.2,shift,seaLine+j,W,refStep>2?3.2:1.7)
  }
 }
 c.restore()
 if(t<6.3)spray(t,scale,line,1-smooth((t-5.6)/.7))
 if(alpine>0){
  mountain(t,2,nearIn)
  cloudBridge(t,bridge*.45)
  flakes(t,alpine)
 }
}
// 只在画布尺寸变化时重置离屏图层，不接管页面的计时或窗口事件。
return function drawScenery(seconds,width,height,ratio){
 if(W!==width||H!==height||dpr!==ratio){
  W=width;H=height;dpr=ratio;moonCounts.length=0
  canvas.width=layer.width=Math.round(W*dpr);canvas.height=layer.height=Math.round(H*dpr)
  ink.setTransform(dpr,0,0,dpr,0,0)
  c.setTransform(dpr,0,0,dpr,0,0)
 }
 pose(seconds*14/sceneryDuration)
}
}
