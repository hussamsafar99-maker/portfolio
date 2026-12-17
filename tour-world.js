// Dubai, built from simple solids and merged into a few meshes so it stays light
import * as THREE from 'three';

export const R=70,TAU=Math.PI*2;

const col=new THREE.Color();
/* collects solids, then turns them into one mesh with vertex colours */
export class Bake{
 constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[];this.m=new THREE.Matrix4();this.q=new THREE.Quaternion();this.e=new THREE.Euler()}
 add(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,parent=null,uv=null){
  this.m.compose(new THREE.Vector3(x,y,z),this.q.setFromEuler(this.e.set(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
  if(parent)this.m.premultiply(parent);
  const g=geo.clone().applyMatrix4(this.m),base=this.p.length/3,pos=g.attributes.position,nor=g.attributes.normal,t=g.attributes.uv;
  col.set(color);
  for(let k=0;k<pos.count;k++){this.p.push(pos.getX(k),pos.getY(k),pos.getZ(k));this.n.push(nor.getX(k),nor.getY(k),nor.getZ(k));this.c.push(col.r,col.g,col.b);
   this.u.push(t?t.getX(k)*(uv?uv[0]:1):0,t?t.getY(k)*(uv?uv[1]:1):0)}
  if(g.index)for(const k of g.index.array)this.i.push(base+k);else for(let k=0;k<pos.count;k++)this.i.push(base+k);
  return this;
 }
 mesh(mat){const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));
  g.setIndex(this.i);return new THREE.Mesh(g,mat)}
}

const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,14),cyl6:new THREE.CylinderGeometry(.5,.5,1,6),
 cone:new THREE.ConeGeometry(.5,1,14),cone4:new THREE.ConeGeometry(.5,1,4),ball:new THREE.SphereGeometry(.5,14,10),
 half:new THREE.SphereGeometry(.5,20,10,0,TAU,0,Math.PI/2),arch:new THREE.CircleGeometry(.5,16,0,Math.PI),ring:new THREE.TorusGeometry(.5,.05,8,40),
 fat:new THREE.TorusGeometry(.38,.14,12,40),wheel:new THREE.CylinderGeometry(.5,.5,1,12)};
export const geo=G;

/* shorthand: box(baker, w,h,d, colour, x,y,z, ...rotation, parent) */
const box=(b,w,h,d,c,x,y,z,ry=0,P=null,rx=0,rz=0)=>b.add(G.box,c,x,y,z,rx,ry,rz,w,h,d,P);
const cyl=(b,d,h,c,x,y,z,P=null,g=G.cyl,rx=0,ry=0,rz=0)=>b.add(g,c,x,y,z,rx,ry,rz,d,h,d,P);
const ball=(b,sx,sy,sz,c,x,y,z,P=null)=>b.add(G.ball,c,x,y,z,0,0,0,sx,sy,sz,P);

export const lit=new THREE.MeshLambertMaterial({vertexColors:true});
export const gloss=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.35});
export const glow=new THREE.MeshBasicMaterial({vertexColors:true});

/* station walls carry their own soft light so they stand out at night */
export const selfLight={value:.3};
const shine=m=>{m.onBeforeCompile=s=>{s.uniforms.uSelf=selfLight;s.fragmentShader='uniform float uSelf;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*uSelf;')};return m};

