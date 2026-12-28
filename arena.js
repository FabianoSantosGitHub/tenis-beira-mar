/* Arena 3D do jogo. Coordenadas do jogo: x lateral, y fundo (positivo = rival), z altura. Na cena: X=x, Y=z, Z=-y. */
window.criarArena=function(canvas){
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z),TAU=Math.PI*2,HD=5.485,HW=4.115,BL=11.885,SL=6.4;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647;
let ren;try{ren=new T3.WebGLRenderer({canvas,antialias:true})}catch{ren=new T3.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'})}
ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFSoftShadowMap;ren.toneMapping=T3.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;
const sc=new T3.Scene();sc.background=new T3.Color('#ffcf94');sc.fog=new T3.Fog('#ffc98f',52,150);
const cam=new T3.PerspectiveCamera(50,1,1,400);
const hemi=new T3.HemisphereLight('#ffe9cf','#b5592f',1.55);sc.add(hemi);let netSh;const lonas=[];
const SUN=V(-17,21,9).normalize(),sun=new T3.DirectionalLight('#ffd9a0',3.3);
sun.position.copy(SUN).multiplyScalar(45);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;
Object.assign(sun.shadow.camera,{left:-19,right:19,top:17,bottom:-17,near:5,far:90});sc.add(sun);

/* ---------- texturas ---------- */
const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:true}),w,h);return c};
const tex=(c,rx=1,ry=1,srgb=true)=>{const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=T3.SRGBColorSpace;return t};
function grain(x,w,h,col,al,n,min,max){for(let i=0;i<n;i++){x.globalAlpha=al*(.3+R()*.7);x.fillStyle=col[R()*col.length|0];const r=min+R()*(max-min);x.beginPath();x.ellipse(R()*w,R()*h,r,r*(.3+R()*.7),R()*3,0,TAU);x.fill()}x.globalAlpha=1}
const cloud=(x,w,h,cs,al)=>{for(let o=0;o<4;o++){const n=6<<o,c=cnv(n,n,g=>{for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=cs[R()*cs.length|0];g.globalAlpha=R();g.fillRect(i,j,1,1)}});x.globalAlpha=al/(o+1);x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h)}x.globalAlpha=1};
const QD=[
 {out:'#bd4a1f',in:'#c9542a',dk:['#8f3313','#a23c18'],lt:['#e07a47','#e98d5a'],n:1},
 {out:'#1f6274',in:'#2c63a0',dk:['#143f55'],lt:['#4c86ad'],n:.25},
 {out:'#4a8a36',in:'#5b9c43',dk:['#33692a'],lt:['#93b862'],n:.8},
 {out:'#b04a24',in:'#bf5530',dk:['#84321a','#97401f'],lt:['#d3774c','#dd8a60'],n:1},
 {out:'#bb4b22',in:'#cb5a2f',dk:['#8d3515','#a03f1c'],lt:['#de7d4c','#e8925f'],n:1}];
const stone=cnv(512,512,(x,w,h)=>{x.fillStyle='#d2a878';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<5;i++){const a=i*128+(j%2)*64+R()*8,l=52+R()*14;x.fillStyle=`hsl(${27+R()*8},${34+R()*14}%,${l}%)`;x.fillRect(a+2,j*64+2,124,60);x.fillStyle='#ffffff22';x.fillRect(a+2,j*64+2,124,4);x.fillStyle='#4a261433';x.fillRect(a+2,j*64+56,124,6)}cloud(x,w,h,['#6b4024','#f3d3a4'],.35);grain(x,w,h,['#5b351f','#f7dcb4'],.35,900,1,5)});
const intacta=()=>stone.getContext('2d').getImageData(9,9,1,1).data[3]>0;
const stoneT=tex(stone,1,1),lam=(o)=>new T3.MeshLambertMaterial(o);

/* ---------- piso ---------- */
const GX=26,GY=44,gmat=lam({}),omat=lam({}),lineM=lam({color:'#fff4e2',transparent:true,polygonOffset:true,polygonOffsetFactor:-2});
const flat=(w,h,m,x,y,z=0)=>{const a=new T3.Mesh(new T3.PlaneGeometry(w,h),m);a.rotation.x=-Math.PI/2;a.position.set(x,z,-y);a.receiveShadow=true;sc.add(a);return a};
flat(140,140,omat,0,0,-.02);flat(GX,GY,gmat,0,0,0);
const worn=cnv(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);grain(x,w,h,['#777','#aaa','#555'],.6,420,1,7)});
lineM.alphaMap=tex(worn,1,1,false);
{const L=(x0,y0,x1,y1,w)=>{const v=x0===x1,l=v?Math.abs(y1-y0)+w:Math.abs(x1-x0)+w,m=flat(v?w:l,v?l:w,lineM,(x0+x1)/2,(y0+y1)/2,.008),u=m.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(v?.06:l/3),u.getY(i)*(v?l/3:.06))};
for(const s of[-1,1]){L(s*HD,-BL,s*HD,BL,.075);L(s*HW,-BL,s*HW,BL,.075);L(-HD,s*BL,HD,s*BL,.12);L(-HW,s*SL,HW,s*SL,.075);L(0,s*BL,0,s*(BL-.3),.075)}L(0,-SL,0,SL,.075)}
let courtI=-1;
function court(i){if(i===courtI)return;courtI=i;ambiente(i);const q=QD[i];sd=77;if(i>2)i=0;
  const W=1024,H=1732,k=W/GX;
  const c=cnv(W,H,x=>{x.fillStyle=q.out;x.fillRect(0,0,W,H);
    x.fillStyle=q.in;const a=i?1:.55;x.globalAlpha=a;x.fillRect(W/2-(HD+(i?0:1))*k,H/2-(BL+(i?0:1))*k,2*(HD+(i?0:1))*k,2*(BL+(i?0:1))*k);x.globalAlpha=1;
    if(i===2)for(let j=0;j<12;j++){x.fillStyle=j%2?'#ffffff16':'#0c300f1c';x.fillRect(W/2-HD*k,H/2-BL*k+j*BL*k/6,2*HD*k,BL*k/6)}
    cloud(x,W,H,[q.dk[0],q.lt[0]],i===1?.1:.3);grain(x,W,H,q.dk,.3*q.n,5200,.5,2.4);grain(x,W,H,q.lt,.32*q.n,4200,.5,2.2);
    if(i!==1)for(const s of[-1,1])for(let j=0;j<150;j++){ // marcas de corrida perto da linha de base
      const px=W/2+(R()+R()-1)*6.5*k,py=H/2+s*(BL+.6+(R()+R()-1)*2.6)*k,l=(.2+R()*1.1)*k;x.save();x.translate(px,py);x.rotate((R()-.5)*1.1);x.globalAlpha=.1+R()*.2;x.fillStyle=i?'#8a7a45':R()<.55?q.dk[0]:q.lt[1];x.beginPath();x.ellipse(0,0,l/2,1.2+R()*3.4,0,0,TAU);x.fill();x.restore()}
    if(!i)for(let j=0;j<260;j++){x.globalAlpha=.16+R()*.16;x.fillStyle=q.dk[0];x.beginPath();x.ellipse(R()*W,R()*H,2.2,4.5,R()*3,0,TAU);x.fill()}
    x.globalAlpha=1});
  // borda do piso funde com o entorno
  gmat.map?.dispose();gmat.map=tex(c);const b=cnv(512,512,x=>{x.fillStyle=q.out;x.fillRect(0,0,512,512);cloud(x,512,512,[q.dk[0],q.lt[0]],.22);grain(x,512,512,q.dk,.3*q.n,1300,.5,2.4);grain(x,512,512,q.lt,.3*q.n,1100,.5,2.2)});
  omat.map?.dispose();omat.map=tex(b,11,11);
  const bp=cnv(512,512,x=>{x.fillStyle='#808080';x.fillRect(0,0,512,512);grain(x,512,512,['#444','#bbb'],.5,2600,.6,3)});gmat.bumpMap=tex(bp,5,8,false);gmat.bumpScale=i===1?.25:1.3;gmat.needsUpdate=omat.needsUpdate=true;
}

/* ---------- rede ---------- */
const nt=cnv(64,64,x=>{x.clearRect(0,0,64,64);x.strokeStyle='#101a1c';x.lineWidth=7;x.strokeRect(0,0,64,64)});
{const N=6.4,n=24,g=new T3.PlaneGeometry(2*N,1,n,1),p=g.attributes.position,u=g.attributes.uv,top=x=>.914+.156*(Math.abs(x)/N)**1.4;
for(let i=0;i<p.count;i++){const x=p.getX(i),h=p.getY(i)>0?top(x)-.03:.02;p.setXYZ(i,x,h,0);u.setXY(i,(x+N)/.09,h/.09)}
const t=tex(nt);const m=new T3.Mesh(g,lam({map:t,transparent:true,opacity:.85,side:2,depthWrite:false}));m.renderOrder=2;sc.add(m);
const b=new T3.PlaneGeometry(2*N,1,n,1),q=b.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i);q.setXYZ(i,x,top(x)-(q.getY(i)>0?-.02:.055),.012)}const band=new T3.Mesh(b,lam({color:'#fff8ea',side:2}));band.renderOrder=3;sc.add(band);
const st=new T3.Mesh(new T3.PlaneGeometry(.06,.93),lam({color:'#fff8ea',side:2}));st.position.set(0,.465,.014);st.renderOrder=3;sc.add(st);
for(const s of[-1,1]){const o=new T3.Mesh(new T3.CylinderGeometry(.055,.06,1.12,12),lam({color:'#23424a'}));o.position.set(s*N,.56,0);o.castShadow=true;sc.add(o)}
const sh=new T3.PlaneGeometry(1,1),a=sh.attributes.position,dx=-SUN.x/SUN.y*1.0,dz=-SUN.z/SUN.y*1.0;a.setXYZ(0,-N+dx,.012,dz);a.setXYZ(1,N+dx,.012,dz);a.setXYZ(2,-N,.012,0);a.setXYZ(3,N,.012,0);
const sm=new T3.Mesh(sh,new T3.MeshBasicMaterial({color:'#2a0e06',transparent:true,opacity:.3,side:2,depthWrite:false}));sm.renderOrder=1;sc.add(sm);netSh=sm;
// lonas laterais da rede
const ad=cnv(256,128,x=>{x.fillStyle='#0f5c6e';x.fillRect(0,0,256,128);x.fillStyle='#fff3dc';x.font='bold 46px "Lilita One",Impact,sans-serif';x.textAlign='center';x.fillText('BEIRA',128,58);x.fillText('MAR',128,106)});
for(const s of[-1,1]){const o=new T3.Mesh(new T3.PlaneGeometry(.95,.72),lam({map:tex(ad),side:2}));o.position.set(s*(N-.52),.52,.03);o.renderOrder=3;sc.add(o);lonas.push(o)}}
const lts={};const lonaT=z=>lts[z]=lts[z]||(z!=='a'?tex(cnv(256,128,x=>{x.fillStyle=['#1d6b62',,'#b41f29','#16305a','#1f6b4a'][z];x.fillRect(0,0,256,128);x.fillStyle='#fff3dc';x.font=`bold ${z===3?42:44}px "Lilita One",Impact,sans-serif`;x.textAlign='center';x.fillText(['CARANGUEJÃO',,'ESTRADINHA','CAMPANINI','OLÍMPICO'][z],128,79,236)})):lonas[0].material.map);lonaT('a');

