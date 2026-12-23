/* 앱 그림 전용 로봇: 각진 장갑 얼굴, 빛나는 눈, 치켜든 주먹 */
const run=require('./shot.js'),fs=require('fs');const html=fs.readFileSync(process.env.PAGE||__dirname+'/../index.html','utf8').replace('<script src=','<script>window.__T=1;window.__Q=1</script><script src=');
function hero(){const S=GR.S;S.children.forEach(o=>o.visible=false);S.fog=null;const G=new THREE.Group();S.add(G);
const mk=(c,m,r,cc=0)=>new THREE.MeshPhysicalMaterial({color:Lin(c),metalness:m,roughness:r,clearcoat:cc,clearcoatRoughness:.12,envMapIntensity:.55,flatShading:false});
const M={red:mk('#c41208',.45,.36,.5),drk:mk('#15181d',.75,.42),sil:mk('#aeb8c2',.9,.3),gun:mk('#39414b',.9,.36),gold:mk('#ffb52e',1,.24),rub:mk('#0b0c0e',.1,.75),eye:new THREE.MeshBasicMaterial({color:new THREE.Color(.35,2.6,3.4)}),hot:new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1.9,2.6)})};
const add=(g,m,p,r,s)=>{const o=new THREE.Mesh(g,M[m]);if(p)o.position.set(...p);if(r)o.rotation.set(...r);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;G.add(o);return o};
/* 볼록한 다각형 판: 가장자리를 깎아 두께를 줌 */
const panel=(pts,m,t=.07,b=.035)=>{const P=pts.map(p=>V3(...p)),c=P.reduce((a,p)=>a.add(p),V3()).divideScalar(P.length),n=V3();for(let i=0;i<P.length;i++)n.add(V3().crossVectors(P[i].clone().sub(c),P[(i+1)%P.length].clone().sub(c)));n.normalize();if(n.dot(c.clone().sub(V3(0,.05,-.3)))<0){P.reverse();n.negate()}const N=P.length,A=P.map(p=>p.clone().addScaledVector(n,-t)),B=P.map(p=>p.clone().addScaledVector(n,t*.35)),C=P.map(p=>{const d=c.clone().sub(p),l=d.length();return p.clone().addScaledVector(d,Math.min(.45,b/l)).addScaledVector(n,t)}),v=[];const tri=(a,b,c)=>v.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);for(let i=0;i<N;i++){const j=(i+1)%N;tri(A[i],A[j],B[j]);tri(A[i],B[j],B[i]);tri(B[i],B[j],C[j]);tri(B[i],C[j],C[i]);tri(C[i],C[j],c.clone().addScaledVector(n,t*1.02))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();add(g,m)};
const both=(pts,m,t,b)=>{panel(pts,m,t,b);panel(pts.map(p=>[-p[0],p[1],p[2]]),m,t,b)},two=f=>{f(1);f(-1)};
add(new THREE.SphereGeometry(.80,48,36),'drk',[0,.16,0],null,[.92,1.06,.94]);add(new THREE.SphereGeometry(.62,40,30),'drk',[0,-.25,.12],null,[.86,.85,1]);
/* 이마, 정수리 */
panel([[-.15,.47,.83],[.15,.47,.83],[.22,.90,.60],[0,1.10,.40],[-.22,.90,.60]],'sil',.08);panel([[-.055,.60,.86],[.055,.60,.86],[.085,.82,.75],[0,.92,.68],[-.085,.82,.75]],'hot',.06,.02);
panel([[-.13,1.0,.50],[.13,1.0,.50],[.15,1.24,.02],[.10,1.12,-.5],[-.10,1.12,-.5],[-.15,1.24,.02]],'red',.10);
both([[.24,.60,.80],[.70,.80,.44],[.60,1.03,.06],[.20,1.14,.18],[.26,.95,.56]],'red',.09);both([[.72,.62,.46],[.86,.60,.06],[.80,.88,-.10],[.66,1.0,.02],[.73,.80,.38]],'gun',.07);
/* 눈썹 장갑과 눈 */
both([[.03,.30,.99],[.70,.50,.62],[.78,.72,.46],[.22,.52,.87],[.05,.44,.95]],'sil',.10,.04);both([[.11,.165,.90],[.62,.33,.60],[.66,.45,.56],[.11,.275,.91]],'eye',.03,.02);
/* 코와 볼 */
panel([[-.085,.22,.98],[.085,.22,.98],[.15,-.20,1.0],[0,-.33,1.05],[-.15,-.20,1.0]],'sil',.08);
both([[.17,.08,.92],[.64,.25,.62],[.68,-.06,.54],[.44,-.36,.68],[.22,-.20,.90]],'gun',.08);both([[.68,.40,.54],[.90,.40,.06],[.84,-.25,.08],[.50,-.68,.42],[.47,-.40,.64],[.71,-.08,.52]],'red',.10,.045);
/* 입 보호대: 겹친 창살 */
for(let i=0;i<4;i++)two(x=>add(rbox(.30,.042,.10,.015,2),i%2?'sil':'gun',[x*.16,-.37-i*.082,.86-i*.018],[0,x*.42,x*-.16]));
both([[.27,-.30,.86],[.46,-.44,.66],[.36,-.80,.56],[.22,-.78,.74],[.25,-.52,.86]],'sil',.07);panel([[-.20,-.68,.88],[.20,-.68,.88],[.17,-.90,.80],[0,-1.0,.78],[-.17,-.90,.80]],'gun',.09);
/* 귀: 원판과 뒤로 젖힌 날 */
two(x=>{add(cyl(.27,.30,.18,40),'gun',[x*.90,.16,-.02],[0,0,Math.PI/2]);add(new THREE.TorusGeometry(.19,.028,14,44),'hot',[x*1.0,.16,-.02],[0,Math.PI/2,0]);add(cyl(.10,.10,.24,28),'sil',[x*.92,.16,-.02],[0,0,Math.PI/2])});
both([[.86,.42,.12],[1.0,.40,-.10],[1.42,1.42,-.55],[1.02,.98,-.22]],'gold',.055,.03);both([[.92,.02,.02],[1.05,-.02,-.12],[1.42,.42,-.55],[1.06,.30,-.2]],'sil',.045,.02);
/* 목과 몸통 */
for(let i=0;i<6;i++)add(new THREE.TorusGeometry(.50-i%2*.02,.075,14,50),'rub',[0,-.72-i*.12,-.12],[Math.PI/2,0,0]);two(x=>{for(let i=0;i<2;i++)add(cyl(.05,.05,.9,14),'sil',[x*(.36+i*.16),-1.05,.32-i*.2],[-.16,0,x*.16])});
both([[.06,-1.42,.86],[.10,-1.12,.55],[.62,-1.08,.34],[1.18,-1.30,.20],[1.25,-2.1,.62],[.10,-2.2,1.02]],'red',.14,.06);both([[.14,-1.55,1.03],[.74,-1.42,.80],[.90,-1.62,.78],[.20,-1.80,1.08]],'gun',.05,.02);add(cyl(.17,.17,.12,36),'gun',[0,-1.60,1.0],[Math.PI/2,0,0]);add(cyl(.12,.12,.15,36),'hot',[0,-1.60,1.01],[Math.PI/2,0,0]);
two(x=>{const a=new THREE.SphereGeometry(.80,44,22,0,Math.PI*2,0,Math.PI*.52);add(a,'red',[x*1.62,-1.48,-.05],[0,0,x*-.38],[1,.88,1.05]);const e=new THREE.TorusGeometry(.79,.05,14,60);add(e,'gold',[x*1.62,-1.50,-.05],[Math.PI/2,x*.38,0],[1,1.05,1]);add(new THREE.SphereGeometry(.66,36,24),'drk',[x*1.62,-1.72,-.05])});
/* 치켜든 주먹 */
const fist=(px,py,pz,rz,ry,sc)=>{const K=G.children.length;const f=(g,m,p,r)=>add(g,m,p,r);f(rbox(.62,.50,.46,.12,4),'gun',[0,0,0]);for(let i=0;i<4;i++){const X=-.235+i*.157;f(rbox(.145,.20,.30,.05,3),'sil',[X,.17,.20]);f(rbox(.145,.25,.17,.05,3),'gun',[X,-.02,.31]);f(rbox(.135,.13,.20,.045,3),'sil',[X,-.17,.22]);f(cyl(.055,.055,.15,18),'drk',[X,.10,.335],[0,0,Math.PI/2])}f(rbox(.17,.17,.36,.06,3),'sil',[.27,-.15,.27],[0,-.9,0]);f(cyl(.27,.31,.18,34),'gold',[0,-.36,-.02]);f(cyl(.33,.40,.75,36),'red',[0,-.80,-.04]);f(cyl(.41,.41,.07,36),'gold',[0,-1.12,-.04]);
 const H=new THREE.Group();G.children.slice(K).forEach(o=>H.add(o));H.position.set(px,py,pz);H.rotation.set(-.12,ry,rz);H.scale.setScalar(sc);G.add(H)};fist(-1.02,-.98,1.05,.13,.30,1.05);
