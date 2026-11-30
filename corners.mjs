// SPDX-License-Identifier: MIT
// Full corner permutation plus the twists of five labelled corners.
// Forgetting three twists is a quotient of the cube graph (nine goal states).
import {turns} from './cube.mjs';
import {rank} from './tables.mjs';
const count=5,N=3**count;
export function cornerCoordinate(c) {
  const o=new Uint8Array(count);
  for(let i=0;i<8;i++)if(c.cp[i]<count)o[c.cp[i]]=c.co[i];
  let v=0;for(let i=0;i<count;i++)v=v*3+o[i];return v;
}
export function cornerDatabase() {
  const fact=[1,1,2,6,24,120,720,5040];
  const perm=new Uint16Array(40320*18),delta=new Uint16Array(40320*18);
  const add=new Uint16Array(N*N);
  for(let a=0;a<N;a++)for(let b=0;b<N;b++) {
    let x=a,y=b,v=0,power=1;
    for(let k=0;k<count;k++){v+=((x%3+y%3)%3)*power;x=(x/3)|0;y=(y/3)|0;power*=3;}
    add[a*N+b]=v;
  }
  for(let p=0;p<40320;p++) {
    const pool=[0,1,2,3,4,5,6,7],cp=[];let v=p;
    for(let k=7;k>=0;k--){const j=(v/fact[k])|0;v%=fact[k];cp.push(pool.splice(j,1)[0]);}
    for(let m=0;m<18;m++) {
      const q=new Uint8Array(8),o=new Uint8Array(count);
      for(let j=0;j<8;j++) {
        q[j]=cp[turns[m].cp[j]];
        if(q[j]<count)o[q[j]]=turns[m].co[j];
      }
      perm[p*18+m]=rank(q);let d=0;for(let j=0;j<count;j++)d=d*3+o[j];delta[p*18+m]=d;
    }
  }
  const dist=new Uint8Array(40320*N).fill(255),queue=new Uint32Array(40320*N);
  let take=0,put=1;dist[0]=0;queue[0]=0;
  while(take<put) {
    const state=queue[take++],p=((state/N)|0)*18,o=(state%N)*N,d=dist[state]+1;
    for(let m=0;m<18;m++) {
      const next=perm[p+m]*N+add[o+delta[p+m]];
      if(dist[next]===255){dist[next]=d;queue[put++]=next;}
    }
  }
  return {perm,delta,add,dist,N};
}
