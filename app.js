const $=id=>document.getElementById(id), TARGET=Date.parse('2027-01-01T00:00:00+05:30');
const PHOTOS=Array.from({length:20},(_,i)=>`IMG_${4360+i}.jpeg`);
let started=false,t0=0,party=false,celebrated=false,idx=0,typing;

/* ---------- music ---------- */
const music=$('music');let fader;
function fade(to){clearInterval(fader);fader=setInterval(()=>{const d=to-music.volume;if(Math.abs(d)<.03){music.volume=to;clearInterval(fader)}else music.volume+=Math.sign(d)*.025},80)}
music.onerror=()=>$('mute').hidden=true;
$('mute').onclick=()=>{music.muted=!music.muted;$('mute').textContent=music.muted?'🔇 Muted':'🔊 Music'};

/* ---------- screens ---------- */
const show=id=>['intro','memories','letterBox','videoBox'].forEach(s=>$(s).hidden=s!==id);
const home=()=>{show();$('hud').hidden=false};
$('start').onclick=()=>{started=true;t0=performance.now();home();music.volume=0;music.play().then(()=>fade(.7)).catch(()=>{});$('mute').hidden=!!music.error};
function photo(step){idx=(idx+step+20)%20;const c=$('card');c.classList.remove('flip');void c.offsetWidth;c.classList.add('flip');$('pic').src=PHOTOS[idx];$('note').textContent=NOTES[idx%NOTES.length];$('num').textContent=`${idx+1} of 20`;new Image().src=PHOTOS[(idx+1)%20]}
$('next').onclick=()=>{show('memories');$('hud').hidden=true;photo(0)};
$('prev').onclick=()=>photo(-1);$('fwd').onclick=()=>photo(1);
let sx=0;$('card').ontouchstart=e=>sx=e.touches[0].clientX;$('card').ontouchend=e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)photo(d<0?1:-1)};
$('toLetter').onclick=()=>show('letterBox');
$('envelope').onclick=()=>{$('envelope').classList.add('open');setTimeout(()=>{$('envelope').hidden=true;$('paper').hidden=false;let i=0;const a=Array.from(LETTER);clearInterval(typing);$('letter').textContent='';typing=setInterval(()=>{$('letter').textContent+=a[i++];if(i>=a.length){clearInterval(typing)}},35);$('toVideo').hidden=false},1000)};
/* tap the paper to show the whole letter */
$('paper').onclick=()=>{clearInterval(typing);$('letter').textContent=LETTER};
const v=$('video');
v.onloadedmetadata=()=>{v.hidden=$('play').hidden=$('full').hidden=false;$('soon').hidden=true};
$('toVideo').onclick=()=>show('videoBox');
$('play').onclick=()=>v.paused?v.play():v.pause();
v.onplay=()=>{$('play').textContent='Pause';fade(0)};v.onpause=()=>{$('play').textContent='Play';if(started)fade(.7)};
$('full').onclick=()=>(v.requestFullscreen||v.webkitEnterFullscreen).call(v);
$('back').onclick=()=>{v.pause();home()};

/* ---------- celebration ---------- */
function celebrate(){v.pause();party=true;$('party').hidden=false}
document.querySelector('.preview').onclick=celebrate;
$('closeParty').onclick=()=>{party=false;$('party').hidden=true;bits=[]};
setInterval(()=>{if(Math.random()<.8){const h=document.createElement('span');h.className='heart';h.textContent=['💗','💜','✨'][Math.random()*3|0];h.style.left=Math.random()*100+'vw';document.body.append(h);setTimeout(()=>h.remove(),7000)}},900);

const fx=$('fx'),g=fx.getContext('2d');let bits=[],lastBurst=0;
function size(){fx.width=innerWidth;fx.height=innerHeight}size();addEventListener('resize',size);
function burst(){const x=innerWidth*(.15+Math.random()*.7),y=innerHeight*(.12+Math.random()*.4),hue=[330,45,275,190][Math.random()*4|0];for(let i=0;i<70;i++){const a=i/70*6.283,s=2+Math.random()*4;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,c:`hsl(${hue},100%,72%)`})}for(let i=0;i<8;i++)bits.push({x:Math.random()*innerWidth,y:-10,vx:Math.random()*2-1,vy:2,life:2.5,paper:1,c:`hsl(${Math.random()*360},90%,70%)`})}
function effects(now){g.clearRect(0,0,fx.width,fx.height);if(party&&now-lastBurst>600){burst();lastBurst=now}
 bits=bits.filter(p=>(p.life-=.012)>0);for(const p of bits){p.x+=p.vx;p.y+=p.vy;if(!p.paper){p.vx*=.97;p.vy=p.vy*.97+.05}g.globalAlpha=Math.min(1,p.life);g.fillStyle=p.c;if(p.paper)g.fillRect(p.x,p.y,7,11*Math.abs(Math.sin(now/150+p.x)));else{g.beginPath();g.arc(p.x,p.y,2.5,0,7);g.fill()}}g.globalAlpha=1}

