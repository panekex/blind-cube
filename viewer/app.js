
import * as THREE from './three.module.min.js';
import {OrbitControls} from './OrbitControls.js';
{
const SL=[25,50], FIN={'205 White Satin':[0xcccbc6,.32,0]};
const LIGHTS=['inside','top','back','side','front','floor'], FACES={front:[0,-1],right:[1,0],back:[0,1],left:[-1,0]};
const st={slat:50,finish:'205 White Satin',light:'inside',face:'all',per:1,part:'both',cam:'stage',loc:'factoria',riser:'on',rs:{x:1.4,z:1.4,y:.5},house:'on',chairs:'shown',f:{}};
for(const f in FACES)st.f[f]=[{tilt:-35,lift:0},{tilt:-35,lift:0}]; // [left, right] seen from outside; with one blind per side only [0] is drawn
const POST=.06,BOT=.065,RAIL=.016,dim={x:2,z:2,y:3};let HEAD=2.85;
const view=document.getElementById('view');
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.AgXToneMapping;R.toneMappingExposure=1.1;
view.appendChild(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0x050505);
const cam=new THREE.PerspectiveCamera(36,1,.05,80);cam.position.set(3.9,1.65,8.6);
const ctl=new OrbitControls(cam,R.domElement);ctl.target.set(0,1.45,0);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.495;ctl.minDistance=1.5;ctl.maxDistance=14;
const std=(c,r,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
// ---- venue: black box theatre, proportions estimated from two photos. Audience side is +z, curtain is -z ----
const VEN={w:14,zF:11.2,zB:-9,h:7.6,mat:[4.8,9.6],side:3.7,front:5.8,step:.4,gal:4.4};
const venue=new THREE.Group();S.add(venue);const chairsG=new THREE.Group();venue.add(chairsG);
const tubeMat=new THREE.MeshStandardMaterial({color:0x222222,emissive:0xf2fff6,emissiveIntensity:3});
{const put=(g,m,x,y,z,par=venue)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;par.add(o);return o};
 const B=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
 const tex=(w,h,draw,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const speck=(base,n,amp)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=rnd()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${rnd()*amp})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};
 const block=(g,w,h)=>{speck('#2a2d2f',2500,.07)(g,w,h);for(let r=0;r<2;r++)for(let c=-1;c<2;c++){const x=c*w/2+(r?w/4:0),y=r*h/2;g.fillStyle=`rgba(255,255,255,${rnd()*.035})`;g.fillRect(x,y,w/2,h/2);g.strokeStyle='rgba(0,0,0,.34)';g.lineWidth=2.5;g.strokeRect(x,y,w/2,h/2)}};
 const L=VEN.zF-VEN.zB,zc=(VEN.zF+VEN.zB)/2,H=VEN.h,W2=VEN.w/2;
 const wall=(len,x,z,ry)=>{const m=new THREE.MeshStandardMaterial({map:tex(256,128,block,len/.8,H/.4),roughness:.75});put(new THREE.PlaneGeometry(len,H),m,x,H/2,z).rotation.y=ry};
 wall(L,-W2,zc,Math.PI/2);wall(L,W2,zc,-Math.PI/2);wall(VEN.w,0,VEN.zF,Math.PI);wall(VEN.w,0,VEN.zB,0);
 const flat=(w,l,m,y,z)=>{const o=put(new THREE.PlaneGeometry(w,l),m,0,y,z);o.rotation.x=-Math.PI/2;return o};
 flat(VEN.w,L,new THREE.MeshStandardMaterial({map:tex(512,512,speck('#7f8578',9000,.16),5,7),roughness:.5}),0,zc);
 const[mw,ml]=VEN.mat;
 flat(mw,ml,new THREE.MeshStandardMaterial({map:tex(512,512,(g,w,h)=>{speck('#26282c',5000,.06)(g,w,h);g.strokeStyle='rgba(255,255,255,.07)';for(let i=0;i<14;i++){g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.lineTo(x+rnd()*60-30,y+rnd()*60-30);g.stroke()}},2,4),roughness:.5}),.004,0);
 for(const x of[-mw/6,mw/6]){const t=flat(.07,ml,std(0x4a4d50,.6),.007,0);t.position.x=x}
 const ceil=put(new THREE.PlaneGeometry(VEN.w,L),std(0x0c0c0d,1),0,H,zc);ceil.rotation.x=Math.PI/2;
 // tubes: one instanced unit cylinder for every pipe and rail
 const pipes=[],pipe=(a,b,r)=>pipes.push([a,b,r]),pars=[];
 for(let z=VEN.zB+1;z<VEN.zF;z+=1.2)pipe([-W2+1,6.9,z],[W2-1,6.9,z],.024);
 for(let x=-5.6;x<=5.7;x+=1.6)pipe([x,6.95,VEN.zB],[x,6.95,VEN.zF],.024);
 const beam=std(0x2c2e30,.7);for(const x of[-4.5,-1.5,1.5,4.5])put(B(.16,.28,L),beam,x,H-.2,zc);
 for(const z of[-4.5,-1,3,6.5])for(const x of[-4,-1.6,1.2,3.6])pars.push([x+rnd()*.6,6.62,z+rnd()*.8]);
 const can=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.11,.3,14),std(0x141416,.6),pars.length),O=new THREE.Object3D();
 pars.forEach((c,i)=>{O.position.set(...c);O.rotation.set(rnd()-.5,0,rnd()-.5);O.updateMatrix();can.setMatrixAt(i,O.matrix)});venue.add(can);
 // galleries with railing, pilasters, wall braces
 const dark=std(0x232527,.75),G=VEN.gal;
 for(const x of[-1,1]){put(B(.9,.2,L),dark,x*(W2-.45),G,zc);
  for(const y of[.35,.7,1.05])pipe([x*(W2-.9),G+y,VEN.zB],[x*(W2-.9),G+y,VEN.zF],.018);
  for(let z=VEN.zB+.6;z<VEN.zF;z+=2)pipe([x*(W2-.9),G-.1,z],[x*(W2-.9),G+1.05,z],.022);
  for(const z of[-6.5,-2.3,2,6.3])put(B(.28,H,.55),dark,x*(W2-.14),H/2,z);
  pipe([x*(W2-.1),1.5,-1.6],[x*(W2-.1),4.2,1.4],.03)}
 put(B(VEN.w,.2,.9),dark,0,G,VEN.zF-.45);for(const y of[.35,.7,1.05])pipe([-W2,G+y,VEN.zF-.9],[W2,G+y,VEN.zF-.9],.018);
 // fluorescent tubes
 for(const x of[-1,1])for(const z of[-6.2,-4.8,-1.2,.2,3.8,5.2,8.6])put(B(.07,.06,1.25),tubeMat,x*(W2-.98),G-.16,z);
 for(const x of[-3.9,-2.5,0,2.5,3.9])put(B(1.25,.06,.07),tubeMat,x,G-.16,VEN.zF-.98);
 for(const x of[-3.6,0,3.6])put(B(1.25,.06,.07),tubeMat,x,6.3,VEN.zF-.1);
 // doors and exit signs
 const exit=new THREE.MeshStandardMaterial({color:0x0c3018,emissive:0x35c86a,emissiveIntensity:.8});
 for(const x of[-5.7,5.7]){put(B(1.5,2.2,.06),std(0x0d0d0e,.8),x,1.1,VEN.zF-.03);put(B(.34,.14,.04),exit,x,2.42,VEN.zF-.05)}
 // upstage curtain: pleated and single sided, so it disappears when seen from backstage
 const cg=new THREE.PlaneGeometry(10.8,5.3,420,1),cp=cg.attributes.position;
 for(let i=0;i<cp.count;i++){const x=cp.getX(i);cp.setZ(i,.07*Math.sin(x*15)+.03*Math.sin(x*37+1))}cg.computeVertexNormals();
 venue.userData.curtain=put(cg,std(0x101114,.95),0,2.65,-6.2);pipe([-5.6,5.32,-6.2],[5.6,5.32,-6.2],.03);
 // raked seating: aluminium stage decks, built in local space (rows climb towards +z) and then turned
 const alu=std(0xa3a6a9,.45,.15),deck=std(0x2b2c2e,.8),seats=[];
 const stand=(w,n,x,z,ry,floorRow,count)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;venue.add(g);g.updateMatrixWorld(true);
  const tube=(a,b,r)=>pipe(new THREE.Vector3(...a).applyMatrix4(g.matrixWorld).toArray(),new THREE.Vector3(...b).applyMatrix4(g.matrixWorld).toArray(),r);
  for(let i=0;i<n;i++){const y=(i+1)*VEN.step;put(B(w,.03,1),deck,0,y-.015,i+.5,g);
   for(const dz of[.02,.98])put(B(w,.1,.04),alu,0,y-.08,i+dz,g);
   for(const e of[-1,1])put(B(.04,.1,1),alu,e*(w/2-.02),y-.08,i+.5,g);
   for(let k=0;k<=w/2;k++)for(const dz of[.08,.92])put(B(.07,y-.12,.07),alu,Math.max(-w/2+.05,Math.min(w/2-.05,-w/2+k*2)),(y-.12)/2,i+dz,g);
   if(i>0)for(const e of[-1,1]){for(const r of[.5,1])tube([e*w/2,y+r,i],[e*w/2,y+r,i+1],.018);tube([e*w/2,y,i],[e*w/2,y+1,i],.018);tube([e*w/2,y,i+1],[e*w/2,y+1,i+1],.018)}}
  const ty=n*VEN.step;for(const r of[.35,.7,1.05])tube([-w/2,ty+r,n],[w/2,ty+r,n],.018);for(let k=0;k<=w/2;k++)tube([-w/2+k*2,ty,n],[-w/2+k*2,ty+1.05,n],.02);
  for(let i=floorRow?-1:0;i<n;i++)for(let k=0;k<count;k++){O.position.set((k-(count-1)/2)*.54,(i+1)*VEN.step,i<0?-.42:i+.52);O.rotation.set(0,(rnd()-.5)*.06,0);O.updateMatrix();seats.push(g.matrixWorld.clone().multiply(O.matrix))}};
 stand(8,5,0,VEN.front,0,false,14);stand(8,3,VEN.side,1,Math.PI/2,true,13);stand(8,3,-VEN.side,1,-Math.PI/2,true,13);
 const cyl=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,8),std(0x1d1e20,.55),pipes.length),up=new THREE.Vector3(0,1,0);
 pipes.forEach(([a,b,r],i)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),l=d.length();O.position.copy(A).addScaledVector(d,.5);O.quaternion.setFromUnitVectors(up,d.normalize());O.scale.set(r,l,r);O.updateMatrix();cyl.setMatrixAt(i,O.matrix)});O.scale.set(1,1,1);cyl.frustumCulled=false;venue.add(cyl);
 // folding chair: white moulded seat and back on grey tube, faces local -z
 const merge=gs=>{const g=new THREE.BufferGeometry();for(const k of['position','normal']){const arr=gs.map(q=>(q.index?q.toNonIndexed():q).attributes[k].array),out=new Float32Array(arr.reduce((n,v)=>n+v.length,0));let o=0;for(const v of arr){out.set(v,o);o+=v.length}g.setAttribute(k,new THREE.BufferAttribute(out,3))}return g};
 const bend=(g,f)=>{const q=g.attributes.position;for(let i=0;i<q.count;i++)f(q,i);g.computeVertexNormals();return g};
 const seat=bend(B(.45,.028,.42,8).translate(0,0,0),(q,i)=>q.setY(i,q.getY(i)+.35*q.getX(i)**2)).translate(0,.44,-.02);
 const back=bend(new THREE.BoxGeometry(.47,.3,.024,10,4,1),(q,i)=>{const x=q.getX(i),y=q.getY(i);q.setZ(i,q.getZ(i)-.7*x*x);q.setY(i,y+(y>0?.35*x*x:-.15*x*x))}).rotateX(.22).translate(0,.72,.27);
 const leg=(a,b,r=.013)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),g=new THREE.CylinderGeometry(r,r,d.length(),8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.clone().normalize()));const m=A.addScaledVector(d,.5);return g.translate(m.x,m.y,m.z)};
 const frame=[];for(const e of[-1,1])frame.push(leg([e*.245,0,-.24],[e*.245,.84,.27]),leg([e*.215,0,.25],[e*.215,.43,-.14]));
 frame.push(leg([-.245,.16,-.14],[.245,.16,-.14],.009),leg([-.215,.14,.12],[.215,.14,.12],.009));
 for(const[g,m]of[[merge([seat,back]),std(0xe9ebe8,.5)],[merge(frame),std(0x6f7478,.45,.2)]]){const im=new THREE.InstancedMesh(g,m,seats.length);seats.forEach((q,i)=>im.setMatrixAt(i,q));im.receiveShadow=true;im.frustumCulled=false;chairsG.add(im)}}