const G0=new T3.Group();sc.add(G0);
/* ---------- arena: curva em U ao redor do fundo ---------- */
const path=[];{const X=14.5,Y0=-20,Y1=7.5,D=13.5;for(let i=0;i<=26;i++)path.push([-X,mix(Y0,Y1,i/26),-1,0]);for(let i=1;i<72;i++){const a=Math.PI-i/72*Math.PI,cx=Math.cos(a),sy=Math.sin(a),l=Math.hypot(cx/X,sy/D);path.push([X*cx,Y1+D*sy,cx/X/l,sy/D/l])}for(let i=0;i<=26;i++)path.push([X,mix(Y1,Y0,i/26),1,0])}
function ribbon(o0,h0,o1,h1,mat,ul=3,vl){const g=new T3.BufferGeometry(),p=[],u=[],ix=[],om=(o0+o1)/2;let s=0,px,py;path.forEach(([x,y,nx,ny],i)=>{const ax=x+nx*om,ay=y+ny*om;if(i)s+=Math.hypot(ax-px,ay-py);px=ax;py=ay;p.push(x+nx*o0,h0,-(y+ny*o0),x+nx*o1,h1,-(y+ny*o1));const v=vl||Math.hypot(h1-h0,o1-o0)/3;u.push(s/ul,0,s/ul,v);if(i){const a=i*2;ix.push(a-2,a,a-1,a-1,a,a+1)}});
  g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('uv',new T3.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=new T3.Mesh(g,mat);mat.side=2;m.receiveShadow=false;G0.add(m);return m}
const at=(off,s)=>{let L=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],ax=a[0]+a[2]*off,ay=a[1]+a[3]*off,bx=b[0]+b[2]*off,by=b[1]+b[3]*off,d=Math.hypot(bx-ax,by-ay);if(L+d>=s){const t=(s-L)/d;return[mix(ax,bx,t),mix(ay,by,t),mix(a[2],b[2],t),mix(a[3],b[3],t)]}L+=d}return null};
const lenAt=off=>{let L=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];L+=Math.hypot(b[0]+b[2]*off-a[0]-a[2]*off,b[1]+b[3]*off-a[1]-a[3]*off)}return L};
const WH=1.9,ROWS=11,RD=.82,RH=.5;
ribbon(0,0,0,WH,lam({map:stoneT}));ribbon(-.12,WH,.7,WH,lam({color:'#e6c194'}));ribbon(-.12,WH-.22,-.12,WH,lam({color:'#c79a68'}));
const aoT=cnv(4,64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,4,64)});
ribbon(-2.6,.004,0,.004,new T3.MeshBasicMaterial({map:tex(aoT),transparent:true,opacity:.42,depthWrite:false}),3,.99).geometry.attributes.uv.needsUpdate=true;
for(let i=0;i<ROWS;i++){const o=.7+i*RD,h=WH+i*RH;ribbon(o,h,o,h+RH,lam({color:i%2?'#8d5b3a':'#96623f'}));ribbon(o,h+RH,o+RD,h+RH,lam({color:'#b98a5c'}))}
// publico
const spots=[];for(let i=0;i<ROWS;i++){const o=.7+i*RD+.45,L=lenAt(o);for(let s=.4;s<L;s+=.47){const f=s/L*13%1;if(f<.075||R()<.5)continue;const q=at(o,s+(R()-.5)*.12);if(q&&q[1]>-19)spots.push([...q,WH+(i+1)*RH])}}
const uC={value:0},uT={value:0};
function crowdMat(m){m.onBeforeCompile=s=>{s.uniforms.uC=uC;s.uniforms.uT=uT;s.vertexShader='uniform float uC,uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*7.3+instanceMatrix[3].z*3.1;transformed.y+=abs(sin(uT*7.+ph))*uC*.32+sin(uT*1.3+ph)*.012;')};return m}
const body=loft([[0,.17,.2,0,.12],[.12,.18,.2,0,.1],[.2,.15,.12],[.42,.2,.12],[.54,.15,.09],[.6,.01,.01]],7),head=new T3.SphereGeometry(.115,7,5),hairG=new T3.SphereGeometry(.128,7,3,0,TAU,0,1.55);head.scale(.9,1.12,1);head.translate(0,.72,0);hairG.translate(0,.745,-.018);
const cb=new T3.InstancedMesh(body,crowdMat(lam({})),spots.length),hr=new T3.InstancedMesh(hairG,crowdMat(lam({})),spots.length),ch=new T3.InstancedMesh(head,crowdMat(lam({})),spots.length);
{const m=new T3.Matrix4(),c=new T3.Color(),cl=['#f4e8d6','#f4e8d6','#e9d9c4','#d9c3ad','#a34a3a','#7a3f3a','#3f6670','#c98a4a','#5b4a52','#b9b2ad','#d8c06a','#8d9aa6'],sk=['#e0a987','#c98f6b','#a06a4a','#6e452f','#4a2d20','#3a2518','#5a3a28'];
spots.forEach(([x,y,nx,ny,h],i)=>{const s=.92+R()*.18;const aw=Math.atan2(-nx,ny)+(R()-.5)*.7;m.makeRotationY(aw).scale(V(s,s*(.92+R()*.16),s));m.setPosition(x,h,-y);hr.setMatrixAt(i,m);hr.setColorAt(i,c.set(['#2a1a12','#1a1210','#4a2e1c','#7a5230','#b89a78','#e8dcc8','#c23b2c'][R()*7|0]));cb.setMatrixAt(i,m);ch.setMatrixAt(i,m);cb.setColorAt(i,c.set(cl[R()*cl.length|0]).multiplyScalar(.75+R()*.3));ch.setColorAt(i,c.set(sk[R()*sk.length|0]))})}
cb.frustumCulled=ch.frustumCulled=hr.frustumCulled=false;G0.add(cb,ch,hr);
// arcadas de pedra
{const O=.7+ROWS*RD+.5,B0=WH+ROWS*RH,L=lenAt(O),n=Math.round(L/4.3),w=L/n,hB=5.2;
const sh=new T3.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,hB);sh.lineTo(-w/2,hB);const ho=new T3.Path(),r=w*.3;ho.moveTo(-r,.02);ho.lineTo(-r,2.7);ho.absarc(0,2.7,r,Math.PI,0,true);ho.lineTo(r,.02);sh.holes.push(ho);
const geo=new T3.ExtrudeGeometry(sh,{depth:1.3,bevelEnabled:false,curveSegments:12});const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3.2,uv.getY(i)/3.2);
const cor=new T3.BoxGeometry(w*1.02,.34,1.75);cor.translate(0,hB-.05,.6);const pil=new T3.CylinderGeometry(.24,.28,hB-.3,9);pil.translate(-w/2,(hB-.3)/2,-.12);
const mt=lam({map:stoneT}),mc=lam({color:'#ecc596'}),tier=[];for(let t=0;t<3;t++)for(let i=0;i<n;i++){const f=i/n;if(t===2&&(f>.52||f<.2))continue;if(t===1&&f>.66)continue;tier.push([i,t])}
const A=[geo,cor,pil].map((g,i)=>new T3.InstancedMesh(g,i?mc:mt,tier.length));const m=new T3.Matrix4(),q=new T3.Quaternion(),c=new T3.Color();
tier.forEach(([i,t],k)=>{const a=at(O,(i+.5)*w);q.setFromAxisAngle(V(0,1,0),Math.atan2(a[2],-a[3]));m.compose(V(a[0],B0+t*hB,-a[1]),q,V(1,1,1));A.forEach(o=>{o.setMatrixAt(k,m);o.setColorAt(k,c.setScalar(.86+R()*.2))})});A.forEach(o=>{o.frustumCulled=false;G0.add(o)});
ribbon(O-.5,B0,O-.5,B0+.5,lam({color:'#a87650'}));}
// ceu, mar e serra
{const c=cnv(8,256,x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#7fb0c4');g.addColorStop(.32,'#ffd9a0');g.addColorStop(.5,'#ffc27a');g.addColorStop(1,'#ffb468');x.fillStyle=g;x.fillRect(0,0,8,256)});
const s=new T3.Mesh(new T3.SphereGeometry(190,24,16),new T3.MeshBasicMaterial({map:tex(c),side:1,fog:false}));G0.add(s);
const sh=new T3.Shape();sh.moveTo(-160,-6);for(let i=0;i<=80;i++)sh.lineTo(-160+i*4,10+7*Math.sin(i*.31)+4*Math.sin(i*.83+1));sh.lineTo(160,-6);const mm=new T3.Mesh(new T3.ShapeGeometry(sh),new T3.MeshBasicMaterial({color:'#b57a72',fog:false}));mm.position.z=-150;G0.add(mm)}
// lonas, vasos, cadeira do juiz e banco
{const L=lenAt(-.03),ban=cnv(256,128,x=>{x.fillStyle='#0f5c6e';x.fillRect(0,0,256,128);x.fillStyle='#ffffff18';x.fillRect(0,0,256,12);x.fillStyle='#fff3dc';x.font='bold 40px "Lilita One",Impact,sans-serif';x.textAlign='center';x.fillText('BEIRA-MAR',128,78)}),bm=lam({map:tex(ban)}),red=lam({color:'#b5301f'});
const leaf=[lam({color:'#2f5a2a'}),lam({color:'#467a35'}),lam({color:'#69943f'})],pot=lam({color:'#b06038'}),lg=new T3.IcosahedronGeometry(.34,1);
const N=21;for(let i=0;i<N;i++){const a=at(-.05,(i+.5)*L/N);if(!a||a[1]<-18)continue;const ry=Math.atan2(-a[2],a[3]);
  if(i%2===0){const p=new T3.Mesh(new T3.PlaneGeometry(i%4?.95:2.7,i%4?1.5:1.2),i%4?red:bm);p.position.set(a[0]-a[2]*.02,i%4?1.0:.85,-a[1]+a[3]*.02);p.rotation.y=ry;G0.add(p)}
  else{const g=new T3.Group(),v=new T3.Mesh(new T3.CylinderGeometry(.34,.24,.5,14),pot);v.position.y=.25;v.castShadow=true;g.add(v);for(let j=0;j<13;j++){const l=new T3.Mesh(lg,leaf[j%3]),an=R()*TAU,rr=R()*.36;l.position.set(Math.cos(an)*rr,.7+R()*.75,Math.sin(an)*rr);l.scale.setScalar(.45+R()*.45);l.scale.y*=1.3;l.castShadow=true;g.add(l)}g.position.set(a[0]-a[2]*.7,0,-a[1]+a[3]*.7);G0.add(g)}}
const wd=lam({color:'#2c5a4c'}),bx=(w,h,d,x,y,z,m)=>{const o=new T3.Mesh(new T3.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;G0.add(o)};
for(const a of[-.35,.35])for(const b of[-.35,.35])bx(.06,1.9,.06,7.9+a,.95,b,wd);bx(.8,.07,.8,7.9,1.85,0,wd);bx(.07,.8,.8,8.27,2.25,0,wd);for(let i=1;i<5;i++)bx(.05,.05,.7,7.52,i*.38,0,wd);
bx(.34,.55,.4,7.98,2.2,0,lam({color:'#21384a'}));{const o=new T3.Mesh(new T3.SphereGeometry(.12,12,10),lam({color:'#c98f6b'}));o.position.set(7.96,2.62,0);o.castShadow=true;G0.add(o)}}


/* ---------- clubes: Campanini (coberta), Olimpico (descoberta), Caranguejao e Estradinha. Baseados em fotos das quadras; placas inventadas, sem anunciantes reais ---------- */
const clubes={};
function clube(z){
  if(clubes[z])return clubes[z];const Y=V(0,1,0);sd=z*97+5;const G=clubes[z]=new T3.Group(),cob=z===3;sc.add(G);
  const mat=(c,o)=>lam({color:c,...o}),add=(g,m,x,y,zz,sh)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,zz);o.castShadow=!!sh;G.add(o);return o},box=(w,h,d,m,x,y,zz,sh)=>add(new T3.BoxGeometry(w,h,d),m,x,y,zz,sh);
  const chao=(w,h,m,x,zz,y=.004)=>{const o=add(new T3.PlaneGeometry(w,h),m,x,y,zz);o.rotation.x=-Math.PI/2;o.receiveShadow=true;return o};
  const placa=(t,w,h,fu,co,x,y,zz,ry=0)=>{const cw=1024,chh=Math.round(1024*h/w),o=add(new T3.PlaneGeometry(w,h),mat('#fff',{map:tex(cnv(cw,chh,c=>{c.fillStyle=fu;c.fillRect(0,0,cw,chh);c.fillStyle=co;c.textAlign='center';c.textBaseline='middle';let k=chh*.62;c.font=`${k}px "Lilita One",Impact,sans-serif`;const l=c.measureText(t).width;if(l>cw*.9){k*=cw*.9/l;c.font=`${k}px "Lilita One",Impact,sans-serif`}c.fillText(t,cw/2,chh*.53)}))}),x,y,zz);o.rotation.y=ry;return o};
  const m=new T3.Matrix4(),c=new T3.Color(),LX=cob?12:11,FY=cob?20.5:18.5;
  if(z===4){
  // ceu nublado do litoral e serra ao longe
  const ceu=cnv(1024,512,c=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#7f98b0');g.addColorStop(.35,'#a3b8c9');g.addColorStop(.48,'#dbe6ec');g.addColorStop(1,'#cfe0d8');c.fillStyle=g;c.fillRect(0,0,1024,512);for(let k=0;k<46;k++){const x=R()*1024,y=40+R()*190,q=40+R()*80;for(let n=0;n<12;n++){c.globalAlpha=.1;c.fillStyle=R()<.62?'#f7fafc':'#7b8fa3';c.beginPath();c.ellipse(x+(R()-.5)*q*3,y+(R()-.5)*q*.5,q*(.3+R()*.6),q*(.1+R()*.18),0,0,TAU);c.fill()}}c.globalAlpha=1});
  G.add(new T3.Mesh(new T3.SphereGeometry(190,32,20),new T3.MeshBasicMaterial({map:tex(ceu),side:1,fog:false})));
  [['#9fb2bf',9,-150,.21],['#86a09f',5,-120,.33]].forEach(([c,h,zz,k])=>{const q=new T3.Shape();q.moveTo(-170,-8);for(let n=0;n<=85;n++)q.lineTo(-170+n*4,h+h*.42*Math.sin(n*k)+h*.22*Math.sin(n*k*2.7+1));q.lineTo(170,-8);add(new T3.ShapeGeometry(q),new T3.MeshBasicMaterial({color:c,fog:false}),0,0,zz)});
  const gr=mat('#5c8a3c');chao(60,110,gr,-LX-30.3,0);chao(60,110,gr,LX+30.3,0);chao(140,70,gr,0,-FY-35.2);
  const at=[];for(let k=0;k<16;k++)at.push([-44+k*5.7+R()*2,-FY-22-R()*8,.6+R()*.35]);
  const nc=13,fo=new T3.InstancedMesh(new T3.SphereGeometry(1,8,6),mat('#fff'),at.length*nc),tr=new T3.InstancedMesh(new T3.CylinderGeometry(.13,.2,1,7),mat('#6b4a33'),at.length),vd=['#2f6a35','#3d7d3c','#4f9145','#6aa64f','#2a5c39'];
  at.forEach(([x,zz,e],k)=>{const h=2.6*e;m.makeScale(e,h,e);m.setPosition(x,h/2,zz);tr.setMatrixAt(k,m);const b=vd[R()*5|0];for(let n=0;n<nc;n++){const a=R()*TAU,q=R()*1.5*e,s2=(.75+R()*.75)*e;m.makeScale(s2,s2*.85,s2);m.setPosition(x+Math.cos(a)*q,h+R()*2.3*e,zz+Math.sin(a)*q);fo.setMatrixAt(k*nc+n,m);fo.setColorAt(k*nc+n,c.set(b).multiplyScalar(.8+R()*.4))}});fo.frustumCulled=tr.frustumCulled=false;G.add(fo,tr);}
  const gente=l=>{const mk=g=>new T3.InstancedMesh(g,crowdMat(lam({})),l.length),a=mk(body),b=mk(head),h=mk(hairG),cl=['#f4e8d6','#1c3557','#c9542a','#3f6670','#e9d9c4','#8d9aa6','#d8c06a','#7a3f3a'],sk=['#e0a987','#c98f6b','#a06a4a','#6e452f','#4a2d20'],hc=['#2a1a12','#1a1210','#4a2e1c','#b89a78','#e8dcc8'];
    l.forEach(([x,y,zz,ry],k)=>{m.makeRotationY(ry+(R()-.5)*.5).scale(V(1.12,1.12,1.12));m.setPosition(x,y,zz);[a,b,h].forEach(o=>o.setMatrixAt(k,m));a.setColorAt(k,c.set(cl[R()*8|0]));b.setColorAt(k,c.set(sk[R()*5|0]));h.setColorAt(k,c.set(hc[R()*5|0]))});for(const o of[a,b,h]){o.frustumCulled=false;G.add(o)}};
  const banco=(x,zz,co)=>{const p=mat(co),w=mat('#e8e2d4');box(.5,.06,2.4,w,x,.46,zz,1);box(.06,.5,2.4,w,x+Math.sign(x)*.27,.82,zz,1);for(const q of[-1,1])box(.42,.44,.07,p,x,.22,zz+q,1)};
  // cadeira do juiz
  {const w=mat(['#1d6b62',,'#a3202a','#1d2c4c','#1c4a3a'][z]);for(const a of[-.35,.35])for(const b of[-.35,.35])box(.06,1.9,.06,w,7.9+a,.95,b,1);box(.8,.07,.8,w,7.9,1.85,0,1);box(.07,.8,.8,w,8.27,2.25,0,1);for(let k=1;k<5;k++)box(.05,.05,.7,w,7.52,k*.38,0,1);gente([[7.92,1.88,0,-Math.PI/2]])}
  const faixa=(w,h,fu,x,y,zz,ry,f)=>{const cw=512,ch=Math.round(512*h/w),o=add(new T3.PlaneGeometry(w,h),mat('#fff',{map:tex(cnv(cw,ch,q=>{q.fillStyle=fu;q.fillRect(0,0,cw,ch);f(q,cw,ch)}))}),x,y,zz);o.rotation.y=ry||0;return o};
  const letra=(q,t,x,y,k,co,mx)=>{q.fillStyle=co;q.textAlign='center';q.textBaseline='middle';q.font=`${k}px "Lilita One",Impact,sans-serif`;const l=q.measureText(t).width;if(l>mx)q.font=`${k*mx/l}px "Lilita One",Impact,sans-serif`;q.fillText(t,x,y)};
  const bolinha=(q,x,y,r)=>{q.fillStyle='#c9dc3c';q.beginPath();q.arc(x,y,r,0,TAU);q.fill();q.strokeStyle='#f6f8e4';q.lineWidth=r*.12;q.beginPath();q.arc(x-r*1.15,y,r*.95,-.8,.8);q.stroke();q.beginPath();q.arc(x+r*1.15,y,r*.95,2.34,3.94);q.stroke()};
  const casario=(ca,av)=>{
    const tg=new T3.ConeGeometry(.78,.62,4);tg.rotateY(Math.PI/4);const cp=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),lam({fog:false}),ca.length),ct=new T3.InstancedMesh(tg,lam({fog:false}),ca.length),cv=new T3.InstancedMesh(new T3.SphereGeometry(1,7,5),lam({fog:false}),av.length*2),q0=new T3.Quaternion();
    ca.forEach(([x,zz,e],k)=>{const w=(2+R()*1.3)*e,d=(1.9+R())*e,h=(1.2+R()*.9)*e;m.compose(V(x,h/2,zz),q0,V(w,h,d));cp.setMatrixAt(k,m);cp.setColorAt(k,c.set(['#efe9dc','#e3d6c0','#d9e2e6','#e8c9a8','#f3f1ea','#b8d0cf','#e6b8a0'][R()*7|0]));m.compose(V(x,h+.3*e,zz),q0,V(w,e,d));ct.setMatrixAt(k,m);ct.setColorAt(k,c.set(['#a5583a','#8f4b34','#b87350','#8d8a86','#6f6b68','#c08a68'][R()*6|0]))});
    av.forEach(([x,zz,e],k)=>{for(let n=0;n<2;n++){const s2=e*(1+R()*.8);m.compose(V(x+(R()-.5)*1.5*e,s2*(.8+n*.5),zz),q0,V(s2*1.15,s2,s2));cv.setMatrixAt(k*2+n,m);cv.setColorAt(k*2+n,c.set(['#3b7a3a','#2f6632','#5a9447','#47853f'][R()*4|0]))}});for(const o of[cp,ct,cv]){o.frustumCulled=false;G.add(o)}
  };
  if(cob){
    // galpao metalico: telhas prateadas, faixa avermelhada, pilares azuis e vermelhos, refletores acesos
    const E=8.4,A=6.2,Z0=36,Z1=-FY-.5,L=Z0-Z1,ZM=(Z0+Z1)/2,az='#1d2c4c',vm='#8e2630',cinza=mat('#aab2b5');
    const telha=(f,a,b,d)=>cnv(256,256,q=>{for(let x=0;x<256;x+=32){const g=q.createLinearGradient(x,0,x+32,0);g.addColorStop(0,a);g.addColorStop(.3,b);g.addColorStop(.62,a);g.addColorStop(.8,d);g.addColorStop(1,a);q.fillStyle=g;q.fillRect(x,0,32,256)}cloud(q,256,256,f,.16)});
    const prata=telha(['#8d989c','#ffffff'],'#c3cbcd','#f4f8f8','#7b868a'),rosa=telha(['#7d4a40','#e0b8a8'],'#b5877b','#d3a99c','#7e5249'),cob2=telha(['#4d4a48','#d8d2c8'],'#99948e','#c4beb4','#625d59');
    const par=(t,w,h,x,y,zz,ry)=>{const o=add(new T3.PlaneGeometry(w,h),mat('#fff',{map:tex(t,w/2.2,h/2.2),side:2}),x,y,zz);o.rotation.y=ry||0;return o};
    // paredes
    for(const q of[-1,1]){par(prata,L,4.6,q*LX,4.3,ZM,-q*Math.PI/2);par(rosa,L,1.8,q*LX,7.5,ZM,-q*Math.PI/2);for(const y of[2,4.2,6.6])box(.1,.1,L,mat('#5d666b'),q*(LX-.06),y,ZM)}
    par(prata,2*LX,4.6,0,4.3,-FY);par(rosa,2*LX,1.8,0,7.5,-FY);for(const y of[2,4.2,6.6,8.4])box(2*LX,.1,.1,mat('#5d666b'),0,y,-FY+.06);
    {const q=new T3.Shape();q.moveTo(-LX,0);q.lineTo(0,A);q.lineTo(LX,0);const g=new T3.ShapeGeometry(q),u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<u.count;k++)u.setXY(k,p.getX(k)/2.2,p.getY(k)/2.2);add(g,mat('#c9d0d2',{map:tex(prata)}),0,E,-FY)}
    // telhado em duas aguas, com telhas translucidas
    const inc=Math.atan2(A,LX),ag=Math.hypot(A,LX);
    for(const q of[-1,1]){const o=add(new T3.PlaneGeometry(L,ag),mat('#fff',{map:tex(cob2,L/3,ag/3),side:2,emissive:'#5b5650',emissiveIntensity:.35}),q*LX/2,E+A/2,ZM);o.rotation.set(0,Math.PI/2,0);o.rotation.order='ZYX';o.rotation.z=-q*inc;o.rotation.y=Math.PI/2;o.rotation.x=Math.PI/2;
      const lu=new T3.MeshBasicMaterial({color:'#dfe6dc',fog:false});for(let zz=-15;zz<16;zz+=10){const b=box(ag*.5,.03,1,lu,q*LX*.5,E+A/2-.08,zz);b.rotation.z=-q*inc}}
    // tercas com furos ovais
    const fu=tex(cnv(128,32,q=>{q.fillStyle='#a9b1b0';q.fillRect(0,0,128,32);q.fillStyle='#4a4644';q.beginPath();q.ellipse(64,16,40,8,0,0,TAU);q.fill()}),L/1.1,1),tm=mat('#fff',{map:fu,side:2});
    for(let k=0;k<=5;k++)for(const q of[-1,1]){const o=add(new T3.PlaneGeometry(L,.42),tm,q*LX*k/5.4,E+A*(1-k/5.4)-.3,ZM);o.rotation.y=Math.PI/2}
    // porticos
    const po=mat('#b9bfbe');for(let k=0,zz=Z1+.35;zz<16;zz+=7,k++)for(const q of[-1,1]){const b=box(ag,.34,.2,po,q*LX/2,E+A/2-.55,zz);b.rotation.z=-q*inc;box(.42,E,.42,mat(k%2?vm:az),q*(LX-.25),E/2,zz,0)}
    for(let k=-2;k<=2;k++)if(k)box(.4,E+A*(1-Math.abs(k)/2)-.1,.36,mat(Math.abs(k)===1?(k<0?az:vm):az),k*(LX-.2)/2,(E+A*(1-Math.abs(k)/2))/2,-FY+.2);
    // refletores: grupos de lampadas nos pilares
    const lz=new T3.MeshBasicMaterial({color:'#ffffff',fog:false}),br=(x,y,zz,w)=>{const p=new T3.Sprite(new T3.SpriteMaterial({map:soft,color:'#f2f8ff',transparent:true,opacity:.75,depthWrite:false,fog:false,blending:T3.AdditiveBlending}));p.position.set(x,y,zz);p.scale.set(w,w*.7,1);G.add(p)};
    for(const x of[-5.9,5.9]){box(2.1,.12,.2,mat('#39434d'),x,7.75,-FY+.5);for(let k=0;k<4;k++)add(new T3.SphereGeometry(.17,10,8),lz,x-.72+k*.48,7.6,-FY+.62);br(x,7.6,-FY+.9,4.6)}
    for(const q of[-1,1])for(const zz of[-13.6,-6.6,.4]){box(.2,.12,1.5,mat('#39434d'),q*(LX-.7),7.7,zz);for(let k=0;k<3;k++)add(new T3.SphereGeometry(.16,10,8),lz,q*(LX-.85),7.56,zz-.48+k*.48);br(q*(LX-1),7.56,zz,3)}
    // lonas escuras no pe da parede
    faixa(11.4,1.9,'#1b2224',0,.98,-FY+.45,0,(q,w,h)=>{bolinha(q,w*.03,h*.95,h*.42);bolinha(q,w*.97,h*.95,h*.42);letra(q,'CAMPANINI TÊNIS CLUBE',w/2,h*.5,h*.5,'#f5f1e8',w*.82)});
    for(const q of[-1,1])faixa(5.6,1.9,q<0?'#16305a':'#22282a',q*8.9,.98,-FY+.45,0,(c,w,h)=>{bolinha(c,q<0?w*.94:w*.06,h*.2,h*.38);letra(c,q<0?'BOM JOGO':'SAIBRO COBERTO',w*(q<0?.44:.56),h*.55,h*.34,'#f5f1e8',w*.7)});
    for(const q of[-1,1])for(let k=0;k<7;k++)faixa(5.7,1.9,['#1b2224','#2a3032','#16305a'][k%3],q*(LX-.5),.98,-16+k*6,-q*Math.PI/2,(c,w,h)=>{if(k%2)bolinha(c,w*.9,h*.85,h*.45);letra(c,['CAMPANINI','TÊNIS','SAIBRO'][k%3],w/2,h*.5,h*.36,'#e9e6dd',w*.7)});
    banco(-9.3,-2,'#1d2c4c');banco(-9.3,3,'#1d2c4c');gente([[-9.3,.46,-2.6,Math.PI/2],[-9.3,.46,-1.5,Math.PI/2],[-9.3,.46,3.4,Math.PI/2]]);
  }else if(z===2){
    // Estradinha: arquibancada vermelha com escadas brancas ao fundo, cabine, cerca, traves e casas em volta
    const ceu=cnv(1024,512,q=>{const g=q.createLinearGradient(0,0,0,512);g.addColorStop(0,'#5a9bd0');g.addColorStop(.36,'#9cc9e6');g.addColorStop(.48,'#e6f0f4');g.addColorStop(1,'#d5e4dc');q.fillStyle=g;q.fillRect(0,0,1024,512);for(let k=0;k<34;k++){const x=R()*1024,y=90+R()*140,w=30+R()*80;for(let n=0;n<14;n++){q.globalAlpha=.14;q.fillStyle='#fff';q.beginPath();q.ellipse(x+(R()-.5)*w*3,y+(R()-.5)*w*.35,w*(.3+R()*.5),w*(.08+R()*.14),0,0,TAU);q.fill()}}q.globalAlpha=1});
    G.add(new T3.Mesh(new T3.SphereGeometry(190,32,20),new T3.MeshBasicMaterial({map:tex(ceu),side:1,fog:false})));
    [['#93afbd',9,-176,.13]].forEach(([co,h,zz,k])=>{const q=new T3.Shape();q.moveTo(-170,-2);for(let n=0;n<=85;n++)q.lineTo(-170+n*4,h+h*.5*Math.sin(n*k)+h*.25*Math.sin(n*k*2.7+1));q.lineTo(170,-2);add(new T3.ShapeGeometry(q),new T3.MeshBasicMaterial({color:co,fog:false}),0,0,zz)});
    // gramado do campo em volta da quadra, com as linhas gastas do futebol
    const WX=26,Z0=-26.5,Z1=31,k0=18,campo=cnv(WX*2*k0,(Z1-Z0)*k0,(q,w,h)=>{const X=v=>(v+WX)*k0,Y2=v=>(v-Z0)*k0;for(let n=0;n<13;n++){q.fillStyle=n%2?'#437f31':'#4e8d39';q.fillRect(n*w/13,0,w/13+1,h)}cloud(q,w,h,['#2f6425','#86a350'],.3);grain(q,w,h,['#2c5c22','#9bb35e','#b5a766'],.3,2600,.6,3);
      q.globalAlpha=.75;q.strokeStyle='#f3f6ea';q.lineWidth=2.4;q.strokeRect(X(-20.5),Y2(-23.5),41*k0,60*k0);for(const s2 of[-1,1]){q.strokeRect(s2<0?X(-20.5):X(14.5),Y2(-11),6*k0,22*k0)}q.globalAlpha=1;
      q.clearRect(X(-9),Y2(-16.6),18*k0,(16.6+17.6)*k0)});
    chao(WX*2,Z1-Z0,mat('#fff',{map:tex(campo),alphaTest:.92}),0,(Z0+Z1)/2,.004);const te=mat('#b3a68e');chao(200,40,te,0,Z0-19.9,.002);for(const q of[-1,1])chao(60,70,te,q*(WX+30),6);
    // cerquinha com o nome atras da quadra
    faixa(7.6,1,'#b41f29',0,.58,-17.4,0,(q,w,h)=>letra(q,'ESTRADINHA',w/2,h*.54,h*.66,'#ffffff',w*.86));for(const q of[-1,1])faixa(4.4,1,'#f6f3ec',q*6.1,.58,-17.4,0,(c,w,h)=>letra(c,q<0?'PARANAGUÁ':'BOM JOGO',w/2,h*.54,h*.5,'#b41f29',w*.84));box(16.7,1.05,.1,mat('#f2efe8'),0,.56,-17.47,1);
    // arquibancada vermelha
    const NG=11,SX=25,FZ=Z0-1.2,dg=.78,hg=.52,base=1.05,br=mat('#f1eee7'),vm=mat('#b5252c'),CL=SX*2,esc=[-13.5,8.5,18.2],ver=cnv(1024,128,q=>{q.fillStyle='#c0272f';q.fillRect(0,0,1024,128);cloud(q,1024,128,['#8f1a20','#d84a48'],.35);grain(q,1024,128,['#7d161c','#e27a74'],.25,500,.6,2.5)}),vt=mat('#fff',{map:tex(ver,3,1)}),ve=mat('#a9a0a0',{map:vt.map}),ge=[];
    box(CL,base,.25,br,0,base/2,FZ);
    for(let n=0;n<NG;n++){const y=base+hg*n,zz=FZ-dg*n;const a=add(new T3.PlaneGeometry(CL,dg),vt,0,y+hg,zz-dg/2);a.rotation.x=-Math.PI/2;add(new T3.PlaneGeometry(CL,hg),ve,0,y+hg/2,zz);
      for(const x of esc)box(2.1,hg+.03,dg+.03,br,x,y+hg/2+.02,zz-dg/2+.03);for(let k=0;k<12;k++)if(R()<.3){const x=-SX+1+R()*(CL-2);if(esc.every(e=>Math.abs(e-x)>1.5))ge.push([x,y+hg,zz-dg/2,0])}}
    const TY=base+hg*NG,TZ=FZ-dg*NG;box(CL,1.15,.25,br,0,TY+.55,TZ);
    for(const q of[-1,1]){const p=new T3.Shape();p.moveTo(0,0);p.lineTo(0,base+.55);p.lineTo(dg*NG,TY+1.1);p.lineTo(dg*NG,0);const o=add(new T3.ShapeGeometry(p),mat('#ece8df',{side:2}),q*(SX+.02),0,FZ);o.rotation.y=Math.PI/2}
    for(let x=-SX;x<=SX+.1;x+=3.125)box(.2,2.9,.2,vm,x,TY+1.45,TZ-.1);box(CL+.2,.18,.18,vm,0,TY+2.85,TZ-.1);box(CL,.08,.08,vm,0,TY+1.8,TZ-.1);
    // cabine
    box(12.4,2.3,1.9,mat('#f6f4ee'),-1.6,TY+.75,TZ+1.05);box(12.8,.14,2.2,mat('#d9d5cb'),-1.6,TY+1.95,TZ+1.05);for(let k=0;k<10;k++)box(.72,.55,.06,mat('#2b3338'),-7+k*1.2,TY+1.35,TZ+2.01);
    faixa(9.4,.95,'#f6f4ee',-1.6,TY+.35,TZ+2.03,0,(q,w,h)=>letra(q,'ESTÁDIO ESTRADINHA',w/2,h*.54,h*.72,'#b41f29',w*.96));
    // alambrado branco e vermelho na frente
    for(let x=-SX;x<=SX;x+=1.9)box(.12,1.15,.12,br,x,.58,FZ+1);{const o=add(new T3.PlaneGeometry(CL,.85),mat('#fff',{map:tex(cnv(32,32,q=>{q.clearRect(0,0,32,32);q.fillStyle='#b5252c';q.fillRect(0,0,6,32);q.fillRect(0,0,32,5)}),CL/.28,3),transparent:true,opacity:.85,depthWrite:false,side:2}),0,.55,FZ+1)}
    // traves nas laterais
    const tv2=mat('#fafafa'),rd=tex(cnv(32,32,q=>{q.clearRect(0,0,32,32);q.strokeStyle='#fff';q.lineWidth=3;q.strokeRect(0,0,32,32)}),18,7);for(const q of[-1,1]){for(const a of[-3.2,3.2])box(.13,2.3,.13,tv2,q*20.5,1.15,a,1);box(.13,.13,6.5,tv2,q*20.5,2.3,0,1);const o=add(new T3.PlaneGeometry(6.4,2.7),mat('#fff',{map:rd,transparent:true,opacity:.55,depthWrite:false,side:2}),q*21.3,1.12,0);o.rotation.order='YXZ';o.rotation.y=q*Math.PI/2;o.rotation.x=.6*q*q}
    // muros laterais e estrutura branca de concreto do lado direito
    for(const q of[-1,1])box(.2,1.7,58,br,q*(WX+.1),.85,2.4);for(let zz=-24;zz<=26;zz+=5){for(const x of[WX+2,WX+5.5])box(.35,6.2,.35,br,x,3.1,zz);box(3.8,.3,.35,br,WX+3.75,6.1,zz);box(3.8,.3,.35,br,WX+3.75,3.2,zz)}for(const x of[WX+2,WX+5.5])for(const y of[3.2,6.1])box(.3,.4,50.3,br,x,y,1);
    // postes de luz, casas, arvores e predios
    const fe=mat('#b9b6ac'),lf=mat('#f3f5ea',{emissive:'#7d7f70'});for(const[x,zz]of[[-WX-1,-23],[WX+1,-23],[-WX-1,16],[WX+1,16]]){add(new T3.CylinderGeometry(.12,.22,13,8),fe,x,6.5,zz);for(const y of[12.2,12.9]){box(2.6,.08,.08,fe,x,y,zz);for(let k=-1;k<2;k++)box(.6,.42,.16,lf,x+k*.85,y+.25,zz+.1)}}
    const ca=[],av=[];for(let k=0;k<110;k++)ca.push([-95+R()*190,TZ-8-R()*60,1.5]);for(let k=0;k<70;k++)av.push([-95+R()*190,TZ-5-R()*60,1.5]);for(const q of[-1,1])for(let k=0;k<13;k++){ca.push([q*(WX+13+R()*18),-24+k*4,1.4]);av.push([q*(WX+8+R()*20),-24+k*4+2,1.2])}for(let k=0;k<9;k++)av.push([-25+k*6.3+R()*3,TZ-3.5-R()*2,2.1+R()*.8]);casario(ca,av);
    for(const[x,h,zz]of[[27,15,-95],[33,19,-99],[-38,13,-100]])box(6,h,6,mat('#c9c3ba',{fog:false}),x,h/2,zz);
    banco(-8.4,-2,'#b41f29');banco(-8.4,3,'#b41f29');ge.push([-8.4,.46,-2.5,Math.PI/2],[-8.4,.46,3.4,Math.PI/2]);gente(ge);
  }else if(!z){
    // estadio: quadra no lugar do gramado, pista, arquibancadas de concreto, rio e casario ao fundo
    const ZF=-41,ZP=31,ceu=cnv(1024,512,q=>{const g=q.createLinearGradient(0,0,0,512);g.addColorStop(0,'#4f94cf');g.addColorStop(.36,'#8cc0e4');g.addColorStop(.48,'#e2eff5');g.addColorStop(1,'#d5e4dc');q.fillStyle=g;q.fillRect(0,0,1024,512);for(let k=0;k<20;k++){const x=R()*1024,y=130+R()*100,w=30+R()*60;for(let n=0;n<14;n++){q.globalAlpha=.16;q.fillStyle='#fff';q.beginPath();q.ellipse(x+(R()-.5)*w*3,y+(R()-.5)*w*.3,w*(.3+R()*.5),w*(.1+R()*.14),0,0,TAU);q.fill()}}q.globalAlpha=1});
    G.add(new T3.Mesh(new T3.SphereGeometry(190,32,20),new T3.MeshBasicMaterial({map:tex(ceu),side:1,fog:false})));
    [['#93afbd',10,-176,.13],['#6f9585',5,-168,.21]].forEach(([co,h,zz,k])=>{const q=new T3.Shape();q.moveTo(-170,-2);for(let n=0;n<=85;n++)q.lineTo(-170+n*4,h+h*.5*Math.sin(n*k)+h*.25*Math.sin(n*k*2.7+1));q.lineTo(170,-2);add(new T3.ShapeGeometry(q),new T3.MeshBasicMaterial({color:co,fog:false}),0,0,zz)});
    // gramado com faixas de corte e pista de atletismo em volta
    const PX=15.8,k0=24,campo=cnv(PX*2*k0,(ZP-ZF)*k0,(q,w,h)=>{const oval=(d)=>{const a=11.5+d,y0=-34.5-d,y1=26+d,rr=Math.min(a,10.5+d),X=v=>(v+PX)*k0,Y2=v=>(v-ZF)*k0;q.beginPath();q.roundRect(X(-a),Y2(y0),2*a*k0,(y1-y0)*k0,rr*k0)};
      q.fillStyle='#b9b2a4';q.fillRect(0,0,w,h);cloud(q,w,h,['#8f887a','#d8d2c4'],.3);oval(3.4);q.fillStyle='#5d5058';q.fill();q.save();q.clip();cloud(q,w,h,['#453a42','#7d6e78'],.35);q.restore();
      q.strokeStyle='#e9e4e6';q.lineWidth=2.2;for(let n=0;n<=5;n++){oval(.1+n*.64);q.stroke()}
      oval(0);q.save();q.clip();for(let n=0;n<24;n++){q.fillStyle=n%2?'#3f8b34':'#4b9a3c';q.fillRect(0,n*h/24,w,h/24+1)}cloud(q,w,h,['#2c6a28','#6bb352'],.22);q.restore();
      q.clearRect((PX-9.6)*k0,(-17.6-ZF)*k0,19.2*k0,(17.6+18.6)*k0)});
    chao(PX*2,ZP-ZF,mat('#fff',{map:tex(campo),alphaTest:.5}),0,(ZF+ZP)/2,.004);
    const bc=mat('#f1eee6');for(const q of[-1,1])box(.12,.05,36.2,bc,q*9.6,.025,.5);box(19.3,.05,.12,bc,0,.025,-17.6);
    // faixa de saibro ao lado da pista e entorno
    const lt=mat('#c9683f'),so=mat('#a9a294');for(const q of[-1,1]){chao(.9,ZP-ZF,lt,q*(PX-.42),(ZF+ZP)/2,.009);chao(50,90,so,q*(PX+25),-4)}
    // placas de fundo da quadra, sem anunciantes
    faixa(9,1.05,'#1d6b62',0,.62,-17.9,0,(q,w,h)=>letra(q,'CARANGUEJÃO',w/2,h*.54,h*.66,'#fff6e2',w*.86));for(const q of[-1,1])faixa(4.6,1.05,q<0?'#f3efe4':'#24507f',q*6.9,.62,-17.9,0,(c,w,h)=>letra(c,q<0?'PARANAGUÁ':'BOM JOGO',w/2,h*.54,h*.5,q<0?'#1d6b62':'#fff6e2',w*.84));box(18.6,1.1,.12,mat('#17544d'),0,.6,-17.99,1);
    // arquibancadas laterais em degraus
    const NG=13,AX=PX+.15,GZ0=-38.5,GZ1=26,GL=GZ1-GZ0,GM=(GZ0+GZ1)/2,dg=.78,hg=.62,base=1.9,conc=cnv(1024,512,q=>{q.fillStyle='#a19c92';q.fillRect(0,0,1024,512);cloud(q,1024,512,['#6f6b63','#cfcac0'],.5);grain(q,1024,512,['#5c5850','#dad5ca'],.35,1500,.6,3);for(let k=0;k<26;k++){q.globalAlpha=.12+R()*.16;q.fillStyle='#4c4942';q.fillRect(R()*1024,0,3+R()*12,512)}q.globalAlpha=1;for(let k=0;k<=8;k++){q.fillStyle='#d9d4c8';q.fillRect(k*128-5,0,10,512)}}),cm=mat('#fff',{map:tex(conc,3,1)}),cs=mat('#cfcac0',{map:cm.map}),ce=mat('#7f7a71'),ge=[];
    for(const q of[-1,1]){box(.25,base,GL,mat('#b7b2a7'),q*AX,base/2,GM);
      for(let n=0;n<NG;n++){const x=q*(AX+dg*(n+.5)),y=base+hg*n;const a=add(new T3.PlaneGeometry(GL,dg),cm,x,y+hg,GM);a.rotation.set(-Math.PI/2,0,Math.PI/2);const b=add(new T3.PlaneGeometry(GL,hg),cs,q*(AX+dg*n),y+hg/2,GM);b.rotation.y=-q*Math.PI/2;for(let k=0;k<9;k++)if(R()<.42)ge.push([x,y+hg,GZ0+2+R()*(GL-14),-q*Math.PI/2])}
      for(let zz=GZ0;zz<=GZ1;zz+=4.2)box(.3,base+.1,.3,ce,q*(AX-.08),base/2,zz);box(.06,.06,GL,mat('#e4e0d6'),q*(AX-.05),base+.95,GM);for(let zz=GZ0;zz<=GZ1;zz+=2.1)box(.05,.95,.05,mat('#e4e0d6'),q*(AX-.05),base+.48,zz);
      const tx=q*(AX+dg*NG),ty=base+hg*NG;box(.3,1.1,GL,ce,tx,ty+.4,GM);
      // cobertura: faixa estreita de telha escura; no lado direito, trecho largo de telha clara e ferrugem
      const tz=(w,l,c1,c2)=>mat('#fff',{side:2,map:tex(cnv(256,256,g=>{g.fillStyle=c1;g.fillRect(0,0,256,256);cloud(g,256,256,c2,.55);for(let x=0;x<256;x+=16){g.fillStyle='#00000030';g.fillRect(0,x,256,5)}}),2,Math.round(l/4))});
      const a=box(3,.12,GL,tz(3,GL,'#6d6a64',['#4a4843','#96928a']),tx-q*.2,ty+2.5,GM);a.rotation.z=q*.12;for(let zz=GZ0+1;zz<=GZ1;zz+=6)box(.16,2.2,.16,ce,tx-q*.6,ty+1.3,zz);
      if(q>0){const b=box(8.4,.14,18,tz(8,18,'#cdc4b8',['#a0522f','#efe9df']),tx-4.6,ty+2.9,-19);b.rotation.z=.1;for(let zz=-27;zz<=-11;zz+=5.3)box(.2,6.6,.2,ce,tx-7.6,ty-.6,zz)}}
    gente(ge);
    // muro azul do fundo
    box(2*PX+24,2.3,.25,mat('#5fa3d0'),0,1.15,ZF);for(let x=-26;x<=26;x+=4)box(.28,2.45,.34,mat('#e9f0f2'),x,1.22,ZF+.02);box(2*PX+24,.14,.34,mat('#e9f0f2'),0,2.36,ZF);
    // torres de refletores
    const fe=mat('#c3c9cc'),lf=mat('#f3f5ea',{emissive:'#7d7f70'});for(const[x,zz]of[[-PX+.4,ZF+2],[PX-.4,ZF+2],[-PX+.2,21],[PX-.2,21]]){add(new T3.CylinderGeometry(.16,.3,17,9),fe,x,8.5,zz);box(3,2.1,.2,mat('#8b9498'),x,17.2,zz);for(let a=-1;a<2;a++)for(let b=0;b<3;b++)box(.78,.52,.16,lf,x+a*.95,16.5+b*.68,zz+.16)}
    // rio e margens
    const RZ0=-53,RZ1=-122,RM=(RZ0+RZ1)/2,mg=mat('#6f9a52');chao(420,-RZ0+ZF+.5,mg,0,(RZ0+ZF)/2,.002);chao(420,60,mg,0,RZ1-29,.06);
    {const rg=cnv(64,256,q=>{const g=q.createLinearGradient(0,256,0,0);g.addColorStop(0,'#6f98ad');g.addColorStop(.4,'#6d9dba');g.addColorStop(1,'#a9c9da');q.fillStyle=g;q.fillRect(0,0,64,256)}),o=add(new T3.PlaneGeometry(420,RZ0-RZ1),new T3.MeshBasicMaterial({map:tex(rg),fog:false}),0,.03,RM);o.rotation.x=-Math.PI/2}
    const on=tex(cnv(512,512,q=>{q.clearRect(0,0,512,512);q.lineCap='round';for(let k=0;k<300;k++){const y=R()*512,l=14+R()*60,x=R()*512;q.globalAlpha=.1+R()*.35;q.strokeStyle=R()<.65?'#f2fbff':'#3f6f88';q.lineWidth=1+R()*2.2;for(const d of[0,-512]){q.beginPath();q.moveTo(x+d,y);q.lineTo(x+d+l,y);q.stroke()}}q.globalAlpha=1}),18,4);{const o=add(new T3.PlaneGeometry(420,RZ0-RZ1),new T3.MeshBasicMaterial({map:on,transparent:true,opacity:.55,depthWrite:false,fog:false}),0,.06,RM);o.rotation.x=-Math.PI/2}
    // casario e arvores nas duas margens (instanciado)
    const ca=[],av=[];for(let k=0;k<46;k++)ca.push([-62+k*2.75+R()*1.2,ZF-3.4-R()*6.5,1]);for(let k=0;k<130;k++)ca.push([-120+R()*240,RZ1-2-R()*30,1.35]);for(let k=0;k<34;k++)av.push([-64+R()*128,ZF-3-R()*8,.75]);for(let k=0;k<120;k++)av.push([-125+R()*250,RZ1-1-R()*36,1.3]);
    casario(ca,av);
    // ginasio azul e predio claro ao lado do estadio
    box(17,6,13,mat('#2f78b4'),43,3,-39);box(17.6,.5,13.6,mat('#7f868b'),43,6.2,-39);box(17.1,1,13.1,mat('#e58a3a'),43,.5,-39);box(9,7,10,mat('#ece9e0'),-43,3.5,-37);
    // barcos no rio
    const bs=[];for(const[x,zz,e,co]of[[7,-66,1.1,'#f4f1e8'],[-19,-82,1.4,'#c9502f'],[26,-94,1.5,'#f4f1e8'],[-6,-108,1.5,'#2f78b4']]){const g=new T3.Group(),b=(w,h,d,k,X,Y1)=>{const o=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshLambertMaterial({color:k,fog:false}));o.position.set(X,Y1,0);g.add(o)};b(3.6,.5,1.1,co,0,.3);b(1.3,.8,.9,'#ffffff',-.5,.95);b(1.6,.1,1.1,'#4d6a78',-.5,1.4);g.position.set(x,.05,zz);g.scale.setScalar(e);G.add(g);bs.push(g)}
    banco(-8.6,-2,'#1d6b62');banco(-8.6,3,'#1d6b62');gente([[-8.6,.46,-2.5,Math.PI/2],[-8.6,.46,3.4,Math.PI/2]]);
    let tm=0;G.anima=dt=>{tm+=dt;on.offset.x=tm*.006;on.offset.y=Math.sin(tm*.4)*.01;bs.forEach((o,k)=>{o.position.x+=dt*(k%2?-.5:.6);if(o.position.x>70)o.position.x=-70;if(o.position.x<-70)o.position.x=70;o.position.y=.05+Math.sin(tm+k)*.05})};
  }else{
    // muro verde com rodape vermelho, placas, coqueiros, tela de arame e bancos azuis
    const mu=cnv(512,256,q=>{q.fillStyle='#2c5f3c';q.fillRect(0,0,512,256);cloud(q,512,256,['#1d4429','#4a7f56'],.3);q.fillStyle='#1f4a2d';for(let x=0;x<512;x+=128)q.fillRect(x,0,5,256);q.fillRect(0,0,512,12);q.fillStyle='#a3403a';q.fillRect(0,222,512,34)}),MH=2.9;
    const muro=(w,x,zz,ry)=>{const o=add(new T3.PlaneGeometry(w,MH),mat('#fff',{map:tex(mu,Math.round(w/8),1),side:2}),x,MH/2,zz);o.rotation.y=ry||0};
    muro(2*LX,0,-FY);muro(64,LX,13.5,-Math.PI/2);box(2*LX,.12,.3,mat('#234f31'),0,MH,-FY);box(.3,.12,64,mat('#234f31'),LX,MH,13.5);
    placa('CLUBE OLÍMPICO',8.2,1.3,'#234f31','#ffffff',0,1.62,-FY+.05);
    // placas inventadas (sem anunciantes reais)
    const PL=[['JOGO LIMPO','#1c1c1e','#d8e83c'],['SAIBRO','#f2f2ef','#a3332c'],['BOM SAQUE','#141518','#ffffff'],['HIDRATE-SE','#eef2ee','#2f6b45'],['TOPSPIN','#4c4a8f','#f3efe2'],['DUPLAS','#f0f0ec','#33415f'],['MATCH POINT','#4a4a30','#e4d9ae'],['BORA JOGAR','#352f86','#f5c22e']];
    const pl=(k,w,x,zz,ry)=>faixa(w,1.75,PL[k][1],x,1.5,zz,ry,(q,cw,ch)=>{q.strokeStyle='#22222266';q.lineWidth=8;q.strokeRect(0,0,cw,ch);if(k%3===0)bolinha(q,cw*.88,ch*.85,ch*.24);letra(q,PL[k][0],cw/2,ch*.46,ch*.32,PL[k][2],cw*.84)});
    for(let k=0;k<8;k++)pl(k,2.7,LX-.06,-15.2+k*2.95,-Math.PI/2);pl(7,2.5,-8.9,-FY+.06);pl(3,2.5,-6.1,-FY+.06);pl(4,2.5,6.1,-FY+.06);pl(1,2.5,8.9,-FY+.06);
    // tela de arame do lado dos bancos
    const pv=mat('#1c4a3a');{const t=tex(cnv(32,128,q=>{q.clearRect(0,0,32,128);q.fillStyle='#4d5a55';q.fillRect(0,0,4,128);q.fillRect(0,0,32,7)}),64/.16,4/.62),o=add(new T3.PlaneGeometry(64,4),mat('#fff',{map:t,transparent:true,opacity:.75,side:2,depthWrite:false}),-LX,2,13.5);o.rotation.y=Math.PI/2;for(let zz=-FY;zz<32;zz+=3.6)add(new T3.CylinderGeometry(.07,.07,4.1,8),pv,-LX,2.05,zz);box(.25,.18,64,mat('#a3403a'),-LX,.09,13.5)}
    // coqueiros
    const pm=[];for(let k=0;k<7;k++)pm.push([LX+2.6+R()*2.4,-16+k*4.6+R()*1.5,6.2+R()*2.6]);for(let k=0;k<8;k++)pm.push([-15+k*3.7+R()*1.6,-FY-3-R()*4.5,5.4+R()*3]);for(let k=0;k<4;k++)pm.push([-LX-9-R()*5,-15+k*7,6+R()*2]);
    const NF=13,fg=new T3.PlaneGeometry(1,3.1,2,8),fp=fg.attributes.position;for(let k=0;k<fp.count;k++){const t=(fp.getY(k)+1.55)/3.1,x=fp.getX(k)*(1.15-.3*t);fp.setXYZ(k,x,.85*t-2.3*t*t-Math.abs(x)*.55,2.9*t*(1-.16*t))}fg.computeVertexNormals();
    const fh=cnv(128,256,q=>{q.clearRect(0,0,128,256);q.lineCap='round';for(let y=250;y>4;y-=5)for(const s2 of[-1,1]){const l=62*Math.min(1,.35+(256-y)/90)*Math.min(1,.25+y/70);q.strokeStyle=['#2f5a2a','#3f7434','#54883d','#28502a'][R()*4|0];q.lineWidth=3.6;q.beginPath();q.moveTo(64,y);q.lineTo(64+s2*l,Math.max(2,y-22-R()*8));q.stroke()}q.strokeStyle='#8a9a4c';q.lineWidth=5;q.beginPath();q.moveTo(64,256);q.lineTo(64,6);q.stroke()});
    const fr=new T3.InstancedMesh(fg,lam({map:tex(fh),alphaTest:.4,side:2}),pm.length*NF),tk=new T3.InstancedMesh(new T3.CylinderGeometry(.11,.2,1,8),mat('#8d8573'),pm.length),qa=new T3.Quaternion(),eu=new T3.Euler(0,0,0,'YXZ');
    pm.forEach(([x,zz,h],k)=>{const lx=(R()-.5)*.08,lz=(R()-.5)*.08;eu.set(lz,0,lx);qa.setFromEuler(eu);m.compose(V(x,h/2,zz),qa,V(1,h,1));tk.setMatrixAt(k,m);const tx=x-lx*h/2,tz=zz+lz*h/2,e=.85+R()*.3;for(let n=0;n<NF;n++){eu.set(n%3===0?-1:n%3===1?-.45:.1,n/NF*TAU+R()*.35,0);qa.setFromEuler(eu);m.compose(V(tx,h-.05,tz),qa,V(e,e,e));fr.setMatrixAt(k*NF+n,m);fr.setColorAt(k*NF+n,c.set('#ffffff').multiplyScalar(.75+R()*.45))}});fr.frustumCulled=tk.frustumCulled=false;G.add(fr,tk);
    // postes com cruzeta e refletores
    const fe=mat('#56645c'),lf=mat('#e9ecd9',{emissive:'#8a8c78'});for(const[x,zz]of[[LX+.7,-13],[LX+.7,8],[-LX-.8,-15],[-LX-.8,8]]){add(new T3.CylinderGeometry(.07,.12,9.6,8),fe,x,4.8,zz);box(3,.09,.09,fe,x,8.6,zz);box(1.9,.07,.07,fe,x,9.6,zz);for(let k=-2;k<3;k++){const b=box(.42,.32,.16,lf,x+k*.62,8.85,zz+.06);b.rotation.x=.35}}
    // predio de tijolo e casas vizinhas, sem letreiro
    {const tj=tex(cnv(256,256,q=>{q.fillStyle='#b06a4c';q.fillRect(0,0,256,256);cloud(q,256,256,['#8d4e36','#cf8c6c'],.4);for(let k=0;k<4;k++){q.fillStyle='#dcd8d0';q.fillRect(0,22+k*64,256,30);q.fillStyle='#53626c';for(let n=0;n<8;n++)q.fillRect(n*32+3,25+k*64,26,24)}}),2,1);box(15,11,9,mat('#fff',{map:tj}),19,5.5,-FY-24);box(5,12,9.4,mat('#e6e8e8'),28.6,6,-FY-24);
     box(13,4.2,6,mat('#eceeee'),-13,2.1,-FY-15);const q=new T3.Shape();q.moveTo(-3.4,0);q.lineTo(0,1.7);q.lineTo(3.4,0);box(9,3.6,6,mat('#d8cfbd'),2.5,1.8,-FY-16);const o=add(new T3.ExtrudeGeometry(q,{depth:9.6,bevelEnabled:false}),mat('#8a6a58'),-2.3,3.6,-FY-16);o.rotation.y=Math.PI/2}
    // galpaozinho coberto perto do fundo do seu lado
    {const cc=mat('#b9a596');for(const zz of[13,19])box(.4,5,.4,cc,LX-.3,2.5,zz);const t=box(6,.14,9,mat('#8a7a68'),LX+2.2,5.4,16);t.rotation.z=.16}
    // gramado, bancos azuis e guarda-sol preto e laranja
    const azul='#1c4f9c',ba=mat(azul);for(const zz of[-9,-3.5,3]){for(let k=0;k<3;k++){box(.13,.05,2.2,ba,-LX-1.5-k*.17,.46,zz,1);box(.05,.13,2.2,ba,-LX-1.98-k*.03,.62+k*.18,zz,1)}for(const q of[-1,1])box(.5,.45,.07,ba,-LX-1.7,.22,zz+q*.9,1)}
    banco(-8.6,2.6,azul);gente([[-LX-1.7,.46,-9.4,Math.PI/2],[-LX-1.7,.46,-3.2,Math.PI/2],[-LX-1.7,.46,3.3,Math.PI/2],[-8.6,.46,3.1,Math.PI/2]]);
    const gs=(x,zz)=>{add(new T3.CylinderGeometry(.03,.03,2.4,6),fe,x,1.2,zz,1);const g=new T3.ConeGeometry(1.5,.55,8).toNonIndexed(),n=g.attributes.position.count,k=new Float32Array(n*3);for(let i=0;i<n;i++){const f=Math.floor(i/6)%2;c.set(f?'#e08a1c':'#22252b');k.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T3.BufferAttribute(k,3));add(g,lam({vertexColors:true,side:2,flatShading:true}),x,2.6,zz,1)};gs(-LX-1.9,-6.3);gs(-LX-1.9,0);
  }
  return G}
