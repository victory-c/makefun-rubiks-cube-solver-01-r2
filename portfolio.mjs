// SPDX-License-Identifier: MIT
import {inverse,rotateCube,rotationFaces} from './cube.mjs';
import {solve} from './search.mjs';
export function portfolio(cube,tables,budget=1000000) {
  let best=null,nodes=0;
  for(let inverted=0;inverted<2;inverted++) {
    let current=inverted?inverse(cube):cube;
    let remap=[0,1,2,3,4,5];
    for(let axis=0;axis<3;axis++) {
      const result=solve(current,tables,budget,best?best.length:32);
      nodes+=result.nodes;
      if(result.moves) {
        let moves=result.moves.map(m=>remap[(m/3)|0]*3+m%3);
        if(inverted)moves=moves.reverse().map(m=>((m/3)|0)*3+2-m%3);
        if(!best||moves.length<best.length)best=moves;
      }
      if(best&&best.length<=14)return {moves:best,nodes};
      current=rotateCube(current);
      const next=[];for(let f=0;f<6;f++)next[rotationFaces[f]]=remap[f];remap=next;
    }
  }
  return {moves:best,nodes};
}