G.rotation.set(.0,O.ry,0);
S.background=tex(cv(1024,1024,(c,w,h)=>{c.fillStyle='#0a1020';c.fillRect(0,0,w,h);let g=c.createRadialGradient(w*.5,h*.42,10,w*.5,h*.44,w*.66);g.addColorStop(0,'#ffcf5a');g.addColorStop(.30,'#ff7a1e');g.addColorStop(.62,'#8e1d12');g.addColorStop(1,'#140a14');c.fillStyle=g;c.fillRect(0,0,w,h);c.translate(w*.5,h*.42);c.globalAlpha=.16;c.fillStyle='#fff3c8';for(let i=0;i<18;i++){c.rotate(Math.PI/9);c.beginPath();c.moveTo(0,0);c.lineTo(900,-46);c.lineTo(900,46);c.fill()}}),1,1);
const cam=new THREE.PerspectiveCamera(23,1,.1,40);cam.position.set(0,-.55,O.d);cam.lookAt(O.x||0,O.y,0);
const DL=(c,i,x,y,z,sh)=>{const l=new THREE.DirectionalLight(Lin(c),i);l.position.set(x,y,z);if(sh){l.castShadow=true;l.shadow.mapSize.setScalar(2048);Object.assign(l.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.5,far:16});l.shadow.bias=-.0008;l.shadow.normalBias=.012}S.add(l,l.target)};DL('#fff1dc',1.35,2.4,4.2,5.2,1);DL('#ff8a2c',3.2,-4.5,2.2,-3.2);DL('#49b8ff',3.2,4.5,1.6,-3);DL('#7fa8ff',.16,-3,-1,4);
/* 눈빛 번짐 */
const halo=(x,y,z,s,c)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:dot(),color:new THREE.Color(...c),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false}));q.position.set(x,y,z);q.scale.set(s*1.7,s,1);G.add(q)};halo(.38,.31,.95,.85,[.02,.20,.27]);halo(-.38,.31,.95,.85,[.02,.20,.27]);halo(0,-1.6,1.3,.7,[.02,.16,.2]);
R3.shadowMap.enabled=true;R3.setRenderTarget(null);R3.toneMapping=THREE.ACESFilmicToneMapping;S.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});R3.setPixelRatio(1);R3.setSize(1536,1536,false);R3.render(S,cam);return R3.domElement.toDataURL()}
run({html,vp:{width:740,height:360}},async p=>{p.on('pageerror',e=>console.log(e.message));await p.waitForSelector('#bN',{timeout:50000});const o=JSON.parse(process.argv[3]||'{"ry":-0.38,"d":9.2,"y":-0.28}');const u=await p.evaluate(s=>__E(s),'(()=>{const O='+JSON.stringify(o)+';'+hero.toString()+';return hero()})()');fs.writeFileSync(process.argv[2]||__dirname+'/../hero.png',Buffer.from(u.split(',')[1],'base64'))});
