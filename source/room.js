// The light all around: a big soft window above and in front, a cool one behind, a warm floor. bake-env.mjs works it out once; the app only reads the result (env.bin).
import * as THREE from "three";
export function bake(renderer) {
  const room = new THREE.Scene(), wall = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec3 p; float box(vec3 d,vec3 c,float a,float b){ return smoothstep(a,b,dot(normalize(p),normalize(c))); } void main(){ vec3 n=normalize(p); vec3 c=mix(vec3(.30,.25,.21),vec3(.62,.66,.70),smoothstep(-.7,.75,n.y)); c+=vec3(3.4,3.1,2.75)*box(n,vec3(-.55,.75,.62),.86,.95); c+=vec3(1.1,1.25,1.4)*box(n,vec3(.95,.25,.25),.88,.97); c+=vec3(1.5,1.8,1.9)*box(n,vec3(.4,.55,-1.),.8,.95); gl_FragColor=vec4(c,1.); }` })); room.add(wall);
  const g = new THREE.PMREMGenerator(renderer), size = g._setSize; g._setSize = () => size.call(g, 64); const t = g.fromScene(room, 0.02), w = t.width, h = t.height, half = new Uint16Array(w * h * 4); renderer.readRenderTargetPixels(t, 0, 0, w, h, half); return { w, h, d: Float32Array.from(half, (x) => THREE.DataUtils.fromHalfFloat(x)) };
}
export const around = new THREE.DataTexture(null, 336, 256, THREE.RGBAFormat, THREE.HalfFloatType, THREE.CubeUVReflectionMapping, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping, THREE.LinearFilter, THREE.LinearFilter); // its size is known from the start, so the shaders can be made ready before it has come
export function readEnv(B) {
  const D = new DataView(B.buffer, B.byteOffset), w = D.getUint16(0, true), h = D.getUint16(2, true), top = D.getFloat32(4, true), n = w * h, out = new Uint16Array(n * 4).fill(THREE.DataUtils.toHalfFloat(1)), q = new Int32Array(n), table = Uint16Array.from({ length: 1024 }, (_, i) => THREE.DataUtils.toHalfFloat((i / 1023) ** 2 * top));
  for (let c = 0, at = 8; c < 3; c++) for (let i = 0, x = 0; i < n; i++, at++) { const z = B[at] | (B[at + n * 3] << 8), g = x ? (i >= w ? q[i - 1] + q[i - w] - q[i - w - 1] : q[i - 1]) : i >= w ? q[i - w] : 0; q[i] = g + (z & 1 ? -(z + 1) / 2 : z / 2); out[i * 4 + c] = table[q[i]]; if (++x === w) x = 0; }
  around.image = { data: out, width: w, height: h }; around.needsUpdate = true;
}
