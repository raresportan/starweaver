'use strict'
const $=s=>document.querySelector(s), canvas=$('canvas'), c=canvas.getContext('2d')
const paths={
 sound:'M3 9H7L12 5V19L7 15H3Z M16 9Q19 12 16 15 M19 6Q25 12 19 18',
 mute:'M3 9H7L12 5V19L7 15H3Z M16 9L22 15M22 9L16 15',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9C9 4.5 17 5 15 10Q12 12 12 14M12 17V17.3',
 atlas:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 undo:'M9 5L3 11L9 17M3 11H15Q21 11 21 17V19',
 reset:'M4 4V10H10M4 10A8.5 8.5 0 1 1 5 17',
 hint:'M9 17C9 14 5.5 13 5.5 9A6.5 6.5 0 1 1 18.5 9C18.5 13 15 14 15 17ZM10 21H14',
 close:'M6 6L18 18M6 18L18 6'
}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
for(const k in paths)if($('#'+k))$('#'+k).insertAdjacentHTML('afterbegin',icon(k))
let data={}
try{data=JSON.parse(window.savedSky??(localStorage.starweaver||'{}'))}catch{}
const best=data.best||{}
let index,L,p,historyList,selected=-1,hover=-1,drag,anim,suggestion,won,birth,burst=0,muted=!!data.muted
const save=()=>{const value=JSON.stringify({best,index,p,historyList,muted})
 if(window.webkit?.messageHandlers?.progress)window.webkit.messageHandlers.progress.postMessage(value)
 else try{localStorage.starweaver=value}catch{}}