const LUZ={0:{h:2,hc:'#eaf4fc',hg:'#a9825f',s:2.9,sc:'#fff1d8',p:SUN,bg:'#a9cfe8',f:'#d3e4ec',e:1.02,cam:[10.4,30.5,-3.3,.212]},
 2:{h:2.1,hc:'#ecf5fc',hg:'#7f8f55',s:2.7,sc:'#fff2da',p:SUN,bg:'#b3d3e8',f:'#d6e5ec',e:1,cam:[10.4,30.5,-3.3,.212]},
 a:{h:1.55,hc:'#ffe9cf',hg:'#b5592f',s:3.3,sc:'#ffd9a0',p:SUN,bg:'#ffcf94',f:'#ffc98f',e:1.12,cam:[11.2,30.5,-3,.21]},
 3:{h:2.35,hc:'#f3f7ff',hg:'#b06a48',s:1.7,sc:'#fff8ea',p:V(-3,22,5).normalize(),bg:'#3a3634',f:'#8f8d8a',e:1,cam:[10.2,30.5,-3.3,.212]},
 4:{h:2.35,hc:'#e8f1f8',hg:'#b07a5a',s:2,sc:'#fff6e8',p:SUN,bg:'#b4c6d3',f:'#c6d4dc',e:1.02,cam:[10.4,30.5,-3.3,.212]}};
