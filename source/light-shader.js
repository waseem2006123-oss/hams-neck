// The quick surface: what a weak device draws while the model moves. Same colours and the same light as skin.js, but the light is
// worked out from a few fixed numbers (both lamps and the room turn with the camera, so in its eyes they never move) and there is no relief.
import * as THREE from "three";
import { CODE, WRAP, block, eye } from "./skin.js";
export const zoom = { value: 6 }; // how fine the muscle threads are, for the whole picture
const CODES = {
  bones: "vec4 n1=texture(nz,vP*4.2),n2=texture(nz,vP*19.); float m=n1.a*.6+n2.r*.4; diffuseColor.rgb*=mix(vec3(1.07,1.06,1.045),vec3(.9,.835,.74),smoothstep(.36,.7,m)); rgh=.5+.22*m;",
  teeth: "vec4 n1=texture(nz,vP*24.); diffuseColor.rgb*=mix(vec3(1.05),vec3(.95,.92,.84),n1.r); rgh=.2+.1*n1.r;",
  muscles: `vec3 al=vec3(.577)*vF.w,q=vF.xyz+al*.016; float l0=floor(zoom),k=zoom-l0,F=exp2(l0); vec4 b1=texture(nz,vF.xyz*21.+al*.6),b2=texture(nz,q*F),b3=texture(nz,q*F*2.); float n=(mix(b2.r,b3.r,k)-.5)/sqrt(k*k+(1.-k)*(1.-k)),ln=clamp(.5+n*2.1+(b1.r-.5)*.5,0.,1.),t=smoothstep(.1,.9,vT+(b1.b-.5)*.5+n*.7)*step(.004,vT);
   diffuseColor.rgb*=mix(vec3(.62,.56,.54),vec3(1.34,1.40,1.44),ln)*(.93+.14*b1.a); diffuseColor.rgb+=vec3(.10,.075,.055)*smoothstep(.62,1.,ln)*.4; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.575,.455)*mix(.56,1.26,ln),t*PALE); rgh=mix(.30,.40,t)+.1*b1.a;`,
  tube: "vec4 n1=texture(nz,vP*30.); diffuseColor.rgb*=.84+.32*n1.r; rgh=.34+.14*n1.r;",
  nerves: "vec4 n1=texture(nz,vP*46.); diffuseColor.rgb*=mix(vec3(.8,.74,.62),vec3(1.12,1.12,1.1),n1.r); rgh=.46+.12*n1.r;",
  organs: "vec4 n1=texture(nz,vP*39.); float lob=LOBE*vK; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(1.08,1.,.84),vec3(1.),smoothstep(0.,.3,n1.b)),lob); diffuseColor.rgb*=.86+.28*n1.r; rgh=.36+.16*n1.r;",
  joints: "vec4 n2=texture(nz,vP*vec3(150.,30.,150.)); diffuseColor.rgb*=.86+.26*n2.r; rgh=.48;",
  skin: "vec4 n1=texture(nz,vP*7.); diffuseColor.rgb*=mix(vec3(1.03,.97,.94),vec3(.97,1.,1.),n1.r); rgh=.56;",
  brain: "vec4 n1=texture(nz,vP*14.); diffuseColor.rgb*=.88+.24*n1.r; rgh=.38+.14*n1.r;" };
const LIT = `vec3 room(vec3 n){ return max(vec3(0.),vec3(.7525,.7565,.7508)+vec3(.4481,.4888,.5113)*n.y+vec3(.0451,.0039,-.0207)*n.z+vec3(-.019,.016,.0456)*n.x+vec3(-.0969,-.0689,-.0441)*n.x*n.y+vec3(.0944,.0571,.0313)*n.y*n.z+vec3(.0118,.0157,.0164)*(3.*n.z*n.z-1.)+vec3(-.1877,-.1865,-.1728)*n.x*n.z+vec3(-.0073,-.0028,.003)*(n.x*n.x-n.y*n.y)); }
vec3 shine(vec3 r,float w){ return mix(vec3(.32,.28,.25),vec3(.6,.64,.68),smoothstep(-.8,.85,r.y))+vec3(3.4,3.1,2.75)*smoothstep(.93-w,.93+w*.45,dot(r,vec3(-.4925,.6716,.5552)))+vec3(1.1,1.25,1.4)*smoothstep(.95-w,.95+w*.4,dot(r,vec3(.9371,.2466,.2466))); }
vec3 lamp(vec3 L,vec3 c,vec3 N,vec3 V,vec3 al,float r){ float nl=max(dot(N,L),0.); vec3 H=normalize(L+V); float a=r*r,a2=a*a,nh=max(dot(N,H),0.),lh=max(dot(L,H),.05),d=nh*nh*(a2-1.)+1.; return c*nl*(al*.31831+.04*a2/(12.566*d*d*lh*lh*(r+.5))*4.*.25); }`;
export function lite(k) {
  const f = k === "muscles" || k === "fascia", code = f ? CODES.muscles.replace("PALE", k === "fascia" ? "0." : "1.") : k === "arteries" || k === "veins" ? CODES.tube : (CODES[k] || CODE[k] || CODE.plain).replace("LOBE", "1."), bone = k === "bones";
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, clipping: true, uniforms: { nz: { value: block }, zoom, eye },
    vertexShader: `#include <clipping_planes_pars_vertex>\nattribute vec4 color; ${bone ? "attribute vec3 rest;" : ""} ${f ? "attribute vec4 fib; varying vec4 vF; varying float vT;" : ""} varying vec3 vP,vC,vN,vE; varying float vK; void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.); vE=-mvPosition.xyz; vN=normalMatrix*normal; vC=color.rgb; vK=color.a; vP=${bone ? "rest" : "position"}-vec3(0.,1.55,.04); ${f ? "vF=fib; vT=color.a;" : ""} gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}`,
    fragmentShader: `#include <clipping_planes_pars_fragment>\nuniform sampler3D nz; uniform float zoom,eye; ${f ? "varying vec4 vF; varying float vT;" : ""} varying vec3 vP,vC,vN,vE; varying float vK; ${LIT} void main(){\n#include <clipping_planes_fragment>\nvec4 diffuseColor=vec4(vC,1.); float hgt=0.,rgh=.5; {${code}} vec3 V=normalize(vE),N=normalize(vN); if(!gl_FrontFacing) N=-N; float nv=clamp(dot(N,V),0.,1.),r=clamp(rgh,.08,1.); vec3 al=diffuseColor.rgb;
     vec3 c=al*room(N)*.34+lamp(vec3(-.4796,.5724,.6652),vec3(2.7,2.35,1.93),N,V,al,r)+lamp(vec3(.8909,.0891,.4454),vec3(.162,.194,.26),N,V,al,r); vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a4=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y; c+=shine(reflect(-V,N),.12+r*.5)*max(0.,(.04*(-1.04*a4+q.z)+1.04*a4+q.w))*.34;
     ${WRAP[k] ? `c+=al*${WRAP[k]}*pow(1.-nv,1.5)*2.2;` : ""} gl_FragColor=vec4(c,1.); }` });
}
