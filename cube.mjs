// SPDX-License-Identifier: MIT
// Geometry generates all turns; no embedded move or solution tables.
export const faces = 'URFDLB';
const normal = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
const right = [[1,0,0],[0,0,-1],[1,0,0],[1,0,0],[0,0,1],[-1,0,0]];
const down = [[0,0,1],[0,-1,0],[0,-1,0],[0,0,-1],[0,-1,0],[0,-1,0]];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const stickers = [];
for(let f=0;f<6;f++) for(let r=-1;r<=1;r++) for(let c=-1;c<=1;c++)
  stickers.push({n:normal[f],p:normal[f].map((v,k)=>v+c*right[f][k]+r*down[f][k])});
const key = (p,n) => p.join(',')+':'+n.join(',');
const lookup = new Map(stickers.map((s,i)=>[key(s.p,s.n),i]));
const cornerNames = ['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const edgeNames = ['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
function slots(names) {
  return names.map(name=>{
    const ns=[...name].map(c=>normal[faces.indexOf(c)]);
    const p=[0,1,2].map(k=>ns.reduce((s,n)=>s+n[k],0));
    return ns.map(n=>lookup.get(key(p,n)));
  });
}
const cs=slots(cornerNames), es=slots(edgeNames);
export function identity() {
  return {cp:Uint8Array.from({length:8},(_,i)=>i),co:new Uint8Array(8),
    ep:Uint8Array.from({length:12},(_,i)=>i),eo:new Uint8Array(12)};
}
export function parse(text) {
  const s=text.trim();
  if(!/^[URFDLB]{54}$/.test(s)) throw Error('Invalid cube encoding');
  const cube=identity();
  for(const [names,indices,p,o] of [[cornerNames,cs,cube.cp,cube.co],[edgeNames,es,cube.ep,cube.eo]]) {
    for(let i=0;i<indices.length;i++) {
      const colors=indices[i].map(j=>s[j]).join('');
      let found=false;
      for(let j=0;j<names.length;j++) for(let t=0;t<names[j].length;t++) {
        if([...names[j]].every((c,k)=>c===colors[(k+t)%colors.length])) {p[i]=j;o[i]=t;found=true;}
      }
      if(!found) throw Error('Invalid cubie');
    }
    if(new Set(p).size!==p.length) throw Error('Duplicate cubie');
  }
  return cube;
}
export function multiply(a,b) {
  const out=identity();
  for(let i=0;i<8;i++) {out.cp[i]=a.cp[b.cp[i]];out.co[i]=(a.co[b.cp[i]]+b.co[i])%3;}
  for(let i=0;i<12;i++) {out.ep[i]=a.ep[b.ep[i]];out.eo[i]=a.eo[b.ep[i]]^b.eo[i];}
  return out;
}
const solved=[...faces].map(c=>c.repeat(9)).join('');
export const turns=[];
for(let f=0;f<6;f++) {
  const axis=normal[f];
  const rotate=v=>{const c=cross(axis,v),d=dot(axis,v);return v.map((_,k)=>axis[k]*d-c[k]);};
  const out=[...solved];
  for(let i=0;i<54;i++) {
    const {p,n}=stickers[i];
    const to=dot(p,axis)===1?lookup.get(key(rotate(p),rotate(n))):i;
    out[to]=solved[i];
  }
  const q=parse(out.join('')); let m=identity();
  for(let power=0;power<3;power++) {m=multiply(m,q); turns.push(m);}
}
// A cyclic relabelling of the three spatial axes, preserving handedness.
export const rotationFaces=[2,0,1,5,3,4];
const cycle=v=>[v[2],v[0],v[1]];
const rotation=stickers.map(s=>lookup.get(key(cycle(s.p),cycle(s.n))));
export function rotateCube(c) {
  const before=facelets(c),after=new Array(54);
  for(let i=0;i<54;i++)after[rotation[i]]=faces[rotationFaces[faces.indexOf(before[i])]];
  return parse(after.join(''));
}
export const orientations=[];
for(const ex of normal)for(const ey of normal)if(dot(ex,ey)===0) {
  const ez=cross(ex,ey),transform=v=>v.map((_,k)=>ex[k]*v[0]+ey[k]*v[1]+ez[k]*v[2]);
  const faceMap=normal.map(n=>normal.findIndex(m=>dot(m,transform(n))===1));
  const stickerMap=stickers.map(s=>lookup.get(key(transform(s.p),transform(s.n))));
  orientations.push({faceMap,stickerMap});
}
orientations.sort((a,b)=> {
  const priority=o=>o.faceMap.every((f,i)=>f===i)?-1:o.faceMap.join('');
  return String(priority(a)).localeCompare(String(priority(b)));
});
export function reorient(c,o) {
  const before=facelets(c),after=new Array(54);
  for(let i=0;i<54;i++)after[o.stickerMap[i]]=faces[o.faceMap[faces.indexOf(before[i])]];
  return parse(after.join(''));
}
export function inverse(c) {
  const out=identity();
  for(let i=0;i<8;i++){out.cp[c.cp[i]]=i;out.co[c.cp[i]]=(3-c.co[i])%3;}
  for(let i=0;i<12;i++){out.ep[c.ep[i]]=i;out.eo[c.ep[i]]=c.eo[i];}
  return out;
}
export const moveName = m=>faces[(m/3)|0]+['','2',"'"][m%3];
export function apply(c,moves) {for(const m of moves)c=multiply(c,turns[m]);return c;}
export function isSolved(c) {return c.cp.every((v,i)=>v===i)&&c.ep.every((v,i)=>v===i)&&c.co.every(v=>!v)&&c.eo.every(v=>!v);}
export function facelets(c) {
  const s=[...solved];
  for(const [names,indices,p,o] of [[cornerNames,cs,c.cp,c.co],[edgeNames,es,c.ep,c.eo]])
    for(let i=0;i<p.length;i++) for(let k=0;k<indices[i].length;k++)
      s[indices[i][(k+o[i])%indices[i].length]]=names[p[i]][k];
  return s.join('');
}
