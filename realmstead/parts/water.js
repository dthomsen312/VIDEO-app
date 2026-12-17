// ---- water: it mirrors the sky, the trees and the far bank, shows its bed through the shallows, darkens with depth, breaks in foam along the shore and flashes in the sun ----
const WATR={on:true,scene:new THREE.Scene(),U:{tS:{value:null},tD:{value:null},tW:TEXU.tW,P:PU,res:{value:new THREE.Vector2()},VP:{value:new THREE.Matrix4()},uT:{value:0},uCol:{value:new THREE.Color()},uIce:{value:0},hor:skyU.hor,top:skyU.top,uSunD:TEXU.uSunD,uSunC:TEXU.uSunC,uHaze:TEXU.uHaze,uAmb:{value:new THREE.Color()},ssr:{value:1},rough:{value:0},fr:TEXU.uFrame}};
WATR.mat=new THREE.ShaderMaterial({uniforms:WATR.U,depthTest:false,depthWrite:false,vertexShader:'varying vec3 wp; void main(){ vec4 p=modelMatrix*vec4(position,1.0); wp=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
fragmentShader:LZ+`uniform sampler2D tS,tW; uniform vec2 res; uniform mat4 VP; uniform float uT,uIce,ssr,rough,fr; uniform vec3 uCol,hor,top,uSunD,uSunC,uAmb; uniform vec4 uHaze; varying vec3 wp;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 skyc(vec3 d){ float h=max(d.y,0.0); vec3 c=mix(hor,top,(sqrt(h+0.004)-0.0632)/0.9388); c*=c; float s=max(dot(d,uSunD),0.0); return c*1.1+uSunC*(pow(s,8.0)*0.12+pow(s,64.0)*0.3); }
void main(){ vec2 su=gl_FragCoord.xy/res; float zw=1.0/gl_FragCoord.w, zs=lz(su); if(zs<zw-0.015-zw*0.0025) discard;
 vec3 V=cameraPosition-wp; float dist=length(V); V/=dist; vec2 q=wp.xz;
 vec3 a=texture2D(tW,q*0.052+uT*vec2(0.010,0.007)).xyz, b=texture2D(tW,q.yx*0.17-uT*vec2(0.023,0.016)).xyz, c=texture2D(tW,q*0.0125+uT*vec2(0.0032,-0.0024)).xyz; vec2 s=(a.xy-0.5)*0.9+(b.xy-0.5)*0.55*(1.0-smoothstep(20.0,90.0,dist))+(c.xy-0.5)*0.9; s*=(0.26+0.2*rough)*mix(1.0,0.45,smoothstep(50.0,500.0,dist))*(1.0-uIce*0.92); vec3 N=normalize(vec3(s.x,1.0,-s.y));
 vec2 of=N.xz*0.055/(1.0+zw*0.07); float z2=lz(su+of); if(z2<zw){ of=vec2(0.0); z2=zs; } float th=max(0.0,z2-zw)*dist/zw, vd=max(0.0,zs-zw)*dist/zw*max(V.y,0.04); vec3 bed=texture2D(tS,su+of).rgb; bed*=bed;
 vec3 lit=uAmb*0.55+uSunC*max(uSunD.y,0.0)*0.32, body=bed*exp(-th*vec3(0.42,0.13,0.095))+uCol*uCol*lit*(1.0-exp(-th*0.4));
 vec3 R=reflect(-V,N); R.y=abs(R.y)+0.002; R=normalize(R); vec3 rf=skyc(R); 
 if(ssr>0.5&&uIce<0.5){ float t=0.5+0.6*fract(52.98*fract(dot(gl_FragCoord.xy+fr*5.588,vec2(0.0671,0.00584)))), hit=0.0; vec2 hu=vec2(0.0); for(int i=0;i<26;i++){ vec3 p=wp+R*t; vec4 k=VP*vec4(p,1.0); if(k.w<0.1) break; vec2 u=k.xy/k.w*0.5+0.5; if(u.x<0.0||u.x>1.0||u.y>1.0||u.y<0.0) break; float zz=lz(u), dz=k.w-zz; if(dz>0.05&&dz<t*0.3+0.8){ hu=u; hit=1.0; break; } t*=1.22; } if(hit>0.5){ vec2 ed=smoothstep(vec2(0.0),vec2(0.12),hu)*smoothstep(vec2(0.0),vec2(0.12),1.0-hu); vec3 g=texture2D(tS,hu).rgb; rf=mix(rf,g*g,ed.x*ed.y*0.92); } }
 float fz=0.02+0.98*pow(1.0-max(dot(N,V),0.0),5.0); fz*=1.0-uIce*0.6; vec3 col=mix(body,rf,fz);
 float sp=pow(max(dot(normalize(V+uSunD),N),0.0),mix(900.0,260.0,smoothstep(30.0,300.0,dist))); col+=uSunC*sp*9.0*step(0.0,uSunD.y)*(1.0-uIce*0.7);
 float lap=0.5+0.5*sin(vd*9.0-uT*1.7+a.z*7.0), fo=(1.0-smoothstep(0.02,0.42,vd+(b.z-0.5)*0.35))*(0.45+0.55*lap)*smoothstep(0.3,0.62,b.z*0.6+a.z*0.4)*(1.0-uIce); col=mix(col,(uAmb*0.8+uSunC*0.75)*vec3(0.82,0.87,0.9),clamp(fo,0.0,0.85)*(1.0-smoothstep(60.0,220.0,dist)));
 if(uIce>0.0){ vec2 i2=q*0.32; float cr=1.0-smoothstep(0.0,0.03,abs(texture2D(tW,i2*0.13).z-0.5)); vec3 ic=mix(vec3(0.42,0.60,0.72),vec3(0.80,0.88,0.95),texture2D(tW,q*0.02).z*0.8+a.z*0.2)*(1.0-0.0*cr); ic=mix(ic,vec3(0.92,0.96,1.0),cr*0.5); col=mix(col,ic*(uAmb*0.8+uSunC*0.6)+rf*fz*0.6,uIce*0.9); }
 float hz=(1.0-exp(-max(0.0,dist-uHaze.x)*uHaze.y))*uHaze.w, sd=max(dot(-V,uSunD),0.0); vec3 hc=hor*hor*vec3(0.62,0.80,1.02)+uSunC*(pow(sd,6.0)*0.16+pow(sd,48.0)*0.2); col=mix(col,hc,clamp(hz,0.0,1.0));
 gl_FragColor=vec4(sqrt(max(col,0.0)),1.0); }`});
WATR.mesh=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000,8,8),WATR.mat); WATR.mesh.rotation.x=-Math.PI/2; WATR.mesh.frustumCulled=false; WATR.scene.add(WATR.mesh);
