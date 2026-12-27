// The sawn face of the bone: a flat sheet on the cutting plane that shows only where the plane passes through bone, compact outside and spongy inside
import * as THREE from "three";
const VERT = "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
const FRAG = `precision highp float; precision highp sampler3D; uniform sampler3D map; uniform vec3 lo, dims; uniform float stp; uniform vec2 show; varying vec3 vW;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){ if((vW.x<0.?show.x:show.y)<.5) discard; vec3 g=(vW*1000.-lo)/stp, u=(g+.5)/dims; if(any(lessThan(u,vec3(0.)))||any(greaterThan(u,vec3(1.)))) discard; float s=(texture(map,u).r*255.-128.)/20.+.12; if(s<0.) discard;
 vec3 w=fwidth(vW*1000.); float fine=1.-smoothstep(.5,1.6,max(w.x,max(w.y,w.z))), a=n(vW*1000.*.95), b=n(vW*1000.*2.1), pore=smoothstep(.42,.7,.62*a+.38*b), core=smoothstep(.75,1.25,s);
 vec3 c=vec3(.93,.87,.74); c=mix(c,mix(vec3(.80,.62,.44),vec3(.42,.24,.15),mix(.38,pore,fine)),core); c*=.93+.1*smoothstep(0.,.5,s); gl_FragColor=vec4(c*c,1.); 
}`;
export function makeCap(bytes, { lo, step, n }) {
  const map = new THREE.Data3DTexture(bytes, ...n); Object.assign(map, { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, unpackAlignment: 1 }); map.needsUpdate = true;
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { map: { value: map }, lo: { value: new THREE.Vector3(...lo) }, dims: { value: new THREE.Vector3(...n) }, stp: { value: step }, show: { value: new THREE.Vector2(1, 1) } } });
  const x = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), m); x.frustumCulled = false; x.visible = false; return x;
}
