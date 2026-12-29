// Revolved gold medal or trophy, or ribboned gift box.
export function prize(host,kind){
 const c=document.createElement('canvas');c.width=520;c.height=300;c.style.width='260px';
 c.addEventListener('webglcontextlost',()=>{if(c.isConnected)c.remove()});
 const gl=c.getContext('webgl',{alpha:true,antialias:true});
 if(!gl)return;
 const p=gl.createProgram();
 function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(p,s)}
 shader(gl.VERTEX_SHADER,'attribute vec3 pos,col;attribute float lid;varying vec3 paint;uniform float t;void main(){float open=smoothstep(1.,1.55,t);float a=6.28318*(1.-pow(1.-min(1.,t*.57),2.));float z=pos.x*sin(a)+pos.z*cos(a);float y=pos.y+.13*z+.18*exp(-3.*t)*abs(cos(9.*t))+open*lid;gl_Position=vec4((pos.x*cos(a)-pos.z*sin(a))*.56,y,-z*.48,1.-.17*z);paint=col*(.91+.19*z)+vec3(.38,.33,.26)*max(0.,1.-abs(pos.x+.3*pos.y-2.5*(t-2.1))*6.); }');
 shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 paint;void main(){gl_FragColor=vec4(paint,1.);}');
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;
 gl.useProgram(p);gl.enable(gl.DEPTH_TEST);
 const data=[],gold=[1,.72,.17],amber=[.94,.38,.04],teal=[.18,.83,.68];
 let lid=0;
 function quad(a,b,c,d,color){for(const v of [a,b,c,c,d,a])data.push(...v,...color,lid)}
 function box(x,y,z,w,h,d,color){
 const corner=n=>[x+(n&1?w:-w),y+(n&2?h:-h),z+(n&4?d:-d)];
 for(const f of [[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,1,5,4],[2,3,7,6]])quad(...f.map(corner),color)}
 if(kind==='gift'){
 box(0,-.38,0,.5,.34,.45,teal);box(0,-.38,0,.09,.35,.46,gold);
 lid=.47;
 box(0,.05,0,.56,.11,.5,amber);box(0,.05,0,.09,.12,.51,gold);
 for(const sign of [-1,1])box(sign*.16,.22,0,.13,.07,.09,gold);
 lid=.23;
 box(0,-.12,0,.12,.1,.02,gold)
 }
 else{
 const cup=kind==='cup',profile=cup?[[0,-.72],[.42,-.72],[.39,-.57],[.1,-.48],[.1,-.2],[.46,.03],[.59,.65],[.53,.65],[.35,.13],[0,0]]:[[0,-.09],[.59,-.09],[.67,-.05],[.67,.05],[.6,.1],[0,.1]];
 for(let j=1;j<profile.length;j++)for(let i=0;i<48;i++){
 const at=(n,k)=>{const [r,h]=profile[n],x=r*Math.cos(k*Math.PI/24),z=r*Math.sin(k*Math.PI/24);return cup?[x,h,z]:[x,z,h]};
 quad(at(j-1,i),at(j,i),at(j,i+1),at(j-1,i+1),gold.map(v=>v*(.85+.16*Math.cos(i*.26)+.06*(j%2))))}
 if(!cup){box(0,0,.12,.29,.064,.02,amber);box(0,0,.12,.064,.29,.02,amber)}
 else for(const sign of [-1,1]){box(sign*.73,.33,0,.045,.24,.04,gold);for(const y of [.1,.56])box(sign*.6,y,0,.16,.04,.04,gold)}
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 for(const [name,offset] of [['pos',0],['col',12],['lid',24]]){const loc=gl.getAttribLocation(p,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,name==="lid"?1:3,gl.FLOAT,false,28,offset)}
 host.append(c);const start=performance.now(),time=gl.getUniformLocation(p,'t');
 function draw(now){if(!c.isConnected){gl.getExtension('WEBGL_lose_context')?.loseContext();return}
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(time,(now-start)/1000);gl.drawArrays(gl.TRIANGLES,0,data.length/7);requestAnimationFrame(draw)}
 requestAnimationFrame(draw)
}