let luz=LUZ.a;
function ambiente(z){const c=z!==1;G0.visible=!c;if(c)clube(z);for(const k in clubes)clubes[k].visible=+k===z;luz=LUZ[z]||LUZ.a;hemi.intensity=luz.h;hemi.color.set(luz.hc);hemi.groundColor.set(luz.hg);sun.intensity=luz.s;sun.color.set(luz.sc);sun.position.copy(luz.p).multiplyScalar(45);sc.background.set(luz.bg);sc.fog.color.set(luz.f);ren.toneMappingExposure=luz.e;netSh.visible=z!==3;lonas.forEach(o=>o.material.map=lonaT(c?z:'a'));lente()}

/* ---------- jogadores ---------- */
function loft(rs,seg=18){const p=[],ix=[];rs.forEach(([y,rx,rz,ox=0,oz=0])=>{for(let i=0;i<seg;i++){const a=i/seg*TAU;p.push(ox+Math.cos(a)*rx,y,oz+Math.sin(a)*rz)}});for(let j=1;j<rs.length;j++)for(let i=0;i<seg;i++){const a=(j-1)*seg+i,b=(j-1)*seg+(i+1)%seg,c=a+seg,d=b+seg;ix.push(a,c,b,b,c,d)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));if(rs[0][0]>rs[rs.length-1][0])for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(ix);g.computeVertexNormals();return g}
const LG={th:.45,ca:.45,ua:.29,fa:.27};
const G={
 torso:loft([[-.04,.02,.02],[-.035,.158,.112],[.06,.155,.108],[.16,.152,.105],[.28,.172,.116,0,.005],[.38,.19,.124,0,.008],[.46,.196,.115],[.515,.165,.095],[.55,.095,.075],[.565,.06,.058]],22),
 hips:loft([[.1,.15,.108],[0,.162,.122],[-.08,.16,.126],[-.13,.13,.108],[-.16,.05,.05]],20),
 shortL:loft([[.06,.06,.08],[0,.088,.104],[-.12,.1,.108],[-.275,.108,.112],[-.282,.099,.1],[-.2,.08,.08]]),
 thigh:loft([[0,.082,.09],[-.12,.088,.094,0,.008],[-.26,.073,.08,0,.008],[-.38,.057,.062],[-.45,.054,.06,0,.005],[-.485,.03,.035]]),
 calf:loft([[.035,.03,.035],[0,.054,.058,0,.004],[-.06,.051,.055],[-.15,.058,.064,0,-.014],[-.23,.05,.055,0,-.01],[-.33,.036,.039],[-.43,.033,.036],[-.46,.02,.02]]),
 sock:loft([[-.27,.047,.052,0,-.006],[-.275,.052,.056,0,-.006],[-.34,.043,.047],[-.44,.041,.045],[-.47,.03,.03]]),
 sleeve:loft([[.085,.02,.02],[.07,.055,.055],[.03,.078,.078],[-.04,.08,.08],[-.13,.077,.077],[-.175,.079,.079],[-.178,.07,.07],[-.12,.055,.055]]),
 uarm:loft([[0,.05,.05],[-.1,.05,.054],[-.2,.044,.048],[-.29,.039,.041],[-.32,.02,.02]]),
 farm:loft([[.03,.02,.02],[0,.04,.042],[-.06,.045,.046],[-.15,.036,.036],[-.24,.026,.028],[-.27,.024,.026]]),
 hem:loft([[-.15,.0785,.0785],[-.151,.0815,.0815],[-.172,.0825,.0825],[-.173,.078,.078]]),delt:loft([[.07,.02,.02],[.055,.045,.045],[.02,.062,.062],[-.04,.06,.062],[-.12,.05,.053],[-.14,.03,.03]]),collar:loft([[.545,.092,.076],[.552,.098,.081],[.566,.082,.071],[.568,.07,.06]],20),polo:loft([[.53,.12,.1,0,-.005],[.54,.128,.105,0,-.005],[.6,.078,.078,0,-.012],[.602,.068,.068,0,-.012]],20),
 hand:loft([[.02,.02,.02],[0,.027,.024],[-.05,.042,.03],[-.09,.038,.03],[-.115,.015,.015]],12),
 wrist:loft([[-.195,.034,.034],[-.2,.04,.04],[-.245,.038,.038],[-.25,.03,.03]],14),
 neck:loft([[-.06,.07,.068],[.02,.054,.056],[.1,.052,.055]],14),
 headG:loft([[-.135,.02,.03,0,.045],[-.125,.05,.055,0,.04],[-.09,.072,.082,0,.022],[-.03,.082,.1,0,.008],[.03,.087,.108],[.08,.083,.105],[.12,.062,.082],[.145,.03,.04],[.15,.004,.004]],20),
 hair:loft([[-.07,.06,.05,0,-.05],[-.06,.078,.07,0,-.045],[0,.092,.092,0,-.022],[.05,.094,.11,0,-.008],[.1,.084,.1,0,-.006],[.14,.055,.066,0,-.004],[.162,.004,.004]],20),
 cap:loft([[.03,.096,.118],[.08,.095,.116],[.125,.075,.092],[.155,.035,.045],[.162,.004,.004]],20),
 shoe:loft([[.075,.036,.04,0,-.03],[.06,.045,.07,0,-.01],[.03,.048,.125,0,.045],[0,.05,.138,0,.05],[-.005,.045,.13,0,.05]],16),
 sole:loft([[.012,.052,.142,0,.05],[-.018,.052,.142,0,.05],[-.019,.01,.05,0,.05]],16)};
