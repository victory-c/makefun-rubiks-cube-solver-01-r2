// SPDX-License-Identifier: MIT
import {apply,inverse,rotateCube,rotationFaces} from './cube.mjs';
import {solve} from './search.mjs';
export function simplify(moves) {
  let current=moves;
  for(;;) {
    const out=[];
    for(const m of current) {
      const f=(m/3)|0;let i=out.length-1;
      if(i>=0&&((out[i]/3)|0)!==f&&((out[i]/3)|0)%3===f%3)i--;
      if(i>=0&&((out[i]/3)|0)===f) {
        const power=(out[i]%3+m%3+2)%4;
        if(power===0)out.splice(i,1);else out[i]=f*3+power-1;
      } else out.push(m);
    }
    if(out.length===current.length)return out;
    current=out;
  }
}
export function portfolio(cube,tables,budget=1000000,preBudget=100000) {
  let best=null,nodes=0;
  const variants=[];
  for(let inverted=0;inverted<2;inverted++) {
    let current=inverted?inverse(cube):cube;
    let remap=[0,1,2,3,4,5];
    for(let axis=0;axis<3;axis++) {
      variants.push({current,remap,inverted});current=rotateCube(current);
      const next=[];for(let f=0;f<6;f++)next[rotationFaces[f]]=remap[f];remap=next;
    }
  }
  function attempt(v,pre,quota) {
    const c=pre<0?v.current:apply(v.current,[pre]);
    const result=solve(c,tables,quota,best?best.length+(pre<0?0:2):32);
    nodes+=result.nodes;
    if(result.moves) {
      let moves=pre<0?result.moves:[pre,...result.moves];
      moves=simplify(moves).map(m=>v.remap[(m/3)|0]*3+m%3);
      if(v.inverted)moves=moves.reverse().map(m=>((m/3)|0)*3+2-m%3);
      if(!best||moves.length<best.length)best=moves;
    }
  }
  for(const v of variants) {
    attempt(v,-1,budget);
    if(best&&best.length<=16)return {moves:best,nodes};
  }
  // Premove trials sample different corners of the bounded search tree.
  // Once at the generator's maximum scramble length, spend no more on
  // diversification. This leaves margin under the whole-set wall limit.
  if(best.length<=18)return {moves:best,nodes};
  for(let pre=0;pre<18;pre++)for(const v of variants) {
    attempt(v,pre,preBudget);
    if(best.length<=18)return {moves:best,nodes};
  }
  return {moves:best,nodes};
}