/* ---------- 3D world ---------- */
let render3d=()=>{};
try{
const T=THREE,mobile=innerWidth<700,R=new T.WebGLRenderer({canvas:$('world'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
const S=new T.Scene();S.background=new T.Color(0x1b1040);S.fog=new T.FogExp2(0x2a1650,.02);
const cam=new T.PerspectiveCamera(45,1,.1,200);
const fit=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?62:45;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
S.add(new T.HemisphereLight(0xb9a0ff,0x3a1c40,1.3));
const sun=new T.DirectionalLight(0xffc9a0,2);sun.position.set(6,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);S.add(sun,sun.target);
const rim=new T.DirectionalLight(0xff5fb0,1.6);rim.position.set(-8,5,-10);S.add(rim);
const mats={},M=(c,glow=0)=>mats[c+'_'+glow]||(mats[c+'_'+glow]=new T.MeshStandardMaterial({color:c,roughness:.6,emissive:glow?c:0,emissiveIntensity:glow}));
const add=(geo,mat,p,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
const ball=(r,c,p,x,y,z,glow)=>add(new T.SphereGeometry(r,24,18),M(c,glow),p,x,y,z);
const cap=(r,l,c,p,x,y,z)=>add(new T.CapsuleGeometry(r,l,6,14),M(c),p,x,y,z);
const box=(w,h,d,c,p,x,y,z,glow)=>add(new T.BoxGeometry(w,h,d),M(c,glow),p,x,y,z);
/* soft glow sprites */
const gc=document.createElement('canvas');gc.width=gc.height=64;let q=gc.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');q.fillStyle=gr;q.fillRect(0,0,64,64);
const tex=new T.CanvasTexture(gc);
const halo=(c,s,x,y,z,o=.7)=>{const h=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));h.scale.set(s,s,1);h.position.set(x,y,z);S.add(h);return h};
halo(0xfff0c8,9,-12,19,-40,1);ball(1.4,0xfff0c8,S,-12,19,-40,1);
/* stars and drifting particles */
const dots=(n,c,size,f)=>{const a=[];for(let i=0;i<n;i++)a.push(...f());const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));const pts=new T.Points(geo,new T.PointsMaterial({map:tex,color:c,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));S.add(pts);return pts};
const r=Math.random;dots(600,0xffffff,.5,()=>[(r()-.5)*120,4+r()*45,-30-r()*40]);
const flies=dots(mobile?90:200,0xffb0d8,.18,()=>[(r()-.5)*14,r()*5,8-r()*30]);
/* glossy ground: see-through so the tower reflects in it */
const floor=add(new T.PlaneGeometry(90,90),new T.MeshStandardMaterial({color:0x24143f,roughness:.25,metalness:.5,transparent:true,opacity:.82}),S,0,0,-20);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.castShadow=false;
const path=add(new T.PlaneGeometry(3.4,34),new T.MeshStandardMaterial({color:0x8a5c86,roughness:.35,metalness:.3}),S,0,.01,-3);path.rotation.x=-Math.PI/2;path.receiveShadow=true;path.castShadow=false;
/* lamps and city windows */
for(let z=10;z>-16;z-=4)for(const s of [-1,1]){box(.09,2,.09,0x3b2850,S,s*2.3,1,z);ball(.17,0xffd08a,S,s*2.3,2.1,z,1.5);halo(0xffb060,1.6,s*2.3,2.1,z)}
for(let i=0;i<30;i++){const x=(i%2?1:-1)*(7+r()*18),h=3+r()*7,z=-18-r()*18;box(2.4,h,2,0x2b1a4d,S,x,h/2,z);for(let y=.8;y<h-.4;y+=1.1)if(r()>.3)box(.35,.45,.05,0xffcf80,S,x+(r()-.5)*1.4,y,z+1.03,1)}
/* clock tower */
const tower=new T.Group();tower.position.z=-22;S.add(tower);const stone=0xb58d6e,gold=0xf2c46d,roof=0x3c3466;
box(3.6,8,3.6,stone,tower,0,4,0);for(const x of [-1.75,-.9,0,.9,1.75])box(.14,8,.14,gold,tower,x,4,1.82,.15);
for(let y=1.4;y<8;y+=1.6){box(3.85,.14,3.85,gold,tower,0,y,0,.1);for(const x of [-1.32,-.45,.45,1.32])box(.3,.8,.06,0xffd795,tower,x,y-.75,1.84,.7)}
box(4.4,3.8,4.4,stone,tower,0,9.9,0);box(4.8,.3,4.8,gold,tower,0,8,0,.15);box(4.8,.3,4.8,gold,tower,0,11.9,0,.15);
box(3.6,1.4,3.6,stone,tower,0,12.7,0);for(const x of [-1.2,-.4,.4,1.2])box(.45,1,.1,0xffd795,tower,x,12.7,1.81,.8);
add(new T.ConeGeometry(2.9,4.2,4),M(roof),tower,0,15.5,0).rotation.y=Math.PI/4;ball(.25,gold,tower,0,17.9,0,1);
for(const x of [-2.1,2.1])for(const z of [-2.1,2.1])add(new T.ConeGeometry(.28,1.6,8),M(roof),tower,x,12.8,z);
const fc=document.createElement('canvas');fc.width=fc.height=512;q=fc.getContext('2d');q.translate(256,256);q.fillStyle='#fff0c4';q.beginPath();q.arc(0,0,250,0,7);q.fill();q.strokeStyle='#5a3a1e';for(const rr of [244,175]){q.lineWidth=9;q.beginPath();q.arc(0,0,rr,0,7);q.stroke()}q.fillStyle='#2c1830';q.font='bold 44px serif';q.textAlign='center';q.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>q.fillText(n,Math.sin(i*Math.PI/6)*209,-Math.cos(i*Math.PI/6)*209));
const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;add(new T.CircleGeometry(1.75,48),new T.MeshBasicMaterial({map:ft}),tower,0,9.9,2.22);
const hands=[[.85,.13],[1.3,.08],[1.4,.03]].map(([l,w],i)=>{const p=new T.Group();p.position.set(0,9.9,2.26+i*.02);tower.add(p);box(w,l,.02,i<2?0x2c1830:0xc02a55,p,0,l/2-.1,0);return p});
halo(0xffd58a,7,0,9.9,-19,.3);
const mirror=tower.clone();mirror.scale.y=-1;S.add(mirror);const mh=hands.map((h,i)=>mirror.children[tower.children.indexOf(h)]);
/* couple */
function person(her){const g=new T.Group(),body=new T.Group();g.add(body);S.add(g);const skin=0xf0b48c,hair=her?0x2a1620:0x1d1420,top=her?0xe85d9a:0x4a63c8;
 const legs=[-1,1].map(s=>{const hip=new T.Group();hip.position.set(s*.13,.92,0);body.add(hip);cap(.1,.26,her?skin:0x2a2444,hip,0,-.22,0);const knee=new T.Group();knee.position.y=-.44;hip.add(knee);cap(.085,.26,her?skin:0x2a2444,knee,0,-.21,0);ball(.12,her?0x8c2455:0xf4eee8,knee,0,-.42,.06).scale.set(.9,.65,1.5);return{hip,knee}});
 cap(.22,.28,top,body,0,1.24,0).scale.z=.8;
 if(her)add(new T.CylinderGeometry(.2,.47,.6,32),M(top),body,0,.93,0);
 const arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.27,1.45,0);body.add(a);cap(.07,.36,top,a,0,-.22,0);ball(.085,skin,a,0,-.55,0);return{a,s}});
 const head=new T.Group();head.position.y=1.98;body.add(head);ball(.38,skin,head,0,0,0);
 for(const s of [-1,1]){ball(.062,0x241018,head,s*.13,0,.345).scale.set(1,1.25,.6);ball(.019,0xffffff,head,s*.11,.03,.39,1);ball(.06,0xf08a8a,head,s*.23,-.11,.29).scale.set(1,.6,.3);ball(.075,skin,head,s*.37,-.02,0)}
 const mouth=add(new T.TorusGeometry(.07,.014,8,16,Math.PI),M(0x8a2440),head,0,-.13,.355);mouth.rotation.z=Math.PI;
 add(new T.SphereGeometry(.41,28,18,0,Math.PI*2,0,Math.PI*.46),M(hair),head,0,.02,-.02).rotation.x=-.42;
 ball(.38,hair,head,0,.04,-.09);
 if(her){cap(.24,.45,hair,head,0,-.32,-.2).scale.z=.6;for(const s of [-1,1])cap(.085,.4,hair,head,s*.34,-.2,-.03);ball(.08,0xffd36e,head,.27,.3,.17,.5)}
 else for(let i=-2;i<3;i++)ball(.11,hair,head,i*.11,.33,.2-Math.abs(i)*.03);
 return{g,body,legs,arms,head,x:her?.43:-.43}}