// neutral location: plain black stage with a backdrop
const neutral=new THREE.Group();neutral.visible=false;S.add(neutral);
{const f=new THREE.Mesh(new THREE.PlaneGeometry(40,40),std(0x2b2b2f,.45));f.rotation.x=-Math.PI/2;f.receiveShadow=true;
 const d=new THREE.Mesh(new THREE.PlaneGeometry(22,8),std(0x25252a,1));d.position.set(0,4,-7);d.receiveShadow=true;neutral.add(f,d)}
const mFrame=std(0x111113,.35,1), mSlat=std(0xffffff,.3);
const frameG=new THREE.Group();S.add(frameG);
const add=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;frameG.add(o);return o};
function buildFrame(){frameG.clear();const{x:X,z:Z,y:Y}=dim;HEAD=Y-.15;
 for(const a of[-1,1])for(const b of[-1,1])add(new THREE.BoxGeometry(POST,Y,POST),mFrame,a*(X/2-POST/2),Y/2,b*(Z/2-POST/2));
 for(const[nx,nz]of Object.values(FACES)){const L=nx?Z:X;
  add(new THREE.BoxGeometry(nx?POST*2:L,.15,nx?L:POST*2),mFrame,nx*(X/2-POST),HEAD+.075,-nz*(Z/2-POST));
  add(new THREE.BoxGeometry(nx?POST:L,.05,nx?L:POST),mFrame,nx*(X/2-POST/2),.025,-nz*(Z/2-POST/2));}}
