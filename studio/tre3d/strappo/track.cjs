const fs=require("fs");const P=JSON.parse(fs.readFileSync(__dirname+"/pose60.json")).map(f=>f.world);
const FPS=60,N=P.length;
const V=(p)=>[p.x,p.y,p.z],sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=(a)=>Math.hypot(...a),nrm=(a)=>mul(a,1/len(a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const up=[0,-1,0];
// asse laterale: mediano su tutti i fotogrammi (l'atleta non ruota)
let lats=P.map(w=>{const d=add(sub(V(w[11]),V(w[12])),sub(V(w[23]),V(w[24])));d[1]=0;return nrm(d)});
const med=(a)=>a.slice().sort((x,y)=>x-y)[a.length>>1];
const lat=nrm([med(lats.map(l=>l[0])),0,med(lats.map(l=>l[2]))]),fwd=cross(lat,up);
const armLen=med(P.map(w=>(len(sub(V(w[11]),V(w[13])))+len(sub(V(w[13]),V(w[15])))+len(sub(V(w[12]),V(w[14])))+len(sub(V(w[14]),V(w[16]))))/2));
const shW=med(P.map(w=>len(sub(V(w[11]),V(w[12])))));
const raw=P.map(w=>{
  const leg=(h,k,a)=>{const th=sub(V(w[k]),V(w[h])),sn=sub(V(w[k]),V(w[a]));return{A:Math.atan2(dot(th,fwd),th[1]),s:Math.asin(Math.min(1,Math.abs(dot(th,lat))/len(th))),B:Math.atan2(dot(sn,fwd),-sn[1]),knee:Math.acos(dot(nrm(mul(th,-1)),nrm(mul(sn,-1))*1||0))}};
  const l=leg(23,25,27),r=leg(24,26,28);
  const hipM=mul(add(V(w[23]),V(w[24])),.5),shM=mul(add(V(w[11]),V(w[12])),.5),tr=sub(shM,hipM);
  const hand=(s,e,wr)=>{const d=sub(V(w[wr]),V(w[s]));return[Math.abs(dot(d,lat)),dot(d,up),dot(d,fwd)]};
  const hl=hand(11,13,15),hr=hand(12,14,16);
  const elb=(s,e,wr)=>{const d=sub(V(w[e]),V(w[s]));return[Math.abs(dot(d,lat)),dot(d,up),dot(d,fwd)]};
  const el=elb(11,13,15),er=elb(12,14,16);
  const ea=(a,b,c)=>{const u=nrm(sub(V(w[a]),V(w[b]))),v=nrm(sub(V(w[c]),V(w[b])));return Math.acos(dot(u,v))};const elA=(ea(11,13,15)+ea(12,14,16))/2;
  const heel=((w[31].y-w[29].y)+(w[32].y-w[30].y))/2; // + = tallone più alto della punta
  return{A:(l.A+r.A)/2,B:(l.B+r.B)/2,s:(l.s+r.s)/2,L:Math.atan2(dot(tr,fwd),-tr[1]),hx:(hl[0]+hr[0])/2/armLen,hy:(hl[1]+hr[1])/2/armLen,hz:(hl[2]+hr[2])/2/armLen,ex:(el[0]+er[0])/2/armLen,ey:(el[1]+er[1])/2/armLen,ez:(el[2]+er[2])/2/armLen,elA,heel};
});
const keys=Object.keys(raw[0]);
// lisciatura: due passate di media a 5 fotogrammi (≈ 80 ms), abbastanza corta da non mangiare l'estensione
const smooth=(a,w=2)=>a.map((_,i)=>{let s=0,n=0;for(let j=-w;j<=w;j++){const k=Math.min(N-1,Math.max(0,i+j));const g=w+1-Math.abs(j);s+=a[k]*g;n+=g}return s/n});
const T={};for(const k of keys)T[k]=smooth(smooth(raw.map(r=>r[k]))).map(v=>+v.toFixed(4));
const base=med(T.heel.slice(240,300));T.heel=T.heel.map(v=>+(v-base).toFixed(4));
fs.writeFileSync(__dirname+"/tracks.json",JSON.stringify({fps:FPS,n:N,shW:+(shW/armLen).toFixed(3),lat,T}));
console.log("armLen",armLen.toFixed(3),"shW",shW.toFixed(3),"lat",lat.map(v=>v.toFixed(2)));
console.log("t\tA\tB\tsplay\tL\thx\thy\thz\theel");
for(let i=0;i<N;i+=8)console.log((i/FPS).toFixed(2)+"\t"+["A","B","s","L"].map(k=>(T[k][i]*57.3).toFixed(0)).join("\t")+"\t"+["hx","hy","hz","heel"].map(k=>T[k][i].toFixed(2)).join("\t"));
