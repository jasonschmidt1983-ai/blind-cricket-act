/** Approved Blind Cricket ACT ball explainer. Native Canvas, no dependencies.
 * Initial standing and mid-crouch poses are generated from the club's logo;
 * strike frames are extracted from the club-supplied animation.
 * Ball and internal parts are illustrations, not a manufacturer specification.
 */
export function mountBallExplainer(canvas, recording, update) {
 const c=canvas,ctx=c.getContext('2d'),batter=new Image();
 const sprite=document.createElement('canvas'),spriteCtx=sprite.getContext('2d');
 let p=0,frame=0,yaw=25*Math.PI/180,desired=false,playId=0,bounceX=0,bounceY=0,bounceScale=1,seamRoll=Math.PI/2,cameraView=0,ground=.89,deliveryTime=0;
 let disposed=false,playing=false,failed=false,status='',animating=false,lastPaint=-Infinity,soundStartedAt=null;
 const smallScreen=matchMedia('(max-width: 48rem), (pointer: coarse)');
 const available=Boolean(ctx&&spriteCtx);
 const initialYaw=yaw,openingYaw=9*Math.PI/180,initialRoll=Math.PI/2,motion=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
 function emit(){if(!disposed)update({open:desired,playing,failed,status,available});}
 function say(message){status=message;emit();}
 function loadBatter(){if(!batter.getAttribute('src'))batter.src='/images/ball/batter.webp';}
 const parts=[],add=(id,rest,offset,start,end,mesh)=>parts.push({id,rest:Object.freeze(rest),offset,start,end,mesh});
 const quad=(mesh,a,b,c,d,mat)=>mesh.push({v:[a,b,c,d],mat});
 function washer(n=24){
  const mesh=[],ro=.20,ri=.085,h=.035;
  const pt=(r,i,y)=>[r*Math.cos(i/n*TAU),y,r*Math.sin(i/n*TAU)];
  for(let i=0;i<n;i++){
   for(const y of [-h,h])quad(mesh,pt(ro,i,y),pt(ri,i,y),pt(ri,i+1,y),pt(ro,i+1,y),'metal');
   for(const r of [ri,ro])quad(mesh,pt(r,i,-h),pt(r,i,h),pt(r,i+1,h),pt(r,i+1,-h),'edge');
  }
  return mesh;
 }
 add('shell-left',[0,0,0],[-1.65,0,0],0,.68,[]);
 add('shell-right',[0,0,0],[1.65,0,0],0,.68,[]);
 const wm=washer(),lightWm=washer(12);
 add('washer-a',[-.32,.28,0],[-.27,.42,.1],.43,1,wm);
 add('washer-b',[.27,.20,-.16],[.28,.30,-.12],.43,1,wm);
 add('washer-c',[-.23,-.22,.23],[-.28,-.30,.12],.43,1,wm);
 add('washer-d',[.29,-.27,.03],[.22,-.34,.16],.43,1,wm);
 function pose(part,v){
  if(v===0)return part.rest.slice();
  const t=ease((v-part.start)/(part.end-part.start));
  return part.rest.map((x,i)=>x+part.offset[i]*t);
 }
 let cr=1,sr=0,cyaw=1,syaw=0;
 const ca=Math.cos(.29),sa=Math.sin(.29);
 function project(v){const [vx,vy,z]=v,x=vx*cr-vy*sr,y=vx*sr+vy*cr,h=x*cyaw-z*syaw,d=x*syaw+z*cyaw;return [h,y*ca-d*sa,y*sa+d*ca]}
 function polygon(points,colour){ctx.fillStyle=colour;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
 function smoothShell(cx,cy,r,axis,basis,side,twist,closed){
   // Keep settled frames at full detail, but cap the work per animated mobile frame.
   const size=Math.max(8,Math.min(animating&&smallScreen.matches?112:264,Math.ceil(r*2.5)+4)),half=(size-2)/2;
   if(sprite.width!==size||sprite.height!==size){sprite.width=size;sprite.height=size;}
   const img=spriteCtx.createImageData(size,size),data=img.data;
   const [ax,ay,az]=axis,[bx,by,bz]=basis,other=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx],inner=.90;
   for(let iy=0;iy<size;iy++)for(let ix=0;ix<size;ix++){
     const x=(ix+.5-size/2)/half,y=-(iy+.5-size/2)/half,rr=x*x+y*y;
     if(rr>=1)continue;
     const zOuter=Math.sqrt(1-rr);let z=-Infinity,material=0;
     const plane=ax*x+ay*y;
     if(closed||side*(plane+az*zOuter)>=-0.00001){z=zOuter;material=1;}
     if(!closed){
       if(side*(plane-az*zOuter)>=-0.00001&&-zOuter>z){z=-zOuter;material=1;}
       if(rr<inner*inner){
         const zi=Math.sqrt(inner*inner-rr);
         if(side*(plane+az*zi)>=-0.00001&&zi>z){z=zi;material=2;}
         if(side*(plane-az*zi)>=-0.00001&&-zi>z){z=-zi;material=2;}
       }
       if(Math.abs(az)>.00001){
         const zr=-(ax*x+ay*y)/az,rad=rr+zr*zr;
         if(rad>=inner*inner&&rad<=1.00001&&zr>z){z=zr;material=3;}
       }
     }
     if(!material)continue;
     let nx=x,ny=y,nz=z;
     if(material===2){nx=-x/inner;ny=-y/inner;nz=-z/inner;}
     if(material===3){nx=-side*ax;ny=-side*ay;nz=-side*az;}
     const lighting=Math.max(0,nx*(-.32)+ny*.53+nz*.78),fill=Math.max(0,nx*.6+ny*.2+nz*.50);
     let tone=material===2?139+70*lighting+16*fill:material===3?157+68*lighting+12*fill:171+67*lighting+14*fill;
     if(material===1){
       const along=ax*x+ay*y+az*z,v=bx*x+by*y+bz*z,u=other[0]*x+other[1]*y+other[2]*z,a=Math.atan2(u,v)-twist;
       const smudge=Math.pow(Math.max(0,Math.cos(a-.75-1.4*along)),22)*(1-Math.abs(along)),fine=Math.sin(x*211+y*107+z*197)*Math.sin(x*113-y*211+z*63)*1.4;
       tone-=smudge*9+fine; tone-=28*Math.exp(-Math.pow(along/.018,2));
     }
     const i=(iy*size+ix)*4;data[i]=tone;data[i+1]=tone+2;data[i+2]=tone+3;data[i+3]=Math.min(255,Math.max(0,(1-Math.sqrt(rr))*half*255));
   }
   spriteCtx.putImageData(img,0,0);const diameter=r*size/half;ctx.drawImage(sprite,cx-diameter/2,cy-diameter/2,diameter,diameter);
 }
 function batterPose(t){
   // Two prepared poses lead into the actual supplied swing. All frames share the same ground anchor.
   if(t<.96)return 10;
   if(t<1.30)return 11;
   return Math.max(0,Math.min(9,Math.round((t-1.84)/.06)));
 }
 function paint(){
  if(!ctx||!spriteCtx)return;
  const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  cr=Math.cos(seamRoll);sr=Math.sin(seamRoll);cyaw=Math.cos(yaw);syaw=Math.sin(yaw);
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const scale=Math.min(w/2.45,h/2.55)*bounceScale,cx=w/2+bounceX*w,cy=h/2+bounceY*h,faces=[];
  if(cameraView>.001&&batter.complete&&batter.naturalWidth){
    const index=batterPose(deliveryTime),bh=h*.43,bw=bh*190/143,bx=w*.5-bw*.5,by=h*.50-bh;
    ctx.globalAlpha=cameraView;
    polygon(Array.from({length:32},(_,i)=>[w*.5+Math.cos(i/32*TAU)*h*.075,h*.405+Math.sin(i/32*TAU)*h*.011]),'rgba(30,25,15,.20)');
    const renderPose=(i,alpha=1)=>{ctx.globalAlpha=cameraView*alpha;ctx.drawImage(batter,(i%5)*190,Math.floor(i/5)*143,190,143,bx,by,bw,bh);};
    if(deliveryTime>=.83&&deliveryTime<.96){const f=ease((deliveryTime-.83)/.13);renderPose(10,1-f);renderPose(11,f);}
    else if(deliveryTime>=1.17&&deliveryTime<1.30){const f=ease((deliveryTime-1.17)/.13);renderPose(11,1-f);renderPose(0,f);}
    else renderPose(index);
    ctx.globalAlpha=1;
  }
  const onGround=clamp(1-Math.max(0,ground-(cy+scale)/h)*3);
  for(let k=0;k<5;k++){
    const rx=scale*(.67+.09*k),ry=rx*.15,cyShadow=h*ground;
    polygon(Array.from({length:28},(_,i)=>[cx+Math.cos(i/28*TAU)*rx,cyShadow+Math.sin(i/28*TAU)*ry]),'rgba(42,34,21,'+(.027+onGround*.032)+')');
  }
  const axis=project([1,0,0]),basis=project([0,1,0]);
  // When the intact ball has turned into its opening pose, match the shell
  // axis exactly, so changing from a sphere to halves causes no visible swivel.
  if(cameraView<.001&&Math.abs(seamRoll)<.001&&Math.abs(yaw-openingYaw)<.001){
    axis[0]=Math.cos(openingYaw);axis[1]=0;axis[2]=Math.sin(openingYaw);
    basis[0]=0;basis[1]=1;basis[2]=0;
  }
  if(p<.001){smoothShell(cx,cy,scale,axis,basis,1,yaw,true);return;}
  for(const part of parts){
   if(part.id.startsWith('shell-'))continue;
   const t=pose(part,p);
   for(const face of (animating&&smallScreen.matches?lightWm:part.mesh)){
    const points=face.v.map(v=>project(v.map((x,i)=>x+t[i])));
    const u=points[1].map((x,i)=>x-points[0][i]),v=points[2].map((x,i)=>x-points[0][i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1,side=n[2]>=0?1:-1,light=Math.max(0,side*(.28*n[0]+.43*n[1]+.85*n[2])/len);
    faces.push({points,z:points.reduce((s,v)=>s+v[2],0)/points.length,mat:face.mat,light});
   }
  }
  faces.sort((a,b)=>a.z-b.z);
  for(const f of faces){
   const base={metal:96,edge:69}[f.mat],span={metal:153,edge:155}[f.mat],r=Math.round(base+span*f.light),g=Math.min(255,r+2),b=Math.min(255,r+5);
   ctx.fillStyle='rgb('+r+','+g+','+b+')';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.65;
   ctx.beginPath();f.points.forEach((v,i)=>{const x=cx+v[0]*scale,y=cy-v[1]*scale;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fill();ctx.stroke();
  }
  // Both halves share the same fixed, nearly edge-on axis. Only their x
  // position changes as they unscrew; neither shell is independently swivelled.
  // Size is unchanged and separation adapts to the available canvas width.
  const shellAxis=[Math.cos(openingYaw),0,Math.sin(openingYaw)],shellBasis=[0,1,0];
  const gap=Math.max(0,Math.min(1.14,(w/2-4)/scale-1))*ease(p/.68);
  for(const side of [-1,1]){
    const twist=side*3*Math.PI*ease(p/.68);
    smoothShell(cx+side*gap*scale,cy,scale,shellAxis,shellBasis,side,twist,false);
  }
 }
 function draw(v,rotation=initialYaw,x=0,y=0,scale=1,roll=initialRoll*(1-ease(v/.35)),view=0,floor=.89,delivery=0){
  p=clamp(v);yaw=rotation;bounceX=x;bounceY=y;bounceScale=scale;seamRoll=roll;cameraView=clamp(view);ground=floor;deliveryTime=delivery;paint();
 }
 function stopMotion(){if(frame)cancelAnimationFrame(frame);frame=0;animating=false;}
 function stopSound(){playId++;recording.pause();recording.currentTime=0;playing=false;emit();}
 function onAudioEnd(){playing=false;emit();}
 function onAudioPause(){playing=false;emit();}
 function onAudioPlay(){soundStartedAt=performance.now();playing=true;failed=false;emit();}
 function playSound(){
   const id=++playId;recording.pause();recording.currentTime=0;failed=false;soundStartedAt=null;
   // Set pending state synchronously so a rapid second press can cancel playback.
   playing=true;emit();
   const onFailure=()=>{if(id!==playId||disposed)return;playing=false;failed=true;say('Sound could not be played. Try Hear the ball again.');};
   try{Promise.resolve(recording.play()).catch(onFailure);}catch{onFailure();}
 }
 recording.addEventListener('ended',onAudioEnd);
 recording.addEventListener('pause',onAudioPause);
 recording.addEventListener('playing',onAudioPlay);
 const durationSeconds=3.239;
 function bounceHeight(t,a,b,amplitude){if(t<a||t>b)return 0;const u=(t-a)/(b-a);return amplitude*4*u*(1-u);}
 function rollPose(t){
   const close=ease(t/.32),camera=ease((t-.25)/.27),reset=ease((t-2.84)/.399),view=camera*(1-reset);
   const depth=t<2.02?clamp((t-.45)/1.57):1-.97*ease((t-2.02)/.65);
   let floor=mix(.89,.91-.515*depth,view);
   const fieldSize=.19/(1+5.1*depth),size=mix(1,fieldSize,view);
   const arc=bounceHeight(t,.42,.53,.025)+bounceHeight(t,.53,1.50,.155)+bounceHeight(t,1.50,2.02,.056)+bounceHeight(t,2.02,2.84,.085);
   const radius=Math.min(c.clientWidth/2.45,c.clientHeight/2.55)/c.clientHeight;
   let y=mix(0,floor-.5-radius*size-arc,view),x=(t<=2.02?-.01-.008*depth:-.018-.045*ease((t-2.02)/.82))*view;
   // Mid-blade contact in the original strike frame (not the gloves).
   // Coordinates are calibrated to frame 17 of the supplied video and scale with the canvas.
   const contact=ease((t-1.58)/.44)*(1-ease((t-2.02)/.24));
   const bladeX=((405-205)/510-.5)*(c.clientHeight*.43*190/143)/c.clientWidth;
   const bladeY=.50-.43+298/383*.43-.5;
   const oldY=y; x=mix(x,bladeX,contact);y=mix(y,bladeY,contact);floor+=y-oldY;
   return {close,x,y,size,view,floor,rotation:Math.PI*4*clamp((t-.32)/(durationSeconds-.32))};
 }
 function transition(open){
   stopMotion();desired=open;emit();
   if(open){loadBatter();stopSound();recording.preload='auto';say('The ball turns, then the two halves unscrew in opposite directions.');}
   else{say('The ball closes and bowls down the pitch. The standing batter crouches to strike it back to you.');playSound();}
   if(motion.matches){draw(open?1:0,open?openingYaw:initialYaw);say(open?'Ball open. Four loose metal washers are illustrated.':'Ball closed. Playing the recording of a ball being bowled and hit.');return;}
   const start=p,fromYaw=yaw,fromX=bounceX,fromY=bounceY,fromSize=bounceScale,fromRoll=seamRoll,fromView=cameraView,fromFloor=ground,t0=performance.now();
   let hitAnnounced=false,deliveryStart=null;
   animating=true;lastPaint=-Infinity;
   function step(now){
     if(disposed)return;
     const elapsed=Math.max(0,(now-t0)/1000),f=clamp(elapsed/1.75);
     // Target 30 fps on touch devices rather than chasing 60 fps and dropping frames.
     if(smallScreen.matches&&now-lastPaint<30){frame=requestAnimationFrame(step);return;}
     lastPaint=now;
     if(open){
       // Turn the intact ball from its horizontal seam before separating. Keeping
       // the split axis horizontal during the unscrew prevents a diagonal/vertical jump.
       const k=ease(f),split=ease((f-.22)/.78),turn=ease(f/.22);
       draw(mix(start,1,split),mix(fromYaw,openingYaw,turn),mix(fromX,0,k),mix(fromY,0,k),mix(fromSize,1,k),mix(fromRoll,0,turn),mix(fromView,0,k),mix(fromFloor,.89,k));
       if(f<1){frame=requestAnimationFrame(step);return;}
     }else{
       // Start with the actual playback event when possible, but never switch between
       // the media clock and the animation clock. Buffering used to rewind the scene.
       if(deliveryStart===null){
         if(soundStartedAt!==null)deliveryStart=Math.max(t0,soundStartedAt);
         else if(failed||!playing||elapsed>=.45)deliveryStart=now;
         else {frame=requestAnimationFrame(step);return;}
       }
       const t=Math.min(durationSeconds,Math.max(0,(now-deliveryStart)/1000)),b=rollPose(t);
       if(t>=2.02&&!hitAnnounced){hitAnnounced=true;if(!failed)say('The bat strikes the ball back towards you.');}
       draw(start*(1-b.close),mix(openingYaw,initialYaw,ease((t-.32)/.15))+b.rotation,b.x,b.y,b.size,mix(fromRoll,initialRoll,ease((t-.32)/.15)),b.view,b.floor,t);
       if(t<durationSeconds){frame=requestAnimationFrame(step);return;}
     }
     frame=0;animating=false;draw(open?1:0,open?openingYaw:initialYaw);if(open)say('Ball open. Four loose metal washers are illustrated.');else if(!failed)say(recording.paused?'Ball closed.':'Ball closed. Recording playing.');
   }
   frame=requestAnimationFrame(step);
 }
 const toggle=()=>{if(!available){toggleAudio();return;}transition(!desired);};
 function toggleAudio(){if(playing||!recording.paused){stopSound();say('Recording stopped.');}else{say('Playing the recording of a ball being bowled and hit.');playSound();}}
 function visibility(){if(document.hidden){stopMotion();stopSound();draw(desired?1:0,desired?openingYaw:initialYaw);}}
 function motionChange(){if(motion.matches&&frame){stopMotion();draw(desired?1:0,desired?openingYaw:initialYaw);say(desired?'Ball open. Four loose metal washers are illustrated.':'Ball closed.');}}
 document.addEventListener('visibilitychange',visibility);
 motion.addEventListener('change',motionChange);
 const observer=new ResizeObserver(paint);observer.observe(c);
 batter.addEventListener('load',paint);
 if(available)draw(0);
 emit();
 return {toggle,toggleAudio,dispose(){
   disposed=true;stopMotion();stopSound();observer.disconnect();
   document.removeEventListener('visibilitychange',visibility);
   motion.removeEventListener('change',motionChange);
   batter.removeEventListener('load',paint);
   recording.removeEventListener('ended',onAudioEnd);
   recording.removeEventListener('pause',onAudioPause);
   recording.removeEventListener('playing',onAudioPlay);
 }};
}