export function car(color){
 const b=new Bake(),l=new Bake();
 box(b,2,.6,4.3,color,0,.75,0);box(b,1.85,.62,2.3,color,0,1.34,-.25);box(b,1.9,.42,2.05,'#16233c',0,1.36,-.25);box(b,1.6,.06,1.9,color,0,1.68,-.25);
 for(const x of[-1,1])for(const z of[-1.35,1.35]){cyl(b,.85,.36,'#15151b',x*.98,.45,z,null,G.wheel,0,0,Math.PI/2);cyl(b,.42,.38,'#c9ced8',x*.99,.45,z,null,G.wheel,0,0,Math.PI/2)}
 for(const x of[-.65,.65]){box(l,.42,.2,.08,'#fff6d5',x,.82,2.17);box(l,.45,.18,.08,'#ff2a3c',x,.85,-2.17)}
 const g=new THREE.Group();g.add(b.mesh(gloss),l.mesh(glow));return g;
}
export function person(woman,shade){
 const b=new Bake(),robe=woman?'#17171f':shade;
 b.add(new THREE.CylinderGeometry(.2,.42,1.55,10),robe,0,.82,0);
 ball(b,.5,.34,.34,robe,0,1.55,0);
 for(const x of[-1,1])b.add(G.cyl6,robe,x*.34,1.2,0,0,0,x*.18,.14,.75,.14);
 ball(b,.34,.38,.34,'#c99570',0,1.92,0);
 if(woman){ball(b,.44,.46,.42,'#101018',0,1.97,-.06);box(b,.4,.45,.14,'#101018',0,1.66,-.18)}
 else{ball(b,.4,.24,.4,'#f4f4f0',0,2.08,-.02);box(b,.44,.55,.12,'#f4f4f0',0,1.82,-.19);for(const y of[2.14,2.19])cyl(b,.36,.035,'#15151b',0,y,-.01)}
 for(const x of[-.12,.12])box(b,.14,.1,.3,'#5a3b28',x,.05,.06);
 return b.mesh(lit);
}
export function camel(){
 const g=new THREE.Group(),b=new Bake(),c='#b98a58',d='#9d7246';
 ball(b,1.3,1.35,2.7,c,0,2.35,0);ball(b,.95,1.1,1.1,c,0,3.05,-.15);
 b.add(G.cyl,c,0,3.05,1.45,.75,0,0,.45,1.7,.45);ball(b,.48,.46,.85,c,0,3.78,2.2);ball(b,.3,.26,.4,d,0,3.66,2.6);
 for(const x of[-.17,.17]){b.add(G.cone4,d,x,4.1,2.02,0,0,0,.14,.28,.14);ball(b,.08,.08,.08,'#1c130d',x*1.35,3.86,2.4)}
 b.add(G.cyl6,d,0,2.2,-1.5,.35,0,0,.12,1.2,.12);box(b,1.34,.1,1.1,'#a3243a',0,2.98,-.75);
 g.add(b.mesh(lit));
 const legs=[];for(const x of[-.42,.42])for(const z of[-.85,.9]){const l=new Bake();cyl(l,.26,1.9,c,0,-.95,0,null,G.cyl6);box(l,.34,.16,.42,d,0,-1.92,.06);const m=l.mesh(lit);m.position.set(x,2,z);g.add(m);legs.push(m)}
 g.userData.legs=legs;return g;
}

function windows(warm){
 const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');
 g.fillStyle='#000';g.fillRect(0,0,128,256);
 let seed=warm?7:13;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let y=6;y<256;y+=16)for(let x=6;x<128;x+=15){const r=rnd();if(r<.42)continue;g.fillStyle=r>.9?'#fff4d0':warm?(r>.66?'#ffb45c':'#c47c34'):(r>.66?'#8fd0ff':'#3f7fc4');g.fillRect(x,y,8,9)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}

/* real photos of the skyline wrapped all around; they replace the drawn towers and landmarks */
function backdrop(scene,shots){
 const R0=330,n=3,w=Math.PI*2*R0/n;
 const fade=document.createElement('canvas');fade.width=4;fade.height=256;const g=fade.getContext('2d'),l=g.createLinearGradient(0,0,0,256);
 l.addColorStop(0,'#000');l.addColorStop(.34,'#fff');l.addColorStop(1,'#fff');g.fillStyle=l;g.fillRect(0,0,4,256);const alpha=new THREE.CanvasTexture(fade);
 const list=shots.map(({img,sea})=>{const h=w*img.height/img.width;       // sea: where the waterline sits, from the bottom
  const t=new THREE.Texture(img);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.MirroredRepeatWrapping;t.repeat.set(-n,1);t.offset.x=n/2+.5;t.anisotropy=8;t.needsUpdate=true;
  const m=new THREE.Mesh(new THREE.CylinderGeometry(R0,R0,h,96,1,true),new THREE.MeshBasicMaterial({map:t,alphaMap:alpha,transparent:true,side:THREE.BackSide,fog:false,toneMapped:false,depthWrite:false}));
  m.position.y=h*(.5-sea);m.rotation.y=Math.PI/2;m.renderOrder=-1;scene.add(m);return m});
 return i=>list.forEach((m,k)=>m.visible=k===i);
}

