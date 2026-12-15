import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';
const root=document.querySelector('#game'),scene=new THREE.Scene();scene.background=new THREE.Color(0x9aa9a5);scene.fog=new THREE.FogExp2(0xaab7b2,.012);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1200),renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.autoUpdate=true;renderer.info.autoReset=true;renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.physicallyCorrectLights=true;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdce5e2,0x384538,1.05));const fillLight=new THREE.DirectionalLight(0xc5d9d4,.42);fillLight.position.set(18,16,-22);scene.add(fillLight);const sun=new THREE.DirectionalLight(0xffe7ce,1.8);sun.position.set(-25,38,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=45;sun.shadow.camera.bottom=-45;scene.add(sun);
const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function noiseTexture(base,variation,size=512){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),im=x.createImageData(size,size);for(let i=0;i<im.data.length;i+=4){let n=(Math.random()-.5)*variation;im.data[i]=Math.max(0,base[0]+n);im.data[i+1]=Math.max(0,base[1]+n);im.data[i+2]=Math.max(0,base[2]+n);im.data[i+3]=255;}x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(24,24);t.colorSpace=THREE.SRGBColorSpace;return t;}
const groundTexture=noiseTexture([91,112,67],38,1024);groundTexture.repeat.set(18,18);groundTexture.anisotropy=renderer.capabilities.getMaxAnisotropy();
const groundMat=new THREE.MeshStandardMaterial({color:0xffffff,map:groundTexture,roughness:1});

