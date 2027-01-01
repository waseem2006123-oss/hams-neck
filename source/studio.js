// The studio: soft light from all around, a warm key light with real shadows, dark where parts meet, and film-like tones.
import * as THREE from "three";
const TRI = "varying vec2 tc; void main(){ tc=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }";
// how much open sky each point sees (ground truth ambient occlusion, two sizes in one)
const AO = `precision highp float; varying vec2 tc; uniform highp sampler2D dep; uniform vec2 px; uniform vec4 lens; uniform vec2 nf; uniform float seed, reach; uniform int slices; uniform vec4 sc;
float dAt(vec2 u){ return texture2D(dep,min(max(u,0.)*sc.xy,sc.zw)).x; } float zAt(vec2 u){ float d=dAt(u); return nf.x*nf.y/((nf.y-nf.x)*d-nf.y); }
vec3 at(vec2 u){ float z=zAt(u); return vec3((u*2.-1.+lens.zw)*lens.xy*-z,z); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ float d0=dAt(tc); if(d0>=1.){ gl_FragColor=vec4(1.); return; } vec3 P=at(tc);
 vec3 r=at(tc+vec2(px.x,0.))-P,l=P-at(tc-vec2(px.x,0.)),t=at(tc+vec2(0.,px.y))-P,b=P-at(tc-vec2(0.,px.y)); vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b)),V=normalize(-P);
 float R=reach*clamp(-P.z/.5,.35,1.3), rp=R/(-P.z*lens.y*2.); float n1=ign(gl_FragCoord.xy+seed*5.588), n2=fract(n1*7.13+seed*.618), sum=0.; if(rp<px.y*1.5){ gl_FragColor=vec4(1.); return; }
 for(int s=0;s<4;s++){ if(s>=slices) break; float a=(float(s)+n1)*3.14159265/float(slices); vec2 o=vec2(cos(a),sin(a)); vec3 D=vec3(o,0.),oD=D-dot(D,V)*V,ax=cross(D,V),pN=N-ax*dot(N,ax); float pl=length(pN)+1e-5,cn=clamp(dot(pN,V)/pl,-1.,1.),n=sign(dot(oD,pN))*acos(cn); vec2 h=vec2(-1.);
  for(int i=0;i<5;i++){ float q=(float(i)+n2)/5.; q=q*q+.012; vec2 u=o*q*rp*vec2(px.x/px.y,1.); for(int k=0;k<2;k++){ vec3 S=at(tc+(k==0?u:-u))-P; float L=length(S)+1e-6,c=dot(S,V)/L,w=clamp(1.-L*L/(R*R),0.,1.); if(k==0) h.x=max(h.x,mix(-1.,c,w)); else h.y=max(h.y,mix(-1.,c,w)); } }
  float h0=n+max(-acos(h.y)-n,-1.5707963),h1=n+min(acos(h.x)-n,1.5707963); sum+=pl*((cn+2.*h0*sin(n)-cos(2.*h0-n))+(cn+2.*h1*sin(n)-cos(2.*h1-n)))*.25; }
 gl_FragColor=vec4(vec3(clamp(sum/float(slices),0.,1.)),1.); }`;
const BLUR = `precision highp float; varying vec2 tc; uniform sampler2D ao; uniform highp sampler2D dep; uniform vec2 px; uniform vec2 nf; uniform vec4 sc,sa; float zAt(vec2 u){ float d=texture2D(dep,min(max(u,0.)*sc.xy,sc.zw)).x; return nf.x*nf.y/((nf.y-nf.x)*d-nf.y); }
void main(){ float z=zAt(tc),s=0.,w=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 u=tc+vec2(x,y)*px; float g=exp(-abs(zAt(u)-z)*900.)*(1.-.12*float(abs(x)+abs(y)))+1e-4; s+=texture2D(ao,min(max(u,0.)*sa.xy,sa.zw)).x*g; w+=g; } gl_FragColor=vec4(vec3(s/w),1.); }`;
// colour times open sky (with the warm light that bounces between red parts), then film tones
const OUT = `precision highp float; varying vec2 tc; uniform sampler2D col,ao; uniform float power, expo; uniform vec4 sc,sa;
vec3 tone(vec3 c){ c*=expo; float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04; float p=max(c.r,max(c.g,c.b)); o*=.6*smoothstep(0.,.5,x/(p+1e-5)); c-=o; p-=o; const float s=.74; if(p>s){ float d=1.-s,q=1.-d*d/(p+d-s); c*=q/p; c=mix(c,vec3(q),1.-1./(.16*(p-q)+1.)); } return max(c,0.); }
void main(){ vec4 t=texture2D(col,min(tc*sc.xy,sc.zw)); if(t.a<=0.){ gl_FragColor=vec4(0.); return; } vec3 c=t.rgb/t.a; float a=mix(1.,texture2D(ao,min(tc*sa.xy,sa.zw)).x,power); vec3 b=clamp(c/(max(c.r,max(c.g,c.b))+1e-4)*.72,0.,1.); vec3 m=max(vec3(a),((a*(2.0404*b-.3324)+(-4.7951*b+.6417))*a+(2.7552*b+.6903))*a);
 c=tone(c*m); c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c*t.a,t.a); }`;
