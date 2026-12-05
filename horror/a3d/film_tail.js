const WORDS=[["...from",0,.3],["some",.3,.54],["random",.54,.84],["design.",.84,1.24],["They",1.76,1.78],["are",1.78,1.88],["the",1.88,1.98],["ruins",1.98,2.24],["of",2.24,2.46],["a",2.46,2.58],["fur",2.58,2.76],["coat",2.76,3.04],["your",3.04,3.24],["ancestors",3.24,3.66],["wore",3.66,4.02],["for",4.02,4.18],["millions",4.18,4.44],["of",4.44,4.72],["years.",4.72,5.0],["Every",5.5,5.72],["primate",5.72,6.12],["on",6.12,6.36],["Earth",6.36,6.54],["is",6.54,6.74],["covered",6.74,6.98],["in",6.98,7.16],["thick",7.16,7.38],["fur.",7.38,7.68],["Chimps,",8.28,8.6],["gorillas,",8.84,9.12],["orangutans.",9.64,10.14],["Every",10.58,10.76],["single",10.76,11],["one.",11,11.36],["Except",11.94,11.96],["you,",11.96,12.28],["among",12.6,12.78],["all",12.78,12.98],["the",12.98,13.1],["primates",13.1,13.44],["that",13.44,13.7],["have",13.7,13.8],["ever",13.8,13.96],["lived.",13.96,14.26],["Humans",14.84,15.08],["are",15.08,15.32],["the",15.32,15.4],["only",15.4,15.58],["ones",15.58,15.86],["who",15.86,16],["are",16,16.1],["essentially",16.1,16.4],["naked.",16.4,16.78],["And",17.42,17.52],["for",17.52,17.62],["over",17.62,17.82],["a",17.82,17.98],["century,",17.98,18.3],["nobody",18.66,18.8],["could",18.8,19.1],["figure",19.1,19.26],["out",19.26,19.48],["why.",19.48,19.78],["Think",20.46,20.58],["about",20.58,20.82],["how",20.82,20.98],["strange",20.98,21.34],["this",21.34,21.54],["really",21.54,21.76],["is.",21.76,22.1],["Fur",22.58,22.74],["protects",22.74,23.16],["animals",23.16,23.48],["from",23.48,23.78],["the",23.78,23.92],["sun.",23.92,24.12]];
const CH=[];{let cur=[];WORDS.forEach((w,i)=>{cur.push(i);const end=/[.,]$/.test(w[0]);if(cur.length>=3||end||(cur.length==2&&WORDS[i+1]&&WORDS[i+1][1]-w[2]>.5)){CH.push(cur);cur=[];}});if(cur.length)CH.push(cur);}

const FPS=30,DUR=24.9;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,t)=>{const u=cl((t-a)/(b-a),0,1);return u*u*(3-2*u)},lerp=(a,b,u)=>a+(b-a)*u;
const blink=(t,o=0)=>((t+o)%3.4)<.14?1:0;
// ---- build the four worlds ----
const SC={},CM={};
for(const k of ['A','B','C','D']){scene=new THREE.Scene();LOC[k]();SC[k]=scene;CM[k]=CAM;}
{scene=SC.A;tufts(26,-4,4,3.6,6.5,0,['#c8a050','#9a7a30','#e0c070'],.3,.7);}
// ---- actors (animated 2D cards in the 3D worlds) ----
const ACT=[];
function actor(sc,w,h,foot,cw,ch,drawFn,x,y,z,r){const cv=mkc(cw,ch),g=cv.getContext('2d');const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:THREE.DoubleSide}));
  const b=new THREE.Mesh(new THREE.PlaneGeometry(w*.95,w*.45),BLOB);b.rotation.x=-Math.PI/2;b.renderOrder=1;sc.add(m,b);
  const a={m,b,g,t,cw,ch,w,h,foot,drawFn,x,y,z,r,sc,vis:true,
    set(pose,tm){g.clearRect(0,0,cw,ch);drawFn(g,pose,tm);t.needsUpdate=true;},
    put(x,z,y=0){a.x=x;a.z=z;a.y=y;m.position.set(x,y+h*(.5-foot),z);b.position.set(x,y+.016,z+.02);}};
  a.put(x,z,y);ACT.push(a);return a;}
