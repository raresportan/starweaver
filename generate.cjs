const {distance,near,intersection,cost}=require('./src/geometry')
let seed=175
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const names='The Crown|Twin Sparks|The Lyre|Wild Rose|The Arrow|North Wind|The Compass|The Griffin|Firebird|The Chalice|Silver Fox|The Archer|The Sentinel|Orchid|The Harp|The Falcon|The Serpent|The Citadel|The Tempest|The Empress|The Dragon|The Oracle|Nightfall|The Starweaver'.split('|')
function create(l){
 const n=[6,6,7,7,7,8,8,8,8,9,9,9,9,9,10,10,10,10,10,11,11,11,11,11][l]
 const ring=l===0?5:n-(l<3?1:1+l%3)
 const ids=Array.from({length:n},(_,i)=>i), pts=[]
 for(let i=0;i<ring;i++){
  const t=(i+(l%2)*.5)*Math.PI*2/ring
  pts.push([Math.round(359*Math.sin(t)),Math.round(-234*Math.cos(t))])
 }
 while(pts.length<n){
  let p=l===0?[0,5]:[Math.round(rand()*430-215),Math.round(rand()*270-135)]
  if(pts.every(q=>distance(p,q)>138))pts.push(p)
  else return
 }
 const valid=(a,b)=>pts.every(p=>!near(pts[a],pts[b],p))
 const E=[], candidates=[]
 for(let a of ids)for(let b of ids)if(a<b&&valid(a,b))candidates.push([a,b,distance(pts[a],pts[b])*(.7+rand()*.65)])
 for(let [a,b] of candidates.sort((a,b)=>a[2]-b[2])){
  if(!E.some(e=>intersection(e,[a,b],pts)))E.push([a,b])
  if(E.length===n+1+Math.floor(l/4))break
 }
 const degree=i=>E.filter(e=>e.includes(i)).length
 if(ids.some(i=>degree(i)<2))return
 const fixed=shuffle([...ids]).slice(0,l<6?0:l<12?1:2)
 const order=ids.slice().sort((a,b)=>degree(b)-degree(a))
 const solutions=[],p=ids.map(()=>-1),drawn=[]
 function assign(k){
  if(k===n){solutions.push([...p]);return}
  let a=order[k]
  outer:for(let i of fixed.includes(a)?[a]:ids){
   if(p.includes(i)||i!==a&&fixed.includes(i))continue
   const add=[]
   for(let e of E)if(e.includes(a)){
    const j=p[e[0]+e[1]-a]
    if(j<0)continue
    if(!valid(i,j)||drawn.some(f=>intersection(f,[i,j],pts)))continue outer
    add.push([i,j])
   }
   p[a]=i;drawn.push(...add);assign(k+1);drawn.length-=add.length;p[a]=-1
  }
 }
 assign(0)
 const par=1+Math.floor((l+2)/5)
 for(let t=0;t<500;t++){
  let start=ids.slice()
  for(let k=0;k<par;k++){
   let [a,b]=shuffle(ids.filter(i=>!fixed.includes(i)))
   ;[start[a],start[b]]=[start[b],start[a]]
  }
  if(E.some(([a,b])=>!valid(start[a],start[b]))||Math.min(...solutions.map(q=>cost(start,q)))!==par)continue
  const edges=E.map(e=>e.map(a=>start[a])),hits=[]
  for(let i=0;i<edges.length;i++)for(let j=0;j<i;j++){
   let h=intersection(edges[i],edges[j],pts);if(h)hits.push(h)
  }
  if(hits.length<2||hits.length>4+l*.55||hits.some((h,i)=>hits.slice(0,i).some(g=>distance(g,h)<22)||pts.some(g=>distance(g,h)<55)))continue
  return {name:names[l],pts,E,fixed,solutions,start,par}
 }
}
let levels=names.map((name,i)=>{for(let k=0;k<3000;k++){let l=create(i);if(l){console.log(name,l.par,l.solutions.length);return l}}throw Error(name)})
require('fs').writeFileSync('src/levels.js','const levels='+JSON.stringify(levels))
