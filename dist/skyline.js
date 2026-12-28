// Original procedural skyline. One shared renderer moves between Today and Zen.
import * as T from './vendor/three.module.min.js';

export function skyline(canvas,gl){
  const renderer=gl&&new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,2,.1,220);
  const shape=new T.BoxGeometry(), buildings=[], windows=[], details=[];
  const transform=new T.Object3D();
  let seed=15149;
  function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{aspect:{value:1},night:{value:0},timer:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 v;uniform float aspect,night,timer;
      float hash(vec2 p){return fract(sin(dot(p,vec2(42.12,17.9)))*4389.01);}
      void main(){
        vec2 q=(v-vec2(.743,.67))*vec2(aspect,1.);
        float d=length(q);
        vec3 top=mix(vec3(.095,.15,.37),vec3(.02,.04,.15),night);
        vec3 horizon=mix(vec3(1.,.32,.29),vec3(.34,.18,.44),night);
        vec3 col=mix(horizon,top,smoothstep(.31,1.09,v.y));
        col+=mix(vec3(.55,.31,.08),vec3(.12,.15,.24),night)*exp(-d*3.);
        float r=mix(.176,.102,night);
        float stripes=step(.13,fract(v.y*37.)) + step(.66,v.y);
        col=mix(col,mix(vec3(1.,.875,.56),vec3(.95,.94,1.),night),
          (1.-smoothstep(r-.003,r,d))*min(1.,stripes+night));
        vec2 grid=vec2(v.x*aspect,v.y)*90.;
        col+=step(.987,hash(floor(grid)))*(1.-smoothstep(.03,.16,length(fract(grid)-.5)))*(.18+night*.7)*smoothstep(.44,.9,v.y);
        col+=.024*(hash(floor(gl_FragCoord.xy))-.5);
        col*=.86+.14*smoothstep(.15,.55,v.x);
        gl_FragColor=vec4(col,1.);
      }`
  }));
  sky.renderOrder=-5;sky.frustumCulled=false;scene.add(sky);
  function box(list,x,y,z,w,h,d,color,angle=0){
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.set(0,0,angle);transform.updateMatrix();
    list.push({matrix:transform.matrix.clone(),color:new T.Color(color),threshold:rand()});
  }
  function tower(x,z,w,h,depth,layer,spire){
    const base=['#604569','#382d55','#202044','#10172f'][layer];
    box(buildings,x,h/2-4,z,w,h,depth,base);
    const front=z+depth/2, top=h-4;
    const side=x>9?-1:1;
    box(details,x+side*(w/2-.035),h/2-4,front+.025,.055,h,.06,layer<2?'#ef7976':'#bc475f');
    if(spire||rand()<.32){
      box(buildings,x,top+.31,z,w*.69,.62,depth*.7,base);
      box(buildings,x,top+.89,z,w*.42,.55,depth*.45,base);
      const antenna=spire?2.6:1;
      box(details,x,top+1.12+antenna/2,z,.06,antenna,.07,'#282047');
      box(details,x,top+1.14+antenna,z,.12,.12,.12,'#ff5662');
    }
    if(!layer)return;
    const cols=Math.max(2,Math.floor(w/.44));
    for(let i=0;i<cols;i++)for(let y=-1;y<top-.25;y+=.54){
      if(rand()<.36)continue;
      box(windows,x-w/2+(i+.5)*w/cols,y,front+.06,w/cols*.51,.17,.035,rand()<.76?'#ffc481':'#91d9ff');
    }
  }
  for(let layer=0;layer<4;layer++){
    const z=[-28,-16,-6,3][layer];
    for(let x=-62;x<62;){
      const w=1.15+rand()*2.8;
      const h=[11,9,6.2,3.4][layer]+rand()*[6.5,5.5,5.4,3.6][layer];
      tower(x,z-rand()*2,w,h,1.1+rand()*1.1,layer,false);
      x+=w+.15+rand()*.75;
    }
  }
  tower(5,-4,2.35,14,2,2,true);
  tower(15.7,1,3.6,13.4,2.4,3,true);
  // A cable bridge spanning the foreground with paired pylons and moving traffic.
  box(buildings,0,.65,8,70,.46,.95,'#090f23');
  box(details,0,.93,8,70,.052,.96,'#ff775d');
  for(const x of [-8,12]){
    for(const z of [7.5,8.45])box(buildings,x,1.65,z,.29,7.7,.25,'#11162e');
    box(details,x,5.6,8,.12,.16,.12,'#ff4d51');
  }
  function cable(x){return 1.55+3.95*Math.pow(((x+8)%20+20)%20/10-1,2)}
  for(let i=-48;i<68;i++){
    const x=i*.5,y=cable(x),next=cable(x+.5);
    box(details,x+.25,(y+next)/2,8.49,Math.hypot(.5,next-y)+.015,.065,.065,'#131b30',Math.atan2(next-y,.5));
    box(details,x,(y+.9)/2,8.49,.026,y-.9,.026,'#161e38');
  }
  function batch(items,lit=false){
    const mesh=new T.InstancedMesh(shape,lit?new T.MeshLambertMaterial():new T.MeshBasicMaterial(),items.length);
    items.forEach((item,i)=>{mesh.setMatrixAt(i,item.matrix);mesh.setColorAt(i,item.color)});
    scene.add(mesh);return mesh;
  }
  batch(buildings,true);batch(details);
  const lights=batch(windows);
  scene.add(new T.AmbientLight(0xb6c7ff,1.5));
  const sun=new T.DirectionalLight(0xffab8a,2.1);sun.position.set(10,5,2);scene.add(sun);
  const traffic=[];
  for(let i=0;i<22;i++)box(traffic,0,1,8.58,.22,.08,.12,i%2?'#ff5147':'#fff0be');
  const cars=batch(traffic);
  // Project the same objects through the Three.js camera on WebGL-free devices.
  const ctx=gl?null:canvas.getContext('2d');
  const layers=gl?[]:[...buildings,...details,...windows].sort((a,b)=>a.matrix.elements[14]-b.matrix.elements[14]);
  const projection=new T.Matrix4(), p=new T.Vector3();
  function paint(){
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const w=canvas.width,h=canvas.height,night=sky.material.uniforms.night.value;
    const gradient=ctx.createLinearGradient(0,0,0,h*.74);
    gradient.addColorStop(0,night?'#070d2e':'#453571');
    gradient.addColorStop(.6,night?'#373563':'#f85c62');
    gradient.addColorStop(1,night?'#824a78':'#ffba78');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#fff9';for(let i=1;i<=95;i++)ctx.fillRect((i*.618034%1)*w,(i*i*.1473%1)*h*.45,1.5,1.5);
    ctx.fillStyle=ctx.shadowColor=night?'#ffffed':'#ffe7a1';ctx.shadowBlur=h*.13;
    ctx.beginPath();ctx.arc(w*.743,h*.33,h*(night?.1:.17),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    function project(item){
      const m=item.matrix.elements;
      p.set(m[12],m[13],m[14]).applyMatrix4(projection);
      if(Math.abs(p.x)>1.4||Math.abs(p.y)>3)return;
      const s=h*camera.projectionMatrix.elements[5]/(2*(23-m[14]));
      const left=w*(1+p.x)/2,top=h*(1-p.y)/2;
      const width=Math.max(1,Math.hypot(m[0],m[1])*s),height=Math.max(1,Math.hypot(m[4],m[5])*s);
      ctx.fillStyle=item.ink;
      if(m[1]){ctx.save();ctx.translate(left,top);ctx.rotate(-Math.atan2(m[1],m[0]));ctx.fillRect(-width/2,-height/2,width,height);ctx.restore()}
      else ctx.fillRect(left-width/2,top-height/2,width,height);
    }
    layers.forEach(project);traffic.forEach(project);
  }
  if(!gl)for(const item of [...layers,...traffic])item.ink=item.color.getStyle();
  let x=0,y=0,tx=0,ty=0,elapsed=0,previous=0,quality=1;
  function resize(w,h){
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    if(!gl){const ratio=Math.min(devicePixelRatio,1.4,Math.sqrt(1500000/(w*h)));canvas.width=w*ratio;canvas.height=h*ratio;return}
    renderer.setPixelRatio(Math.min(devicePixelRatio,quality*(w<600?1.2:1.55),Math.sqrt(1800000/(w*h))));
    renderer.setSize(w,h,false);sky.material.uniforms.aspect.value=w/h;
  }
  function light(progress,night){
    sky.material.uniforms.night.value=night;
    const dark=new T.Color('#353560');
    if(!gl){for(const item of windows)item.ink=item.threshold<.21+progress*.0068?item.color.getStyle():"#353560";return}
    windows.forEach((item,i)=>lights.setColorAt(i,item.threshold<.21+progress*.0068?item.color:dark));
    lights.instanceColor.needsUpdate=true;
  }
  function draw(now,still){
    const dt=Math.min(.08,(now-previous)/1000);previous=now;
    if(!still)elapsed+=dt;
    x=still?0:x+(tx-x)*.08;y=still?0:y+(ty-y)*.08;
    camera.position.set(x*1.3+Math.sin(elapsed*.16)*.28,6.25-y*.68,23);
    camera.lookAt(.18*x,5.1,0);
    traffic.forEach((item,i)=>{
      const sign=i%2?1:-1;
      item.matrix.setPosition(sign*((elapsed*(1.8+i%4*.28)+i*7.35)%50-25),1.05,8.58);
      cars.setMatrixAt(i,item.matrix);
    });
    cars.instanceMatrix.needsUpdate=true;
    if(gl)renderer.render(scene,camera);else paint();
  }
  return {fps:gl?30:15,resize,light,draw,point(a,b){tx=a;ty=b},dispose(){
    scene.children.forEach(o=>{if(o.isInstancedMesh)o.dispose();o.material?.dispose()});
    shape.dispose();sky.geometry.dispose();renderer?.dispose();
  }};
}
