function selfTest(){
 const results=[]
 for(let i=0;i<levels.length;i++){
  load(i)
  if(won||L.solutions.some(sol=>analyze(sol).knots.length))throw Error(L.name)
  for(let k=0;k<L.par&&!won;k++){
   const [a,b]=getHint()
   const click=j=>{
    const [x,y]=L.pts[p[j]]
    const e={clientX:X+x*scale,clientY:Y+y*scale,pointerId:1,button:0}
    canvas.onpointerdown(e);canvas.onpointerup(e)
   }
   canvas.setPointerCapture=()=>{}
   click(a);click(b);anim=null
   if(k===0&&!won){
    $('#undo').click()
    if(p.join()!=L.start.join())throw Error('Undo '+L.name)
    swap(a,b);anim=null
   }
  }
  if(!won||historyList.length!==L.par)throw Error('failed '+L.name)
  results.push(L.name)
 }
 load(23);const pair=getHint(),evt=i=>({button:0,pointerId:1,clientX:X+L.pts[p[i]][0]*scale,clientY:Y+L.pts[p[i]][1]*scale})
 canvas.onpointerdown(evt(pair[0]));canvas.onpointermove(evt(pair[1]));canvas.onpointerup(evt(pair[1]))
 if(historyList.length!==1||Math.min(...L.solutions.map(q=>cost(p,q)))!==5)throw Error("Drag")
 const prior=window.savedSky;results.push("Drag OK",prior==="{}"?"First run":JSON.parse(prior).best[23]===6?"Save OK":"Save failed")
 load(0);birth=0;frame(performance.now())
 return results
}