let audio
function rustle(big=false){
 if(muted||!window.AudioContext)return
 audio??=new AudioContext()
 audio.resume()
 const duration=big?1.55:.18,b=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate)
 let a=b.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*Math.sin(Math.PI*i/a.length)**2
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter()
 src.buffer=b;filter.type='lowpass';filter.frequency.value=big?1450:850
 filter.frequency.exponentialRampToValueAtTime(165,audio.currentTime+duration)
 src.connect(filter).connect(audio.destination);src.start()
}
function soundIcon(){$('#sound').innerHTML=icon(muted?'mute':'sound');$('#sound').setAttribute('aria-pressed',String(!muted))}
soundIcon()
$('#sound').onclick=()=>{muted=!muted;soundIcon();rustle();save()}
function analyze(pos){
 const edges=L.E.map(e=>e.map(a=>pos[a])),bad=new Set(),knots=[]
 edges.forEach(([a,b],i)=>{
  for(let j=0;j<i;j++){
   const h=intersection([a,b],edges[j],L.pts)
   if(h){bad.add(i);bad.add(j);knots.push(h)}
  }
  for(const q of L.pts)if(near(L.pts[a],L.pts[b],q)){bad.add(i);knots.push([q[0],q[1]-45])}
 })
 return {bad,knots}
}
let state
function update(){
 state=analyze(p)
 won=!state.knots.length
 const n=historyList.length
 $('#level').textContent='Constellation '+String(index+1).padStart(2,'0')+' / 24'
 $('h1').textContent=L.name
 $('#count').textContent=state.knots.length
 $('#moves').textContent=n;$('#par').textContent=L.par
 $('#undo').disabled=$('#reset').disabled=!n
 $('#dock').hidden=won;$('#win').hidden=!won
 $('#next').textContent=index===23?'View atlas':'Next constellation  ›'
 if(won)best[index]=Math.min(best[index]??Infinity,n)
 guide();save()
}
function guide(){
 $('#guide').textContent=won?(historyList.length===L.par?'Perfect weave':'Constellation restored')+'  ·  '+historyList.length+' swap'+(historyList.length===1?'':'s')+'  ·  Target '+L.par:
 suggestion?'Swap the two stars marked in turquoise.':selected>=0?'Choose a second star to swap places.':
 index<2?'Swap two stars to untangle the glowing threads.':L.fixed.length?'Diamond stars are fixed. Clear every red knot.':'Untangle the threads to clear every red knot.'
}
function clear(){selected=-1;drag=null;suggestion=null}
function load(i,resume=false){
 index=i;L=levels[i];p=resume&&data.p?data.p:L.start.slice()
 historyList=resume&&data.historyList?data.historyList:[]
 anim=null;hover=-1;clear();$('#veil').hidden=true;birth=performance.now();burst=0;update()
}
function swap(a,b){
 if(won||anim||a===b||[a,b].some(i=>i<0||L.fixed.includes(i)))return
 historyList.push([...p])
 ;[p[a],p[b]]=[p[b],p[a]]
 anim={a,b,time:performance.now()}
 clear();update();rustle()
 if(won){burst=anim.time+370;setTimeout(()=>{if(won)rustle(true)},370)}
}
function getHint(){
 let d=Infinity,q
 for(const sol of L.solutions){let n=cost(p,sol);if(n<d){d=n;q=sol}}
 const a=p.findIndex((v,i)=>v!==q[i])
 return [a,p.indexOf(q[a])]
}
$('#hint').onclick=()=>{if(won)return;clear();suggestion=getHint();guide()}
$('#undo').onclick=()=>{if(historyList.length&&!won){p=historyList.pop();anim=null;clear();update();rustle()}}
$('#again').onclick=$('#reset').onclick=()=>load(index)
$('#next').onclick=()=>index===23?atlas():load(index+1)
function show(html){clear();guide();$('#veil').hidden=false;$('section').innerHTML=html;$('#close').focus()}
$('#close').onclick=()=>$('#veil').hidden=true
$('#veil').onclick=e=>{if(e.target===$('#veil'))$('#close').click()}
$('#help').onclick=()=>show('<div class="label">Field notes</div><h2>Weaving stars</h2><p>Click two stars or drag one onto another to swap them. Each star takes its threads along.</p><p>Red knots mark crossed threads or a thread passing through another star. Clear them all to restore the constellation. Diamond frames hold fixed stars in place.</p><p>Match the target for a perfect weave. Take as many moves as you like. A hint shows one step along a shortest path from here.</p><p>Z · Undo &nbsp; R · Reset &nbsp; H · Hint &nbsp; A · Atlas &nbsp; M · Sound</p><button class="primary" onclick="document.querySelector(\'#close\').click()">Return to the sky</button>')
function atlas(){
 const n=Object.keys(best).length
 show('<div class="label">'+n+' / 24 restored &nbsp; ✦ &nbsp; '+levels.filter((l,i)=>best[i]===l.par).length+' perfect</div><h2>'+(n===24?'The sky is whole':'Star atlas')+'</h2><div id="grid"></div><p>✦ Perfect &nbsp; · &nbsp; ✓ Restored</p>')
 levels.forEach((l,i)=>{
  const b=document.createElement('button');b.title=l.name+' · Target '+l.par
  b.innerHTML=String(i+1).padStart(2,'0')+'<span>'+(best[i]===l.par?'✦':best[i]?'✓':'·')+'</span>'
  if(i===index)b.className='active'
  b.onclick=()=>i===index?$('#close').click():load(i)
  $('#grid').append(b)
 })
}
$('#atlas').onclick=atlas
onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(e.key==='Escape'){clear();guide();$('#close').click();return}
 if(!$('#veil').hidden)return
 let key=({a:'atlas',m:'sound','?':'help',h:'hint',r:'reset',z:'undo'})[e.key.toLowerCase()]
 if(won&&e.key==='Enter'){e.preventDefault();key='next'}
 if(key&&(!won||!['undo','hint','reset'].includes(key)))$('#'+key).click()
}
let scale,X,Y,dpr
function resize(){
 dpr=Math.min(devicePixelRatio,2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr
 scale=Math.min(innerWidth/1120,(innerHeight-Math.max(0,680-innerHeight)*.28)/900);X=innerWidth/2;Y=innerHeight*.49-Math.max(0,680-innerHeight)*.07
}
onresize=resize;resize()
function mouse(e){return [(e.clientX-X)/scale,(e.clientY-Y)/scale]}
function hit(q){return p.findIndex((v,i)=>!L.fixed.includes(i)&&distance(L.pts[v],q)<48)}
canvas.onpointerdown=e=>{
 if(anim||won||e.button!==0)return
 let q=mouse(e),a=hit(q)
 if(a<0){clear();guide();return}
 canvas.setPointerCapture(e.pointerId)
 drag={a,q,start:q,moved:false};rustle()
}
canvas.onpointermove=e=>{
 const q=mouse(e);hover=hit(q)
 if(drag){drag.q=q;if(distance(q,drag.start)>10)drag.moved=true}
 canvas.style.cursor=won?'default':drag?'grabbing':hover>=0?'pointer':'default'
}
canvas.onpointerup=e=>{
 if(!drag)return
 const {a,moved}=drag,b=hit(mouse(e));drag=null
 if(moved){if(b>=0&&a!==b)swap(a,b);else selected=a}
 else if(selected>=0&&selected!==a)swap(selected,a)
 else selected=a===selected?-1:a
 guide()
}
canvas.onpointercancel=()=>{drag=null}
canvas.onpointerleave=()=>hover=-1
const tau=Math.PI*2,gold='#ffd88b',cyan='#75fff2'
function line(a,b,color,w=1){
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function circle(x,y,r,color,w=0){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function halo(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 circle(x,y,r,g)
}
function star(x,y,r,color){
 c.beginPath()
 for(let k=0;k<8;k++){
  const t=k*tau/8,h=k%2?r*.27:r
  c.lineTo(x+h*Math.cos(t),y+h*Math.sin(t))
 }
 c.closePath();c.fillStyle=color;c.fill()
}
function jewel([x,y],i,t){
 const fixed=L.fixed.includes(i),active=i===selected||drag?.a===i||suggestion?.includes(i),hot=hover===i&&!won
 const color=active?cyan:fixed?'#d4b8ff':gold
 c.save();c.translate(x,y)
 if(hot||active)c.scale(1.13,1.13)
 halo(0,0,85,color+'44')
 if(active||hot||won)circle(0,0,40+3*Math.sin(t*4),color+'ac',1.5)
 if(fixed){
  c.rotate(Math.PI/4);c.strokeStyle=color;c.lineWidth=2;c.strokeRect(-29,-29,58,58);c.rotate(-Math.PI/4)
 }
 circle(0,0,32,'#131436')
 circle(0,0,32,color,1.4);circle(0,0,27,color+'88',.9)
 c.save();c.rotate(.12*t+i)
 for(let j=0;j<12;j++){c.rotate(tau/12);if(j%3===0)star(32,0,5,color);else line([29,0],[32,0],color)}
 c.restore()
 halo(0,0,36,color+'ae')
 c.save();c.rotate(Math.PI/4);star(0,0,17,color);c.restore()
 star(0,0,24+Math.sin(t*2+i)*1.6,color);star(0,0,18,'#ffffeb')
 circle(0,0,4,'#ffffff')
 c.restore()
}
const dust=Array.from({length:235},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
function aurora(t){
 if(index<6)return
 const palette=['#66edff','#b68aff','#ff9186'][Math.floor(index/6)-1]
 c.save()
 c.globalCompositeOperation='lighter'
 for(let i=0;i<2;i++){
  const grad=c.createLinearGradient(0,0,0,innerHeight*.6)
  grad.addColorStop(0,palette+'00');grad.addColorStop(.6,palette+'15');grad.addColorStop(1,palette+'00')
  c.fillStyle=grad;c.beginPath();c.moveTo(0,0)
  for(let x=0;x<=innerWidth+4;x+=4){
   let u=x/innerWidth
   c.lineTo(x,innerHeight*(.34+.1*Math.sin(u*7+t*.18+i)+.045*Math.sin(u*13-t*.25)+i*.04))
  }
  c.lineTo(innerWidth,0);c.fill()
 }
 c.restore()
}
function frame(ms){
 const t=ms/1000
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,innerWidth,innerHeight)
 aurora(t)
 for(const [a,b,r,s] of dust){
  const x=a*innerWidth,y=b*innerHeight
  c.globalAlpha=.46+.4*Math.sin(s*40+t*(.4+r))
  if(r>.93)star(x,y,2+s*2,'#fff5cd');else circle(x,y,.4+r,'#d7eaff')
 }
 c.globalAlpha=1
 const f=(t%11)-2
 if(f>0&&f<1.3){
  let x=innerWidth*(.74-f*.29),y=innerHeight*(.08+f*.23)
  c.globalAlpha=Math.sin(f/1.3*Math.PI)
  let g=c.createLinearGradient(x,y,x+130,y-65);g.addColorStop(0,gold);g.addColorStop(1,'#ffb55400')
  line([x,y],[x+130,y-65],g,1.5);halo(x,y,12,'#ffc980aa');star(x,y,4,'#fff')
 }
 c.setTransform(dpr*scale,0,0,dpr*scale,dpr*X,dpr*Y)
 c.globalAlpha=Math.min(1,(ms-birth)/450)
 let pos=p.map(v=>L.pts[v])
 if(anim){
  let u=Math.min(1,(ms-anim.time)/370),{a,b}=anim
  const [x,y]=pos[a],[h,k]=pos[b],v=.5+.5*Math.cos(Math.PI*u),w=.19*Math.sin(Math.PI*u)
  pos[a]=[x+(h-x)*v+(k-y)*w,y+(k-y)*v-(h-x)*w]
  pos[b]=[x+h-pos[a][0],y+k-pos[a][1]]
  if(u>=1)anim=null
 }
 if(drag?.moved){circle(...pos[drag.a],29,gold+'66',2);pos[drag.a]=drag.q}
 L.E.forEach(([a,b],i)=>{
  let A=pos[a],B=pos[b],bad=state.bad.has(i)&&!anim&&!drag?.moved
  let color=bad?'#ff8377':won?gold:'#a9eaff'
  if([a,b].includes(selected)||[a,b].includes(drag?.a))color=cyan
  line(A,B,color+'10',13);line(A,B,color+'30',6);line(A,B,color,2)
  const u=(t*.15+i*.39)%1,x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u
  halo(x,y,10,color+'a0');star(x,y,3,'#fff')
 })
 if(!anim&&!drag?.moved)for(const [x,y] of state.knots){
  halo(x,y,39+5*Math.sin(3*t),'#ff354cce');circle(x,y,12,'#711f3a');circle(x,y,12,'#ff9b83',1.5)
  for(const s of [-1,1])line([x-5,y-5*s],[x+5,y+5*s],'#fff4de',2.2)
 }
 pos.forEach((q,i)=>jewel(q,i,t))
 if(burst&&ms>burst&&ms<burst+2300){
  let m=(ms-burst)/2300
  c.globalAlpha=(1-m)**2
  dust.forEach(([a,b,r,s],i)=>{
   const [x,y]=pos[i%pos.length],v=(1-(1-m)**4)*(40+r*220)
   star(x+v*Math.cos(tau*a),y+v*Math.sin(tau*a)+m*m*80,2+5*b,s>.45?gold:'#fff')
  })
 }
 c.globalAlpha=1;requestAnimationFrame(frame)
}
load(data.index||0,true);requestAnimationFrame(frame)