const couple=[person(false),person(true)];
const love=[0,1,2].map(()=>halo(0xff5fa8,.4,0,0,0));
const caps=['Two people, one long road into a new year.','Kalai, walking beside you is my favourite part.','The clock is waiting for us.','Here we are, Kalai. Ready for 2027 together.'];
let look=new T.Vector3(0,2,-6),lastT=0;
render3d=now=>{const t=now/1000,dt=Math.min(.05,t-lastT);lastT=t;
 const el=started?(now-t0)/1000:0,walking=started&&el<28,p=Math.min(1,el/28),z=8-p*20,shot=!started?0:Math.min(3,el/8.5|0);
 const turn=started&&!walking?Math.min(1,(el-28)/1.5):0,ry=Math.PI*(1-turn),moving=walking||(turn>0&&turn<1);
 for(const c of couple){const ph=t*5.4;c.g.position.set(c.x,0,z);c.g.rotation.y=ry;
  c.body.position.y=moving?Math.abs(Math.cos(ph))*.045:Math.sin(t*2)*.01;
  c.legs.forEach((l,k)=>{const a=ph+k*Math.PI;l.hip.rotation.x=moving?Math.sin(a)*.42:0;l.knee.rotation.x=moving?Math.max(0,-Math.cos(a))*.65:0});
  for(const{a,s} of c.arms){const inner=s*Math.cos(ry)*-c.x>0;a.rotation.z=s*(inner?.29:.13);a.rotation.x=!inner&&moving?Math.sin(ph+(s>0?0:Math.PI))*.35:0}
  c.head.rotation.z=turn*(c.x<0?-.12:.12);c.head.rotation.y=walking&&shot===2?(c.x<0?.45:-.45)*-1:0}
 love.forEach((h,i)=>{const k=(t*.35+i/3)%1;h.visible=started;h.position.set(Math.sin(t+i*2)*.25,2.4+k*1.3,z);h.material.opacity=1-k});
 const wide=cam.aspect<1?1.25:1;
 const views=[[[3.5,2.6,z+7],[0,2.6,z-6]],[[0,3,z+6.5*wide],[0,3.4,z-8]],[[2.6*wide,1.9,z-4.2*wide],[0,1.5,z]],[[0,2.3,z+7*wide],[0,3.6,z-7]]];
 const [pos,aim]=walking||started?views[walking?Math.min(shot,2):3]:[[Math.sin(t*.15)*3,3.5,19],[0,6,-20]];
 const k=1-Math.pow(.15,dt);cam.position.lerp(new T.Vector3(...pos),k);look.lerp(new T.Vector3(...aim),k);
 if(party){look.lerp(new T.Vector3(0,7,-18),k)}cam.lookAt(look);
 sun.position.set(6,12,z+8);sun.target.position.set(0,0,z);
 rim.color.setHSL(party?(t*.2)%1:.91,1,.65);
 const ist=new Date(Date.now()+19800000),s=ist.getUTCSeconds(),m=ist.getUTCMinutes()+s/60,h=ist.getUTCHours()%12+m/60;
 [h*30,m*6,s*6].forEach((d,i)=>hands[i].rotation.z=mh[i].rotation.z=-d*Math.PI/180);
 flies.position.y=Math.sin(t*.5)*.4;flies.position.x=Math.sin(t*.23)*.3;
 if(started)$('caption').textContent=caps[shot];
 R.render(S,cam)};
cam.position.set(0,3.5,19);
}catch(e){console.error(e)}

function loop(now){requestAnimationFrame(loop);const left=TARGET-Date.now(),s=Math.max(0,Math.ceil(left/1000)),p=n=>String(n).padStart(2,'0');
 $('count').textContent=left>0?`${s/86400|0?(s/86400|0)+'d ':''}${p((s/3600|0)%24)}:${p((s/60|0)%60)}:${p(s%60)} to 2027`:'Happy New Year 2027!';
 if(left<=0&&!celebrated){celebrated=true;celebrate()}
 render3d(now);effects(now)}
requestAnimationFrame(loop);