const terrainGeo=new THREE.PlaneGeometry(4000,4000,160,160);const pos=terrainGeo.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getY(i);pos.setZ(i,Math.sin(x*.045)*.24+Math.cos(z*.052)*.2+Math.sin((x+z)*.025)*.18);}terrainGeo.computeVertexNormals();const ground=new THREE.Mesh(terrainGeo,groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

let seed=8137;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const trunk=mat(0x574634),leaves=[mat(0x263f2d),mat(0x34543a),mat(0x466a45)],obstacles=[];
const barkTexture=noiseTexture([103,77,53],58,512);barkTexture.repeat.set(2,5);barkTexture.anisotropy=renderer.capabilities.getMaxAnisotropy();
const barkMat=new THREE.MeshStandardMaterial({color:0xffffff,map:barkTexture,roughness:1});

for(let i=0;i<150;i++){let x=(rand()-.5)*115,z=(rand()-.5)*115;if(Math.hypot(x,z)<13)continue;let s=.75+rand()*.9,g=new THREE.Group();g.position.set(x,0,z);let t=new THREE.Mesh(new THREE.CylinderGeometry(.2,.32,4.5,10),barkMat);t.position.y=2.25;t.castShadow=true;t.receiveShadow=true;g.add(t);
for(let b=0;b<4;b++){let branch=new THREE.Mesh(new THREE.CylinderGeometry(.055,.12,1.5,6),barkMat);branch.position.set((b%2?1:-1)*.55,2.5+b*.25,(b<2?1:-1)*.28);branch.rotation.z=(b%2?-.65:.65);branch.castShadow=true;g.add(branch);}
for(let j=0;j<3;j++){let crown=new THREE.Group();for(let k=0;k<5;k++){let c=new THREE.Mesh(new THREE.SphereGeometry(1,12,10),leaves[(j+k)%3]);c.position.set((rand()-.5)*1.1,(rand()-.5)*.65,(rand()-.5)*.9);c.scale.set(1.15+rand()*.3,.9+rand()*.35,1+rand()*.25);c.castShadow=true;crown.add(c);}crown.position.y=3.7+j*.9;g.add(crown);}g.scale.setScalar(s);scene.add(g);obstacles.push({x,z,r:.85*s});}
const rockMat=mat(0x77796d);for(let i=0;i<75;i++){let x=(rand()-.5)*100,z=(rand()-.5)*100;if(Math.hypot(x,z)<8)continue;let rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.25+rand()*.65,0),rockMat);rock.position.set(x,.15,z);rock.scale.set(1.4,.7,1);rock.rotation.set(rand(),rand(),rand());rock.castShadow=true;rock.receiveShadow=true;scene.add(rock);}
const grassMat=[mat(0x657b45),mat(0x788a4c),mat(0x465e36)];const grassPatches=[];for(let i=0;i<420;i++){let x=(rand()-.5)*110,z=(rand()-.5)*110;if(Math.hypot(x,z)<7)continue;let patch=new THREE.Group();patch.position.set(x,0,z);for(let k=0;k<4;k++){let blade=new THREE.Mesh(new THREE.ConeGeometry(.055,.45+rand()*.4,4),grassMat[k%3]);blade.position.set((rand()-.5)*.5,.2,(rand()-.5)*.5);blade.rotation.z=(rand()-.5)*.5;patch.add(blade);}scene.add(patch);grassPatches.push(patch);}
function deerModel(){
 let g=new THREE.Group(),coat=mat(0x76503a),coatLight=mat(0x9a704e),under=mat(0xd5c5a7),hoof=mat(0x292722),antler=mat(0x59432f),eye=mat(0x171713,.35);
 function mesh(geo,m,x,y,z,sx=1,sy=1,sz=1){let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 function branch(a,b,r1,r2,m){let v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),d=v2.clone().sub(v1),o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,d.length(),8),m);o.position.copy(v1.add(v2).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.castShadow=true;g.add(o);}
 mesh(new THREE.SphereGeometry(1,28,20),coat,-.05,1.18,0,.9,.49,.39);
 mesh(new THREE.SphereGeometry(1,24,16),coatLight,-.52,1.25,0,.48,.48,.4);
 mesh(new THREE.SphereGeometry(1,20,16),coat,.55,1.27,0,.48,.55,.4);
 mesh(new THREE.CylinderGeometry(.19,.31,.92,16),coat,.55,1.65,0);
 mesh(new THREE.SphereGeometry(.27,20,16),coat,.79,2.02,0,.48,.68,.43);
 mesh(new THREE.SphereGeometry(.14,16,12),under,1.0,1.88,0,.9,.7,.8);
 mesh(new THREE.SphereGeometry(.12,16,12),coatLight,1.11,1.91,0,1.1,.72,.8);
 for(const side of [-1,1]){mesh(new THREE.SphereGeometry(.075,12,8),eye,1.0,2.12,side*.22,.8,1,.65);let ear=mesh(new THREE.ConeGeometry(.09,.34,8),coat,.69,2.22,side*.31,.65,1,.55);ear.rotation.z=-.9;}
 for(let x of [-.57,.52])for(let z of [-.23,.23]){mesh(new THREE.CylinderGeometry(.055,.075,.75,10),coat,x,.55,z);mesh(new THREE.CylinderGeometry(.065,.075,.12,8),hoof,x,.12,z);}
 let tail=mesh(new THREE.ConeGeometry(.12,.36,10),under,-.94,1.32,0,1,.8,.65);tail.rotation.z=Math.PI/2;
 for(const side of [-1,1]){branch([.78,2.29,side*.13],[.73,2.66,side*.2],.065,.05,antler);branch([.73,2.66,side*.2],[.58,2.91,side*.24],.05,.035,antler);branch([.58,2.91,side*.24],[.43,3.08,side*.26],.035,.018,antler);branch([.58,2.91,side*.24],[.57,3.18,side*.25],.03,.015,antler);branch([.73,2.66,side*.2],[.87,2.91,side*.22],.04,.025,antler);branch([.87,2.91,side*.22],[.98,3.08,side*.24],.025,.012,antler);branch([.87,2.91,side*.22],[1.04,2.99,side*.22],.022,.01,antler);}
 return g;
}
const deer=deerModel();deer.traverse(o=>{if(o.isMesh){o.material.roughness=.96;o.castShadow=true;o.receiveShadow=true;}});deer.position.set(10,0,-19);scene.add(deer);const deerHome=deer.position.clone();let deerTagged=false;const deerStartY=deer.position.y;
const player=new THREE.Group(),jacket=mat(0x203b2a),pants=mat(0x202820),skin=mat(0xc99b72);function part(geo,m,x,y,z){let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;player.add(o);}part(new THREE.CapsuleGeometry(.34,.65,5,10),jacket,0,1.22,0);part(new THREE.SphereGeometry(.23,16,12),skin,0,1.95,0);for(let x of [-.18,.18])part(new THREE.CapsuleGeometry(.13,.58,4,8),pants,x,.48,0);scene.add(player);player.position.set(0,0,5);
// Stylized, non-functional wildlife scanner prop: a chunky sci-fi field tool,
// with a glowing sensor lens and display rather than weapon mechanics.
const scanner=new THREE.Group(),scannerShell=mat(0x34483d,.48),scannerTrim=mat(0x9aa58a,.5),scannerLensMat=new THREE.MeshBasicMaterial({color:0x48e4d0}),scannerScreenMat=new THREE.MeshBasicMaterial({color:0x9be7c9});
function scannerPart(geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;scanner.add(o);return o;}
scannerPart(new THREE.BoxGeometry(.34,.24,.62),scannerShell,0,0,0);
scannerPart(new THREE.BoxGeometry(.22,.28,.2),scannerShell,0,-.2,.12);
scannerPart(new THREE.BoxGeometry(.25,.045,.24),scannerTrim,0,.15,-.04);
const scannerLens=scannerPart(new THREE.CylinderGeometry(.105,.105,.035,20),scannerLensMat,0,0,-.325);scannerLens.rotation.x=Math.PI/2;
const scannerScreen=scannerPart(new THREE.BoxGeometry(.19,.105,.018),scannerScreenMat,0,.137,-.04);
scannerScreen.rotation.x=-.18;
scanner.position.set(.39,1.35,-.32);scanner.rotation.y=-.12;player.add(scanner);
let scannerPulse=0;
const jeep=new THREE.Group(),bodyMat=mat(0x596b43,.55),rubber=mat(0x171a17),glass=new THREE.MeshStandardMaterial({color:0x8ba7a0,metalness:.35,roughness:.25,transparent:true,opacity:.65}),damageMat=mat(0x302b24);function box(parent,w,h,d,m,x,y,z){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
box(jeep,2.15,.65,3.6,bodyMat,0,1.05,0);box(jeep,1.75,.85,1.7,bodyMat,0,1.75,-.15);box(jeep,1.55,.6,.05,glass,0,1.78,.73);box(jeep,1.55,.6,.05,glass,0,1.78,-1.03);box(jeep,2.2,.22,.25,damageMat,0,.82,1.8);
box(jeep,1.35,.34,.08,damageMat,0,1.02,1.84);
for(let i=0;i<7;i++)box(jeep,.035,.27,.035,mat(0x899087),-.48+i*.16,1.03,1.89);
for(let x of [-.72,.72]){let lamp=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.08,16),mat(0xe8dfb9,.3));lamp.rotation.x=Math.PI/2;lamp.position.set(x,1.2,1.86);jeep.add(lamp);}
for(let x of [-1,1]){let mirror=box(jeep,.12,.12,.28,damageMat,x*1.08,1.78,.45);mirror.rotation.z=x*.15;}
box(jeep,1.7,.12,.12,damageMat,0,2.23,-.15);
const wheels=[];for(let x of [-1.08,1.08])for(let z of [-1.15,1.15]){let tire=new THREE.Group();let w=new THREE.Mesh(new THREE.CylinderGeometry(.49,.49,.3,24),rubber);w.rotation.z=Math.PI/2;w.castShadow=true;tire.add(w);let hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.315,16),mat(0x85877e,.45));hub.rotation.z=Math.PI/2;tire.add(hub);tire.position.set(x,.55,z);jeep.add(tire);wheels.push(tire);}for(let x of [-.72,.72]){let l=new THREE.Mesh(new THREE.BoxGeometry(.35,.18,.08),mat(0xe6d8a0));l.position.set(x,1.12,1.82);jeep.add(l);}jeep.position.set(3,0,9);scene.add(jeep);