const SZ2={chimp:.78,gorilla:.9,orang:.84,youman:.95,caveman:1,scientist:1};
const mkH=(sc,n,s,x,z)=>actor(sc,1.2*s,2*s,.025,600,1000,(g,p,t)=>CHARS.draw(g,n,p,t),x,0,z,.45*s);
const mkA=(sc,k,s,x,z)=>actor(sc,1.2*s,2*s,.025,600,1000,(g,p)=>ANIMALS.ape(g,k,p),x,0,z,.45*s);
const chimp=mkA(SC.A,'chimp',SZ2.chimp,-2.0,1.9),gor=mkA(SC.A,'gorilla',SZ2.gorilla,-.75,1.6),ora=mkA(SC.A,'orang',SZ2.orang,.5,2.0),man=mkH(SC.A,'youman',SZ2.youman,1.75,1.7);
const chimpB=mkA(SC.B,'chimp',SZ2.chimp,-1.25,1.5),cave=mkH(SC.B,'caveman',SZ2.caveman,1.2,1.0);
const sci=mkH(SC.C,'scientist',1,.6,1.2);
const lionA=actor(SC.D,2.6,1.82,.1,1000,700,(g,p)=>{ANIMALS.lion(g,p);g.fillStyle='#efe8d6';g.strokeStyle='#2a1c0c';g.lineWidth=2;for(const [a,b,r] of [[330,400,-.4],[420,380,.2],[260,420,-.8],[500,420,.5]]){g.save();g.translate(a,b);g.rotate(r);g.beginPath();g.moveTo(0,0);g.lineTo(-8,-34);g.lineTo(8,-2);g.closePath();g.fill();g.stroke();g.restore();}},-3.5,0,1.2,1.3);
const qm=qmark('#1a1330',1.15);SC.B.add(qm);
// ---- shot logic ----
const SHOTS=[{id:'A',t0:0,t1:3.133},{id:'B',t0:3.133,t1:7.833},{id:'C',t0:7.833,t1:12.5},{id:'B2',t0:12.5,t1:17.17},{id:'D',t0:17.17,t1:DUR}];
function shot(id,t){let sc,cam;
 if(id==='A'){sc=SC.A;const u=ss(0,3.133,t);
  const bl=(o)=>blink(t,o);chimp.set({blink:bl(0),look:0},t);gor.set({blink:bl(1)},t);ora.set({blink:bl(2),look:-.3},t);man.set({expr:'neutral',blink:bl(.5),lean:Math.sin(t*2)*.02},t);
  cam={p:[lerp(.3,.1,u),lerp(1.5,1.4,u),lerp(10.6,8.7,u)],l:[-.1,lerp(1.9,1.75,u),1.5],fov:58};}
 else if(id==='B'||id==='B2'){sc=SC.B;const b2=id==='B2',l=b2?(t-12.5)/4.67:(t-3.133)/4.7;
  let cp={blink:blink(t),lean:Math.sin(t*2)*.02,expr:'worry'};let ap={blink:blink(t,1),look:.3};
  if(!b2){cp.armR=[1.2,.6];ap.look=-.6;}
  else{cp.expr=t<14.8?'worry':(t<16.3?'surprise':'scared');if(t>15.0&&t<16.6){cp.armL=[.5,.9];cp.armR=[-.5,.9];}if(t>15.4)ap.expr='worry';ap.look=t>14.8?-.8:.3;}
  cave.set(cp,t);chimpB.set(ap,t);
  const a=b2?ss(0,1,l):0;qm.visible=!b2;if(!b2){const s=ss(3.9,4.25,t)*(1-ss(7.4,7.7,t));qm.scale.setScalar(Math.max(.001,1.15*s));qm.position.set(1.2,2.55+(1-ss(3.9,4.25,t))*.3,1.0);qm.rotation.z=Math.sin(t*5)*.06;}
  cam={p:[lerp(b2?.5:0,b2?-.2:.3,l),lerp(1.9,1.8,l),lerp(8.6,6.9,l)],l:[.1,2.0,0],fov:56};}
 else if(id==='C'){sc=SC.C;const l=(t-7.833)/4.667;
  let p={expr:t<12?'neutral':'worry',blink:blink(t),lean:Math.sin(t*2)*.015,armL:[.35,1.2]};
  if(t>8.2&&t<11.4){p.armR=[2.0+Math.sin(t*5)*.12,.4];p.look=.6;}else if(t>11.9){p.armR=[2.7,.9];p.look=0;}else{p.armR=[.3,.3];p.look=.3;}
  sci.set(p,t);{const sp=CHARS.SPECS.scientist,gm=CHARS.geometry(sp,Object.assign({armL:[.12,.1],armR:[.12,.1]},p)),P=CHARS.armPts(sp,Object.assign({armL:[.12,.1],armR:[.12,.1]},p),-1,gm),g=sci.g;g.save();g.translate(300,975);g.scale(sp.scale||1,sp.scale||1);g.translate(-300,-975);g.translate(P.hx,P.hy);g.rotate(-.12);g.fillStyle='#a8682c';g.strokeStyle='#1a1330';g.lineWidth=5;g.fillRect(-46,-62,92,124);g.strokeRect(-46,-62,92,124);g.fillStyle='#f6f2e4';g.fillRect(-37,-52,74,104);g.strokeStyle='#4a5a8a';g.lineWidth=3;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-28,-36+i*20);g.lineTo(28-(i%2)*12,-36+i*20);g.stroke();}g.restore();sci.t.needsUpdate=true;}
  cam={p:[lerp(.4,.9,l),lerp(1.5,1.45,l),lerp(7.0,5.4,l)],l:[lerp(.8,1.0,l),1.45,0],fov:58};}
 else{sc=SC.D;const l=(t-17.17)/(DUR-17.17),wx=lerp(-3.8,4.6,l);lionA.set({walk:t*5.2,stride:1,bob:1,blink:blink(t),tail:Math.sin(t*3)},t);lionA.put(wx,1.2);
  cam={p:[lerp(-1.6,5.8,l)+.0,1.35,10.2],l:[wx+lerp(.9,.2,l),1.15,1.2],fov:56};}
 return {sc,cam};}