// blinds: one InstancedMesh per blind (1 or 2 per side), rebuilt on slat change
const GAP=.02;
const groups={};let N=0,P=0,STACK=0;
function buildBlinds(){
 for(const g of Object.values(groups))S.remove(g);
 const s=st.slat/1000;P=.85*s;STACK=.0005+.04*s;N=Math.floor((HEAD-.01-BOT-RAIL)/P);
 for(const[name,[nx,nz]]of Object.entries(FACES)){const full=(nx?dim.z:dim.x)-2*POST-.01,W=st.per===2?(full-GAP)/2:full,PD=(nx?dim.x:dim.z)/2-POST/2,geo=new THREE.BoxGeometry(W,.0009,s);
  const g=new THREE.Group();g.position.set(nx*PD,0,-nz*PD);g.rotation.y=Math.atan2(nx,-nz);
  g.blinds=[];
  for(let j=0;j<st.per;j++){const x=st.per===2?(j?1:-1)*(W+GAP)/2:0;
   const im=new THREE.InstancedMesh(geo,mSlat,N);im.castShadow=im.receiveShadow=true;im.position.x=x;g.add(im);
   const rail=new THREE.Mesh(new THREE.BoxGeometry(W,RAIL,s*.95),mSlat);rail.castShadow=true;rail.position.x=x;g.add(rail);g.blinds.push({im,rail});}
  S.add(g);groups[name]=g;}
 const bw=d=>((st.per===2?(d-2*POST-.01-GAP)/2:d-2*POST-.01)*100).toFixed(0)+' cm',a=bw(dim.x),b=bw(dim.z);
 document.getElementById('perv').textContent=`${st.per*4} blinds, each ${a===b?a+' wide':a+' wide (front/back) or '+b+' (left/right)'}`;
 motors(); pose();}
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),V=new THREE.Vector3(),ONE=new THREE.Vector3(1,1,1);
function pose(){
 for(const[name,g]of Object.entries(groups))g.blinds.forEach(({im,rail},j)=>{
  const{tilt,lift}=st.f[name][j],th=THREE.MathUtils.degToRad(Math.max(-82,Math.min(82,tilt)));
  const railZ=BOT+lift*(HEAD-.02-N*STACK-RAIL-BOT);let top=railZ+RAIL;
  for(let i=N-1;i>=0;i--){const nom=HEAD-.01-P/2-P*i;let z=nom,a=th;
   if(top+STACK/2>=nom-.004){z=top+STACK/2;a=0;top+=STACK}
   Q.setFromAxisAngle(X,-a);M.compose(V.set(0,z,0),Q,ONE);im.setMatrixAt(i,M);}
  im.instanceMatrix.needsUpdate=true;rail.position.y=railZ+RAIL/2;})}
