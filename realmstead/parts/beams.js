// ---------- the sun's light in the air (edits151) ----------
// A small picture (a quarter each way) of the air before each dot. r: how much of it stands in the sun, found by walking the ray through
// the sun's own shadow picture; b: how much stands in shade; g: the light round the sun drawn out past what hides it; a: how far off the thing
// behind is. The steps begin at sixteen places in each four by four dots, and those sixteen are then mixed (`fxAirB`, only with dots as far
// off), so few steps leave no bands and no grain. In a home only the air within its walls counts (box: the home's middle and turn, hw: its
// half sizes, 0 out of doors). `ray`: 1 the light round the sun read from the picture itself, 2 from the glow's small one, 0 none.
const fxAir=qmat({tD:{value:null},P:PU,tS:{value:null},tC:{value:null},sM:{value:new THREE.Matrix4()},cB:{value:new THREE.Matrix3()},cP:{value:new THREE.Vector3()},box:{value:new THREE.Vector4()},hw:{value:new THREE.Vector2()},sp:{value:new THREE.Vector2()},R:{value:56},n:{value:22},ray:{value:0},lit:{value:1}},
LZ+BAY+`uniform sampler2D tS,tC; uniform mat4 sM; uniform mat3 cB; uniform vec3 cP; uniform vec4 box; uniform vec2 hw,sp; uniform float R,n,ray,lit; varying vec2 vUv;
float un(vec4 v){ return dot(v,vec4(1.0/16777216.0,1.0/65536.0,1.0/256.0,1.0))*(255.0/256.0); }
void main(){ float z=lz(vUv); vec3 d=cB*vec3((vUv*2.0-1.0)/P.xy,-1.0); float dl=length(d); d/=dl; float a=0.0, b=min(z*dl,R), T=R;
 if(hw.x>0.0){ vec2 q=cP.xz-box.xy, o=vec2(box.z*q.x-box.w*q.y,box.w*q.x+box.z*q.y), e=vec2(box.z*d.x-box.w*d.z,box.w*d.x+box.z*d.z); e+=vec2(e.x<0.0?-1e-5:1e-5,e.y<0.0?-1e-5:1e-5); vec2 t0=(-hw-o)/e, t1=(hw-o)/e, lo=min(t0,t1), hi=max(t0,t1); a=max(a,max(lo.x,lo.y)); b=min(b,min(hi.x,hi.y)); T=9.0; }
 float j=(bay(gl_FragCoord.xy)+0.5)/16.0, s=0.0, L=max(b-a,0.0), gl=0.0;
 if(lit>0.0&&L>0.0){ vec3 q0=(sM*vec4(cP,1.0)).xyz, dq=mat3(sM)*d; for(int i=0;i<32;i++){ if(float(i)>=n) break; float f=(float(i)+j)/n, v=1.0; vec3 q=q0+dq*(a+L*f*(0.4+0.6*f)); if(q.x>0.0&&q.x<1.0&&q.y>0.0&&q.y<1.0&&q.z<1.0) v=step(q.z-0.0004,un(texture2D(tS,q.xy))); s+=v*(0.4+1.2*f); } s=min(s/n,1.0); }
 if(ray>0.0){ vec2 dv=(sp-vUv)/12.0, u=vUv+dv*j; for(int i=0;i<12;i++){ vec3 c=texture2D(tC,u).rgb; if(ray<1.5) c*=c; gl+=min(max(max(c.r,max(c.g,c.b))-0.9,0.0),6.0)*(1.0-float(i)/13.0); u+=dv; } gl/=12.0; }
 gl_FragColor=vec4(s*L/T,gl,(1.0-s)*L/T,z/P.w); }`);
const fxAirB=qmat({t:{value:null},P:PU,px:{value:new THREE.Vector2()}},`uniform sampler2D t; uniform vec4 P; uniform vec2 px; varying vec2 vUv;
void main(){ float z=texture2D(t,vUv).a, W=0.0; vec3 o=vec3(0.0); for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec4 q=texture2D(t,vUv+(vec2(float(i),float(j))-1.5)*px); float k=1.0/(0.04+abs(q.a-z)/(0.05*z+2e-5)); o+=q.rgb*k; W+=k; } gl_FragColor=vec4(o/W,z); }`);
// `rk`: how strong the light round the sun is, 0 where it is out of sight. Nothing is drawn while neither light shows (but once at the start)
const AIRV={warm:false,box:new THREE.Vector4(),v:new THREE.Vector3()};
function airPass(col,bl,dl,rk){
  const U=postFinal.uniforms, L=LOOK, I=TEXU.uSunD.value, sh=sun.shadow, up=I.y, k=sh.map?sun.intensity*0.42*L.beam*(1-weather.amt)*smooth(0.02,0.12,up)*(1+0.9*(1-smooth(0.08,0.6,up))):0;
  const on=k>0.004||rk>0.001; U.airOn.value=on?1:0; if(!on&&AIRV.warm) return; AIRV.warm=true;
  const A=fxAir.uniforms, e=camera.matrixWorld.elements, inn=INDOOR_K>0.5&&SEE.cut.value>0; A.tD.value=POST.rt.depthTexture; A.tS.value=sh.map?sh.map.texture:null; A.tC.value=bl?POST.dn[2].texture:col.texture; A.sM.value.copy(sh.matrix); A.cB.value.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]); A.cP.value.copy(camera.position);
  A.box.value.copy(SEE.house.value); if(inn) A.hw.value.copy(SEE.houseH.value); else A.hw.value.set(0,0); A.sp.value.copy(U.sunPos.value); A.n.value=QUAL.lvl>4?18:QUAL.lvl>2?22:28; A.ray.value=rk>0.001?(bl?2:1):0; A.lit.value=k>0.004?1:0; fxPass(fxAir,POST.air0);
  fxAirB.uniforms.t.value=POST.air0.texture; fxAirB.uniforms.px.value.set(1/POST.air0.width,1/POST.air0.height); fxPass(fxAirB,POST.air);
  let t=POST.air; for(const w of [POST.airW0,POST.airW]){ fxDown.uniforms.t.value=t.texture; fxDown.uniforms.px.value.set(1/t.width,1/t.height); fxDown.uniforms.th.value=0; fxPass(fxDown,w); t=w; }
  U.tAir.value=POST.air.texture; U.tAirW.value=POST.airW.texture; U.airR.value.set(POST.air.width,POST.air.height); AIRV.v.copy(I).transformDirection(camera.matrixWorldInverse); U.airL.value.copy(AIRV.v);
  U.airC.value.copy(sun.color).multiplyScalar(k*(inn?L.beamIn:1)); U.airB.value=TEXU.uMist.value.x*20; const s=SUN_SKY, m=Math.max(s.r,s.g,s.b,0.001); U.rayC.value.setRGB(s.r/m,s.g/m,s.b/m).multiplyScalar(rk);
}
