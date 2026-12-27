import fs from 'fs';
import { MeshoptDecoder as D } from './meshopt.mjs';
await D.ready;
const A=process.argv[2], m=JSON.parse(fs.readFileSync(A+'/manifest.json','utf8')), en=JSON.parse(fs.readFileSync(A+'/en.json','utf8')).entries;
const own={}; m.structures.forEach(s=>(s.meshes||[]).forEach(i=>own[i]=s));
export function load(id){
  const b=fs.readFileSync(`${A}/glb/${id}.glb`), n=b.readUInt32LE(12), j=JSON.parse(b.toString('utf8',20,20+n)), bin=b.subarray(28+n);
  const views=j.bufferViews.map(v=>{const e=v.extensions?.EXT_meshopt_compression; if(!e) return {d:bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),s:v.byteStride};
    const o=new Uint8Array(e.count*e.byteStride); D.decodeGltfBuffer(o,e.count,e.byteStride,bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter); return {d:o,s:e.byteStride};});
  const T={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}, N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
  const acc=i=>{const c=j.accessors[i],v=views[c.bufferView],K=T[c.componentType],z=K.BYTES_PER_ELEMENT,w=N[c.type],st=v.s||w*z,o=new K(c.count*w),dv=new DataView(v.d.buffer,v.d.byteOffset,v.d.byteLength),g={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'}[c.componentType];
    for(let k=0;k<c.count;k++)for(let q=0;q<w;q++)o[k*w+q]=dv[g]((c.byteOffset||0)+k*st+q*z,true); return {o,w,c};};
  return {j,acc};
}
if(process.argv[3]==='look'){ const {j,acc}=load('skeletal.cranium--extracranial_bones_of_head'); console.log(JSON.stringify(j).slice(0,1800)); const p=j.meshes[0].primitives[0]; for(const k in p.attributes){const x=acc(p.attributes[k]);console.log(k,x.w,x.c.componentType,x.c.normalized,Array.from(x.o.slice(0,12)).join());} console.log(m.chunks.find(c=>c.id.startsWith('skeletal.cranium')).meshStart); }
if(process.argv[3]==='box'){ const out={};
 for(const c of m.chunks){ const {j,acc}=load(c.id), nd=j.nodes.find(x=>x.mesh!==undefined), s=nd.scale||[1,1,1], t=nd.translation||[0,0,0], p=j.meshes[0].primitives[0], P=acc(p.attributes.POSITION), I=acc(p.attributes._ID), I2=acc(p.indices).o, nz=P.c.normalized?1/({5122:32767,5123:65535,5120:127,5121:255}[P.c.componentType]):1;
  for(let k=0;k<P.c.count;k++){ const id=I.o[k*I.w]; const q=out[id]??={a:[9,9,9],b:[-9,-9,-9],n:0,t:0,c:c.id}; q.n++; for(let e=0;e<3;e++){const v=P.o[k*P.w+e]*nz*s[e]+t[e]; if(v<q.a[e])q.a[e]=v; if(v>q.b[e])q.b[e]=v;} }
  for(let k=0;k<I2.length;k+=3) out[I.o[I2[k]*I.w]].t++; }
 fs.writeFileSync(A+'/box.json',JSON.stringify(out)); const ks=Object.keys(out); console.log(ks.length,Math.min(...ks),Math.max(...ks));
 const f=(y)=>{const g={};let T=0;for(const k of ks){const q=out[k];if((q.a[1]+q.b[1])/2>y){const s=own[k]?.system||'?';(g[s]??=[0,0]);g[s][0]++;g[s][1]+=q.t;T+=q.t}}console.log(y,T,JSON.stringify(g))}; f(1.4);f(1.45);f(1.5);
 for(const w of ['Sphenoid bone','Hyoid bone','Mandible','Seventh cervical vertebra','Clavicle','Vagus nerve (X)','Thyroid gland','Common carotid artery','Sternocleidomastoid muscle','Manubrium']) for(const k of ks) if(own[k]&&en[own[k].id]?.name===w){const q=out[k];console.log(w,k,own[k].id,q.a.map(v=>v.toFixed(3)).join(),q.b.map(v=>v.toFixed(3)).join(),q.t)} }