// lights
const rig=new THREE.Group();S.add(rig);const hemi=new THREE.HemisphereLight(0xe8f0ea,0x4a4d48,1),amb=new THREE.AmbientLight(0xffffff,1),houseP=[];S.add(hemi,amb);
for(const p of[[-5.2,4,-3.5],[5.2,4,-3.5],[-5.2,4,3],[5.2,4,3],[0,4,9.4]]){const l=new THREE.PointLight(0xeefcf3,0,0,2);l.position.set(...p);houseP.push(l);S.add(l)}
const HOUSE={on:1,dim:.35,off:.04};let houseNow=1;
function setLoc(){const f=st.loc==='factoria';venue.visible=f;neutral.visible=!f;S.fog=f?null:new THREE.Fog(0x050505,14,30);document.getElementById('chairsBox').hidden=!f}
function setHouse(v){const f=st.loc==='factoria';hemi.intensity=(f?.95:3)*v;amb.intensity=(f?.3:1.2)*v;for(const l of houseP)l.intensity=f?24*v:0;tubeMat.emissiveIntensity=3.2*v}
function spot(p,t,inten,ang,col,shadow=true){const l=new THREE.SpotLight(col,inten,0,THREE.MathUtils.degToRad(ang/2),.35,2);l.position.set(...p);l.target.position.set(...t);
 if(shadow){l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0002}rig.add(l,l.target)}
function setLight(){rig.clear();const k=st.light;
 if(k==='inside'){const l=new THREE.PointLight(0xffbd7a,14,0,2);l.position.set(0,HEAD-.15,0);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0005;l.shadow.radius=1;rig.add(l)}
 if(k==='top')spot([0,6.7,0],[0,0,0],900,24,0xfff4ea);
 if(k==='back')for(const x of[-2.2,2.2])spot([x,5,-5.5],[x*.1,1,1],700,18,0xe6edff);
 if(k==='side'){spot([-6,4.1,.3],[0,1.3,0],600,26,0xff8c2e);spot([6,4.1,-.6],[0,1.4,0],600,26,0x4073ff)}
 if(k==='front')for(const x of[-4.5,4.5])spot([x,6.6,6.4],[0,1.4,0],1000,16,0xffe3c0);
 if(k==='floor')for(const[nx,nz]of Object.values(FACES))for(const t of[-.5,.5]){const px=nx*1.45+(nx?0:t),pz=-nz*1.45+(nz?0:t);spot([px,.08,pz],[nx+(nx?0:t*.6),2.6,-nz+(nz?0:t*.6)],120,30,0xffb066,false)}}