const streamedChunks=new Map(),CHUNK_SIZE=90,CHUNK_RADIUS=2;
function chunkKey(x,z){return x+','+z;}
function buildChunk(cx,cz){
 const group=new THREE.Group(),localObstacles=[];
 for(let i=0;i<18;i++){
  const x=cx*CHUNK_SIZE+(rand()-.5)*CHUNK_SIZE,z=cz*CHUNK_SIZE+(rand()-.5)*CHUNK_SIZE;
  const scale=.8+rand()*1.35,tree=new THREE.Group();tree.position.set(x,0,z);
  const h=4.5*scale,tr=new THREE.Mesh(new THREE.CylinderGeometry(.2*scale,.32*scale,h,9),barkMat);tr.position.y=h/2;tr.castShadow=true;tree.add(tr);
  for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.ConeGeometry((2.05-j*.25)*scale,3.5*scale,9),leaves[(i+j)%3]);crown.position.y=(3.2+j*1.05)*scale;crown.castShadow=true;tree.add(crown);}
  group.add(tree);localObstacles.push({x,z,r:1.05*scale});
 }
 for(let i=0;i<24;i++){
  const x=cx*CHUNK_SIZE+(rand()-.5)*CHUNK_SIZE,z=cz*CHUNK_SIZE+(rand()-.5)*CHUNK_SIZE;
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.25+rand()*.7,0),rockMat);rock.position.set(x,.12,z);rock.scale.set(1.4,.7,1);rock.rotation.set(rand(),rand(),rand());rock.castShadow=true;group.add(rock);
 }
 scene.add(group);streamedChunks.set(chunkKey(cx,cz),{group,localObstacles});
}
function updateWorldStreaming(){
 const cx=Math.floor(player.position.x/CHUNK_SIZE),cz=Math.floor(player.position.z/CHUNK_SIZE),needed=new Set();
 for(let x=cx-CHUNK_RADIUS;x<=cx+CHUNK_RADIUS;x++)for(let z=cz-CHUNK_RADIUS;z<=cz+CHUNK_RADIUS;z++){
  const key=chunkKey(x,z);needed.add(key);
  if(!streamedChunks.has(key) && (Math.abs(x)>0||Math.abs(z)>0))buildChunk(x,z);
 }
 for(const [key,chunk] of streamedChunks){if(!needed.has(key)){scene.remove(chunk.group);chunk.group.traverse(o=>{if(o.geometry)o.geometry.dispose();});streamedChunks.delete(key);}}
 obstacles.length=0;
 for(const item of staticObstacles)obstacles.push(item);
 for(const chunk of streamedChunks.values())for(const item of chunk.localObstacles)obstacles.push(item);
}
const staticObstacles=obstacles.slice();
updateWorldStreaming();