function renderShot(id,t){const {sc,cam}=shot(id,t);
 camera.position.set(...cam.p);camera.fov=cam.fov;camera.updateProjectionMatrix();camera.up.set(0,1,0);camera.lookAt(...cam.l);camera.updateMatrixWorld();
 for(const a of ACT)if(a.sc===sc){a.m.rotation.y=Math.atan2(camera.position.x-a.m.position.x,camera.position.z-a.m.position.z);}
 qm.rotation.y=Math.atan2(camera.position.x-1.2,camera.position.z-1.0);
 renderer.setRenderTarget(rt);renderer.setClearColor('#1a1330');renderer.clear();renderer.render(sc,camera);
 post.uniforms.focus.value=camera.position.distanceTo(new THREE.Vector3(...cam.l));post.uniforms.aperture.value=.55;post.uniforms.maxR.value=20;
 renderer.setRenderTarget(null);renderer.render(pscene,pcam);}
// ---- output canvas (dissolves + subtitles) ----
const out=document.createElement('canvas');out.width=W;out.height=H;document.body.prepend(out);const oc=out.getContext('2d');renderer.domElement.style.display='none';
const hold=document.createElement('canvas');hold.width=W;hold.height=H;const hc=hold.getContext('2d');
function sub(t){let ci=-1;for(let i=0;i<CH.length;i++){const f=WORDS[CH[i][0]][1],nx=CH[i+1]?WORDS[CH[i+1][0]][1]:DUR;const e=Math.min(nx,WORDS[CH[i][CH[i].length-1]][2]+.35);if(t>=f-.02&&t<e){ci=i;break;}}
 if(ci<0)return;const ids=CH[ci];const ws=ids.map(i=>WORDS[i][0].replace(/^\.\.\./,'').replace(/[.,]$/,'').toUpperCase());let cur=0;ids.forEach((id,k)=>{if(t>=WORDS[id][1])cur=k;});
 const y=1500;oc.save();oc.font='900 92px "Arial Black",Impact,sans-serif';oc.textAlign='left';oc.lineJoin='round';oc.miterLimit=2;
 // wrap to 2 lines if too wide
 let wd=ws.map(w=>oc.measureText(w+' ').width),tot=wd.reduce((a,b)=>a+b,0)-oc.measureText(' ').width;let lines=[[...ws.keys()]];if(tot>980){lines=[[0],[...ws.keys()].slice(1)];}
 const pop=1+.06*(1-ss(0,.12,t-WORDS[ids[0]][1]));oc.translate(W/2,y);oc.scale(pop,pop);oc.translate(-W/2,-y);
 lines.forEach((ln,li)=>{const lw=ln.reduce((a,k)=>a+wd[k],0)-oc.measureText(' ').width;let px=W/2-lw/2;ln.forEach(k=>{oc.lineWidth=20;oc.strokeStyle='#000';oc.strokeText(ws[k],px,y+li*110);oc.fillStyle=k===cur?'#ffd900':'#fff';oc.fillText(ws[k],px,y+li*110);px+=wd[k];});});oc.restore();}
window.renderFrame=f=>{const t=f/FPS;const s=SHOTS.find(s=>t>=s.t0&&t<s.t1)||SHOTS[4];
 const DIS=[[12.5,12.8,'C','B2'],[17.17,17.47,'B2','D']];const d=DIS.find(d=>t>=d[0]&&t<d[1]);
 if(d){renderShot(d[2],d[2]==='C'?Math.min(t,12.499):Math.min(t,17.169));hc.drawImage(renderer.domElement,0,0);renderShot(d[3],t);oc.globalAlpha=1;oc.drawImage(hold,0,0);oc.globalAlpha=ss(d[0],d[1],t);oc.drawImage(renderer.domElement,0,0);oc.globalAlpha=1;}
 else{renderShot(s.id,t);oc.drawImage(renderer.domElement,0,0);}
 sub(t);};
window.__ready=true;