const folds=tex(cnv(128,128,x=>{x.fillStyle='#808080';x.fillRect(0,0,128,128);cloud(x,128,128,['#222','#ddd'],.8)}),2,2,false);
const strT=tex(cnv(128,160,x=>{x.clearRect(0,0,128,160);x.strokeStyle='#fffdf0';x.lineWidth=2;x.globalAlpha=.85;for(let i=6;i<128;i+=9){x.beginPath();x.moveTo(i,0);x.lineTo(i,160);x.stroke()}for(let i=5;i<160;i+=9){x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke()}}));
function racket(){const g=new T3.Group(),fr=new T3.MeshStandardMaterial({roughness:.3,metalness:.2}),f2=fr.clone(),bk=new T3.MeshStandardMaterial({color:'#1a1d20',roughness:.7});
  const ho=new T3.Mesh(new T3.TorusGeometry(.13,.0125,8,36),fr);ho.scale.set(1,1.3,1.4);ho.position.y=.55;g.add(ho);for(const q of[.35,2.2]){const z=new T3.Mesh(new T3.TorusGeometry(.13,.0135,8,12,.6),f2);z.rotation.z=q;const w=new T3.Group();w.add(z);w.scale.set(1.003,1.303,1.4);w.position.y=.55;g.add(w)}g.pt=[fr,f2];
  const gr=new T3.Mesh(new T3.CylinderGeometry(.0165,.019,.22,10),bk);gr.position.y=.05;g.add(gr);
  for(const s of[-1,1]){const t=new T3.Mesh(new T3.CylinderGeometry(.0095,.0105,.27,8),s>0?fr:f2);t.position.set(s*.036,.285,0);t.rotation.z=-s*.24;g.add(t)}
  const e=new T3.EllipseCurve(0,0,.128,.166,0,TAU),sg=new T3.ShapeGeometry(new T3.Shape(e.getPoints(28))),u=sg.attributes.uv,p=sg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/.26+.5,p.getY(i)/.34+.5);const st=new T3.Mesh(sg,new T3.MeshBasicMaterial({map:strT,transparent:true,side:2,depthWrite:false}));st.position.y=.55;g.add(st);
  g.traverse(o=>{if(o.isMesh&&o!==st)o.castShadow=true});return g}
