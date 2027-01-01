// The look of every tissue: bone, muscle and tendon, vessels, nerves, glands, enamel. All worked out in the shaders, no picture files.
import * as THREE from "three";
import { N } from "./noise.js";
const TINT = { bones: "#e6dac2", teeth: "#f5eedd", muscles: "#b94a36", arteries: "#a81f1c", veins: "#426092", nerves: "#e9d07e", fascia: "#d3cfb9", joints: "#e3ddcd", lymph: "#a9a565", skin: "#d3aa90" };
// the few that do not have the colour of their layer
const OWN = [[/cartilage|Epiglottis/, "#e1decf"], [/^(Sinus|Maxillary sinus)|sinus of|cells of/, "#d9c2b2"], [/disc C|Articular disc/, "#cddad6"], [/Nucleus pulposus/, "#dfe6e2"], [/gangli(on|a)/i, "#d9a24a"], [/Parotid gland|parotid gland/, "#d6a486"], [/Submandibular gland|Sublingual gland|Lacrimal gland/, "#cf9a80"], [/Thyroid gland/, "#a8493c"], [/arathyroid gland/, "#c98a4e"], [/duct|canaliculus|Lacrimal sac/, "#d8c3a4"], [/pad of fat/, "#e8c878"], [/Gingiva/, "#d58b82"], [/^Tongue/, "#c77670"], [/palate|Uvula|tonsil/, "#cf7d74"], [/pharynx|Esophagus|Mucosa/, "#c98478"], [/Trachea/, "#d3cfc6"], [/^Sclera|segment of eyeball/, "#efeae0"], [/^Iris/, "#6b4a2c"], [/^Cornea|^Anterior chamber/, "#dfe6e4"], [/^Lens/, "#e8ecec"], [/^(Retina|Vitreous)/, "#c9836e"], [/^Lacrimal/, "#d8c3a4"], [/tympani|vestibuli|semicircular|bony limb|^Vestibule|^Auditory tube/, "#e2d3bd"], [/^Tympanic/, "#d9cdbf"], [/^Suspensory|^Zonular/, "#ddd8cc"], [/^Hairs of eyebrow|^Eyelashes/, "#35261b"], [/^Eyebrow/, "#8d6a53"]];
const shade = (name) => { let h = 7; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 97) / 96 - 0.5; };
const pale = (hex) => ((parseInt(hex.slice(1), 16) >> 8) & 255) > 150;
const WARM = new THREE.Color("#dcae9f");
export function colorOf(it, out) {
  const own = it.k !== "attach" && it.k !== "brain" && it.k !== "arteries" && it.k !== "veins" && it.k !== "spaces" && it.k !== "areas" && !(it.z && it.k === "fascia") && OWN.find(([r]) => r.test(it.n)), d = shade(it.n);
  out.set(own ? own[1] : it.k === "muscles" && pale(it.col) ? "#d3cfb9" : it.z && it.k === "fascia" ? it.col : TINT[it.k] || it.col); if (it.k === "brain" && /^#[b-f][0-9a-f][89a-c][0-9a-f][89a-c]/.test(it.col)) out.lerp(WARM, 0.6);
  if (it.k === "muscles") out.offsetHSL(d * 0.004, d * 0.03, d * 0.018); else if (it.k === "bones" || it.k === "joints" || it.k === "organs") out.multiplyScalar(1 + d * 0.05); return out;
}
// the block of noise is worked out beside the page (worker.js), because it is slow on an old phone
// The texture is there from the start, so the shaders can be made ready while the model is still on its way
export const block = new THREE.Data3DTexture(null, N, N, N); Object.assign(block, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, unpackAlignment: 1 });
export function setNoise(D) { block.image.data = D; block.needsUpdate = true; }
const noise = () => block;
// Each piece of code sets the colour, hgt (relief in metres) and rgh (how rough). vP is the place in metres.
export const CODE = {
  // ivory with soft warm clouds and a fine grain; no dots that could pass for openings
  bones: `vec4 n1=texture(nz,vP*4.2),n2=texture(nz,vP*19.),n3=texture(nz,vP*88.); float m=n1.a*.6+n2.r*.4; diffuseColor.rgb*=mix(vec3(1.07,1.06,1.045),vec3(.9,.835,.74),smoothstep(.36,.7,m)); diffuseColor.rgb*=.955+.09*n3.r; hgt=n2.r*.00026+n3.r*.00007; rgh=.5+.22*m;`,
  teeth: `vec4 n1=texture(nz,vP*24.),n2=texture(nz,vP*vec3(160.,22.,160.)); diffuseColor.rgb*=mix(vec3(1.05),vec3(.95,.92,.84),n1.r); hgt=n2.r*.00002; rgh=.16+.1*n1.r;`,
  // bundles, single fibres and the thin white sheaths between them, all along the fibre; pale and glossy where it turns into tendon
  // the threads keep the same width on the screen at every zoom: two sizes of noise blended by the size of a pixel
  muscles: `vec3 al=vec3(.577)*vF.w,q=vF.xyz+al*.016; float pd=abs(dFdx(vViewPosition.x/vViewPosition.z))*vViewPosition.z, l=clamp(-log2(16.*thread*pd),5.2,8.3),l0=floor(l),k=l-l0,F=exp2(l0); vec3 gx=dFdx(q)*F*.6,gy=dFdy(q)*F*.6;
   vec4 b1=texture(nz,vF.xyz*21.+al*.6),c2=texture(nz,vF.xyz*74.+al*1.3),b2=textureGrad(nz,q*F,gx,gy),b3=textureGrad(nz,q*F*2.,gx*2.,gy*2.);
   float n=(mix(b2.r,b3.r,k)-.5)/sqrt(k*k+(1.-k)*(1.-k)), ln=clamp(.5+n*2.1+(b1.r-.5)*.5,0.,1.), t=smoothstep(.1,.9,vT+(c2.r-.5)*.8+n*.7)*step(.004,vT);
   vec3 base=diffuseColor.rgb; diffuseColor.rgb=base*mix(vec3(.62,.56,.54),vec3(1.34,1.40,1.44),ln)*(.93+.14*b1.a); diffuseColor.rgb+=vec3(.10,.075,.055)*smoothstep(.62,1.,ln)*smoothstep(.42,.66,c2.a);
   vec3 td=vec3(.60,.575,.455)*mix(.56,1.26,ln); diffuseColor.rgb=mix(diffuseColor.rgb,td,t*PALE); hgt=b1.r*.00024+n*.009/exp2(l); rgh=mix(.30,.40,t)+.1*b1.a;`,
  tube: `vec4 n1=texture(nz,vP*30.),n2=texture(nz,vP*120.); diffuseColor.rgb*=.84+.32*n1.r; hgt=n1.r*.00012+n2.r*.00003; rgh=.3+.14*n1.r;`,
  nerves: `vec4 n1=texture(nz,vP*46.),n2=texture(nz,vP*170.); diffuseColor.rgb*=mix(vec3(.8,.74,.62),vec3(1.12,1.12,1.1),n1.r*.6+n2.r*.4); hgt=n1.r*.0001+n2.r*.00004; rgh=.42+.12*n1.r;`,
  // lobules with fat in the clefts, or smooth wet lining
  organs: `vec4 d0=nx(vP,21.,px); vec3 q=vP+(vec3(d0.r,d0.a,1.-d0.r)-.5)*.0028; vec4 n1=nx(q,39.,px),n2=nx(q,104.,px),n3=nx(vP,8.,px); float lob=LOBE*vK, g=smoothstep(0.,.62,n1.b); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(1.08,1.,.84),vec3(1.),smoothstep(0.,.3,n1.b)),lob); diffuseColor.rgb*=.86+.28*mix(n1.r,n3.a,.5); hgt=lob*(g*.00062+smoothstep(0.,.6,n2.b)*.00013*smoothstep(2.5,6.,.0012/px))+(1.-lob)*(n1.r*.00018+n2.r*.00007); rgh=.33+.16*n1.r;`,
  joints: `vec4 n1=texture(nz,vP*22.),n2=texture(nz,vP*vec3(150.,30.,150.)); diffuseColor.rgb*=.86+.26*n2.r; hgt=n2.r*.0002+n1.r*.0001; rgh=.4+.15*n1.r;`,
  skin: `vec4 n1=texture(nz,vP*7.),n2=texture(nz,vP*70.),n3=texture(nz,vP*210.); diffuseColor.rgb*=mix(vec3(1.03,.97,.94),vec3(.97,1.,1.),n1.r); diffuseColor.rgb*=.95+.1*n2.r; hgt=n3.r*.00006+n2.r*.00007; rgh=.5+.12*n1.r;`,
  brain: `vec4 n1=texture(nz,vP*14.),n2=texture(nz,vP*80.); diffuseColor.rgb*=.88+.24*n1.r; hgt=n1.r*.00014+n2.r*.00004; rgh=.34+.14*n1.r;`,
  // the eye: through the clear cornea the iris is seen lying deeper, with its fibres and the pupil
  senses: `vec4 n1=texture(nz,vP*30.); hgt=n1.r*.00005; rgh=.3+.1*n1.r; diffuseColor.rgb*=.93+.14*n1.r; if(vK<.75){ rgh=.09; hgt=0.; vec3 ro=cameraPosition-vec3(0.,1.55,.04),rd=normalize(vP-ro); float sd=sign(vP.x); vec4 v1=texture(nz,vP*vec3(70.,70.,20.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.42,.36),smoothstep(.62,.8,v1.a)*.35*smoothstep(.0085,.013,length(vP.xy-vec2(sd*.0312,.0417)))); if(vK<.4&&eye>.5&&rd.z<-.12){ vec2 e=(vP+rd*((.0868-vP.z)/rd.z)).xy-vec2(sd*.0312,.0416); float r=length(e)*1000.,a=atan(e.y,e.x); float w=texture(nz,vec3(cos(a),sin(a),r*.02)*vec3(1.3,1.3,1.)).r*.6+texture(nz,vec3(cos(a),sin(a),r*.05)*vec3(3.1,3.1,1.)).r*.4; vec3 ir=mix(vec3(.10,.045,.018),vec3(.36,.19,.075),smoothstep(.25,.75,w)); ir=mix(ir*1.25,ir*.55,smoothstep(3.6,5.7,r)); ir=mix(vec3(.004),ir,smoothstep(1.9,2.15,r)); diffuseColor.rgb=mix(ir,diffuseColor.rgb,smoothstep(5.5,6.2,r)); rgh=.05; } }`,
  plain: `vec4 n1=texture(nz,vP*30.); diffuseColor.rgb*=.92+.16*n1.r; hgt=n1.r*.00008; rgh=.28+.1*n1.r;` };
