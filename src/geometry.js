function distance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function near(a,b,p){
 const x=b[0]-a[0],y=b[1]-a[1],t=((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)
 return t>0&&t<1&&distance(p,[a[0]+x*t,a[1]+y*t])<34
}
function intersection([a,b],[c,d],points){
 if(a===c||a===d||b===c||b===d)return
 const [x,y]=points[a],u=points[b][0]-x,v=points[b][1]-y,
 [h,k]=points[c],r=points[d][0]-h,s=points[d][1]-k, det=u*s-v*r
 if(!det)return
 const t=((h-x)*s-(k-y)*r)/det,z=((h-x)*v-(k-y)*u)/det
 if(t>0&&t<1&&z>0&&z<1)return [x+t*u,y+t*v]
}
function cost(p,q){
 const seen=new Set()
 let n=0
 for(let i=0;i<p.length;i++){
  if(seen.has(i))continue
  let j=i
  while(!seen.has(j)){seen.add(j);j=q.indexOf(p[j]);if(j!==i)n++}
 }
 return n
}
if(typeof module!=='undefined')module.exports={distance,near,intersection,cost}
