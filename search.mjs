// SPDX-License-Identifier: MIT
import {apply} from './cube.mjs';
import {rank,twist,flip,slice,phase2} from './tables.mjs';
import {cornerCoordinate} from './corners.mjs';
// Opposite faces commute. Keep exactly one of the two possible orders.
const allowed=(face,last)=>face!==last && !(last>=3&&face===last-3);
export function solve(cube,T,limit=1000000,bound=32,maxTail=12,order=0) {
  const {tw,fl,sl,cp,ep,sp,ts,fs,tf,cs,es,ce,ecomb}=T;
  const C=T.corner;
  const path=[],tail=[],trace=[];let best=null,nodes=0,stop=false,ceiling=limit,n1=0,n2=0,leaves=0;
  function dfs2(c,e,s,depth,last,level) {
    n2++;
    nodes++;
    if(nodes>ceiling&&(best||bound<32)){stop=true;return false;}
    if(cs[c*24+s]>depth||es[e*24+s]>depth||ce[c*70+ecomb[e]]>depth)return false;
    if(depth===0)return c===0&&e===0&&s===0;
    const ci=c*10,ei=e*10,si=s*10;
    for(let k=0;k<10;k++) {
      const m=phase2[k],face=(m/3)|0;
      if(!allowed(face,last))continue;
      tail[level]=m;
      if(dfs2(cp[ci+k],ep[ei+k],sp[si+k],depth-1,face,level+1))return true;
      if(stop)return false;
    }
    return false;
  }
  function finish(length,last) {
    leaves++;
    // Phase-one paths are rare enough that full cubies are needed only here.
    const c=apply(cube,path.slice(0,length));
    const pc=rank(c.cp),pe=rank(c.ep.subarray(0,8)),ps=rank(c.ep.subarray(8));
    const lo=Math.max(cs[pc*24+ps],es[pe*24+ps]);
    const hi=Math.min(maxTail,(best?best.length:bound)-1-length);
    for(let d=lo;d<=hi;d++) {
      if(dfs2(pc,pe,ps,d,last,0)) {
        best=path.slice(0,length).concat(tail.slice(0,d));
        return;
      }
      if(stop)return;
    }
  }
  function dfs1(t,f,s,depth,last,level,p,o) {
    n1++;
    nodes++;
    if(nodes>ceiling&&(best||bound<32)){stop=true;return;}
    if(ts[t*495+s]>depth||fs[f*495+s]>depth||tf[t*2048+f]>depth)return;
    if(C&&C.dist[p*C.N+o]>(best?best.length:bound)-1-level)return;
    if(depth===0) {if(t===0&&f===0&&s===0)finish(level,last);return;}
    if(depth<5&&t===0&&f===0&&s===0)return;
    if(best&&level+depth>=best.length)return;
    const ti=t*18,fi=f*18,si=s*18;
    for(let faceIndex=0;faceIndex<6;faceIndex++) {
      const face=(faceIndex+order*(level+1))%6;
      if(!allowed(face,last))continue;
      for(let pi=0;pi<3;pi++) {
        const power=(pi+order)%3;
        const m=face*3+power;path[level]=m;
        if(depth===1&&(face===0||face===3||power===1))continue;
        const np=C?C.perm[p*18+m]:0,no=C?C.add[o*C.N+C.delta[p*18+m]]:0;
        dfs1(tw[ti+m],fl[fi+m],sl[si+m],depth-1,face,level+1,np,no);
        if(stop)return;
      }
    }
  }
  const t=twist(cube.co),f=flip(cube.eo),s=slice(cube.ep);
  const h=Math.max(ts[t*495+s],fs[f*495+s],tf[t*2048+f]);
  for(let d=h;d<=14;d++) {
    stop=false;ceiling=Math.floor(limit*(d-h+1)/(15-h));
    dfs1(t,f,s,d,-1,0,rank(cube.cp),cornerCoordinate(cube));
    trace.push({d,n1,n2,leaves,best:best?.length});
    if(best&&best.length<=d)break;
  }
  if(!best&&bound===32)throw Error('Search failed to solve cube');
  return {moves:best,nodes,trace};
}
