// SPDX-License-Identifier: MIT
import {apply} from './cube.mjs';
import {rank,twist,flip,slice,phase2} from './tables.mjs';
// Opposite faces commute: retain exactly one ordering.
const allowed=(face,last)=>face!==last && !(last>=3&&face===last-3);
export function solve(cube,T,limit=1000000,bound=32) {
  const {tw,fl,sl,cp,ep,sp,ts,fs,tf,cs,es,ce,ecomb}=T;
  const path=[],tail=[];let best=null,nodes=0,stop=false,ceiling=limit;
  function dfs2(c,e,s,depth,last,level) {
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
    // Reconstruct full cubies only at subgroup endpoints.
    const c=apply(cube,path.slice(0,length));
    const pc=rank(c.cp),pe=rank(c.ep.subarray(0,8)),ps=rank(c.ep.subarray(8));
    const lo=Math.max(cs[pc*24+ps],es[pe*24+ps],ce[pc*70+ecomb[pe]]);
    const hi=Math.min(12,(best?best.length:bound)-1-length);
    for(let d=lo;d<=hi;d++) {
      if(dfs2(pc,pe,ps,d,last,0)) {
        best=path.slice(0,length).concat(tail.slice(0,d));return;
      }
      if(stop)return;
    }
  }
  function dfs1(t,f,s,depth,last,level) {
    nodes++;
    if(nodes>ceiling&&(best||bound<32)){stop=true;return;}
    if(ts[t*495+s]>depth||fs[f*495+s]>depth||tf[t*2048+f]>depth)return;
    if(depth===0) {if(t===0&&f===0&&s===0)finish(level,last);return;}
    // A short subgroup-only suffix belongs in phase two instead.
    if(depth<5&&t===0&&f===0&&s===0)return;
    if(level+depth>=(best?best.length:bound))return;
    const ti=t*18,fi=f*18,si=s*18;
    for(let face=0;face<6;face++) {
      if(!allowed(face,last))continue;
      for(let power=0;power<3;power++) {
        const m=face*3+power;
        if(depth===1&&(face===0||face===3||power===1))continue;
        path[level]=m;
        dfs1(tw[ti+m],fl[fi+m],sl[si+m],depth-1,face,level+1);
        if(stop)return;
      }
    }
  }
  const t=twist(cube.co),f=flip(cube.eo),s=slice(cube.ep);
  const h=Math.max(ts[t*495+s],fs[f*495+s],tf[t*2048+f]);
  for(let d=h;d<=12;d++) {
    stop=false;ceiling=Math.floor(limit*(d-h+1)/(13-h));
    dfs1(t,f,s,d,-1,0);
    if(best&&best.length<=d)break;
  }
  if(!best&&bound===32)throw Error('Search failed to solve cube');
  return {moves:best,nodes};
}
