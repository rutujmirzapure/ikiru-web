// Three.js scene projected to ink polygons, including in browsers without WebGL.
import {Group,PerspectiveCamera,Vector3,Matrix4} from './vendor/three.module.min.js';
export function katana(canvas){
 const ctx=canvas.getContext('2d'),camera=new PerspectiveCamera(38,1,.1,100);
 const sword=new Group(),faces=[],projection=new Matrix4(),light=new Vector3(-.5,.65,.6).normalize();
 camera.position.z=16;camera.updateMatrixWorld();
 function face(points,tone,shine=0,edge=false){
   const v=points.map(a=>new Vector3(...a));
   const normal=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();
   faces.push({v,screen:v.map(()=>new Vector3()),normal,tone,shine,edge,z:0});
 }
 const tau=Math.PI*2;
 function ring(y,r,d,n=20,angle=0){
   return Array.from({length:n},(_,i)=>[r*Math.cos(tau*i/n+angle),y,d*Math.sin(tau*i/n+angle)]);
 }
 function connect(a,b,tone,shine=0,edge=false){
   a.forEach((v,i)=>{const j=(i+1)%a.length;face([v,a[j],b[j],b[i]],Array.isArray(tone)?tone[i%tone.length]:tone,shine,edge)});
 }
 function band(y,h,r,d,c,shine=0,n=24){
   const a=ring(y,r,d,n),b=ring(y+h,r,d,n);connect(a,b,c,shine);
   face(a,c,shine);face(b,c,shine);
 }
 // Ridge, satin steel, tempered edge and curved point.
 function blade(t){
   const x=.58*t*t, y=1.28-7.68*t;
   const w=.213*(1-.24*t)*Math.sqrt(Math.max(.00001,1-Math.pow(t,32)));
   const wave=.014*Math.sin(80*t)*Math.sin(t*19);
   return [[-1,0],[-.75,.034],[-.58,.063],[.62+wave*4,.03],[1,0],[.62+wave*4,-.03],[-.58,-.063],[-.75,-.034]].map(([u,z])=>[x+(u+1)*w-.2,y,z*w*5]);
 }
 for(let i=0;i<72;i++)connect(blade(i/72),blade((i+1)/72),[245,10,93,242,242,93,10,245],76);
 band(1.16,.44,.245,.112,133,115,8);
 band(1.55,.09,.35,.24,211,40);
 // Lacquered iron tsuba with raised rim and silver pins.
 band(1.64,.15,.701,.60,16,45,40);
 for(const h of [1.62,1.78])band(h,.038,.716,.612,150,95,40);
 band(1.813,.052,.61,.51,10,12,40);
 for(let i=0;i<12;i++){
   const a=tau*i/12;
   face(ring(1.872,.044,.044,6).map(([x,y,z])=>[x+.48*Math.cos(a),y,z+.4*Math.sin(a)]),225);
 }
 band(1.87,.15,.315,.237,119,130);
 for(let i=0;i<40;i++)connect(ring(2.02+i*.074,.225,.164,16),ring(2.02+(i+1)*.074,.225,.164,16),195,24);
 // Crossing silk cords leave diamonds of white rayskin visible between wraps.
 for(let i=0;i<11;i++){
   for(const sign of [-1,1]){
     const arc=(j,offset)=>{const a=j*tau/20;return [.258*Math.cos(a),2.04+i*.26+offset+sign*.154*Math.cos(a),.204*Math.sin(a)]};
     for(let j=0;j<20;j++){
       for(const [lo,hi,c] of [[0,.105,9],[.105,.124,74],[.124,.158,12]])
         face([arc(j,lo),arc(j+1,lo),arc(j+1,hi),arc(j,hi)],c,16);
     }
   }
 }
 for(const y of [1.99,4.89]){band(y,.14,.278,.224,20,45);band(y+.12,.035,.28,.23,201,58)}
 band(5.04,.07,.236,.20,32,108);
 const normal=new Vector3();
 function render(t){
   const w=innerWidth,h=innerHeight,dpr=Math.min(2,devicePixelRatio,Math.sqrt(3200000/(w*h)));
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const mobile=w<=760||w/h<=.8,step=t<1?0:1,u=t-step,e=u*u*(3-2*u);
   const mix=(a,b,c)=>step?b+(c-b)*e:a+(b-a)*e;
   const x=w*(mobile?mix(.65,.49,.5):mix(.811,.246,.79)),y=h*(mobile?mix(.297,.275,.27):mix(.63,.53,.53));
   if(t>.45){
     ctx.save();ctx.translate(x,y);ctx.rotate(t*.78);
     ctx.globalAlpha=Math.min(1,(t-.45)*2)*.48;
     const r=Math.min(w*(mobile?.34:.19),h*.32);
     for(let j=0;j<62;j++){
       ctx.beginPath();ctx.strokeStyle=j%3?'#555':'#999';ctx.lineWidth=.4+(j%4)*.4;
       ctx.arc(0,0,r*(.84+.0028*j),.7+Math.sin(j*97)*.29,6.3+Math.cos(j*23)*.4);ctx.stroke();
     }
     ctx.restore();
   }
   camera.aspect=w/h;camera.updateProjectionMatrix();
   sword.rotation.set(mix(-.29,.28,-.37),mix(.18,2.83,5.92),mobile?mix(-.9,-1.92,-4.12):mix(-.86,-2.65,-3.58),'ZXY');
   sword.scale.setScalar(mobile?Math.min(.84*w/h,.67):Math.min(mix(1.07,.78,.77),.94*w/h));
   sword.updateMatrixWorld();
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(sword.matrixWorld);
   for(const f of faces){
     f.z=0;
     f.v.forEach((v,i)=>{const p=f.screen[i].copy(v).applyMatrix4(projection);f.z+=p.z;p.x=x+p.x*w*.5;p.y=y-p.y*h*.5});
     f.z/=f.v.length;
   }
   faces.sort((a,b)=>b.z-a.z);
   ctx.lineJoin='round';
   for(const f of faces){
     const reflect=Math.abs(normal.copy(f.normal).transformDirection(sword.matrixWorld).dot(light));
     const tone=Math.max(3,Math.min(255,Math.round(f.tone+f.shine*(reflect-.42))));
     ctx.fillStyle=ctx.strokeStyle='rgb('+tone+','+tone+','+tone+')';
     ctx.lineWidth=.72;ctx.beginPath();
     f.screen.forEach(p=>ctx.lineTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.stroke();
   }
 }
 return render;
}