const BUMP = `{ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx); float det=dot(dx,r1)*faceDirection; vec3 g=sign(det)*(dFdx(hgt)*r1+dFdy(hgt)*r2); normal=normalize(abs(det)*normal-g); }`;
// light that enters the tissue and comes out red at the edge of the shadow
export const eye = { value: 1 }, thread = { value: 2.2 }; // is the iris in sight; how many pixels wide a muscle thread is drawn
export const WRAP = { muscles: "vec3(.10,.03,.016)", organs: "vec3(.15,.045,.03)", skin: "vec3(.17,.05,.03)", brain: "vec3(.1,.04,.03)", bones: "vec3(.045,.03,.014)", teeth: "vec3(.05,.045,.035)" };
// the noise block read along smooth curves: close to a gland its small cubes would show
const CUBIC = ` vec4 nx(vec3 p,float s,float px){ float l=log2(px*s*64.); if(l>.6) return textureLod(nz,p*s,l); vec3 x=p*s*64.-.5,i=floor(x),f=x-i,g=1.-f,w0=g*g*g/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3,lo=(i-.5+w1/a)/64.,hi=(i+1.5+w3/b)/64.; #define T3(X,Y,Z) textureLod(nz,vec3(X,Y,Z),0.)
 return mix(mix(mix(T3(hi.x,hi.y,hi.z),T3(lo.x,hi.y,hi.z),a.x),mix(T3(hi.x,lo.y,hi.z),T3(lo.x,lo.y,hi.z),a.x),a.y),mix(mix(T3(hi.x,hi.y,lo.z),T3(lo.x,hi.y,lo.z),a.x),mix(T3(hi.x,lo.y,lo.z),T3(lo.x,lo.y,lo.z),a.x),a.y),a.z); }`.replace("#define", "\n#define");