const MIX = "precision highp float; varying vec2 tc; uniform sampler2D a; uniform float k; void main(){ gl_FragColor=texture2D(a,tc)*k; }";

export function makeStudio(renderer, scene, cam) {
  const gl = renderer.getContext(), hdr = gl.getExtension("EXT_color_buffer_half_float") || gl.getExtension("EXT_color_buffer_float") ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))), stage = new THREE.Scene(); sheet.frustumCulled = false; stage.add(sheet); stage.matrixWorldAutoUpdate = false;
  const pass = (f, u) => new THREE.ShaderMaterial({ vertexShader: TRI, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending });
  const V2 = () => new THREE.Vector2(), V4 = () => new THREE.Vector4(1, 1, 1, 1), mAO = pass(AO, { dep: null, px: V2(), lens: new THREE.Vector4(), nf: V2(), seed: 0, reach: 0.02, slices: 2, sc: V4() }), mBlur = pass(BLUR, { ao: null, dep: null, px: V2(), nf: V2(), sc: V4(), sa: V4() }), mOut = pass(OUT, { col: null, ao: null, power: 1, expo: 1, sc: V4(), sa: V4() }), mAdd = pass(MIX, { a: null, k: 1 });
  mAdd.blending = THREE.CustomBlending; mAdd.transparent = true; Object.assign(mAdd, { blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
  const RT = (o) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
  const shot = RT({ type: hdr, samples: devicePixelRatio > 1.4 ? 2 : 4, depthBuffer: true, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }), a0 = RT({}), a1 = RT({}), sum = RT({ type: hdr, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  shot.depthTexture.minFilter = shot.depthTexture.magFilter = THREE.NearestFilter;
  const run = (m, to) => { sheet.material = m; const c = renderer.clippingPlanes; renderer.clippingPlanes = []; renderer.setRenderTarget(to); const s = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.render(stage, flat); renderer.shadowMap.autoUpdate = s; renderer.clippingPlanes = c; };
  // the light: a big soft window above and in front, a cool one behind, a warm floor; it turns with the camera
  { const room = new THREE.Scene(), wall = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `varying vec3 p; float box(vec3 d,vec3 c,float a,float b){ return smoothstep(a,b,dot(normalize(p),normalize(c))); } void main(){ vec3 n=normalize(p); vec3 c=mix(vec3(.30,.25,.21),vec3(.62,.66,.70),smoothstep(-.7,.75,n.y)); c+=vec3(3.4,3.1,2.75)*box(n,vec3(-.55,.75,.62),.86,.95); c+=vec3(1.1,1.25,1.4)*box(n,vec3(.95,.25,.25),.88,.97); c+=vec3(1.5,1.8,1.9)*box(n,vec3(.4,.55,-1.),.8,.95); gl_FragColor=vec4(c,1.); }` })); room.add(wall);
    const g = new THREE.PMREMGenerator(renderer); scene.environment = g.fromScene(room, 0.02).texture; g.dispose(); wall.geometry.dispose(); wall.material.dispose(); scene.environmentIntensity = 0.34; }
  const key = new THREE.DirectionalLight("#fff0dc", 2.7), fill = new THREE.DirectionalLight("#cfe0ff", 0.26), aim = new THREE.Vector3(0, 1.56, 0.04), KEY = new THREE.Vector3(-0.62, 0.74, 0.86), FILL = new THREE.Vector3(1, 0.1, 0.5), v = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), turn = new THREE.Euler();
  scene.add(key, key.target, fill, fill.target); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0011; key.shadow.normalBias = 0; /* the left half of the body has its normals turned in */ key.shadow.radius = 3; Object.assign(key.shadow.camera, { left: -0.19, right: 0.19, top: 0.19, bottom: -0.19, near: 0.05, far: 1.1 });
  const S = { aim, key, fill, reach: 0.03, power: 1, expo: 0.98, shadows: true, slices: 2, scale: 1, shot };
  const light = (jx = 0, jy = 0) => { // both lights keep their place beside the camera
    v.copy(KEY).normalize(); side.set(v.z, 0, -v.x).normalize(); up.crossVectors(v, side); v.addScaledVector(side, jx).addScaledVector(up, jy).normalize().applyQuaternion(cam.quaternion); key.target.position.copy(aim); key.position.copy(aim).addScaledVector(v, 0.55); fill.target.position.copy(aim); fill.position.copy(aim).add(v.copy(FILL).applyQuaternion(cam.quaternion)); turn.setFromQuaternion(cam.quaternion, "YXZ"); scene.environmentRotation.set(turn.x, turn.y, 0, "XYZ"); key.castShadow = S.shadows; };
  let wide = 0; S.view = (target, dist) => { const r = Math.min(0.2, Math.max(0.05, dist * 0.42)), c = key.shadow.camera; aim.copy(target); if (r < 0.2) { aim.y = Math.max(1.42, aim.y); } if (Math.abs(r - wide) > 1e-4) { wide = r; Object.assign(c, { left: -r, right: r, top: r, bottom: -r }); c.updateProjectionMatrix(); key.shadow.bias = -0.0004 - r * 0.0038; } }; // the shadow is as fine as the view is close
  function sizes(w, h) { if (shot.width === w && shot.height === h) return; shot.setSize(w, h); sum.setSize(w, h); const c = Math.max(1, Math.round(w / 2)), d = Math.max(1, Math.round(h / 2)); a0.setSize(c, d); a1.setSize(c, d); }
  const dim = V2();
  // a smaller picture uses a corner of the same surfaces, so changing the size costs nothing
  const part = (t, q) => { const w = Math.max(1, Math.round(t.width * q)), h = Math.max(1, Math.round(t.height * q)); t.viewport.set(0, 0, w, h); t.scissor.set(0, 0, w, h); t.scissorTest = q < 1; return [w / t.width, h / t.height, (w - 0.5) / t.width, (h - 0.5) / t.height]; };
  // one picture: draw is what puts the scene on the current target
  S.paint = (draw, seed = 0, to = null, jx = 0, jy = 0) => {
    renderer.getDrawingBufferSize(dim); sizes(dim.x, dim.y); const q = to ? 1 : S.scale, sc = part(shot, q), sa = part(a0, q); part(a1, q); cam.updateMatrixWorld(); light(jx, jy); renderer.setRenderTarget(shot); renderer.clear(); draw();
    const p = cam.projectionMatrix.elements, near = cam.near, far = cam.far; for (const m of [mAO, mBlur]) { m.uniforms.dep.value = shot.depthTexture; m.uniforms.px.value.set(1 / (a0.width * sa[0]), 1 / (a0.height * sa[1])); m.uniforms.nf.value.set(near, far); }
    for (const m of [mAO, mBlur, mOut]) m.uniforms.sc.value.set(...sc); mBlur.uniforms.sa.value.set(...sa); mOut.uniforms.sa.value.set(...sa); mAO.uniforms.lens.value.set(1 / p[0], 1 / p[5], p[8], p[9]); mAO.uniforms.seed.value = seed % 64; mAO.uniforms.reach.value = S.reach; mAO.uniforms.slices.value = S.slices; if (S.power > 0) { run(mAO, a0); mBlur.uniforms.ao.value = a0.texture; run(mBlur, a1); }
    mOut.uniforms.col.value = shot.texture; mOut.uniforms.ao.value = a1.texture; mOut.uniforms.power.value = S.power; mOut.uniforms.expo.value = S.expo; run(mOut, to); renderer.setRenderTarget(null); };
  // while nothing moves the picture is drawn many times, each with the light from a slightly different place, and averaged: soft shadows and clean edges
  const one = RT({}), tent = (u) => (u < 0.5 ? Math.sqrt(2 * u) - 1 : 1 - Math.sqrt(2 - 2 * u)); let n = 0; S.fresh = () => { n = 0; }; S.count = () => n; S.TOTAL = 20;
  S.refine = (draw) => { if (n >= S.TOTAL) return false; renderer.getDrawingBufferSize(dim); if (one.width !== dim.x || one.height !== dim.y) one.setSize(dim.x, dim.y); if (!n) { sizes(dim.x, dim.y); renderer.setRenderTarget(sum); renderer.clear(); }
    n++; const a = n * 2.39996, r = Math.sqrt(n / S.TOTAL), h = (i, b) => { let f = 1, x = 0; while (i) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; }, e = cam.projectionMatrix.elements, e8 = e[8], e9 = e[9]; e[8] += (tent(h(n, 2)) * 2) / dim.x; e[9] += (tent(h(n, 3)) * 2) / dim.y; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    S.paint(draw, n, one, Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); e[8] = e8; e[9] = e9; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); const auto = renderer.autoClear; renderer.autoClear = false; mAdd.uniforms.a.value = one.texture; mAdd.uniforms.k.value = 1; run(mAdd, sum); renderer.autoClear = auto;
    if (n >= 6) { mAdd.uniforms.a.value = sum.texture; mAdd.uniforms.k.value = 1 / n; mAdd.blending = THREE.NoBlending; run(mAdd, null); mAdd.blending = THREE.CustomBlending; } renderer.setRenderTarget(null); return true; };
  return S;
}