function setFinish(){const[c,r,m]=FIN[st.finish];mSlat.color.setHex(c);mSlat.roughness=r;mSlat.metalness=m}
// DJ on a 50 cm riser; counter running round the inside of the cube, bolted to the corner posts
const djG=new THREE.Group();S.add(djG);
function buildDJ(){djG.clear();
 const black=std(0x0d0d0f,.7),steel=std(0x1a1a1c,.4,1),gear=std(0x26262a,.45,.3),skin=std(0x8a7f76,.6),cloth=std(0x1d2230,.8);
 const glow=c=>new THREE.MeshStandardMaterial({color:0,emissive:c,emissiveIntensity:2});
 const part=(geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;djG.add(o);return o};
 const limb=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);
  const o=part(new THREE.CapsuleGeometry(r,Math.max(.001,d.length()),6,12),m,...A.clone().add(B).multiplyScalar(.5).toArray());
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())};
 const RZ=st.riser==='on'?st.rs.y:0,T=RZ+.95,D=.38,ox=dim.x/2-POST-.03,oz=dim.z/2-POST-.03,ix=ox-D,iz=oz-D;
 if(RZ)part(new THREE.BoxGeometry(st.rs.x,RZ,st.rs.z),std(0x111113,.6),0,RZ/2,0);                 // riser
 for(const z of[-1,1])part(new THREE.BoxGeometry(2*ox,.04,D),black,0,T-.02,z*(oz-D/2));         // counter, front/back
 for(const x of[-1,1])part(new THREE.BoxGeometry(D,.04,2*iz),black,x*(ox-D/2),T-.02,0);         // counter, sides
 for(const x of[-1,1])for(const z of[-1,1]){                                                     // steel knee braces to each post
  part(new THREE.BoxGeometry(.04,.3,.005),steel,x*(ox-.04),T-.19,z*(oz+.01));
  part(new THREE.BoxGeometry(.005,.3,.04),steel,x*(ox+.01),T-.19,z*(oz-.04))}
 const fz=oz-D/2;                                                                                // front: player, mixer, player
 for(const x of[-.37,.37]){part(new THREE.BoxGeometry(.32,.1,.42),gear,x,T+.05,fz);
  part(new THREE.CylinderGeometry(.1,.1,.02,32),std(0x111111,.3,.6),x,T+.11,fz+.04);
  part(new THREE.BoxGeometry(.16,.005,.07),glow(0x4aa8ff),x,T+.103,fz-.14)}
 part(new THREE.BoxGeometry(.32,.1,.4),gear,0,T+.05,fz);for(let c=0;c<4;c++){const cx=-.105+c*.07;
  for(const dz of[-.15,-.1,-.05])part(new THREE.CylinderGeometry(.011,.011,.02,16),std(0x0a0a0a,.4),cx,T+.11,fz+dz);
  part(new THREE.BoxGeometry(.006,.004,.05),glow(0x40ff70),cx+.022,T+.102,fz+.02);
  part(new THREE.BoxGeometry(.004,.003,.07),std(0,.5),cx,T+.101,fz+.1);part(new THREE.BoxGeometry(.022,.016,.012),std(0xdddddd,.4),cx,T+.11,fz+.1)}
 part(new THREE.BoxGeometry(.03,.016,.012),std(0xdddddd,.4),0,T+.11,fz+.175);
 for(const x of[-.37,.37]){part(new THREE.TorusGeometry(.1,.007,8,40),std(0x9a9aa0,.25,1),x,T+.12,fz+.04).rotation.x=Math.PI/2;
  part(new THREE.CylinderGeometry(.03,.03,.012,24),glow(0x4aa8ff),x,T+.12,fz+.04);
  for(const[dz,c]of[[.17,0x30ff60],[.12,0xffa020]])part(new THREE.CylinderGeometry(.016,.016,.01,20),glow(c),x-.12,T+.105,fz+dz);
  part(new THREE.BoxGeometry(.012,.004,.15),std(0,.5),x+.13,T+.101,fz+.06);part(new THREE.BoxGeometry(.03,.014,.014),std(0xdddddd,.4),x+.13,T+.11,fz+.06)}
 const sx=ox-D/2;                                                                                // right: laptop on stand + audio interface
 part(new THREE.BoxGeometry(.25,.14,.28),steel,sx,T+.07,.1);
 part(new THREE.BoxGeometry(.24,.015,.33),std(0xb8b8bc,.35,.8),sx,T+.15,.1);
 const scr=part(new THREE.BoxGeometry(.01,.22,.33),glow(0x9fd0ff),sx+.12,T+.26,.1);scr.rotation.z=.25;
 part(new THREE.BoxGeometry(.2,.05,.12),gear,sx,T+.025,-.35);
 part(new THREE.BoxGeometry(.3,.06,.26),gear,-sx,T+.03,.1);                                       // left: sampler / FX
 for(let i=0;i<16;i++)part(new THREE.BoxGeometry(.045,.008,.045),glow([0xff2a8a,0x2affc0][i%2]),-sx-.09+(i%4)*.06,T+.064,.01+Math.floor(i/4)*.06);
 for(const x of[-1,1]){const m=part(new THREE.BoxGeometry(.2,.32,.24),black,x*(ox-.16),T+.16,-(oz-.16),-x*Math.PI/4);
  for(const[y,r]of[[-.04,.07],[.09,.025]]){const d=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.8,.01,28),std(0x222226,.6));d.rotation.x=Math.PI/2;d.position.set(0,y,.121);m.add(d)}} // booth monitors, back corners, aimed at the DJ
 const fig=std(0x5a5a60,.8);const pz=fz-.72;                                                                                // DJ, facing the front counter
 for(const s of[-1,1]){limb([s*.1,RZ+.9,pz],[s*.12,RZ+.08,pz],.068,fig);
  limb([s*.2,RZ+1.42,pz],[s*.26,RZ+1.12,pz+.24],.045,fig);limb([s*.26,RZ+1.12,pz+.24],[s*.22,T+.12,fz-.12],.04,fig);
  }
 limb([0,RZ+.95,pz],[0,RZ+1.42,pz],.16,fig);limb([0,RZ+1.48,pz],[0,RZ+1.56,pz],.05,fig);part(new THREE.SphereGeometry(.105,24,16),fig,0,RZ+1.66,pz);
}
// ---- motor estimate ----
// Speed limit is the voltage one: back EMF plus winding reactance against 44 V usable, then 80% of that torque.
// 23HS30-2804S figures are the maker's; 23HS45-4204S is the next size up. th N·m, i A rms, r ohm, l H.
const MOTORS=[{n:'NEMA 23, 1.9 N·m',th:1.9,i:2.8,r:1.13,l:.0048},{n:'NEMA 23, 3 N·m',th:3,i:4.2,r:.88,l:.0034}];
const KG_M2=1.178,FRICTION=2,MARGIN=2,RATIO=5,EFF=.7,VOLTS=44;let LIFT_MS=.15;
function torqueAt(m,rpm){const w=rpm*Math.PI/30,ip=m.i*Math.SQRT2,k=m.th/ip,ok=i=>(k*w+m.r*i)**2+(50*w*m.l*i)**2<=VOLTS*VOLTS;
 let lo=0,hi=ip;if(!ok(hi)){if(!ok(0))return 0;for(let n=0;n<30;n++){const c=(lo+hi)/2;ok(c)?lo=c:hi=c}hi=lo}return .8*k*hi}
