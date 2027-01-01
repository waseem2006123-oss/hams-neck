// The quick surface: what a weak device draws while the model moves. Same colours and the same light as skin.js, but the light is
// worked out from a few fixed numbers (both lamps and the room turn with the camera, so in its eyes they never move) and there is no relief.
import * as THREE from "three";
import { CODE, WRAP, WET, block, eye } from "./skin.js";
export const zoom = { value: 6 }; // how fine the muscle threads are, for the whole picture
const CODES = {
  bones: "vec4 n1=texture(nz,vP*4.2),n2=texture(nz,vP*19.); float m=n1.a*.6+n2.r*.4; diffuseColor.rgb*=mix(vec3(1.06,1.055,1.05),vec3(.90,.845,.76),smoothstep(.34,.72,m)); rgh=.42+.2*m;",
  teeth: "vec4 n1=texture(nz,vP*24.); diffuseColor.rgb*=mix(vec3(1.04),vec3(.96,.935,.87),n1.r); rgh=.17+.08*n1.r;",
  muscles: `vec3 al=vec3(.577)*vF.w,q=vF.xyz+al*.016; float l0=floor(zoom),k=zoom-l0,F=exp2(l0); vec4 b1=texture(nz,vF.xyz*21.+al*.6),b2=texture(nz,q*F),b3=texture(nz,q*F*2.); float n=(mix(b2.r,b3.r,k)-.5)/sqrt(k*k+(1.-k)*(1.-k)),ln=clamp(.5+n*1.9+(b1.r-.5)*.45,0.,1.),t=smoothstep(.02,.98,vT+(b1.b-.5)*.25+n*.34)*step(.004,vT);
   diffuseColor.rgb*=mix(vec3(.74,.64,.62),vec3(1.22,1.36,1.38),ln)*(.94+.12*b1.a); diffuseColor.rgb+=vec3(.10,.078,.072)*smoothstep(.60,1.,ln)*.45; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.665,.665)*mix(.74,1.14,ln),t*PALE); rgh=mix(.33,.38,t)+.12*(1.-ln);`,
  tube: "vec4 n1=texture(nz,vP*30.); diffuseColor.rgb*=.90+.2*n1.r; rgh=.23+.1*n1.r;",
  nerves: "vec4 n1=texture(nz,vP*46.); diffuseColor.rgb*=mix(vec3(.84,.78,.64),vec3(1.1,1.1,1.1),n1.r); rgh=.33+.1*n1.r;",
  organs: "vec4 n1=texture(nz,vP*39.); float lob=LOBE*vK; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(1.08,1.,.84),vec3(1.),smoothstep(0.,.3,n1.b)),lob); diffuseColor.rgb*=.86+.28*n1.r; rgh=.36+.16*n1.r;",
  joints: "vec4 n2=texture(nz,vP*vec3(150.,30.,150.)); diffuseColor.rgb*=.92+.15*n2.r; rgh=.32;",
  skin: "vec4 n1=texture(nz,vP*7.); diffuseColor.rgb*=mix(vec3(1.03,.97,.94),vec3(.97,1.,1.),n1.r); rgh=.56;",
  brain: "vec4 n1=texture(nz,vP*14.); diffuseColor.rgb*=.88+.24*n1.r; rgh=.38+.14*n1.r;" };
const LIT = `vec3 room(vec3 n){ return max(vec3(0.),vec3(1.214,1.221,1.2282)+vec3(.6461,.6682,.6803)*n.y+vec3(.126,.0948,.0584)*n.z+vec3(.0126,.0437,.0785)*n.x+vec3(-.1437,-.1217,-.0953)*n.x*n.y+vec3(.2037,.1743,.1391)*n.y*n.z+vec3(.0411,.0432,.0451)*(3.*n.z*n.z-1.)+vec3(-.3006,-.2924,-.2802)*n.x*n.z+vec3(.003,.0097,.0171)*(n.x*n.x-n.y*n.y)); }
vec3 shine(vec3 r,float w){ return mix(vec3(.54,.51,.49),vec3(.82,.85,.88),smoothstep(-.9,.8,r.y))+vec3(6.2,5.9,5.5)*smoothstep(.93-w,.93+w*.45,dot(r,vec3(-.4507,.6489,.6129)))+vec3(2.6,2.8,3.)*smoothstep(.95-w,.95+w*.4,dot(r,vec3(.9205,.1938,.3391))); }
vec3 lamp(vec3 L,vec3 c,vec3 N,vec3 V,vec3 al,float r){ float nl=max(dot(N,L),0.); vec3 H=normalize(L+V); float a=r*r,a2=a*a,nh=max(dot(N,H),0.),lh=max(dot(L,H),.05),d=nh*nh*(a2-1.)+1.; return c*nl*(al*.31831+.04*a2/(12.566*d*d*lh*lh*(r+.5))*4.*.25); }`;
export function lite(k) {
  const f = k === "muscles" || k === "fascia", code = f ? CODES.muscles.replace("PALE", k === "fascia" ? "0." : "1.") : k === "arteries" || k === "veins" ? CODES.tube : (CODES[k] || CODE[k] || CODE.plain).replace("LOBE", "1."), bone = k === "bones";
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, clipping: true, uniforms: { nz: { value: block }, zoom, eye },
    vertexShader: `#include <clipping_planes_pars_vertex>\nattribute vec4 color; ${bone ? "attribute vec3 rest;" : ""} ${f ? "attribute vec4 fib; varying vec4 vF; varying float vT;" : ""} varying vec3 vP,vC,vN,vE; varying float vK; void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.); vE=-mvPosition.xyz; vN=normalMatrix*normal; vC=color.rgb; vK=color.a; vP=${bone ? "rest" : "position"}-vec3(0.,1.55,.04); ${f ? "vF=fib; vT=color.a;" : ""} gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}`,
    fragmentShader: `#include <clipping_planes_pars_fragment>\nuniform sampler3D nz; uniform float zoom,eye; ${f ? "varying vec4 vF; varying float vT;" : ""} varying vec3 vP,vC,vN,vE; varying float vK; ${LIT} void main(){\n#include <clipping_planes_fragment>\nvec4 diffuseColor=vec4(vC,1.); float hgt=0.,rgh=.5; {${code}} vec3 V=normalize(vE),N=normalize(vN); if(!gl_FrontFacing) N=-N; float nv=clamp(dot(N,V),0.,1.),r=clamp(rgh,.08,1.); vec3 al=diffuseColor.rgb;
     vec3 c=al*room(N)*.36,s=lamp(vec3(-.4796,.5724,.6652),vec3(1.95,1.752,1.514),N,V,al,r)+lamp(vec3(.8909,.0891,.4454),vec3(.406,.448,.55),N,V,al,r); c+=s; s-=al*.31831*(vec3(1.95,1.752,1.514)*max(dot(N,vec3(-.4796,.5724,.6652)),0.)+vec3(.406,.448,.55)*max(dot(N,vec3(.8909,.0891,.4454)),0.)); vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a4=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y; vec3 e=shine(reflect(-V,N),.12+r*.5)*max(0.,(.04*(-1.04*a4+q.z)+1.04*a4+q.w))*.36; c+=e+max(s+e-.03,0.)*${((WET[k] || 0) * 0.45).toFixed(2)}*smoothstep(.08,.5,nv);
     ${WRAP[k] ? `c+=al*${WRAP[k]}*pow(1.-nv,1.5)*2.2;` : ""} gl_FragColor=vec4(c,1.); }` });
}