const damageBits=[];for(let i=0;i<4;i++){let p=new THREE.Mesh(new THREE.BoxGeometry(.4,.12,.08),damageMat);p.position.set((i%2?1:-1)*.7,1.4+(i%2)*.2,(i<2?1:-1)*.8);p.visible=false;jeep.add(p);damageBits.push(p);}
const clues=new THREE.Group();scene.add(clues);for(let i=0;i<6;i++){let m=new THREE.Mesh(new THREE.RingGeometry(.12,.2,8),new THREE.MeshBasicMaterial({color:0xd5c49b}));m.rotation.x=-Math.PI/2;m.position.set(2+i*.65,.035,-5-i*2.3);clues.add(m);}clues.visible=false;
const state={trail:false,tagged:false,charges:0,x:0,y:0,yaw:0,pitch:.18,inJeep:false,speed:0,damage:0,admin:false,flyMode:false,superSpeed:false,flyLift:0};const toast=document.querySelector('#toast');function say(t){toast.textContent=t;toast.classList.add('show');clearTimeout(say.timer);say.timer=setTimeout(()=>toast.classList.remove('show'),1900);}function update(){document.querySelector('#task').textContent=state.tagged?'Wildlife safely tagged':state.trail?'Trail discovered':'Find animal tracks';document.querySelector('#count').textContent=state.tagged?'COMPLETE':state.trail?'DEER NEARBY':'0 / 3';document.querySelector('#fill').style.width=state.tagged?'100%':state.trail?'40%':'0%';document.querySelector('#ammo').textContent=state.charges;document.querySelector('#condition').textContent=Math.max(0,100-state.damage)+'%';}
document.querySelector('#track').onclick=()=>{state.trail=true;clues.visible=true;update();document.querySelector('#hint').textContent='Hoofprints lead deeper into the trees.';say('Fresh tracks found. Follow the trail.');};
const questions=[['3x + 2x','5x'],['4a + 3 + 2a','6a + 3'],['7y - 2y + 4','5y + 4'],['2m + 5 + 3m - 1','5m + 4'],['6x + 2 - x + 8','5x + 10'],['9p - 4p + 2p','7p']];let currentQuestion=null;
function openQuiz(){currentQuestion=questions[Math.floor(rand()*questions.length)];document.querySelector('#question').textContent='Simplify: '+currentQuestion[0];document.querySelector('#answer').value='';document.querySelector('#feedback').textContent='Correct answers earn 3 scanner charges.';document.querySelector('#quiz').hidden=false;document.querySelector('#answer').focus();}
document.querySelector('#math').onclick=openQuiz;document.querySelector('#closeQuiz').onclick=()=>document.querySelector('#quiz').hidden=true;document.querySelector('#submit').onclick=()=>{let ans=document.querySelector('#answer').value.toLowerCase().replace(/\s/g,'');let correct=currentQuestion[1].toLowerCase().replace(/\s/g,'');if(ans===correct){state.charges+=3;document.querySelector('#feedback').textContent='Correct! +3 scanner charges.';update();setTimeout(()=>document.querySelector('#quiz').hidden=true,900);}else document.querySelector('#feedback').textContent='Not quite. Combine matching variables and constants, then try again.';};document.querySelector('#answer').addEventListener('keydown',e=>{if(e.key==='Enter')document.querySelector('#submit').click();});
document.querySelector('#tag').onclick=()=>{if(state.inJeep){say('Exit the jeep to use the wildlife scanner.');return;}let dist=player.position.distanceTo(deer.position);if(!state.trail){say('Track the animal first.');return;}if(state.charges<1){say('No scanner charges. Solve a math challenge!');return;}if(dist>13){say('Get closer to the deer, without crowding it.');return;}state.charges--;scannerPulse=1;state.tagged=true;deerTagged=true;update();document.querySelector('#done').hidden=false;say('Wildlife tag recorded!');};document.querySelector('#continue').onclick=()=>document.querySelector('#done').hidden=true;
document.querySelector('#vehicle').onclick=()=>{if(!state.inJeep&&player.position.distanceTo(jeep.position)<5){state.inJeep=true;player.visible=false;say('You are driving the 4x4.');document.querySelector('#vehicle').querySelector('small').textContent='EXIT';}else if(state.inJeep){state.inJeep=false;player.visible=true;player.position.copy(jeep.position).add(new THREE.Vector3(2,0,0));say('Exited the 4x4.');document.querySelector('#vehicle').querySelector('small').textContent='DRIVE';}else say('Walk closer to the jeep to enter.');};
const joy=document.querySelector('#joy'),knob=document.querySelector('#knob');let jid=null;function joyMove(e){let r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,d=Math.hypot(dx,dy),max=33;if(d>max){dx*=max/d;dy*=max/d;}knob.style.left=`calc(50% + ${dx}px)`;knob.style.top=`calc(50% + ${dy}px)`;state.x=dx/max;state.y=dy/max;}function joyEnd(){jid=null;state.x=state.y=0;knob.style.left=knob.style.top='50%';}joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);joyMove(e)};joy.onpointermove=e=>{if(e.pointerId===jid)joyMove(e)};joy.onpointerup=joyEnd;joy.onpointercancel=joyEnd;
let look=null,lx=0,ly=0;renderer.domElement.onpointerdown=e=>{if(e.clientX>innerWidth*.38){look=e.pointerId;lx=e.clientX;ly=e.clientY;renderer.domElement.setPointerCapture(look)}};renderer.domElement.onpointermove=e=>{if(e.pointerId===look){state.yaw-=(e.clientX-lx)*.004;state.pitch=THREE.MathUtils.clamp(state.pitch+(e.clientY-ly)*.003,-.15,.65);lx=e.clientX;ly=e.clientY;}};renderer.domElement.onpointerup=()=>look=null;renderer.domElement.onpointercancel=()=>look=null;
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')document.querySelector('#vehicle').click();if(e.key.toLowerCase()==='t')document.querySelector('#track').click();if(e.key.toLowerCase()==='q')openQuiz();if(e.code==='Space'){if(state.inJeep&&state.flyMode){e.preventDefault();keys.flyup=true;}else if(!state.inJeep){e.preventDefault();document.querySelector('#tag').click();}}if((e.key==='Shift'||e.key==='Control')&&state.inJeep&&state.flyMode){e.preventDefault();keys.flydown=true;}});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.code==='Space')keys.flyup=false;if(e.key==='Shift'||e.key==='Control')keys.flydown=false;});