const X0=V(1,0,0),Y0=V(0,1,0),mB=new T3.Matrix4(),a1=V(),a2=V(),a3=V();
function orient(m,pos,down,fwd){a2.copy(down).normalize().negate();a1.crossVectors(a2,fwd);if(a1.lengthSq()<1e-5)a1.set(1,0,0);a1.normalize();a3.crossVectors(a1,a2);mB.makeBasis(a1,a2,a3);m.quaternion.setFromRotationMatrix(mB);m.position.copy(pos)}
function ik(a,b,l1,l2,pole){const d=b.clone().sub(a);let L=d.length();const mx=(l1+l2)*.998;if(L>mx){d.multiplyScalar(mx/L);b.copy(a).add(d);L=mx}d.normalize();const c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),pp=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return a.clone().addScaledVector(d,l1*c).addScaledVector(pp,l1*Math.sqrt(1-c*c))}
function dress(P,f){const k=JSON.stringify(f);if(P.key===k)return;P.key=k;const m=P.mats;m.shirt.color.set(f.shirt);m.shorts.color.set(f.shorts);m.acc.color.set(f.acc);m.trim.color.set(f.trim);m.capM.color.set(f.cap);
  const reg=f.model==='regata';for(const a of P.A){a.sl.visible=!reg;a.hem.visible=!reg;a.de.visible=reg}P.pol.visible=f.model==='polo';P.col.visible=f.model!=='polo';
  for(const h in P.hd)P.hd[h].visible=h==='hair'||h===f.head;P.hd.hair.scale.setScalar(f.head==='cap'?.93:1);P.hd.hair.position.y=f.head==='cap'?-.022:0;P.rk.pt[0].color.set(f.rk[0]);P.rk.pt[1].color.set(f.rk[1])}
// Golpes por quadros-chave (destro; x = lado da raquete, y = cima, z = frente). O tempo e em segundos a partir do contato.
// [t, mao, direcao da raquete, face, giro dos ombros, outra mao (0 = as duas no cabo), joelhos, base (rad: + = pe esquerdo na frente, de lado),
//  salto, calcanhar de tras, peso (- atras, + frente), inclinacao lateral, inclinacao frente/tras, perna direita para tras]
const RDY=[0,[.12,1.05,.4],[-.45,.72,.45],[0,.2,1],0,[-.13,1.08,.4],.07];
const GP={
 // face quase vertical, um pouco fechada; sobe escovando a bola e gira como limpador de para-brisa
 fhTop:[
  [-.95,...RDY.slice(1)],
  [-.68,[.26,1.32,.06],[.05,.98,-.05],[.6,0,.8],1.05,[.22,1.5,.18],.08,.8,0,0,-.03],
  [-.42,[.32,1.46,-.52],[.14,.9,-.4],[1,0,.1],1.65,[.34,1.32,.4],.15,1.35,0,0,-.11],
  [-.29,[.42,1.34,-.54],[.22,.5,-.84],[.95,-.1,.3],1.6,[.34,1.3,.44],.18,1.38,0,0,-.08],
  [-.16,[.46,.94,-.38],[.24,-.4,-.88],[.8,-.5,.25],1.35,[.2,1.28,.56],.2,1.36,0,.15,0],
  [-.06,[.48,.88,.06],[.74,-.36,-.56],[.55,-.12,.83],.85,[-.08,1.24,.54],.13,1.32,0,.5,.1],
  [0,[.38,1.02,.4],[.98,-.06,.16],[0,-.06,1],.42,[-.26,1.22,.42],.07,1.25,.01,.8,.15],
  [.045,[.3,1.24,.54],[.82,.54,.2],[-.12,-.2,.97],.15,[-.34,1.22,.32],.04,1.2,.03,.9,.17],
  [.095,[.14,1.42,.58],[.16,.97,.18],[-.35,-.15,.92],-.2,[-.36,1.24,.24],.02,1.1,.05,1,.18],
  [.2,[-.22,1.54,.3],[-.6,.22,-.77],[-.8,-.1,.6],-.8,[-.36,1.46,.18],.04,.8,.03,1,.17],
  [.38,[-.24,1.46,.26],[-.5,.02,-.86],[-.86,0,.5],-.75,[-.34,1.36,.22],.07,.35,0,.5,.08],
  [.72,...RDY.slice(1)]],
 bhTop:[
  [-.95,...RDY.slice(1)],
  [-.68,[-.08,1.2,.26],[-.2,.97,-.1],[-.6,0,.8],-1.05,0,.08,-.8,0,0,-.03],
  [-.42,[-.34,1.26,-.14],[-.22,.82,-.52],[-1,0,.1],-1.65,0,.15,-1.35,0,0,-.11],
  [-.29,[-.38,1.14,-.16],[-.26,.3,-.92],[-.95,-.1,.3],-1.6,0,.18,-1.38,0,0,-.08],
  [-.16,[-.4,.9,-.04],[-.26,-.44,-.86],[-.8,-.45,.25],-1.4,0,.21,-1.36,0,.15,0],
  [-.06,[-.38,.88,.24],[-.78,-.34,-.52],[-.55,-.12,.83],-.95,0,.13,-1.32,0,.5,.1],
  [0,[-.26,1.02,.46],[-.98,-.06,.18],[0,-.06,1],-.55,0,.07,-1.25,.01,.8,.15],
  [.045,[-.16,1.24,.56],[-.82,.54,.22],[.12,-.2,.97],-.25,0,.04,-1.2,.02,.9,.17],
  [.095,[-.02,1.4,.58],[-.2,.96,.2],[.35,-.15,.92],.1,0,.02,-1.1,.04,1,.18],
  [.2,[.3,1.54,.26],[.56,.26,-.78],[.8,-.1,.6],.75,0,.04,-.8,.02,1,.17],
  [.38,[.3,1.46,.24],[.48,.06,-.87],[.86,0,.5],.7,0,.07,-.35,0,.5,.08],
  [.72,...RDY.slice(1)]],
 // slice: face aberta (uns 20 graus), de cima para baixo e para a frente; ombros ficam de lado
 bhCut:[
  [-.95,...RDY.slice(1)],
  [-.68,[-.06,1.32,.24],[-.25,.96,-.05],[-.5,.35,.8],-1.1,[-.14,1.54,.2],.08,-.8,0,0,-.03],
  [-.38,[-.24,1.58,-.12],[-.12,.72,-.68],[-.8,.5,.3],-1.7,[-.28,1.74,-.28],.12,-1.38,0,0,-.1],
  [-.14,[-.4,1.36,.04],[-.6,.58,-.55],[-.5,.5,.7],-1.5,[-.42,1.44,-.22],.15,-1.36,0,.1,.04],
  [0,[-.32,1.03,.46],[-.95,.2,.18],[0,.38,1],-1.05,[-.46,1.2,-.4],.13,-1.3,0,.4,.16],
  [.09,[-.1,.86,.64],[-.66,.24,.7],[.1,.7,.75],-.85,[-.52,1.2,-.5],.12,-1.28,0,.6,.19],
  [.24,[.2,.98,.66],[.05,.5,.86],[.1,.85,.5],-.6,[-.56,1.18,-.46],.1,-1.1,0,.6,.17],
  [.42,[.26,1.08,.56],[.2,.62,.75],[.2,.7,.6],-.35,[-.5,1.14,-.2],.08,-.6,0,.3,.08],
  [.72,...RDY.slice(1)]],
 fhCut:[
  [-.95,...RDY.slice(1)],
  [-.68,[.26,1.38,.08],[.08,.98,-.05],[.5,.35,.8],1,[.2,1.56,.18],.08,.8,0,0,-.03],
  [-.38,[.36,1.6,-.36],[.12,.78,-.6],[.8,.5,.3],1.55,[.3,1.34,.44],.12,1.35,0,0,-.1],
  [-.14,[.5,1.36,-.04],[.62,.58,-.52],[.5,.5,.7],1.2,[.06,1.26,.54],.14,1.33,0,.1,.04],
  [0,[.38,1.03,.42],[.95,.2,.18],[0,.38,1],.6,[-.26,1.2,.4],.12,1.26,0,.4,.16],
  [.09,[.18,.88,.62],[.68,.24,.68],[-.1,.7,.75],.35,[-.34,1.2,.3],.11,1.22,0,.6,.19],
  [.24,[-.08,1,.6],[.05,.5,.86],[-.1,.85,.5],.05,[-.38,1.16,.22],.09,1,0,.6,.16],
  [.42,[-.1,1.06,.52],[-.15,.6,.78],[-.2,.7,.6],-.05,[-.32,1.12,.26],.08,.5,0,.3,.08],
  [.72,...RDY.slice(1)]],
 fhVol:[
  [-.6,...RDY.slice(1)],
  [-.3,[.4,1.34,.02],[.36,.92,-.1],[.35,.2,.9],.95,[.1,1.32,.46],.14,.8,0,0,-.03],
  [-.1,[.46,1.26,.14],[.62,.77,-.05],[.15,.24,1],.75,[-.12,1.24,.48],.16,1,0,0,.06],
  [0,[.4,1.08,.46],[.86,.46,.18],[0,.24,1],.42,[-.28,1.18,.36],.15,1.15,0,.4,.16],
  [.1,[.3,1,.62],[.8,.42,.4],[-.15,.38,.95],.25,[-.34,1.16,.3],.14,1.1,0,.5,.17],
  [.46,...RDY.slice(1)]],
 bhVol:[
  [-.6,...RDY.slice(1)],
  [-.3,[-.18,1.36,.14],[-.36,.92,-.1],[-.35,.2,.9],-1.15,[-.26,1.58,.06],.14,-.85,0,0,-.03],
  [-.1,[-.3,1.28,.2],[-.6,.79,-.05],[-.15,.24,1],-1.05,[-.42,1.38,-.12],.16,-1.05,0,0,.06],
  [0,[-.3,1.08,.48],[-.88,.44,.18],[0,.24,1],-.8,[-.5,1.2,-.36],.15,-1.2,0,.4,.16],
  [.1,[-.2,1.01,.64],[-.8,.42,.42],[.15,.38,.95],-.68,[-.54,1.16,-.42],.14,-1.15,0,.5,.17],
  [.46,...RDY.slice(1)]],
 // saque kick: de lado, bracos descem e sobem juntos, trofeu com joelhos dobrados e costas arqueadas, raquete cai nas costas,
 // sobe de quina e escova a bola de baixo para cima e da esquerda para a direita; aterrissa no pe esquerdo com a perna direita atras
 saque:[
  [-1.05,[.16,1.08,.22],[-.04,.42,.9],[1,0,.05],1.2,[.12,1.16,.42],.03,1.3,0,0,.04],
  [-.86,[.2,.86,.12],[.02,-.35,.94],[1,0,.05],1.25,[.12,.88,.28],.05,1.32,0,0,-.05],
  [-.7,[.26,.82,-.24],[.12,-.7,-.7],[1,-.1,.1],1.45,[.06,1.16,.56],.08,1.34,0,0,-.07],
  [-.57,[.3,1.06,-.5],[.2,.1,-.97],[.95,-.2,.2],1.6,[0,1.8,.5],.13,1.36,0,0,-.01,0,-.12],
  [-.4,[.2,1.6,-.42],[.02,.94,-.1],[.8,.1,.5],1.7,[-.03,2.12,.24],.24,1.38,0,.35,.13,0,-.52],
  [-.31,[.2,1.64,-.4],[-.06,.98,.14],[.8,.1,.5],1.68,[-.05,2.08,.24],.27,1.38,0,.5,.17,0,-.6],
  [-.2,[.2,1.64,-.32],[-.12,-.3,-.95],[.95,.2,-.1],1.5,[-.1,1.86,.36],.15,1.36,.01,.9,.17,.12,-.52],
  [-.12,[.24,1.68,-.26],[.02,-.97,-.24],[1,0,.1],1.2,[-.14,1.55,.4],.02,1.33,.07,1,.16,.26,-.38],
  [-.05,[.2,1.9,-.08],[-.3,-.3,-.9],[.9,.1,.4],.95,[-.18,1.28,.34],-.02,1.3,.14,1,.16,.36,-.2],
  [0,[.08,2.06,.12],[-.24,.96,.12],[-.3,.1,.95],.7,[-.16,1.14,.26],-.02,1.25,.18,1,.18,.42,-.06,.25],
  [.045,[.22,2,.32],[.5,.82,.28],[-.1,-.35,.93],.45,[-.16,1.12,.24],-.01,1.2,.18,1,.2,.38,.08,.45],
  [.1,[.36,1.7,.5],[.86,.1,.5],[.45,-.5,.74],.1,[-.18,1.12,.18],.03,1.05,.13,1,.24,.28,.26,.7],
  [.2,[.2,1.12,.62],[.25,-.8,.54],[.95,.1,.3],-.4,[-.26,1.18,.08],.15,.7,.02,1,.3,.1,.44,1],
  [.34,[-.2,.92,.42],[-.5,-.72,.1],[.7,-.3,.6],-.7,[-.32,1.18,.08],.16,.4,0,1,.3,.04,.4,.8],
  [.52,[-.22,.98,.36],[-.5,-.1,.3],[.3,0,.9],-.4,[-.28,1.12,.22],.11,.1,0,.4,.16,0,.18,.25],
  [.85,...RDY.slice(1)]]};
