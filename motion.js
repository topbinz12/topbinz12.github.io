// A 3D soccer ball the reader dribbles down the page by scrolling, and the goal it ends in.
(()=>{const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
if(!matchMedia('(prefers-reduced-motion:no-preference)').matches)return;
root.classList.add('live');

// one-time moments: numbers count up, covers get dealt, the sheet lands on the fridge
const once=(el,at,fn)=>el&&new IntersectionObserver(([e],o)=>{if(e.isIntersecting){fn(el);o.disconnect()}},{threshold:at}).observe(el);
const go=e=>e.classList.add('go');once($('.reel'),.35,go);once($('.scene'),.45,go);once($('.pass'),.6,go);
let from=0;$$('.min b').forEach(b=>{const a=from,n=+b.textContent;from=n;b.ariaHidden='true';b.textContent=a;
 once(b,.5,()=>{const t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/900);b.textContent=Math.round(a+(n-a)*(1-(1-k)**4));k<1&&requestAnimationFrame(f)};requestAnimationFrame(f)})});

// ---- the ball: one sphere in a shader, drawn like a modern match ball with the player's own name on it
const cv=document.createElement('canvas');cv.className='ball';cv.ariaHidden='true';document.body.append(cv);
const gl=cv.getContext('webgl'),u={};
function init(){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform mat3 R;uniform float S;uniform sampler2D T;
// six curved panels, like a modern match ball: each seam is an S, each corner a three-blade swirl
void main(){vec2 p=(gl_FragCoord.xy/S*2.-1.)*1.5;float d=length(p),px=3./S;
float s=.42*exp(-pow(length(p-vec2(.1,-.26))*1.08,5.));vec4 c=vec4(0,0,0,s);
if(d<1.){vec3 n=vec3(p,sqrt(1.-d*d)),q=R*n,m=abs(q),g=sign(q);
float hand=g.x*g.y*g.z,best=9.,side=0.,far=0.;
// signed distance to the seam with each neighbour panel
for(int i=0;i<3;i++){vec3 a=i==0?m:i==1?m.yzx:m.zxy;float z=a.z/.577,k=hand*.17*sin(min(z,1.)*3.1416);
 float e=abs(a.x-a.y-k);if(a.x-a.y>k&&a.x>a.z-.12||a.y-a.x>-k&&a.y>a.z-.12){if(max(a.x,a.y)>a.z-.02&&e<best){best=e;side=(a.x-a.y>k?1.:-1.)*hand;far=min(z,1.);}}}
float aa=px*1.3,w=.46*pow(far,1.35)*smoothstep(1.03,.7,far),on=step(0.,side);
vec3 white=vec3(.975,.975,.985),navy=vec3(.045,.07,.22),blue=vec3(.10,.22,.68),pink=vec3(.96,.45,.70);
vec3 col=white;float u=best;
float blade=on*smoothstep(aa,-aa,u-w*.60),edge=on*smoothstep(-aa,aa,u-w*.72)*smoothstep(aa,-aa,u-w);
col=mix(col,mix(blue,navy,smoothstep(.35,.95,far)),blade);col=mix(col,pink,edge*step(.03,w));
// the player's name and number, printed on two panels
if(m.x>.72){vec2 t=vec2(q.z*-g.x,q.y)/m.x;t=t/.92+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)col=mix(col,navy,texture2D(T,t).a);}
float seam=smoothstep(.0,.022+aa,best),puff=smoothstep(0.,.13,best);col*=mix(.62,1.,seam)*(.9+.1*puff);
vec3 L=normalize(vec3(-.45,.78,.55));float dif=max(dot(n,L),0.),sky=.5+.5*n.y;
col*=.50+.18*sky+.44*dif;col+=.16*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),18.)+.20*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),90.);
col+=vec3(.70,.78,1.)*pow(1.-n.z,3.5)*.22;
float a=smoothstep(1.,1.-px*1.6,d);c=vec4(col*a+c.rgb*(1.-a),a+c.a*(1.-a));}
gl_FragColor=c;}`));gl.linkProgram(p);gl.useProgram(p);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const t=document.createElement('canvas'),x=t.getContext('2d');t.width=t.height=256;x.textAlign='center';x.font='900 150px Display';x.fillText('26',128,192);x.font='800 44px Display';x.fillText('BINNS',128,70);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
u.R=gl.getUniformLocation(p,'R');u.S=gl.getUniformLocation(p,'S');gl.viewport(0,0,cv.width,cv.height)}
if(gl){cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{init();wake()})}else cv.style.background='radial-gradient(closest-side,#fff 65%,#0000 67%)';
const O0=[0.2004,-0.0991,-0.9747,-0.0980,0.9878,-0.1206,0.9748,0.1197,0.1883];let O=O0;
// roll without slipping: turn about the axis at right angles to the travel
function roll(dx,dy,o=O){const l=Math.hypot(dx,dy);if(l<.01||l>600)return;const a=l/r,x=dy/l,y=dx/l,c=Math.cos(a),s=Math.sin(a),t=1-c,
 q=[t*x*x+c,t*x*y,s*y,t*x*y,t*y*y+c,-s*x,-s*y,s*x,c];O=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)O.push(q[i*3]*o[j]+q[i*3+1]*o[3+j]+q[i*3+2]*o[6+j])}

// ---- the route: [scroll, x, y on the page], read from the layout
const pin=$('.pin'),board=$('.board'),run=$('.run'),trail=$('.trail'),dots=$$('.board li'),net=$('.net');
let r=54,W,H,max,P,sGo,cA,cB,len,way,land,spot;
const doc=e=>{const b=e.getBoundingClientRect();return{l:b.left,r:b.right,t:b.top+scrollY,b:b.bottom+scrollY,h:b.height,x:b.left+b.width/2,y:b.top+scrollY+b.height/2}};
function layout(){W=root.clientWidth;H=innerHeight;max=root.scrollHeight-H;r=W>1000?54:W>600?44:33;
 const k=Math.round(3*r*Math.min(2,devicePixelRatio||1)*1.25);if(cv.width!=k){cv.width=cv.height=k;gl&&gl.viewport(0,0,k,k)}cv.style.width=cv.style.height=3*r+'px';
 const big=W>800,out=W+2*r;P=[];const add=(s,x,y)=>P.push([P.length?Math.max(P.at(-1)[0]+24,s):0,x,y]);
 add(0,big?Math.max(W*.53,doc($('.say p')).r+r+14):W*.84,Math.min(doc($('.hero')).b,H)-r-22);add(H*.5,out,doc($('.plan')).t+30);
 // the game plan: the way over the board, one leg per stop
 const b=board.getBoundingClientRect(),p=doc(pin),c=dots.map(d=>{const q=d.querySelector('b').getBoundingClientRect();return[q.left+q.width/2-b.left,q.top+q.height/2-b.top]});len=run.getTotalLength();
 if(W>1000){const X=b.width/1280,Y=b.height/580,f=[0,...c.map(d=>{let q=0;while(q<1&&run.getPointAtLength(q*len).x*X<d[0]-2)q+=.004;return Math.min(1,q)})];
  way={f,at(i,e){const g=run.getPointAtLength((f[i]+(f[i+1]-f[i])*e)*len);return[g.x*X-(i?0:(b.left+2*r)*(1-e)**2),g.y*Y]}}}
 else{const g=[[-2*r-b.left,c[0][1]],...c];way={at:(i,e)=>[0,1].map(k=>g[i][k]+(g[i+1][k]-g[i][k])*e)}}
 const hold=Math.max(0,p.h-b.height),s0=p.t-(hold?parseFloat(getComputedStyle(board).top):0);
 sGo=hold?s0-H*.3:p.t-H*.5;const wait=(x,y)=>{land=[x,y];add(sGo-H*.2,out,y);add(sGo,x,y)};
 $$('[data-min]').forEach((s,i)=>{const t=doc(s).t,m=s.querySelector('.min'),w=doc(s.querySelector('.wide')),n=doc(m.firstChild),q=doc(m.lastChild);
  if(big){const x=n.l+86,y=q.b+26+r,e=w.t-r-8;const y0=t+Math.min(110,n.t-t);i?add(t-H*.72,out,t+10):wait(x,y0);add(t-H*.2,x,y0);add(Math.min(y-H*.5,t-H*.06),x,y);if(e>y+10)add(e-H*.58,x,e);
   if(s.id=='store')add(e-H*.3,-2*r,e+40);else{const z=w.t+Math.min(w.h*.45,260);add(z-H*.6,W*.5,z);add(z-H*.25,out,z+190)}
  }else{const y=n.y,x=W*.76;i?add(t-H*.72,out,t+10):wait(x,y);add(y-H*.62,x,y);add(y-H*.3,x,y);add(y-H*.12,out,y+10)}
  // the open shootout: the ball is on the spot for as long as the goal can be seen
  if(s.contains(cup.el)){const q=doc(cup.el),g=doc(cup.goal),y=q.b-r-16;cup.spot=[q.x,y];add(y+r-H*1.2,out,y);add(y+r-H,q.x,y);cA=P.at(-1)[0];add(g.t+g.h*.4,q.x,y);cB=P.at(-1)[0];add(cB+H*.15,out,y+40)}});
 const h=doc($('.how')),g=doc(net),R=doc($('.how .in')).r-r;add(h.t-H*.72,-2*r,h.t+10);
 if(big){add(h.t-H*.15,R,h.t+150);add(h.b-H*.6,R,h.b);add(h.b+420-H*.55,R-150,h.b+420)}else{add(h.t-H*.3,out,h.t+90);add(max-H*.42,-2*r,g.b-r)}
 spot=[g.x+g.h*.12,g.b-r*.55];add(max-H*.15,...spot);end.draw();cup.net.draw();if(!cup.kick)cup.stand(0)}
// smooth curve through the points; no overshoot, so it stays where it was put
function at(s){if(s<=P[0][0])return P[0].slice(1);let i=1;while(i<P.length-1&&s>P[i][0])i++;const a=P[i-1],b=P[i],h=b[0]-a[0],t=Math.min(1,(s-a[0])/h);
 const off=p=>p[1]<-r||p[1]>W+r;if(off(a)&&off(b))return(t<.5?a:b).slice(1);
 const sl=(j,k)=>{const p=P[j],q=P[j+1];return p&&q?(q[k]-p[k])/(q[0]-p[0]):0},tan=(j,k)=>{const m=sl(j-1,k),n=sl(j,k);return m*n<=0?0:2*m*n/(m+n)};
 return[1,2].map(k=>{const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*tan(i-1,k)+(3*t2-2*t3)*b[k]+(t3-t2)*h*tan(i,k)})}

// ---- the goal: a net that hangs off the frame and gives when the ball hits it
function Net(cv,nx,ny){const D=new Float32Array(nx*ny),V=new Float32Array(nx*ny),c=cv.getContext('2d'),o={calm:true};
 const knot=(i,j,w,h)=>{const a=i/(nx-1)*2-1,b=j/(ny-1),e=Math.min(1,(1-Math.abs(a))*3.4,b*3.4),z=(1-(1-e)**2)*.4+D[j*nx+i],k=1/(1+z);return[w/2+a*(w/2-6)*k,h*.42+(6+b*(h-12)-h*.42)*k]};
 o.draw=()=>{const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)return;if(cv.width!=(w*d|0)){cv.width=w*d;cv.height=h*d}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
  c.lineWidth=1.2;c.strokeStyle='#ffffff66';c.beginPath();for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)c[i?'lineTo':'moveTo'](...knot(i,j,w,h));for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)c[j?'lineTo':'moveTo'](...knot(i,j,w,h));c.stroke();
  c.lineWidth=8;c.lineCap=c.lineJoin='round';c.strokeStyle='#fff';c.beginPath();c.moveTo(6,h-5);c.lineTo(6,6);c.lineTo(w-6,6);c.lineTo(w-6,h-5);c.stroke()};
 o.step=()=>{let e=0;for(let n=0;n<2;n++){for(let j=1;j<ny;j++)for(let i=1;i<nx-1;i++){const k=j*nx+i,dn=j<ny-1?D[k+nx]:D[k];V[k]=(V[k]+.16*(D[k-1]+D[k+1]+D[k-nx]+dn-4*D[k])-.012*D[k])*.972}for(let k=0;k<D.length;k++){D[k]+=V[k];e+=Math.abs(V[k])}}if(e<.02){D.fill(0);V.fill(0);o.calm=true}o.draw()};
 o.hit=(a,b)=>{for(let j=1;j<ny;j++)for(let i=1;i<nx-1;i++){const q=Math.hypot(i/(nx-1)-a,(j/(ny-1)-b)*.55);V[j*nx+i]+=.2*Math.exp(-q*q*130)}o.calm=false};return o}
const end=Net(net,27,14);

// ---- the shootout in Stick Saves; `held` is true while the ball is on its spot
let held=false;
const cup=(()=>{const el=$('.shoot'),q=s=>el.querySelector(s),led=q('.led'),keep=q('.keep'),hud=q('.hud'),gnet=q('.gnet'),G={el,goal:gnet,net:Net(gnet,27,14),kick:null};let goals=0,shots=0;
const say=(s,word,head,text)=>{s?el.dataset.s=s:delete el.dataset.s;led.textContent=word;hud.innerHTML=`<b>${head}</b>${text}`};
// put the keeper's feet at x,y inside the goal, leaning by a; pose 0 ready, 1 dive, 2 beaten, 3 saved it
function pose(x,y,a,p){keep.dataset.p=p;keep.style.transform=`translate(${gnet.offsetLeft+x-keep.offsetWidth/2}px,${gnet.offsetTop+y-keep.offsetHeight*.94}px) rotate(${a}rad)`}
const stand=G.stand=p=>pose(gnet.clientWidth/2,gnet.clientHeight-2,0,p);
G.ask=()=>{stand(0);say('','SHOOT','Your turn',matchMedia('(pointer:coarse)').matches?'Tap the goal.':'Click the goal.')};
// u,v: where in the goal, 0 to 1; outside it the ball finds the frame
const take=(u,v)=>{if(G.kick||!held)return;const w=gnet.clientWidth,h=gnet.clientHeight,post=u<-.01||u>1.01||v<-.03;u=Math.min(post?1:.95,Math.max(post?0:.05,u));v=Math.min(.86,Math.max(post?0:.1,v));
 const side=u<.37?-1:u>.63?1:0,others=[-1,0,1].filter(q=>q!=side),read=Math.random()<.55,dive=read?side:others[Math.random()*2|0],save=read&&!post&&!(side&&v<.34);
 const kick=G.kick={t:0,h:hop,u,v,end:post?'post':save?'save':'goal'};hop=vh=0;shots++;if(kick.end=='goal')goals++;say('','','','');
 // the gloves go to the ball, or fall short of it, or go the other way
 const gx=dive==side?u*w:dive?w*(.5+dive*.36):w/2,gy=dive==side?v*h:h*.55,short=dive==side&&!save?.78:1,L=keep.offsetHeight*.86;
 if(!dive)pose(dive==side?gx:w/2,h-2,0,save?1:0);else{const X=w/2+(gx-w/2)*short,Y=h+(gy-h)*short,c=Math.max(.12,Math.min(1,(h-Y)/L));pose(X-dive*L*Math.sqrt(1-c*c),Math.max(h-2,Y+L*c),dive*Math.acos(c),1)}
 wake()};
// where the ball is during a shot: [x, y, size] on the screen
G.fly=(o,sx,sy,dt)=>{const g=gnet.getBoundingClientRect(),X=g.left+g.width*o.u,Y=g.top+g.height*o.v,k=Math.min(1,o.t/.46),m=1-k;o.t+=dt;sy-=o.h;
 if(k<1){const bend=(o.u-.5)*g.width*.45;return[m*m*sx+2*m*k*(sx+bend)+k*k*X,m*m*sy+2*m*k*(Y-g.height*.12)+k*k*Y,1-.56*k]}
 if(!o.hit){const c=(o.u-.5)*g.width;o.hit=1;o.x=o.y=0;o.vx=o.end=='goal'?c*.25:o.end=='post'?-Math.sign(c)*90-c*.3:c*.5;o.vy=o.end=='goal'?0:-260;if(o.end=='goal')G.net.hit(o.u,o.v);
  const n=goals+' of '+shots;if(o.end=='save')say('save','SAVED!',n+' in','Good save. Go again.');else if(o.end=='post')say('post','POST!',n+' in','Off the frame. Aim inside.');else say('goal','GOAL!',n+' in',shots>2&&goals==shots?'Perfect so far.':'What a hit.')}
 if(!o.face&&o.t>.8){o.face=1;if(o.end!='post')keep.dataset.p=o.end=='goal'?2:3;if(!/rotate\(0rad/.test(keep.style.transform))stand(keep.dataset.p)}
 const q=o.end=='goal'?0:Math.min(1,(o.t-.46)/1.1),z=.44+.3*q,floor=g.height*(1-o.v)-r*z+q*34;o.vy+=1700*dt;o.y+=o.vy*dt;o.x+=o.vx*dt;if(o.y>floor){o.y=floor;o.vy=Math.abs(o.vy)>110?-o.vy*.45:0;o.vx*=.7}
 return[X+o.x,Y+o.y,z]};
q('.aim').onclick=e=>{if(!e.detail)return take(.12+Math.random()*.76,.15+Math.random()*.6);const g=gnet.getBoundingClientRect();take((e.clientX-g.left)/g.width,(e.clientY-g.top)/g.height)};return G})();
// back to kick-off
function rewind(){leg=-1;ox=oy=0;dots.forEach(d=>d.classList.remove('on'));trail.style.strokeDashoffset=1}

// ---- every frame
let at90=[0,0],sm,px,py,last=0,live=false,hop=0,vh=0,spin=0,leg=-1,ox=0,oy=0,oz=0,vx,vy,vz=1,was=false,shot=null,ready=false;
function frame(now){const dt=Math.min(.034,(now-last)/1000||.016);last=now;const s=scrollY;
 if(Math.abs(s-sm)>H*2.5)sm=s-Math.sign(s-sm)*H*1.2;sm+=(s-sm)*(1-Math.exp(-dt*10));if(Math.abs(s-sm)<.3)sm=s;
 let x,y,z=1,lx,ly;const g=board.getBoundingClientRect();held=sm>=cA&&sm<=cB;
 if(leg<0&&s>=sGo)leg=hop=vh=0;if(leg>=6&&s<sGo-H*.3)rewind();
 // the board plays itself: legs 0 to 4 roll to a stop and light it, leg 5 is a touch up on minute 90, then a volley down to minute 13
 if(leg>=0&&leg<6){const i=leg|0,f=leg-i;
  if(i<5){const e=f*f*(3-2*f)*.8+f*.2;[x,y]=way.at(i,e);if(way.f)trail.style.strokeDashoffset=1-way.f[i]-(way.f[i+1]-way.f[i])*e}
  else{const[a,b]=at90,k=Math.max(0,(f-.34)/.66);x=a+(land[0]-g.left-a)*k;y=b+(land[1]-s-g.top-b)*k*k-(k?Math.sin(k*Math.PI)*H*.3:Math.sin(f/.34*Math.PI)*r*1.5)}
  lx=x;ly=y;x+=g.left;y+=g.top;leg+=dt/(i<5?.72:1.3);if(i<5)at90=[x-g.left,y-g.top];dots.forEach((d,n)=>d.classList.toggle('on',leg>n+.9));
  // the page settles on the board once, then never pulls the reader back
  if(leg>1.5)root.style.scrollSnapType='none';
  // the reader has scrolled on: finish the plan and catch up with them
  if(leg>=6||g.bottom<H*.3||g.top>H){if(leg<6&&vx!=null){const q=at(sm);ox=vx-q[0];oy=vy-q[1]+s}leg=6;trail.style.strokeDashoffset=0;dots.forEach(d=>d.classList.add('on'))}}
 else if(held&&cup.kick){const[a,b]=cup.spot;[x,y,z]=cup.fly(cup.kick,a,b-s,dt);if(cup.kick.t>2.1){cup.kick=null;x=a;y=b-s;z=1;px=null;O=O0;hop=H*.5;vh=0;cup.ask()}lx=x;ly=y+s}
 else{[x,ly]=at(leg<0?Math.min(sm,P[1][0]):sm);y=ly-s;lx=x}
 if(was&&!held&&cup.kick){ox=vx-x;oy=vy-y;oz=vz-1;cup.kick=null;cup.ask()}was=held;if(leg>=6){const k=Math.exp(-dt*7);oz=Math.abs(oz*k)<.01?0:oz*k;z+=oz;ox*=k;oy*=k;if(Math.abs(ox)+Math.abs(oy)<1)ox=oy=0;x+=ox;y+=oy}vx=x;vy=y;vz=z;
 const last1=Math.min(s,sm)>=max-H*.13;if(last1&&!shot)shot={t:0};if(!last1&&shot&&s<max-H*.2)shot=null;
 if(shot){const g=net.getBoundingClientRect(),X=g.left+g.width*.27,Y=g.top+g.height*.3,fy=g.bottom-r*.95,o=shot,a=spot[0],b=spot[1]-s;o.t+=dt;
  const k=Math.min(1,Math.max(0,(o.t-.25)/.42));
  if(k<1){const m=1-k;x=m*m*a+2*m*k*(a+g.width*.2)+k*k*X;y=m*m*b+2*m*k*(g.top+g.height*.12)+k*k*Y;z=1-.42*k}
  else{if(!o.hit){o.hit=1;o.y=0;o.v=0;o.x=0;end.hit(.27,.3)}o.v+=1500*dt;o.y+=o.v*dt;if(o.y>fy-Y){o.y=fy-Y;o.v=Math.abs(o.v)>90?-o.v*.42:0}o.x+=(g.width*.1-o.x)*Math.min(1,dt*2);x=X+o.x;y=Y+o.y;z=.58}
  lx=x;ly=y}
 if(hop>0||vh){vh-=2600*dt;hop+=vh*dt;if(hop<=0){hop=0;vh=vh<-140?-vh*.56:0}}
 if(px!=null)roll(lx-px,ly-py);px=lx;py=ly;
 if(spin){spin=sm>4?0:spin<.4?0:spin*Math.exp(-dt*2.6);if(spin)roll(spin,spin*.4,O0);else if(sm<=4)O=O0}
 cv.style.zIndex=held||leg>=0&&leg<6||shot||sm>cB&&sm<cB+H*.15?3:1;cv.style.transform=`translate3d(${x-1.5*r}px,${y-hop-1.5*r}px,0) scale(${z})`;
 if(gl&&y>-2*r&&y-hop<H+2*r){gl.uniformMatrix3fv(u.R,false,O);gl.uniform1f(u.S,cv.width);gl.drawArrays(gl.TRIANGLES,0,3)}
 if(!end.calm)end.step();if(!cup.net.calm)cup.net.step();
 live=s!=sm||hop>0||vh!=0||spin>0||leg>=0&&leg<6||ox!=0||oy!=0||oz!=0||!!cup.kick||!end.calm||!cup.net.calm||!!(shot&&(shot.t<3));if(live)requestAnimationFrame(frame)}
const wake=()=>{if(ready&&!live){live=true;last=performance.now();requestAnimationFrame(frame)}};
const fit=()=>{layout();px=null;ready=true;wake()};
Promise.all([document.fonts.load('900 9px Display'),document.fonts.ready]).then(()=>{if(gl)init();sm=scrollY;cup.ask();fit();if(scrollY<20){hop=H;spin=9*r;wake()}cv.classList.add('in');new ResizeObserver(fit).observe(document.body);addEventListener('resize',fit);addEventListener('scroll',wake,{passive:true})})})();
