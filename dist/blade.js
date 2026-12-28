// Three.js perspective projection with continuous ink paths for each polished surface.
import { Group, PerspectiveCamera, Vector3, Matrix4 } from './vendor/three.module.min.js';

export function katana(canvas) {
 const ctx=canvas.getContext('2d'),camera=new PerspectiveCamera(38,1,.1,100);
 const sword=new Group(),projection=new Matrix4(),v=new Vector3();
 const {sin,cos,PI,abs,min,max}=Math, tau=2*PI;
 camera.position.z=16; camera.updateMatrixWorld();
 let ox,oy,unit,roll,side;
 function P(x,y,z=0){
   v.set(x,y,z).applyMatrix4(projection);
   return [ox+v.x*innerWidth*.5,oy-v.y*innerHeight*.5];
 }
 function path(points,fill,stroke,width=.007,closed=true){
   ctx.beginPath();
   for(const p of points)ctx.lineTo(...p);
   if(closed)ctx.closePath();
   if(fill){ctx.fillStyle=fill;ctx.fill('evenodd')}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=max(.38,width*unit);ctx.stroke()}
 }
 const line=(pts,c,w)=>path(pts,null,c,w,false);
 const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 function grad(a,b,colors){
   const g=ctx.createLinearGradient(...a,...b);
   colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
 }
 const bright=['#303034','#eee','#747477','#202022','#888','#fff','#48484b'];
 const black=['#060606','#444','#161616','#080808','#292929','#080808'];
 function rim(y,r,d,k=0){
   return sample(64,t=>{
     const a=t*tau,s=1+k*cos(4*a);
     return P(r*cos(a)*s,y,d*sin(a)*s);
   });
 }
 // Each metal fitting has a rolled edge and an anisotropic reflection.
 function cuff(y,h,r,d,palette=bright){
   const arc=b=>sample(22,t=>P(r*sin(PI*(t-.5)-roll),b,d*cos(PI*(t-.5)-roll)));
   const a=arc(y),b=arc(y+h);
   path([...a,...b.slice().reverse()],grad(a[0],a.at(-1),palette),'#141414',.009);
   line(a,'#eeeeee',.009);line(b,'#999',.008);
 }
 function steel(){
   const point=(t,u,z=0)=>{
     const q=max(0,(t-.925)/.075), taper=1-q*q;
     const spine=-.195-.54*t*t;
     return P(spine+.39*(1-.23*t)*taper*u,1.38-7.93*t,z*side*taper);
   };
   const strip=(a,b,color,za,zb)=>{
     path([...sample(88,t=>point(t,a,za)),...sample(88,t=>point(1-t,b,zb))],color);
   };
   const a=point(0,.5),b=point(1,.5);
   const glint=.5+.28*sin(roll*1.7);
   const satin=ctx.createLinearGradient(...a,...b);
   for(const [at,c] of [[0,'#37383a'],[.09,'#88898a'],[glint-.12,'#353537'],[glint,'#efefef'],[glint+.06,'#969699'],[glint+.19,'#45464a'],[1,'#bdbdbd']])satin.addColorStop(at,c);
   strip(0,1,'#f9f9fa',0,0);
   strip(.036,.98,satin,.014,.004);
   strip(.055,.24,grad(a,b,['#777','#111','#494949','#0a0a0a','#999']),.014,.046);
   strip(.107,.174,'#070708',.023,.033);
   strip(.222,.247,'#fff',.045,.047);
   strip(.249,.274,'#1a1a1c',.046,.045);
   const wave=t=>.70+.043*sin(106*t)+.038*sin(51*t)+.023*cos(161*t);
   const hamon=sample(280,t=>point(t,wave(t),.018));
   path([...hamon,...sample(96,t=>point(1-t,1))],grad(a,b,['#eee','#acadb0','#fff','#888','#fff']));
   line(hamon,'#ffffffdf',.009);
   line(sample(96,t=>point(t,1)),'white',.018);
   line(sample(96,t=>point(t,0)),'#eee',.009);
   for(let i=0;i<12;i++){
     const u=.30+i*.031;
     line(sample(40,t=>point(t,u,.043-.04*(u-.27))),i%3?'#ffffff33':'#0004',.003);
   }
   line([point(.92,.035),point(.932,.98)],'#fff',.012);
   // Short diagonal file marks on the habaki.
   cuff(1.234,.374,.218,.093,bright);
   for(let j=0;j<8;j++)line([P(-.165,1.27+.034*j,.076*side),P(.157,1.315+.034*j,.076*side)],'#13131599',.007);
   cuff(1.56,.055,.267,.138,black);
   cuff(1.615,.04,.321,.19);
 }
 function guard(front){
   // Scalloped iron guard, with eight pierced silver-edged petals.
   const near=front?1.796:1.66, far=front?1.66:1.796;
   const contour=y=>rim(y,.68,.575,.09);
   const outer=contour(near),back=contour(far);
   const petal=(i,y,scale=1)=>sample(24,t=>{
     const u=i*PI/4,angle=u+scale*.203*sin(t*tau);
     const r=.425+scale*(.135+.045*cos(4*u))*cos(t*tau);
     return P(r*cos(angle),y,.84*r*sin(angle));
   });
   const holes=Array.from({length:8},(_,i)=>petal(i,near));
   const metal=grad(outer[0],outer[32],bright);
   path(back,'#101010','#eee',.014);
   for(let i=0;i<64;i++){
     path([back[i],back[i+1],outer[i+1],outer[i]],i%4?'#18181a':'#373739','#555',.004);
   }
   path(outer,grad(outer[0],outer[32],['#171717','#4b4b4b','#0e0e10','#333','#080808']),metal,.031);
   path(rim(near,.621,.525,.09),null,'#ddd',.009);
   holes.forEach((h,i)=>{
     path(h,'#030303',metal,.018);
     line(petal(i,near,1.18),'#9c9c9c',.006);
     const a=(i+.5)*PI/4;
     path(sample(10,t=>P(.548*cos(a)+.024*cos(t*tau),near,.46*sin(a)+.023*sin(t*tau))),metal);
   });
   path(rim(near,.295,.188),'#111',metal,.023);
 }
 function handle(){
   // Silk bands follow the elliptical grip. Alternating order interlaces the folds.
   const surface=(x,y,s=1)=>P(.22*s*x,y,.17*s*side*Math.sqrt(max(0,1-x*x)));
   const width=.232;
   const a=P(-width,2),b=P(width,2);
   path([a,b,P(width,5.03),P(-width,5.03)],grad(a,b,['#505050','#ddd','#fff','#777']),'#aaa');
   for(let i=0;i<11;i++){
     const y=2.134+i*.26;
     for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
       const q=surface(j*.15,y+k*.036);
       ctx.fillStyle='#454545';ctx.fillRect(...q,max(.6,unit*.013),max(.6,unit*.013));
     }
   }
   for(let i=-1;i<11;i++){
     for(const sign of (i%2?[-1,1]:[1,-1])){
       const cord=(t,o)=>{const x=sin((t-.5)*PI);
         return surface(x,2.264+i*.26+sign*x*.154+o*(.69+.31*abs(x)),1.065)};
       const along=o=>sample(14,t=>cord(t,o));
       path([...along(-.108),...along(.108).reverse()],grad(cord(0,0),cord(1,0),black),'#070708',.015);
       for(const [offset,c] of [[-.087,'#999'],[-.058,'#444'],[.015,'#333'],[.065,'#555']])line(along(offset),c,.005);
     }
   }
   cuff(1.80,.055,.311,.20);
   cuff(1.855,.184,.264,.192,black);
   cuff(1.91,.035,.265,.195);
   cuff(2.015,.038,.266,.194);
   cuff(4.91,.17,.255,.198,black);
   cuff(4.922,.035,.264,.211);
   cuff(5.066,.048,.237,.185);
 }
 return function draw(t){
   const w=innerWidth,h=innerHeight,dpr=min(2,devicePixelRatio,Math.sqrt(3200000/(w*h)));
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   ctx.lineJoin='round';ctx.lineCap='round';
   const mobile=w<=760||w/h<=.8,step=t<1?0:1,u=t-step,e=u*u*(3-2*u);
   const mix=(a,b,c)=>step?b+(c-b)*e:a+(b-a)*e;
   ox=w*(mobile?mix(.65,.49,.5):mix(.811,.251,.777));
   oy=h*(mobile?mix(.297,.282,.28):mix(.63,.53,.535));
   camera.aspect=w/h;camera.updateProjectionMatrix();
   const pitch=mix(-.26,.345,-.34);
   roll=mix(.15,-.37,.32);side=1;
   sword.rotation.set(pitch,roll,mobile?mix(-.9,-2.16,-4.12):mix(-.86,-2.62,-3.55),'ZXY');
   const scale=mobile?min(.86*w/h,.62):min(mix(1.05,.78,.765),.92*w/h);
   sword.scale.setScalar(scale);sword.updateMatrixWorld();
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(sword.matrixWorld);
   unit=h*scale/(32*Math.tan(19*PI/180));
   if(pitch>0){steel();guard(true);handle()}else{handle();guard(false);steel()}
 };
}
