// SPDX-License-Identifier: MIT
import {apply,inverse,rotateCube,rotationFaces,orientations,reorient} from './cube.mjs';
import {solve} from './search.mjs';
export function simplify(moves) {
  const out=[];
  for(const m of moves) {
    const f=(m/3)|0;let i=out.length-1;
    if(i>=0&&((out[i]/3)|0)!==f&&((out[i]/3)|0)%3===f%3)i--;
    if(i>=0&&((out[i]/3)|0)===f) {
      const power=(out[i]%3+m%3+2)%4;
      if(power===0)out.splice(i,1);else out[i]=f*3+power-1;
    } else out.push(m);
  }
  return out;
}
export function portfolio(cube,tables,budget=1000000,maxTail=12,preBudget=0,allRotations=false,orders=1) {
  let best=null,nodes=0;
  if(maxTail<12) {const seed=solve(cube,tables,100000);best=seed.moves;nodes=seed.nodes;}
  const variants=[];
  for(let inverted=0;inverted<2;inverted++) {
    if(allRotations) {
      const base=inverted?inverse(cube):cube;
      for(const o of orientations) {
        const remap=[];for(let f=0;f<6;f++)remap[o.faceMap[f]]=f;
        variants.push({current:reorient(base,o),remap,inverted});
      }
      continue;
    }
    let current=inverted?inverse(cube):cube;
    let remap=[0,1,2,3,4,5];
    for(let axis=0;axis<3;axis++) {
      variants.push({current,remap,inverted});
      current=rotateCube(current);
      const next=[];for(let f=0;f<6;f++)next[rotationFaces[f]]=remap[f];remap=next;
    }
  }
  function attempt(v,pre,quota,order=0) {
    const c=pre<0?v.current:apply(v.current,[pre]);
    const bound=best?best.length+(pre<0?0:2):32;
    const result=solve(c,tables,quota,bound,maxTail,order);nodes+=result.nodes;
    if(result.moves) {
      let moves=pre<0?result.moves:[pre,...result.moves];
      moves=simplify(moves).map(m=>v.remap[(m/3)|0]*3+m%3);
      if(v.inverted)moves=moves.reverse().map(m=>((m/3)|0)*3+2-m%3);
      if(!best||moves.length<best.length)best=moves;
    }
  }
  for(let order=0;order<orders;order++)for(const v of variants) {
    attempt(v,-1,budget,order);
    if(best&&best.length<=14)return {moves:best,nodes};
  }
  if(preBudget)for(let pre=0;pre<18;pre++)for(const v of variants) {
    attempt(v,pre,preBudget);
    if(best.length<=14)return {moves:best,nodes};
  }
  return {moves:best,nodes};
}