/* Museum of the Future: a leaning silver ring covered in glowing Arabic writing, on a green hill */
function museum(scene,P){
 const skin=(bg,ink)=>{const c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=ink;g.strokeStyle=ink;g.direction='rtl';g.textAlign='center';g.textBaseline='middle';
  const words=['المستقبل','لمن يتخيله','ويصممه','وينفذه','دبي'];
  for(let row=0;row<6;row++){g.font=`700 ${[76,60,82,64,78,58][row]}px 'Traditional Arabic','Aldhabi',serif`;g.lineWidth=1.6;
   for(let i=0;i<8;i++){const x=(i*256+row*95)%2048,y=44+row*85+(i%2?10:-8),w=words[(i+row)%5];
    for(const dx of[-2048,0,2048]){g.fillText(w,x+dx,y,240);g.strokeText(w,x+dx,y,240)}}}
  const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.wrapS=m.wrapT=THREE.RepeatWrapping;m.anisotropy=8;return m};
 const group=new THREE.Group();P.decompose(group.position,group.quaternion,group.scale);scene.add(group);
 const mat=new THREE.MeshStandardMaterial({map:skin('#aab4c4','#1a2030'),emissive:'#ffffff',emissiveMap:skin('#05070c','#ffe6b8'),roughness:.28,metalness:.55});
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.4,40,160),mat);ring.scale.set(13.5,11.5,11.5);ring.position.y=21.5;ring.rotation.z=.13;ring.castShadow=true;group.add(ring);
 const hill=new THREE.Mesh(new THREE.SphereGeometry(1,40,16,0,TAU,0,Math.PI/2),new THREE.MeshLambertMaterial({color:'#4f7f4a'}));hill.scale.set(19,8,11);hill.receiveShadow=true;group.add(hill);
 const lobby=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,40,1,true,-.9,1.8),new THREE.MeshBasicMaterial({color:'#ffe2ac'}));lobby.scale.set(10,3.2,12.4);lobby.position.y=1.6;group.add(lobby);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(1,.035,8,64),new THREE.MeshBasicMaterial({color:'#8fe6ff'}));rim.rotation.x=Math.PI/2;rim.scale.set(19.2,11.2,4);rim.position.y=.25;group.add(rim);
 return mat;
}