const adminGate=document.querySelector('#adminGate'),adminPanel=document.querySelector('#adminPanel'),adminCode=document.querySelector('#adminCode'),adminFeedback=document.querySelector('#adminFeedback'),adminStatus=document.querySelector('#adminStatus');
function refreshAdminStatus(){adminStatus.textContent='Jeep ready · Flight '+(state.flyMode?'ON':'OFF')+' · Super speed '+(state.superSpeed?'ON':'OFF');document.querySelector('#flyToggle').textContent=state.flyMode?'✈ DISABLE FLIGHT':'✈ ENABLE FLIGHT';document.querySelector('#speedToggle').textContent=state.superSpeed?'⚡ DISABLE SUPER SPEED':'⚡ ENABLE SUPER SPEED';}
document.querySelector('#adminOpen').onclick=()=>{adminGate.hidden=false;adminCode.value='';adminFeedback.textContent='';adminCode.focus();};
document.querySelector('#adminGateClose').onclick=()=>adminGate.hidden=true;
document.querySelector('#adminLogin').onclick=()=>{if(adminCode.value==='5454'){state.admin=true;adminGate.hidden=true;adminPanel.hidden=false;refreshAdminStatus();say('Admin console unlocked.');}else adminFeedback.textContent='Incorrect access code.';};
adminCode.addEventListener('keydown',e=>{if(e.key==='Enter')document.querySelector('#adminLogin').click();});
document.querySelector('#adminClose').onclick=()=>adminPanel.hidden=true;
document.querySelector('#spawnJeep').onclick=()=>{jeep.position.copy(player.position).add(new THREE.Vector3(0,0,3));jeep.position.y=0;jeep.rotation.y=player.rotation.y;state.speed=0;state.flyLift=0;state.damage=0;damageBits.forEach(p=>p.visible=false);update();refreshAdminStatus();say('Jeep spawned beside you.');};
document.querySelector('#flyToggle').onclick=()=>{state.flyMode=!state.flyMode;if(!state.flyMode){state.flyLift=0;jeep.position.y=0;}refreshAdminStatus();say(state.flyMode?'Flight enabled. Drive and hold Space to climb; Shift to descend.':'Flight disabled.');};
document.querySelector('#speedToggle').onclick=()=>{state.superSpeed=!state.superSpeed;refreshAdminStatus();say(state.superSpeed?'Super speed enabled.':'Super speed disabled.');};
function bindHold(id,key){const el=document.querySelector(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;el.setPointerCapture(e.pointerId);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>keys[key]=false); }bindHold('#flyUp','flyup');bindHold('#flyDown','flydown');