const dress = (m, k, code, fibre) => { const nz = { value: noise() }; m.onBeforeCompile = (s) => { s.uniforms.nz = nz; s.uniforms.eye = eye; s.uniforms.thread = thread; const bone = k === "bones";
  s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vP; varying float vK;${fibre ? "attribute vec4 fib; varying vec4 vF; varying float vT;" : ""}${bone ? "attribute vec3 rest;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvP=${bone ? "rest" : "position"}-vec3(0.,1.55,.04); vK=color.a;${fibre ? "vF=fib; vT=color.a;" : ""}`);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform sampler3D nz;${k === "organs" ? CUBIC : ""} uniform float eye,thread; varying vec3 vP; varying float vK;${fibre ? "varying vec4 vF; varying float vT;" : ""}`).replace("#include <color_fragment>", `#include <color_fragment>\nfloat hgt=0.,rgh=.5,px=length(fwidth(vP))+1e-7; {${code}}`).replace("#include <roughnessmap_fragment>", "float roughnessFactor=rgh;").replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${BUMP}`)
    .replace("#include <opaque_fragment>", `${WRAP[k] ? `outgoingLight+=diffuseColor.rgb*${WRAP[k]}*pow(1.-abs(dot(normalize(vViewPosition),normal)),1.5)*2.2;` : ""}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => k + code.length; return m; };
export function material(k) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: { bones: 0.95, muscles: 1.35, teeth: 1.4 }[k] ?? 1.1 }), f = k === "muscles" || k === "fascia";
  const code = f ? CODE.muscles.replace("PALE", k === "fascia" ? "0." : "1.") : k === "arteries" || k === "veins" ? CODE.tube : (CODE[k] || CODE.plain).replace("LOBE", "1."); if (k === "areas") Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); return dress(m, k, code, f); // they lie right on the skin
}
// what goes with the colour of a point: tendon in muscles, lobules in glands (0 to 255)
export const extra = (it) => (it.k === "organs" ? (/Thyroid|arathyroid|tonsil/.test(it.n) ? 80 : /gland|pad of fat/.test(it.n) ? 255 : 0) : it.k === "senses" ? (/^Cornea|^Anterior (chamber|segment)/.test(it.n) ? 64 : /^Sclera|^Posterior segment/.test(it.n) ? 128 : 255) : 255);