// smash: mesma mecanica, preparacao curta e batida reta
GP.smash=GP.saque.filter(k=>k[0]>-.45).map(k=>k[0]===0?[0,[.18,2.06,.24],[.02,1,.16],[0,-.1,1],.3,...k.slice(5)]:k[0]===.045?[.045,[.14,1.9,.46],[0,.6,.8],[.2,-.8,.6],.05,...k.slice(5)]:k[0]===.1?[.1,[.02,1.6,.58],[-.1,-.1,1],[.6,-.7,.2],-.2,...k.slice(5)]:k);GP.smash.unshift([-.75,...RDY.slice(1)]);
// variacoes: lob termina no alto; curtinha encurta a terminacao
const troca=(g,f)=>GP[g].map(k=>f[k[0]]?[k[0],...f[k[0]],...k.slice(1+f[k[0]].length)]:k);
// lob: face bem aberta (uns 35 graus) e subida quase vertical
GP.fhLob=troca('fhTop',{'-0.06':[[.46,.84,.1],[.78,-.42,-.45],[.45,.35,.83]],0:[[.38,1.02,.4],[.96,.08,.16],[0,.66,.8]],.045:[[.34,1.3,.48],[.9,.4,.18],[-.05,.6,.8]],.095:[[.28,1.58,.5],[.62,.77,.15],[-.1,.5,.85],.1],.2:[[.04,1.94,.28],[-.15,.92,-.35],[-.4,.1,.9],-.45],.38:[[-.02,1.82,.28],[-.3,.8,-.5],[-.5,0,.86],-.45]});
GP.bhLob=troca('bhTop',{'-0.06':[[-.36,.84,.26],[-.8,-.42,-.42],[-.45,.35,.83]],0:[[-.26,1.02,.46],[-.96,.08,.18],[0,.66,.8]],.045:[[-.22,1.3,.52],[-.9,.4,.2],[.05,.6,.8]],.095:[[-.16,1.54,.5],[-.62,.77,.15],[.1,.5,.85],-.25],.2:[[.06,1.86,.28],[.15,.92,-.35],[.4,.1,.9],.35],.38:[[.1,1.74,.28],[.3,.8,-.5],[.5,0,.86],.35]});
// curtinha: slice com a face mais aberta e quase sem terminacao
GP.fhDrop=troca('fhCut',{0:[[.38,1.03,.42],[.94,.24,.18],[0,.75,.9]],.09:[[.28,.94,.54],[.82,.28,.45],[-.05,.95,.45]],.24:[[.2,.98,.56],[.7,.4,.58],[-.1,.95,.3]]});
GP.bhDrop=troca('bhCut',{0:[[-.32,1.03,.46],[-.94,.24,.18],[0,.75,.9]],.09:[[-.22,.94,.56],[-.82,.28,.47],[.05,.95,.45]],.24:[[-.12,.98,.58],[-.7,.4,.6],[.1,.95,.3]]});
const flatK=([t,a,b,c,y,o,...e])=>{const n=Math.hypot(...b),d=b.map(v=>v/n),q=o||a.map((v,i)=>v+d[i]*.13);return[...a,...d,...c,y,...q,...Array.from({length:8},(_,i)=>e[i]||0)]},FK={};for(const k in GP)FK[k]={t:GP[k].map(q=>q[0]),v:GP[k].map(flatK)};
const RDK=flatK(RDY);
// curva suave (Hermite monotona) que passa por todos os quadros
function amostra(g,x){const{t,v}=FK[g],n=t.length-1;if(x<=t[0])return[...v[0]];if(x>=t[n])return[...v[n]];let j=1;while(t[j]<x)j++;const i=j-1,h=t[j]-t[i],u=(x-t[i])/h,u2=u*u,u3=u2*u,m=(a,k)=>{if(a<=0||a>=n)return 0;const e=(v[a][k]-v[a-1][k])/(t[a]-t[a-1]),f=(v[a+1][k]-v[a][k])/(t[a+1]-t[a]);return e*f<=0?0:2*e*f/(e+f)};
  return v[i].map((p,k)=>(2*u3-3*u2+1)*p+(u3-2*u2+u)*h*m(i,k)+(3*u2-2*u3)*v[j][k]+(u3-u2)*h*m(j,k))}
const golpe=(f,tp,rede,z)=>z>1.95?'smash':rede&&tp!=='lob'?(f?'fhVol':'bhVol'):(f?'fh':'bh')+({slice:'Cut',drop:'Drop',lob:'Lob'}[tp]||'Top');
const TQ=1.05; // duracao do saque, igual a do jogo
const ESC=.97; // jogador com cerca de 1,85 m

function mkPlayer(o,back){
  const g=new T3.Group(),S=(c,r=.8,e)=>new T3.MeshStandardMaterial({color:c,roughness:r,...e}),skin=S(o.skin,.6),trim=S('#fff',.8),shirt=S(o.shirt,.88),shorts=S(o.shorts,.9),white=S('#fbf7ee',.75),hair=S(o.hair,.95),acc=S(back?'#17a5ad':'#e4483a',.6),dark=S('#2a2320',.8);
  const M=(ge,m)=>{const a=new T3.Mesh(ge,m);a.castShadow=true;a.receiveShadow=true;g.add(a);return a},H=new T3.Group();g.add(H);
  const hm=(ge,m)=>{const a=new T3.Mesh(ge,m);a.castShadow=true;H.add(a);return a};hm(G.headG,skin);
  const sph=new T3.SphereGeometry(1,16,10),capM=S('#fff',.8),hd={};
  hd.hair=hm(G.hair,hair);
  {const c=new T3.Group();c.add(new T3.Mesh(G.cap,capM));const b=new T3.Mesh(sph,capM);b.scale.set(.082,.008,.085);b.position.set(0,.043,.125);b.rotation.x=.12;c.add(b);const u=new T3.Mesh(sph,capM);u.scale.setScalar(.012);u.position.y=.163;c.add(u);c.traverse(o=>o.castShadow=true);H.add(c);hd.cap=c}
  hd.faixa=hm(loft([[.035,.09,.112],[.036,.097,.118],[.066,.096,.116],[.067,.088,.108]],20),acc);
  {const c=new T3.Group();c.add(new T3.Mesh(loft([[.024,.09,.112],[.025,.099,.12],[.085,.096,.115],[.086,.088,.105]],20),acc));for(const q of[-1,1]){const t=new T3.Mesh(sph,acc);t.scale.set(.016,.075,.006);t.position.set(q*.02,-.03,-.125);t.rotation.z=q*.25;c.add(t)}c.traverse(o=>o.castShadow=true);H.add(c);hd.bandana=c}
  const sp=new T3.SphereGeometry(1,10,8);for(const s of[-1,1]){const e=hm(sp,skin);e.scale.set(.014,.028,.018);e.position.set(s*.089,-.015,-.005);const y=hm(sp,dark);y.scale.set(.011,.008,.006);y.position.set(s*.032,.005,.104)}const no=hm(sp,skin);no.scale.set(.013,.022,.02);no.position.set(0,-.022,.108);
  const P={g,H,shirt,torso:M(G.torso,shirt),hips:M(G.hips,shorts),neck:M(G.neck,skin),col:M(G.collar,trim),pol:M(G.polo,shirt),mats:{shirt,shorts,acc,capM,trim},hd,L:[-1,1].map(s=>({s,short:M(G.shortL,shorts),th:M(G.thigh,skin),ca:M(G.calf,skin),so:M(G.sock,white),sh:M(G.shoe,white),sl:M(G.sole,acc)})),A:[-1,1].map(s=>({s,sl:M(G.sleeve,shirt),hem:M(G.hem,trim),de:M(G.delt,skin),ua:M(G.uarm,skin),fa:M(G.farm,skin),ha:M(G.hand,skin),wr:M(G.wrist,white)})),rk:racket(),c:null,yaw:0};
  shirt.bumpMap=shorts.bumpMap=null;g.add(P.rk);g.scale.setScalar(ESC);sc.add(g);return P}
let PL=null;
const mixK=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function animate(P,p,i,s,dt){
  const near=i===0,left=near&&s.left,fs=near?1:-1,mir=left?-1:1;
  dress(P,p.fit);P.g.position.set(p.x,0,-p.y);P.g.rotation.y=near?Math.PI:0;
  // no espaco local: x direita, z frente. O grupo de perto olha para -Z.
  P.g.scale.set(ESC*-mir,ESC,ESC);
  const lx=p.vx*fs*mir,lz=p.vy*fs,sp=Math.hypot(lx,lz),r=clamp(sp/3.2,0,1),mine=s.plan&&s.plan.i===i&&s.st==='play',tc=mine?s.plan.t-s.T:9;
  const fh=sd=>sd*fs*mir>0,srv=s.srv===i;let k=RDK,speed=18,g=null,x=0;
  if(p.sw<(P.ps??9)-.02)P.md=s.rally===1&&srv?'saque':golpe(fh(p.side),p.tp,Math.abs(p.y)<7.5,p.hz||1);P.ps=p.sw; // golpe novo
  if(srv&&(s.st==='toss'||s.st==='serve')){g='saque';x=s.st==='toss'?(p.serve-1)*TQ:-TQ;P.ta=x;speed=s.st==='toss'?70:8}
  else if(p.sw<(P.md==='saque'?.85:.72)&&s.rally>0&&P.md){g=P.md;x=p.sw;speed=70}
  else if(mine&&tc<.95){g=golpe(fh(s.plan.sd),near?s.shot:'top',Math.abs(p.y)<7.5,s.plan.z);p.hz=s.plan.z;speed=50;
    // sem comando do jogador, a raquete espera armada; com comando, desce para a bola
    x=s.auto(i)||s.swing&&near?-tc:Math.min(-tc,-.3)}
  if(g){if(P.ta==null||P.ga!==g&&x<-.3)P.ta=x;P.ga=g;const d=x-P.ta;P.ta=d<0||d>1?x:P.ta+Math.min(d,dt*7);k=amostra(g,P.ta);
    // a mao acompanha a altura real da bola perto do contato
    if(g!=='saque'&&g!=='smash'&&p.hz){const e=(clamp(p.hz/ESC,.3,1.75)-(g.endsWith('Vol')?1.06:1))*clamp(1-Math.abs(P.ta)/.26,0,1);k[1]+=e;k[11]+=e*.8;k[13]+=clamp(-e,0,.7)*.6;k[19]+=clamp(-e-.2,0,.5)*.45}}
  else{P.ta=null;const o=s.P[1-i];if(s.st==='play'&&s.rally>0&&o.sw<.26){k=[...k];const u=Math.sin(o.sw/.26*Math.PI);k[15]=.055*u;k[13]+=.06*(1-u)}} // salto de ajuste quando o outro bate
  P.c=P.c?mixK(P.c,k,1-Math.exp(-speed*dt)):[...k];const q=P.c;P.cr=q[13];const st=q[14]*(1-r*.5),pulo=q[15],calc=q[16]*(1-r),lado=Math.abs(Math.sin(st)),chuta=q[20]*(1-r);
  const ty=sp>.8?clamp(Math.atan2(lx,Math.max(.4,Math.abs(lz))+(lz<0?1.6:0)),-1,1)*r*.75:0;P.yaw+=(ty-P.yaw)*(1-Math.exp(-10*dt));
  const ph=p.run*1.05,idle=(1-r)*Math.sin(s.T*4.2+i),bob=Math.abs(Math.sin(ph))*.05*r,hy=.985-P.cr-.03*r+bob+idle*.008+pulo,lean=.1+.1*r+P.cr*.5+q[19];
  const hip=V(lx*.004,hy,-.02+q[17]*(1-r*.6)),qH=new T3.Quaternion().setFromAxisAngle(Y0,P.yaw*.8+q[9]*.3+st*.6),fw=V(0,0,1).applyQuaternion(qH);
  P.hips.position.copy(hip);P.hips.quaternion.copy(qH);
  const qT=new T3.Quaternion().setFromAxisAngle(Y0,P.yaw*.45+q[9]*.95).premultiply(new T3.Quaternion().setFromAxisAngle(X0,lean)).premultiply(new T3.Quaternion().setFromAxisAngle(V(0,0,1),q[18]-clamp(lx*.022,-.13,.13)));
  const ch=hip.clone().add(V(0,.06,0));P.torso.position.copy(ch);P.torso.quaternion.copy(qT);
  const loc=(x,y,z)=>V(x,y,z).applyQuaternion(qT).add(ch);P.neck.position.copy(loc(0,.56,.005));P.neck.quaternion.copy(qT);for(const c of[P.col,P.pol]){c.position.copy(ch);c.quaternion.copy(qT)}
  P.H.position.copy(loc(0,.745,.03));const by=s.B.x-p.x,bz=(s.B.y-p.y)*fs,look=clamp(Math.atan2(by*fs*mir,Math.max(1,bz)),-.9,.9);P.H.rotation.set(clamp(-(s.B.z-1.6)/Math.max(2,bz)*.8,-.7,.25),look,0);
  // pernas
  const dx=sp>.1?lx/sp:0,dz=sp>.1?lz/sp:0,amp=Math.min(.42,sp*.095);
  for(const l of P.L){const a=ph+(l.s>0?Math.PI:0),cx=Math.cos(a)*amp,li=Math.max(0,-Math.sin(a))*.24*r,ba=.125+.075*(1-r)+P.cr*.35;
    const h=V(l.s*.092,-.03,0).applyQuaternion(qH).add(hip),tras=l.s*st>0,tr=tras?calc:0,bb=l.s*(ba*(1-.35*r)+.09*lado),ch2=l.s>0?chuta:0,f=V(bb*Math.cos(st)+dx*cx,.085+li+pulo*.95+tr*.075+ch2*.4,dz*cx+.02-bb*Math.sin(st)+tr*.06-ch2*.38);
    const pole=fw.clone().add(V(l.s*.18,0,0)),kn=ik(h,f,LG.th,LG.ca,pole),d1=kn.clone().sub(h),d2=f.clone().sub(kn);
    orient(l.th,h,d1,pole);orient(l.short,h,d1,pole);orient(l.ca,kn,d2,pole);orient(l.so,kn,d2,pole);
    const pit=li*2.4+tr*.75+pulo*3.2+ch2*1.1;l.sh.position.set(f.x,f.y-.065,f.z);l.sh.rotation.set(pit,P.yaw+l.s*.22*(1-r)*(1-lado)+st*(tras?1:.62),0,'YXZ');l.sl.position.copy(l.sh.position);l.sl.rotation.copy(l.sh.rotation)}
  // bracos: +x local e a mao da raquete
  const hR=V(q[0],q[1]+hy-.93,q[2]),dir=V(q[3],q[4],q[5]).normalize(),nm=V(q[6],q[7],q[8]),hO=V(q[10],q[11]+hy-.93,q[12]);
  for(const a of P.A){const sh=loc(a.s*.182,.455,0),h=a.s>0?hR:hO,wr=h.clone(),cai=a.s>0?clamp(-dir.y*1.4,0,1)*clamp((h.y-1.35)*4,0,1):0,cz=clamp(-h.x*a.s*4+.2,0,1)*clamp((h.y-1.15)*4,0,1)*clamp(h.z*5,0,1),al=clamp((h.y-1.3)*3,0,1)*(1-cz),el=ik(sh,wr,LG.ua,LG.fa,V(a.s*(.65+al*.3-cz*.3),-1+al*.35+cz*1.1+cai*1.5,-.45-al*.35+cz*1.5+cai*.9)),d1=el.clone().sub(sh),d2=wr.clone().sub(el);
    orient(a.sl,sh,d1,V(0,0,1));orient(a.hem,sh,d1,V(0,0,1));orient(a.de,sh,d1,V(0,0,1));orient(a.ua,sh,d1,V(0,0,1));orient(a.fa,el,d2,V(0,0,1));orient(a.wr,el,d2,V(0,0,1));orient(a.ha,wr,a.s>0?d2.clone().normalize().lerp(dir,.5):d2,V(0,0,1));if(a.s>0)orient(P.rk,wr.clone().addScaledVector(d2.normalize(),.055),dir.clone().negate(),nm)}
}

