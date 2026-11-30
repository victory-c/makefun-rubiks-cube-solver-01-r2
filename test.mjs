// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import {identity,turns,apply,multiply,isSolved,parse,facelets,inverse,rotateCube,rotationFaces} from './cube.mjs';
import {buildTables,twist,flip,slice,rank,phase2} from './tables.mjs';
import {portfolio} from './portfolio.mjs';
for(let m=0;m<18;m++) {
  assert(isSolved(apply(identity(),[m,((m/3)|0)*3+2-m%3])));
  assert.deepEqual(parse(facelets(turns[m])),turns[m]);
  assert.deepEqual(rotateCube(turns[m]),turns[rotationFaces[(m/3)|0]*3+m%3]);
}
let seed=92741;
const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const samples=[];
for(let trial=0;trial<100;trial++) {
  const c=apply(identity(),Array.from({length:18},()=>random(18)));
  assert.deepEqual(parse(facelets(c)),c);
  assert(isSolved(multiply(c,inverse(c))));
  assert.deepEqual(rotateCube(rotateCube(rotateCube(c))),c);
  assert.equal(c.co.reduce((a,b)=>a+b,0)%3,0);
  assert.equal(c.eo.reduce((a,b)=>a+b,0)%2,0);
  samples.push(c);
}
const T=buildTables();
for(const c of samples)for(let m=0;m<18;m++) {
  const next=apply(c,[m]);
  assert.equal(T.tw[twist(c.co)*18+m],twist(next.co));
  assert.equal(T.fl[flip(c.eo)*18+m],flip(next.eo));
  assert.equal(T.sl[slice(c.ep)*18+m],slice(next.ep));
}
for(let i=0;i<50;i++) {
  const c=apply(identity(),Array.from({length:20},()=>phase2[random(10)]));
  for(let k=0;k<10;k++) {
    const next=apply(c,[phase2[k]]);
    assert.equal(T.cp[rank(c.cp)*10+k],rank(next.cp));
    assert.equal(T.ep[rank(c.ep.subarray(0,8))*10+k],rank(next.ep.subarray(0,8)));
    assert.equal(T.sp[rank(c.ep.subarray(8))*10+k],rank(next.ep.subarray(8)));
  }
}
for(const moves of [[],[0],[4],[17],[0,4,7],[0,3,6,9,12,15]]) {
  const c=apply(identity(),moves),answer=portfolio(c,T,50000);
  assert(isSolved(apply(c,answer.moves)));
}
console.log('PASS: move algebra, facelets, rotations, inverses, coordinate transitions, short solves');
if(process.argv.includes('--stress')) {
  let total=0,max=0;
  for(let i=0;i<samples.length;i++) {
    const r=portfolio(samples[i],T);assert(isSolved(apply(samples[i],r.moves)));
    total+=r.moves.length;max=Math.max(max,r.moves.length);
    if((i+1)%10===0)console.log('random solves',i+1,'mean',total/(i+1),'max',max);
  }
}