export function buildCity(scene,stops,photo){
 const b=new Bake(),l=new Bake(),gl=new Bake();           // lit, shiny, glowing
 const tw=[new Bake(),new Bake()];                          // tower facades with lit windows
 const anim={cars:[],people:[],camels:[],train:[],jets:[],spin:[]};
 const nearStop=(a,w)=>stops.some(s=>Math.abs(Math.atan2(Math.sin(s.a-a),Math.cos(s.a-a)))<w);
 const byMuseum=a=>Math.abs(Math.atan2(Math.sin(a-1.05/6*TAU),Math.cos(a-1.05/6*TAU)))<.26;
 const at=(a,r,y=0,face=true)=>{const x=Math.cos(a)*r,z=Math.sin(a)*r;return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,face?Math.atan2(-x,-z):0,0)),new THREE.Vector3(1,1,1))};

 /* ground, roads, lake */
 const flat=(g,color,y,mat)=>{const m=new THREE.Mesh(g,mat||new THREE.MeshLambertMaterial({color}));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m);return m};
 flat(new THREE.CircleGeometry(520,72),'#c99c72',-.05);
 const asphalt=new THREE.MeshStandardMaterial({color:'#2c2c3a',roughness:.62,metalness:.15});
 flat(new THREE.RingGeometry(R-9,R+9,160),0,.02,asphalt);flat(new THREE.RingGeometry(44,52,128),0,.02,asphalt);
 flat(new THREE.RingGeometry(R-13,R-9,160),'#b9a7a0',.04);flat(new THREE.RingGeometry(R+9,R+13,160),'#b9a7a0',.04);
 flat(new THREE.RingGeometry(27,44,96),'#5f8a4e',.01);
 const water=new THREE.MeshStandardMaterial({color:'#1b5f8f',roughness:.12,metalness:.55});
 flat(new THREE.CircleGeometry(27,72),0,.03,water);
 {const s=new THREE.Mesh(new THREE.RingGeometry(150,520,64,1,-.62,1.15),water);s.rotation.x=-Math.PI/2;s.position.y=.02;scene.add(s)}   // the Gulf
 for(let i=0;i<96;i++){const a=i/96*TAU;box(gl,.3,.03,2.3,'#e9e2cf',Math.cos(a)*R,.06,Math.sin(a)*R,-a)}
 for(let i=0;i<56;i++){const a=i/56*TAU;box(gl,.2,.03,1.5,'#e9e2cf',Math.cos(a)*48,.06,Math.sin(a)*48,-a)}
 for(const r of[R-9,R+9])for(let i=0;i<150;i++){const a=i/150*TAU;box(b,.45,.22,TAU*r/150*.98,i%2?'#e8e4dc':'#b8323f',Math.cos(a)*r,.11,Math.sin(a)*r,-a)}

 /* palms */
 const leaf=new THREE.ConeGeometry(.55,4.4,4);leaf.translate(0,2.2,0);leaf.scale(1,1,.16);
 const palm=(x,z,h)=>{for(let k=0;k<5;k++)cyl(b,.62-k*.05,h/5+.08,k%2?'#7d5133':'#8f603d',x,h/10+k*h/5,z,null,G.cyl6);
  const q=new THREE.Matrix4();for(let i=0;i<9;i++){q.compose(new THREE.Vector3(x,h,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,i/9*TAU,0)),new THREE.Vector3(1,1,1));
   b.add(leaf,i%2?'#2f7d4f':'#46a064',0,0,0,0,0,-1.75-(i%3)*.22,1,1,1,q)}
  ball(b,.8,.7,.8,'#c07d26',x,h-.3,z)};
 for(let i=0;i<34;i++){const a=(i+.3)/34*TAU;if(!nearStop(a,.2)&&!byMuseum(a))palm(Math.cos(a)*(R-11.2),Math.sin(a)*(R-11.2),5.5+(i*7%3))}
 for(let i=0;i<30;i++){const a=(i+.5)/30*TAU;if(!nearStop(a,.26)&&!byMuseum(a))palm(Math.cos(a)*(R+15),Math.sin(a)*(R+15),7)}
 for(let i=0;i<20;i++){const a=i/20*TAU;palm(Math.cos(a)*35,Math.sin(a)*35,4.5+(i%3))}

 /* street lamps */
 for(let i=0;i<44;i++){const a=i/44*TAU;const r=R+10.2,x=Math.cos(a)*r,z=Math.sin(a)*r;
  cyl(l,.22,6.4,'#5a5f74',x,3.2,z,null,G.cyl6);box(l,.16,.16,1.9,'#5a5f74',Math.cos(a)*(r-.9),6.35,Math.sin(a)*(r-.9),Math.atan2(Math.cos(a),Math.sin(a)));
  ball(gl,.62,.36,.62,'#ffdca0',Math.cos(a)*(r-1.8),6.22,Math.sin(a)*(r-1.8))}

 const gap=i=>(i+.05)/6*TAU;
 /* Burj Khalifa in the middle of the lake */
 if(!photo){cyl(b,15,1.2,'#d8d0c4',0,.6,0);
 {let y=1.2,r=8.4;for(let i=0;i<13;i++){const h=12-i*.45,uv=[4,h/22];
   tw[1].add(new THREE.CylinderGeometry(r*.93,r,h,9),'#8fa6c4',0,y+h/2,0,0,i*.41,0,1,1,1,null,uv);
   for(let k=0;k<3;k++){const an=k*TAU/3+(i%3)*.12,w=h*(k===i%3?.55:1);tw[1].add(new THREE.CylinderGeometry(r*.34,r*.38,w,8),'#a9bdd8',Math.cos(an)*r*.95,y+w/2,Math.sin(an)*r*.95,0,0,0,1,1,1,null,[2,w/22])}
   cyl(gl,r*2.04,.16,'#bfe4ff',0,y+h,0);y+=h;r*=.855}
  cyl(l,1.1,16,'#cfd9e8',0,y+8,0);cyl(l,.4,12,'#e8eef8',0,y+22,0);ball(gl,.9,.9,.9,'#ff5566',0,y+28.4,0)}}
 /* dancing fountain jets */
 {const m=new THREE.MeshBasicMaterial({color:'#bfeaff',transparent:true,opacity:.55,depthWrite:false});
  const g=new THREE.CylinderGeometry(.09,.34,1,6);g.translate(0,.5,0);
  for(let i=0;i<36;i++){const a=i/36*TAU,j=new THREE.Mesh(g,m);j.position.set(Math.cos(a)*19.5,0,Math.sin(a)*19.5);scene.add(j);anim.jets.push(j)}}

 /* skyline behind the stations */
 if(!photo){
 const tints=['#54678f','#6b5b84','#4a7391','#8a6f72','#57627e'];
 const tower=(x,z,w,h,i,ry)=>{const t=tw[i%2],c=tints[i%5];
  if(i%4===0){t.add(new THREE.CylinderGeometry(w/2,w/2,h,18),c,x,h/2,z,0,ry,0,1,1,1,null,[w/4,h/22]);cyl(gl,w+.3,.4,'#7fe3ff',x,h,z);cyl(l,w*.5,3,'#c9d4e6',x,h+1.5,z)}
  else{t.add(G.box,c,x,h/2,z,0,ry,0,w,h,w,null,[w/11,h/22]);
   if(i%4===1){t.add(G.box,c,x,h+4,z,0,ry,0,w*.66,8,w*.66,null,[w/16,.36]);cyl(l,.5,9,'#dfe6f2',x,h+12,z,null,G.cyl6)}
   if(i%4===2){b.add(G.cone4,c,x,h+w*.45,z,0,ry+Math.PI/4,0,w*1.41,w*.9,w*1.41);ball(gl,.8,.8,.8,'#ffd27a',x,h+w*.95,z)}
   if(i%4===3)box(gl,w+.3,.5,w+.3,'#ff9b54',x,h,z,ry)}};
 for(let i=0;i<64;i++){const a=(i+.35)/64*TAU,d=136+(i*37%34),sea=Math.atan2(Math.sin(a),Math.cos(a));
  if(sea>-.5&&sea<.55&&d>144)continue;                                   // keep the view to the sea open
  tower(Math.cos(a)*d,Math.sin(a)*d,7+i*5%6,20+(i*53%46),i,-a)}
 for(let i=0;i<46;i++){const a=(i+.1)/46*TAU;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.75)continue;tower(Math.cos(a)*(196+i%3*18),Math.sin(a)*(196+i%3*18),12,42+(i*31%50),i+1,-a)}

 /* landmarks in the gaps between stations */
 { /* Burj Al Arab, out in the water */
  const a=-.04,P=at(a,178,0);cyl(b,30,2.4,'#cbb48e',0,1.2,0,P);
  const sail=new THREE.Shape();sail.moveTo(-8,0);sail.lineTo(-8,58);sail.quadraticCurveTo(14,44,13,0);sail.lineTo(-8,0);
  const g=new THREE.ExtrudeGeometry(sail,{depth:5,bevelEnabled:false});
  l.add(g,'#eef1f8',0,2,-2.5,0,0,0,1,1,1,P);
  for(let y=8;y<52;y+=5.5)box(gl,19-y*.24,.5,5.4,'#5fd0ff',1.5-y*.1,y,0,0,P);
  cyl(l,1,70,'#ffffff',-8.6,36,0,P,G.cyl6);cyl(l,9,.8,'#ffffff',-6,50,4,P)}
 { /* Dubai Frame */
  const P=at(gap(4),112);for(const x of[-10,10]){box(l,4,46,4,'#c8992f',x,23,0,0,P);for(let y=3;y<44;y+=4)box(gl,4.1,.5,4.1,'#ffd76a',x,y,0,0,P)}
  box(l,24,5,4,'#c8992f',0,45,0,0,P);box(l,24,1.4,4,'#c8992f',0,.7,0,0,P);box(gl,16,.45,4.1,'#ffd76a',0,42.6,0,0,P)}
 { /* Emirates Towers */
  const P=at(gap(2),110);[[-6,58],[7,47]].forEach(([x,h],i)=>{tw[1].add(new THREE.CylinderGeometry(5.6,5.6,h,3),'#b6c4da',x,h/2,i*5,0,Math.PI,0,1,1,1,P,[3,h/22]);
    b.add(new THREE.CylinderGeometry(0,5.6,10,3),'#b6c4da',x,h+5,i*5,0,Math.PI,0,1,1,1,P);cyl(l,.4,12,'#e8eef8',x,h+15,i*5,P,G.cyl6)})}
 { /* twisting marina tower */
  const P=at(gap(5),108);for(let k=0;k<22;k++)tw[0].add(G.box,'#8d7fa8',0,1.3+k*2.6,0,0,k*.075,0,9,2.5,9,P,[.8,.13]);cyl(gl,8,.4,'#ff9bd0',0,58,0,P)}
 { /* Ain Dubai style wheel */
  const g=new Bake(),gg=new Bake();g.add(new THREE.TorusGeometry(21,.45,8,72),'#dfe6f4');
  for(let k=0;k<24;k++){const t=k/24*TAU;g.add(G.box,'#aab4cc',Math.cos(t)*10.5,Math.sin(t)*10.5,0,0,0,t,21,.14,.14);gg.add(G.ball,k%2?'#7fe3ff':'#ff8ab8',Math.cos(t)*21.3,Math.sin(t)*21.3,0,0,0,0,1.5,1.5,1.5)}
  const wheel=new THREE.Group();wheel.add(g.mesh(gloss),gg.mesh(glow));const h=new THREE.Group();h.add(wheel);h.position.set(Math.cos(gap(3))*122,25,Math.sin(gap(3))*122);h.lookAt(0,25,0);scene.add(h);anim.spin.push(wheel);
  for(const x of[-9,9])b.add(G.cyl6,'#aab4cc',Math.cos(gap(3))*121+Math.sin(gap(3))*x*.5,12.5,Math.sin(gap(3))*121-Math.cos(gap(3))*x*.5,0,0,0,1.1,26,1.1)}

 }
 /* metro viaduct and train */
 const MR=101;
 for(let i=0;i<40;i++){const a=i/40*TAU;if(!nearStop(a,.2))cyl(b,1.3,10,'#bfb8b0',Math.cos(a)*MR,5,Math.sin(a)*MR)}
 for(let i=0;i<120;i++){const a=(i+.5)/120*TAU;box(b,2.6,.8,TAU*MR/120*1.03,'#cfc8c0',Math.cos(a)*MR,10.2,Math.sin(a)*MR,-a)}
 for(let i=0;i<5;i++){const t=new Bake(),tg=new Bake();box(t,2.3,2.1,7.4,'#e6ecf5',0,1.2,0);box(t,2.36,.34,7.4,'#d23a3a',0,.55,0);box(tg,2.36,.7,6.4,'#ffe9b0',0,1.55,0);
  const g=new THREE.Group();g.add(t.mesh(gloss),tg.mesh(glow));scene.add(g);anim.train.push(g)}

 /* traffic on the inner road */
 ['#f2f2f4','#c3202f','#1b1b22','#1f5fae','#e8b93a','#f2f2f4','#3c8c6c','#8a8f9c'].forEach((c,i)=>{const m=car(c);scene.add(m);
  anim.cars.push({m,a:i/8*TAU+(i%3)*.12,r:i%2?46:50,s:(i%2?-1:1)*(.16+(i%3)*.035)})});
 /* people strolling on both pavements */
 for(let i=0;i<30;i++){const m=person(i%3===0,i%5===1?'#dfe7ee':i%7===2?'#d8c7ae':'#f4f2ee');scene.add(m);
  anim.people.push({m,a:i*2.399,r:(i%2?R-11:R+11.4)+((i%5)-2)*.22,s:(i%4<2?1:-1)*(.012+(i%3)*.004),k:i})}
 /* camels on the sand between the stations and the metro */
 for(let i=0;i<7;i++){const c=camel();c.scale.setScalar(.95+(i%3)*.1);scene.add(c);
  anim.camels.push({m:c,a:gap([0,2,3,4,5,0,2][i])+(i>4?.12:0)+(i%2?.03:-.05),r:R+22+(i%2)*4,w:.07,k:i})}

 /* station buildings */
 const sb=new Bake(),sl=new Bake();
 {const b=sb,l=sl;
 for(const s of stops){const P=at(s.a,R+22);
  box(b,30,.3,17,'#d9cbb8',0,.15,0,0,P);box(gl,30,.08,.3,s.c2,0,.34,8.5,0,P);
  const door=(x,z)=>{box(gl,3,4,.1,'#ffcf8a',x,2,z,0,P);box(l,.14,4,.14,'#2a1c18',x,2,z+.1,0,P)};
  if(s.kind==='majlis'){
   box(b,19,7,8,'#e3bd90',0,3.5,-3,0,P);box(b,7,10.5,8.6,'#efd0a5',0,5.25,-3,0,P);
   for(let x=-9;x<=9;x+=1.5)box(b,.8,.7,8.2,'#e3bd90',x,7.35,-3,0,P);for(let x=-3;x<=3;x+=1.5)box(b,.8,.8,8.8,'#efd0a5',x,10.9,-3,0,P);
   for(const x of[-6.8,6.8]){box(b,3,3.6,3,'#efd0a5',x,8.8,-3,0,P);for(const k of[-.9,0,.9]){box(b,.45,2.6,3.1,'#8a5a3b',x+k,8.8,-3,0,P)}box(b,3.5,.45,3.5,'#e3bd90',x,10.8,-3,0,P)}
   for(const x of[-7,-4.6,4.6,7]){box(gl,1.5,2.4,.1,'#ffc873',x,2.6,1.06,0,P);b.add(G.arch,s.c,x,3.8,1.1,0,0,0,1.7,1.7,1,P);box(b,1.7,.3,.4,'#7a4a32',x,1.3,1.1,0,P)}
   door(0,1.36);b.add(G.arch,s.c,0,4,1.45,0,0,0,3.4,3.4,1,P);box(gl,7.2,.16,.1,'#ffd36a',0,6.3,1.34,0,P);
   for(let x=-9;x<=9;x+=1.8){ball(gl,.34,.34,.34,x%3.6?'#ffd36a':'#ff9a5c',x,6.6-Math.abs(x%3.6)*.12,1.5,P)}
   cyl(l,4,1.2,'#8b8f9c',11,.9,3.5,P);ball(b,3.5,1.3,3.5,'#f2c14e',11,1.55,3.5,P);for(const x of[-.7,.7])ball(b,1.3,.8,.9,'#9c481a',11+x,2.15,3.5,P);
   for(const x of[-11.5,-10,-9]){cyl(b,1,.55,'#8a2b3c',x,.57,4.5+(x%2),P)}}
  if(s.kind==='kiosk'){
   box(b,14,6,7,'#fbe6d2',0,3,-2.5,0,P);box(l,14.6,.8,7.6,s.c,0,6.4,-2.5,0,P);
   for(let i=0;i<13;i++)box(b,1.05,.22,3,i%2?'#ffffff':s.c,-6.3+i*1.05,5.4,2.2,0,P,.38);
   box(gl,10,2.4,.1,'#ffdca0',0,3.2,1.06,0,P);box(l,10.6,.4,1.2,'#c98a4a',0,1.85,1.5,0,P);box(b,10.6,1.7,.6,s.c,0,.95,1.4,0,P);
   for(const x of[-3,0,3]){cyl(l,1,.3,'#d9d9e0',x,2.2,1.6,P);ball(b,.8,.5,.8,'#e9a23c',x,2.4,1.6,P)}
   for(const x of[-9,9]){const q=P.clone();for(const k of[-.55,.55])cyl(b,.9,.3,'#17171f',x+k*1.6,.75,4,q,G.wheel,Math.PI/2);box(l,2.2,.5,.8,s.c,x,1.1,4,0,q);box(l,1.3,1.3,1.1,s.c2,x-.55,1.95,4,0,q);box(b,.15,1.4,.15,'#333333',x+.9,1.7,4,0,q)}}
  if(s.kind==='show'){
   box(b,20,8.4,9,s.c2,0,4.2,-3.4,0,P);box(l,21,1.3,9.8,s.c,0,8.9,-3.4,0,P);box(gl,21.1,.2,9.9,'#ffffff',0,8.18,-3.4,0,P);
   box(gl,16,5.6,.1,'#ffe3b4',0,3,1.12,0,P);for(let x=-8;x<=8;x+=3.2)box(l,.16,5.6,.14,'#23233a',x,3,1.2,0,P);box(l,16.2,.18,.16,'#23233a',0,5.85,1.2,0,P);
   const slab=['#f3ede1','#c9bba9','#8f9098','#e6d3b6','#4c4a54','#efe9e0'];
   for(let i=0;i<5;i++){box(l,1.9,3.8,.18,slab[i],-6+i*3,2,1.3,0,P)}
   slab.forEach((c,i)=>{const x=(i<3?-1:1)*(11.3+(i%3)*.9);box(l,1.7,3.6,.2,c,x,1.95,3.4-(i%3)*1.5,(i<3?.55:-.55),P)});
   for(const x of[-9,9])cyl(b,1.6,1.4,'#8a5a3b',x,.9,3.6,P),ball(b,2,2,2,'#3f8f58',x,2.4,3.6,P)}
  if(s.kind==='tower'){
   cyl(l,8,10,s.c,0,5,-3,P,new THREE.CylinderGeometry(.4,.5,1,8));for(const y of[2.2,4.8,7.4])cyl(gl,9-y*.14,.24,s.c2,0,y,-3,P,G.cyl);
   cyl(l,9.4,.6,'#20183f',0,10.3,-3,P);b.add(G.half,'#241c4a',0,10.5,-3,0,0,0,7,5,7,P);cyl(l,.3,6,'#cccccc',0,15.5,-3,P,G.cyl6);
   for(const x of[-9,9]){box(l,5,3.4,.3,'#15152a',x,3.4,0,0,P);box(gl,4.5,2.9,.1,x<0?'#46e0d0':'#b98cff',x,3.4,.22,0,P);box(l,.3,1.8,.3,'#444455',x,.9,0,0,P)}
   box(gl,2.6,3.6,.1,'#46e0d0',0,1.9,1.02,0,P);
   const g=new Bake();g.add(G.ball,s.c2,0,0,0,0,0,0,1.8,1.8,1.8);g.add(G.ring,s.c2,0,0,0,1.2,0,0,5,5,5);const m=g.mesh(glow);m.position.set(0,19.6,-3).applyMatrix4(P);scene.add(m);anim.spin.push(m)}
  if(s.kind==='arch'){
   for(const x of[-7.5,7.5]){box(l,2.2,11,2.2,s.c,x,5.5,0,0,P);box(gl,.25,11,.25,'#ffd9a0',x,5.5,1.2,0,P)}
   box(l,17.6,2,2.4,s.c,0,12,0,0,P);
   for(let k=0;k<=20;k++){const t=Math.PI*k/20;ball(gl,.45,.45,.45,k%2?'#ffffff':'#ffd36a',Math.cos(t)*8.2,13+Math.sin(t)*3.4,0,P)}
   box(b,13,.5,6,'#8a2b3c',0,.4,2.5,0,P);
   for(const x of[-10.5,10.5]){box(b,3.4,1,2.2,'#8a2b3c',x,.8,2,0,P);box(b,3.4,1.4,.6,'#a3364a',x,1.6,1,0,P);cyl(l,1,1.2,'#c8992f',x*.72,.9,3.6,P)}}
 }}

 const future=museum(scene,at(gap(1),93));

 const add=(m,shadow=true)=>{m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m};
 add(b.mesh(lit));add(l.mesh(gloss));add(gl.mesh(glow),false);
 add(sb.mesh(shine(new THREE.MeshLambertMaterial({vertexColors:true}))));add(sl.mesh(shine(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.2}))));
 const facades=tw.map((t,i)=>{const map=windows(i===0);const m=t.mesh(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.45,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:1}));add(m,false);return m.material});
 return{anim,facades:[...facades,future],water,shot:photo?backdrop(scene,photo):null};
}