/* ---------- bola, rastro, marcas e poeira ---------- */
const bt=tex(cnv(256,128,x=>{x.fillStyle='#dcef35';x.fillRect(0,0,256,128);grain(x,256,128,['#f3ff7a','#b4c81e'],.5,900,.6,2);x.strokeStyle='#fdfdf0';x.lineWidth=7;x.beginPath();for(let i=0;i<=256;i+=4)x.lineTo(i,64+Math.sin(i/256*TAU*2)*34);x.stroke()}));
const RB=.0335,ball=new T3.Mesh(new T3.SphereGeometry(RB,20,14),new T3.MeshStandardMaterial({map:bt,roughness:.9,emissive:'#6b7a08',emissiveIntensity:.5}));ball.castShadow=true;sc.add(ball);
const soft=tex(cnv(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffff70');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)}));
const spr=(n,col,op)=>Array.from({length:n},()=>{const s=new T3.Sprite(new T3.SpriteMaterial({map:soft,color:col,transparent:true,opacity:op,depthWrite:false}));s.visible=false;sc.add(s);return s});
const trail=spr(14,'#fbffc2',.3),dust=spr(46,'#f0a878',.5);const fire=spr(44,'#ffb03a',.8);fire.forEach(f=>{f.material.blending=T3.AdditiveBlending;f.material.fog=false});const cF=[new T3.Color('#fff0a0'),new T3.Color('#ff8a1e'),new T3.Color('#d42a08')];
let di=0;const live=dust.map(()=>null);
const emit=(x,y,n,v)=>{if(courtI===1)return;for(let i=0;i<n;i++){di=(di+1)%dust.length;live[di]={x:x+(Math.random()-.5)*.15,y,z:.06,vx:(Math.random()-.5)*v,vy:(Math.random()-.5)*v,vz:.35+Math.random()*v*.8,a:0,l:.45+Math.random()*.35}}};
const blob=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:soft,color:'#1c0802',transparent:true,opacity:.55,depthWrite:false}));blob.rotation.x=-Math.PI/2;sc.add(blob);
const mk=Array.from({length:10},()=>{const m=flat(.1,.17,new T3.MeshBasicMaterial({map:soft,color:'#6e2409',transparent:true,opacity:.75,depthWrite:false}),0,0,.011);m.visible=false;return m});
// rastro da raquete: fita entre o meio e a ponta do aro, acesa junto com o rastro da bola
const NF=22,FT=[0,1].map(()=>{const g=new T3.BufferGeometry(),n=(NF-1)*4+1,ix=[];g.setAttribute('position',new T3.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('color',new T3.BufferAttribute(new Float32Array(n*6),3));for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}g.setIndex(ix);const m=new T3.Mesh(g,new T3.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:1,side:2,depthWrite:false,fog:false,blending:T3.AdditiveBlending}));m.frustumCulled=false;m.visible=false;sc.add(m);return{m,h:[],n}});
const cN=new T3.Color('#f3ff9e'),cS=new T3.Color('#a9dcff'),cL=new T3.Color('#ffd9f0'),cT=new T3.Color(),fA=V(),fB=V();
function fita(i,p,s,dt){
  const f=FT[i],P=PL[i],fogo=s.B.fogo&&p.sw<.5&&p.tp==='fogo',forca=s.st!=='play'?0:fogo?1:s.rally>5?Math.min(.62,.24+(s.rally-5)*.035):0;
  f.h.forEach(q=>q.a+=dt);f.h=f.h.filter(q=>q.a<.2);
  if(forca&&P.ta!=null&&P.ta>-.2&&P.ta<.26){P.rk.updateWorldMatrix(true,false);const pt=P.rk.localToWorld(V(0,.72,0)),b=P.rk.localToWorld(V(0,.44,0));f.h.unshift({pt,b,a:0});if(f.h.length>NF)f.h.length=NF}
  const h=f.h;f.m.visible=h.length>2;if(!f.m.visible)return;
  const po=f.m.geometry.attributes.position,co=f.m.geometry.attributes.color,cr=(k,u,o)=>{const a=h[Math.max(0,k-1)][o],b=h[k][o],c=h[Math.min(h.length-1,k+1)][o],d=h[Math.min(h.length-1,k+2)][o],u2=u*u,u3=u2*u;return V().addScaledVector(a,-.5*u3+u2-.5*u).addScaledVector(b,1.5*u3-2.5*u2+1).addScaledVector(c,-1.5*u3+2*u2+.5*u).addScaledVector(d,.5*u3-.5*u2)};
  const N=(h.length-1)*4+1,tp=/Cut|Drop/.test(P.ga)?'slice':/Lob/.test(P.ga)?'lob':'top';
  for(let j=0;j<f.n;j++){const e=Math.min(j,N-1),k=Math.min(h.length-1,e>>2),u=k===h.length-1?0:(e&3)/4,A1=cr(k,u,'pt'),B1=cr(k,u,'b'),id=mix(h[k].a,h[Math.min(h.length-1,k+1)].a,u),v=forca*Math.pow(clamp(1-id/.2,0,1),1.5)*(j<N?1:0);
    if(fogo)cT.lerpColors(cF[1],cF[2],clamp(id/.2,0,1));else cT.copy(tp==='slice'?cS:tp==='lob'?cL:cN);
    po.setXYZ(j*2,A1.x,A1.y,A1.z);po.setXYZ(j*2+1,B1.x,B1.y,B1.z);co.setXYZ(j*2,cT.r*v,cT.g*v,cT.b*v);co.setXYZ(j*2+1,cT.r*v*.12,cT.g*v*.12,cT.b*v*.12)}
  po.needsUpdate=co.needsUpdate=true}
let seen=0,cx=0,W=1,H=1,pr=1,slow=0,frames=0;const tv=V(),ray=new T3.Raycaster(),gp=new T3.Plane(Y0,0);
function aim(){const[h,z,o]=luz.cam;cam.position.set(cx,h,z);cam.lookAt(cx*.8,0,o+(W/H>.68?2.3:0));cam.updateMatrixWorld()}
function lente(){cam.aspect=W/H;const S=Math.min(W,H*.7);cam.fov=2*Math.atan(luz.cam[3]/(S/H))*180/Math.PI;cam.updateProjectionMatrix();aim()}
const c2=new T3.PerspectiveCamera(25,1,.1,300);let rest=null;
function portrait(cv,fit,left){
  if(!PL)return;const p={x:0,y:-4,vx:0,vy:0,run:0,sw:9,side:1,serve:0,fit},hid=PL[1].g.visible,o=PL[0],c0=o.c,vis=[ball,blob,...FT.map(f=>f.m),...trail,...fire,...dust].map(m=>[m,m.visible]);vis.forEach(v=>v[0].visible=false);PL[1].g.visible=false;
  o.yaw=0;animate(o,p,0,{P:[p,p],B:{x:-1.6,y:4,z:2,tr:[]},T:.4,st:'x',plan:null,rally:0,left,auto:()=>0},9);o.g.rotation.y=2.75;
  c2.aspect=W/H;c2.fov=Math.min(80,2*Math.atan(.235*Math.max(1,(H/W)/(cv.height/cv.width)))*180/Math.PI);c2.position.set(.35,1.5,-.6);c2.lookAt(0,.93,4);c2.updateProjectionMatrix();c2.updateMatrixWorld();ren.render(sc,c2);
  const e=ren.domElement,q=Math.min(e.width/cv.width,e.height/cv.height),w=cv.width*q,h=cv.height*q;cv.getContext('2d').drawImage(e,(e.width-w)/2,(e.height-h)/2,w,h,0,0,cv.width,cv.height);
  vis.forEach(v=>v[0].visible=v[1]);PL[1].g.visible=hid;o.c=c0;o.key=''}
return{info:()=>[ren.info.render.triangles,ren.info.render.calls,spots.length],court,portrait(...a){rest=a},
 size(w,h){W=w;H=h;ren.setPixelRatio(pr=Math.max(.75,Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h)))));ren.setSize(w,h,false);lente()},
 project(x,y,z=0){tv.set(x,z,-y).project(cam);const sx=(tv.x+1)*W/2,sy=(1-tv.y)*H/2;tv.set(x+1,z,-y).project(cam);return[sx,sy,Math.abs((tv.x+1)*W/2-sx)]},
 ground(px,py){ray.setFromCamera(new T3.Vector2(px/W*2-1,1-py/H*2),cam);const o=ray.ray.intersectPlane(gp,tv);return o&&[o.x,-o.z]},
 cheer(){uC.value=1},intacta,fecha(){try{ren.dispose()}catch{}},
 frame(dt,s){clubes[courtI]?.anima?.(dt);
  if(!PL)PL=[mkPlayer(s.P[0],true),mkPlayer(s.P[1],false)];court(s.qd);uT.value=s.T;uC.value*=Math.exp(-dt*.9);
  cx+=(s.P[0].x*.62-cx)*(1-Math.exp(-3.4*dt));aim();
  s.P.forEach((p,i)=>{animate(PL[i],p,i,s,dt);fita(i,p,s,dt);if(Math.hypot(p.vx,p.vy)>3.6&&Math.random()<dt*14)emit(p.x,p.y,1,.5)});
  ball.position.set(s.B.x,Math.max(RB,s.B.z),-s.B.y);
  if(s.st==='serve'||s.st==='toss'&&s.P[s.srv].serve<.46){const o=PL[s.srv].A[0].ha;PL[s.srv].g.updateMatrixWorld(true);o.localToWorld(ball.position.set(0,-.1,.035));blob.visible=false}else blob.visible=true;const naMao=!blob.visible;
  const ppm=H/2/Math.tan(cam.fov*Math.PI/360)/Math.max(1,ball.position.distanceTo(cam.position)),be=Math.max(1,clamp(H/310,2.3,3.1)*(s.facil?1.35:1)/(ppm*RB)),rb=RB*be;ball.scale.setScalar(be);if(!naMao)ball.position.y=Math.max(rb,s.B.z);
 ball.rotation.x-=dt*14;ball.rotation.y+=dt*5;
  blob.position.set(s.B.x,.014,-s.B.y);const bs=rb*3.4+s.B.z*.05;blob.scale.set(bs,bs,1);blob.material.opacity=.6/(1+s.B.z*.35);
  trail.forEach((t,j)=>{const q=s.B.tr[s.B.tr.length-2-j*2];t.visible=!!q&&s.st==='play'&&s.rally>5&&!s.B.fogo;if(t.visible){t.position.set(q[0],Math.max(.1,q[2]),-q[1]);t.scale.setScalar(rb*3.6*(1-j/17));t.material.opacity=Math.min(.95,.6+(s.rally-5)*.04)*(1-j/14)}});
  const fg=s.B.fogo&&s.st!=='serve'&&s.st!=='toss';ball.material.emissive.set(fg?'#ff5a10':'#6b7a08');ball.material.emissiveIntensity=fg?1.6:.5;
  fire.forEach((t,j)=>{const q=fg&&s.B.tr[s.B.tr.length-1-j];t.visible=!!q;if(!q)return;const a=j/fire.length,w=Math.sin(s.T*31+j*2.3);t.position.set(q[0]+w*.09*a,Math.max(.1,q[2])+a*.35+w*.05,-q[1]);t.scale.setScalar(rb*(6.4-3*a)*(1+.18*Math.sin(s.T*43+j*1.7)));t.material.color.lerpColors(cF[a<.35?0:1],cF[a<.35?1:2],a<.35?a/.35:(a-.35)/.65);t.material.opacity=.75*(1-a)});
  mk.forEach((m,j)=>{const q=s.marks[j];m.visible=!!q;if(q)m.position.set(q[0],.011,-q[1])});
  for(const p of s.puffs)if(p[2]>seen){seen=p[2];emit(p[0],p[1],7,1.3)}
  live.forEach((o,j)=>{const d=dust[j];d.visible=!!o;if(!o)return;o.a+=dt;if(o.a>o.l){live[j]=null;d.visible=false;return}const f=o.a/o.l;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt*(1-f);d.position.set(o.x,o.z,-o.y);d.scale.setScalar(.16+f*.55);d.material.opacity=.42*(1-f)});
  if(rest){const a=rest;rest=null;portrait(...a);animate(PL[0],s.P[0],0,s,0)}
  ren.render(sc,cam);
  // baixa a resolucao em celulares mais lentos
  if(dt>.001&&++frames>30){slow+=dt>.028?1:-1;slow=Math.max(0,slow);if(slow>45&&pr>1){pr=Math.max(1,pr-.4);ren.setPixelRatio(pr);ren.setSize(W,H,false);slow=0}}
 }}
};