function liftFor(kg){for(const m of MOTORS){let b={v:0};
  for(const d of[30,40,50]){const need=kg*9.81*d/2000*FRICTION*MARGIN/RATIO/EFF;let rpm=0;for(let n=50;n<=1500;n+=5)if(torqueAt(m,n)>=need)rpm=n;
   const v=rpm/60/RATIO*Math.PI*d/1000;if(v>b.v)b={v,d,rpm,m}}
  if(b.v>=.1)return b}return null}
function motors(){const n=st.per*4,h=HEAD-BOT,wid=d=>st.per===2?(d-2*POST-.01-GAP)/2:d-2*POST-.01,kg=KG_M2*h*Math.max(wid(dim.x),wid(dim.z)),b=liftFor(kg);
 LIFT_MS=b?Math.floor(b.v*100)/100:.05;const travel=HEAD-.02-N*STACK-RAIL-BOT,rows=[['Weight per blind',kg.toFixed(1)+' kg']];
 if(b){const watts=n*(kg*9.81*LIFT_MS*FRICTION/EFF+2*b.m.i**2*b.m.r+15)*1.25,psu=[350,600,1000,1500,2000].find(p=>p>=watts);
  rows.push(['Lift motors',`${n} × ${b.m.n}`],['Gearbox',`5:1 worm, ${b.d} mm drum`],['Tilt motors',`${n} × NEMA 17`],['Drivers',2*n],['48 V supply',psu?`${psu} W`:'over 2000 W'],['Lift speed',`~${LIFT_MS.toFixed(2)} m/s`],['Full travel',`~${Math.round(travel/LIFT_MS)} s`])}
 else rows.push(['Lift','Too heavy for a NEMA 23'+(st.per===1?', use 2 per side':'')]);
 document.getElementById('mot').innerHTML=rows.map(([a,c])=>`<dt>${a}</dt><dd>${c}</dd>`).join('')}