function collide(pos,radius){return obstacles.find(o=>Math.hypot(pos.x-o.x,pos.z-o.z)<o.r+radius);}
// Fine drifting mist catches the morning light and gives the forest depth.
const mistGeo=new THREE.BufferGeometry(),mistCount=420,mistPositions=new Float32Array(mistCount*3);
for(let i=0;i<mistCount;i++){mistPositions[i*3]=(rand()-.5)*115;mistPositions[i*3+1]=.25+rand()*5;mistPositions[i*3+2]=(rand()-.5)*115;}
mistGeo.setAttribute('position',new THREE.BufferAttribute(mistPositions,3));
const mist=new THREE.Points(mistGeo,new THREE.PointsMaterial({color:0xdce5df,size:.11,transparent:true,opacity:.19,depthWrite:false,sizeAttenuation:true}));scene.add(mist);
const clock=new THREE.Clock();function loop(){requestAnimationFrame(loop);let dt=Math.min(clock.getDelta(),.04),mx=state.x,my=state.y;const elapsed=clock.elapsedTime;scannerPulse=Math.max(0,scannerPulse-dt*2.8);scannerLens.scale.setScalar(1+scannerPulse*.32);updateWorldStreaming();if(keys.w||keys.arrowup)my=-1;if(keys.s||keys.arrowdown)my=1;if(keys.a||keys.arrowleft)mx=-1;if(keys.d||keys.arrowright)mx=1;let active=state.inJeep?jeep:player;let moving=Math.abs(mx)+Math.abs(my)>.08;if(state.inJeep){const speedScale=state.superSpeed?3:1;if(my<0)state.speed=Math.min(state.superSpeed?42:15,state.speed+dt*9*speedScale);else if(my>0)state.speed=Math.max(state.superSpeed?-18:-5,state.speed-dt*12*speedScale);else state.speed*=.985;if(mx)jeep.rotation.y-=mx*dt*1.55*Math.max(.35,Math.abs(state.speed)/7);let forward=new THREE.Vector3(Math.sin(jeep.rotation.y),0,Math.cos(jeep.rotation.y));let next=jeep.position.clone().addScaledVector(forward,state.speed*dt);if(state.flyMode){if(keys.flyup)state.flyLift=Math.min(80,state.flyLift+dt*22);if(keys.flydown)state.flyLift=Math.max(0,state.flyLift-dt*22);if(!keys.flyup&&!keys.flydown)state.flyLift=Math.max(0,state.flyLift-dt*1.2);jeep.position.y=state.flyLift;}else{state.flyLift=0;jeep.position.y=0;}let hit=state.flyMode&&state.flyLift>.35?null:collide(next,1.25);if(hit&&Math.abs(state.speed)>2){state.damage=Math.min(100,state.damage+Math.ceil(Math.abs(state.speed)*.8));state.speed*=-.28;damageBits[Math.min(3,Math.floor(state.damage/26))].visible=true;say(state.damage>=90?'Jeep wrecked!':'Crash! Jeep damage '+state.damage+'%.');update();}else if(!hit)jeep.position.copy(next);for(let w of wheels)w.rotation.x+=state.speed*dt*2;player.position.copy(jeep.position);}else if(moving){let f=new THREE.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw)),r=new THREE.Vector3(Math.cos(state.yaw),0,-Math.sin(state.yaw)),d=f.multiplyScalar(-my).add(r.multiplyScalar(mx)).normalize();let next=player.position.clone().addScaledVector(d,dt*(state.superSpeed?18:4.2));if(!collide(next,.5))player.position.copy(next);player.rotation.y=Math.atan2(d.x,d.z);}
// Subtle wind animation: grass and mist drift independently for a living landscape.
for(let i=0;i<grassPatches.length;i++){const p=grassPatches[i];p.rotation.z=Math.sin(elapsed*1.35+i*.7)*.035;p.rotation.x=Math.cos(elapsed*1.1+i*.43)*.025;}
const mp=mist.geometry.attributes.position;for(let i=0;i<mistCount;i++){let z=mp.getZ(i)+dt*.32;if(z>58)z=-58;mp.setZ(i,z);mp.setX(i,mp.getX(i)+Math.sin(elapsed*.18+i)*dt*.08);}mp.needsUpdate=true;
let dist=player.position.distanceTo(deer.position);deer.position.y=deerStartY+Math.sin(elapsed*2.2)*.025;if(!deerTagged){deer.rotation.z=Math.sin(elapsed*.7)*.012;}
if(dist<12&&!deerTagged){let away=deer.position.clone().sub(player.position).setY(0).normalize();deer.position.addScaledVector(away,dt*2.2);}else if(dist>12){deer.position.x=deerHome.x+Math.sin(clock.elapsedTime*.22)*1.8;deer.position.z=deerHome.z+Math.cos(clock.elapsedTime*.18)*1.2;}let target=active.position.clone().add(new THREE.Vector3(0,state.inJeep?2.1:1.2,0)),offset=new THREE.Vector3(Math.sin(state.yaw)* (state.inJeep?10:7), (state.inJeep?4:3.2)+state.pitch*4,Math.cos(state.yaw)*(state.inJeep?10:7));camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target);document.querySelector('#clock').textContent='07:'+String(30+Math.floor(clock.elapsedTime/12)%30).padStart(2,'0')+' AM';
const dayPhase=(elapsed/240)%1,dayGlow=Math.max(0,Math.sin(dayPhase*Math.PI*2-.8));
sun.intensity=.12+1.75*dayGlow;sun.color.setHSL(.09,.38,.72+.12*dayGlow);
scene.background.setHSL(.57,.18,.12+.36*dayGlow);scene.fog.color.copy(scene.background);scene.fog.density=.0065+.004*(1-dayGlow);
renderer.render(scene,camera);document.querySelector('#flightControls').hidden=!(state.admin&&state.inJeep&&state.flyMode);}loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});