export function animate(w,T,dt){
 const{anim}=w;
 for(const c of anim.cars){c.a+=c.s*dt;c.m.position.set(Math.cos(c.a)*c.r,0,Math.sin(c.a)*c.r);c.m.rotation.y=Math.atan2(-Math.sin(c.a)*c.s,Math.cos(c.a)*c.s)}
 for(const p of anim.people){p.a+=p.s*dt*1.6;p.m.position.set(Math.cos(p.a)*p.r,Math.abs(Math.sin(T*5+p.k))*.07,Math.sin(p.a)*p.r);p.m.rotation.set(0,Math.atan2(-Math.sin(p.a)*p.s,Math.cos(p.a)*p.s),Math.sin(T*5+p.k)*.035)}
 for(const c of anim.camels){const a=c.a+Math.sin(T*.09+c.k)*c.w,dir=Math.cos(T*.09+c.k)>0?1:-1,x=Math.cos(a)*c.r,z=Math.sin(a)*c.r;
  c.m.position.set(x,0,z);c.m.rotation.y=Math.atan2(-Math.sin(a)*dir,Math.cos(a)*dir);const sw=Math.sin(T*2.6+c.k)*.3*Math.min(1,Math.abs(Math.cos(T*.09+c.k))*3);
  c.m.userData.legs.forEach((l,i)=>l.rotation.x=(i===0||i===3?sw:-sw))}
 anim.train.forEach((t,i)=>{const a=T*.11-i*.078;t.position.set(Math.cos(a)*101,10.6,Math.sin(a)*101);t.rotation.y=-a});
 anim.jets.forEach((j,i)=>{j.scale.y=1.2+Math.max(0,Math.sin(T*1.7+i*.52))*5+Math.max(0,Math.sin(T*.8-i*.17))*3});
 anim.spin.forEach((m,i)=>{if(i===0)m.rotation.z+=dt*.06;else m.rotation.y+=dt*.9});
}