// controls
const seg=(id,items,key,fn,fmt=x=>x)=>{const el=document.getElementById(id);
 el.innerHTML=items.map(v=>`<button data-v="${v}" aria-pressed="${st[key]==v}">${fmt(v)}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;st[key]=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;
  for(const x of el.children)x.setAttribute('aria-pressed',x===b);fn()}};
const cap=s=>s[0].toUpperCase()+s.slice(1);
seg('slat',SL,'slat',buildBlinds,v=>v+' mm');seg('finish',Object.keys(FIN),'finish',setFinish,cap);
const CAMS={stage:[[3.2,1.65,5.2],[0,1.45,0],46],audience:[[0,3.55,10.3],[0,1.1,0],58],backstage:[[0,1.6,-7.3],[0,1.75,0],67],side:[[6.1,2.5,3],[0,1.4,0],52]};
function setCam(){const[p,t,f]=CAMS[st.cam];cam.position.set(...p);ctl.target.set(...t);cam.fov=f;cam.updateProjectionMatrix()}
seg('cam',Object.keys(CAMS),'cam',setCam,cap);seg('loc',['factoria','neutral'],'loc',setLoc,cap);seg('house',Object.keys(HOUSE),'house',()=>{},cap);
seg('chairs',['shown','hidden'],'chairs',()=>{chairsG.visible=st.chairs==='shown'},cap);
seg('light',LIGHTS,'light',setLight,cap);seg('face',['all',...Object.keys(FACES)],'face',sync,cap);
const tilt=document.getElementById('tilt'),lift=document.getElementById('lift');
const picked=()=>st.per===1||st.part==='both'?[0,1]:[st.part==='left'?0:1];
function cur(){return st.f[st.face==='all'?'front':st.face][picked()[0]]}
seg('part',['both','left','right'],'part',sync,cap);
seg('per',[1,2],'per',()=>{if(playing)stop();document.getElementById('partBox').hidden=st.per===1;if(st.per===1)for(const f in FACES)Object.assign(st.f[f][1],st.f[f][0]);buildBlinds();sync()});
function sync(){const c=cur();tilt.value=c.tilt;lift.value=Math.round(c.lift*100);out()}
function out(){document.getElementById('tiltv').textContent=tilt.value+'°';document.getElementById('liftv').textContent=lift.value+'%'}
// only the slider that moved is written, so blinds set apart keep their other value
function apply(k){const v=k==='tilt'?+tilt.value:lift.value/100;for(const f in FACES)if(st.face==='all'||st.face===f)for(const j of picked())st.f[f][j][k]=v;out();pose()}
for(const[k,e]of[['tilt',tilt],['lift',lift]])e.oninput=()=>{const v=e.value;if(playing)stop();e.value=v;apply(k)};
// show sequence, same as the rendered animation
// show: lift at the speed the motor estimate gives (LIFT_MS), tilt NEMA 17 at ~160 deg/s
const TILT_DPS=160,F=Object.keys(FACES);let playing=false,t0=0,last=0,ci=0,tgtF={},tgtL={};
const show=new THREE.Group();show.visible=false;S.add(show);
const sIn=new THREE.PointLight(0xffffff,0,0,2);sIn.position.set(0,HEAD-.15,0);sIn.castShadow=true;sIn.shadow.mapSize.set(1024,1024);show.add(sIn);
const sTop=new THREE.SpotLight(0xffffff,0,0,.22,.3,2);sTop.position.set(0,6.7,0);sTop.castShadow=true;show.add(sTop,sTop.target);
const LL={in:sIn,top:sTop};
for(const[f,[nx,nz]]of Object.entries(FACES)){const l=new THREE.SpotLight(0xffffff,0,0,.5,.5,2);l.position.set(nx*2.6,.25,-nz*2.6);l.target.position.set(nx,1.7,-nz);show.add(l,l.target);LL[f]=l}
const All=(t,l)=>Object.fromEntries(F.map(f=>[f,[t,l]])),cols=(a,b,i)=>({front:[a,i],back:[a,i],right:[b,i],left:[b,i]});
const CUES=[
[0,'Closed, blue wash',All(-82,0),{in:[0xffa050,0],top:[0xffffff,0],...cols(0x1030ff,0x1030ff,250)}],
[2,'Warm light inside, slats open one side at a time',{front:[0,0]},{in:[0xffa050,14]}],
[2.6,'',{right:[0,0]},{}],[3.2,'',{back:[0,0]},{}],[3.8,'',{left:[0,0]},{}],
[6,'Slats angled down: light onto the floor',All(-45,0),{in:[0xffd0a0,16],...cols(0xff20a0,0x20e0ff,400)}],
[10,'Tilt wave',{front:[45,0]},{in:[0xff4020,14]}],[10.5,'',{right:[45,0]},{}],[11,'',{back:[45,0]},{}],[11.5,'',{left:[45,0]},{}],
[12,'',{front:[-45,0]},{}],[12.5,'',{right:[-45,0]},{}],[13,'',{back:[-45,0]},{}],[13.5,'',{left:[-45,0]},{}],
[15,'Front and back rise to half height',{front:[0,.5],back:[0,.5]},{in:[0xff1030,16],...cols(0xffffff,0x8020ff,450)}],
[26,'Sides rise fully, front and back come down',{front:[-30,0],back:[-30,0],right:[0,1],left:[0,1]},{in:[0x30ff90,14],top:[0xffffff,900],...cols(0x30ff90,0xffa000,400)}],
[46,'Close and lower everything',All(-82,0),{in:[0x2040ff,10],top:[0xffffff,0],...cols(0x2040ff,0x2040ff,300)}],
[64,'Blackout',{},{in:[0x2040ff,0],...cols(0,0,0)}],[66,'END',{},{}]];
// show for two blinds per side. RING walks round the cube seen from outside: front left, front right, right left...
// Targets are [tilt, lift]; a side takes one target for both blinds or a pair [left, right].
const RING=F.flatMap(f=>[[f,0],[f,1]]),one=(i,t,l)=>{const[f,j]=RING[i];return{[f]:j?[null,[t,l]]:[[t,l],null]}};
const pair=(a,b)=>Object.fromEntries(F.map(f=>[f,[a,b]]));
const run=(t0,dt,name,t,l,ls)=>RING.map((_,i)=>[t0+i*dt,i?'':name,one(i,t,l),i?{}:ls]);
const CUES2=[
[0,'Closed, blue wash',All(-82,0),{in:[0xffa050,0],top:[0xffffff,0],...cols(0x1030ff,0x1030ff,250)}],
...run(2,.4,'Warm light inside, blinds open one by one round the cube',0,0,{in:[0xffa050,14]}),
[7,'Left and right blinds tilt against each other',pair([-45,0],[45,0]),{in:[0xffd0a0,16],...cols(0xff20a0,0x20e0ff,400)}],
[8.5,'',pair([45,0],[-45,0]),{}],[10,'',pair([-45,0],[45,0]),{}],[11.5,'',pair([45,0],[-45,0]),{}],
...run(13.5,.25,'Tilt wave, blind by blind',50,0,{in:[0xff4020,14]}),...run(15.5,.25,'',-50,0,{}),...run(17.5,.25,'',0,0,{}),
[20,'Left blinds rise to half height',pair([0,.5],[-30,0]),{in:[0xff1030,16],...cols(0xffffff,0x8020ff,450)}],
[27,'They cross: left down, right up',pair([-30,0],[0,.5]),{in:[0xffa050,16]}],
[34,'Wave round the cube','WAVE',{in:[0x30a0ff,16],top:[0xffffff,700],...cols(0x1060ff,0x20e0ff,450)}],
[70,'Close and lower everything',All(-82,0),{in:[0x2040ff,10],top:[0xffffff,0],...cols(0x2040ff,0x2040ff,300)}],
[82,'Blackout',{},{in:[0x2040ff,0],...cols(0,0,0)}],[84,'END',{},{}]];
// travelling wave: every blind follows the same sine, one step later than its neighbour, one crest round the cube.
// Lift peaks at 2*PI*amp*travel/period: the period is chosen so that peak is 90% of what the motors can do.
const wavePeriod=()=>2*Math.PI*WAVE.amp*(HEAD-.02-N*STACK-RAIL-BOT)/(.9*LIFT_MS);
const WAVE={mid:.35,amp:.15,tilt:45,tiltPeriod:5.5};let wave=false;
const waveAt=(i,t)=>{const ph=i/8*2*Math.PI,w=2*Math.PI*t;return{lift:WAVE.mid+WAVE.amp*Math.sin(w/wavePeriod()-ph),tilt:WAVE.tilt*Math.sin(w/WAVE.tiltPeriod-ph)}};
const ONLYWAVE=[[0,'Wave round the cube','WAVE',{in:[0x30a0ff,16],top:[0xffffff,700],...cols(0x1060ff,0x20e0ff,450)}]];
let cues=CUES;
const cueEl=document.getElementById('cue'),playB=document.getElementById('play'),waveB=document.getElementById('wave');
function start(list){playing=true;wave=false;cues=list;t0=last=performance.now();ci=0;tgtF={};tgtL={};rig.visible=false;show.visible=true;playB.textContent=waveB.textContent='Stop'}
function stop(){playing=false;show.visible=false;rig.visible=true;cueEl.textContent='';playB.textContent='Play show sequence';waveB.textContent='Play wave (loop)';sync()}
playB.onclick=()=>playing?stop():start(st.per===2?CUES2:CUES);waveB.onclick=()=>playing?stop():start(ONLYWAVE);
function step(now){const dt=Math.min(.1,(now-last)/1000),t=(now-t0)/1000;last=now;
 while(ci<cues.length&&cues[ci][0]<=t){const[,name,fs,ls]=cues[ci++];
  if(fs==='WAVE')wave=true;else if(Object.keys(fs).length)wave=false;
  if(fs!=='WAVE')for(const f in fs){const v=fs[f],two=typeof v[0]!=='number'?v:[v,v];two.forEach((g,j)=>{if(g)tgtF[f+j]={tilt:g[0],lift:g[1]}})}
  for(const k in ls)tgtL[k]={c:new THREE.Color(ls[k][0]),i:ls[k][1]};
  if(name==='END'){stop();return}if(name)cueEl.dataset.n=name}
 const travel=HEAD-.02-N*STACK-RAIL-BOT,mt=TILT_DPS*dt,ml=LIFT_MS/travel*dt,cl=(v,m)=>Math.max(-m,Math.min(m,v));
 if(wave)RING.forEach(([f,j],i)=>{tgtF[f+j]=waveAt(st.per===2?i:i-j,t)});
 for(const f of F)st.f[f].forEach((c,j)=>{const g=tgtF[f+j];if(!g)return;c.tilt+=cl(g.tilt-c.tilt,mt);c.lift+=cl(g.lift-c.lift,ml)});
 const k=Math.min(1,dt*3);for(const key in tgtL){const l=LL[key],g=tgtL[key];l.color.lerp(g.c,k);l.intensity+=(g.i-l.intensity)*k}
 cueEl.textContent=`${t.toFixed(1)} s · ${cueEl.dataset.n||''}`;pose();sync()}
function size(){const w=view.clientWidth,hh=view.clientHeight;R.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(view);
// the riser lives inside the frame: its limits follow the cube, and leave headroom under the inside light
function riserSync(){const lim={x:dim.x-2*POST-.06,z:dim.z-2*POST-.06,y:Math.min(1,dim.y-2.2)};
 for(const k of['x','z','y']){const e=document.getElementById('r'+k),m=Math.max(+e.min,Math.floor(lim[k]*20+1e-6)/20);e.max=m;st.rs[k]=Math.min(st.rs[k],m);e.value=st.rs[k];document.getElementById('r'+k+'v').textContent=st.rs[k].toFixed(2)+' m'}
 document.getElementById('riserBox').hidden=st.riser!=='on'}
seg('riser',['on','off'],'riser',()=>{riserSync();buildDJ()},cap);
for(const k of['x','z','y'])document.getElementById('r'+k).oninput=e=>{st.rs[k]=+e.target.value;riserSync();buildDJ()};
const dimOut=()=>{for(const k of['x','z','y'])document.getElementById('d'+k+'v').textContent=dim[k].toFixed(1)+' m';document.querySelector('#hud h1').textContent=`Blind cube · ${dim.x.toFixed(1)} × ${dim.z.toFixed(1)} × ${dim.y.toFixed(1)} m`};
for(const k of['x','z','y'])document.getElementById('d'+k).oninput=e=>{dim[k]=+e.target.value;riserSync();buildFrame();buildBlinds();buildDJ();setLight();sIn.position.y=HEAD-.15;dimOut()};
setCam();setLoc();riserSync();setFinish();buildFrame();setLight();buildDJ();buildBlinds();sync();dimOut();size();
R.setAnimationLoop(()=>{if(playing)step(performance.now());const hg=playing?Math.min(.1,HOUSE[st.house]):HOUSE[st.house];houseNow+=(hg-houseNow)*.06;setHouse(houseNow);ctl.update();venue.userData.curtain.visible=cam.position.z>-6.1;R.render(S,cam)});
}
