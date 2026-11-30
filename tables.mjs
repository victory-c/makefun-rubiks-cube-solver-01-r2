// SPDX-License-Identifier: MIT
import {turns} from './cube.mjs';
export const phase2 = [0,1,2,4,7,9,10,11,13,16];
const fact=[1];for(let i=1;i<=12;i++)fact[i]=fact[i-1]*i;
export function rank(p) {
  let v=0;
  for(let i=0;i<p.length-1;i++) {let n=0;for(let j=i+1;j<p.length;j++)n+=p[j]<p[i];v=v*(p.length-i)+n;}
  return v;
}
function unrank(v,n) {
  const pool=Array.from({length:n},(_,i)=>i),p=[];
  for(let i=n-1;i>=0;i--) {const k=(v/fact[i])|0;v%=fact[i];p.push(pool.splice(k,1)[0]);}
  return p;
}
export function twist(co) {let v=0;for(let i=0;i<7;i++)v=v*3+co[i];return v;}
export function flip(eo) {let v=0;for(let i=0;i<11;i++)v=v*2+eo[i];return v;}
const masks=[3840];
for(let m=0;m<4096;m++)if(m!==3840&&m.toString(2).replaceAll('0','').length===4)masks.push(m);
const maskIndex=new Int16Array(4096).fill(-1);masks.forEach((m,i)=>maskIndex[m]=i);
export function slice(ep) {let m=0;for(let i=0;i<12;i++)if(ep[i]>=8)m|=1<<i;return maskIndex[m];}
function orientationTable(n,base,length,which) {
  const t=new Uint16Array(n*18);
  for(let v=0;v<n;v++) {
    let x=v,sum=0;const p=new Uint8Array(length);
    for(let i=length-2;i>=0;i--){p[i]=x%base;sum+=p[i];x=(x/base)|0;}
    p[length-1]=(base-sum%base)%base;
    for(let m=0;m<18;m++) {
      const move=turns[m],perm=which==='co'?move.cp:move.ep,ori=move[which];let w=0;
      for(let i=0;i<length-1;i++)w=w*base+(p[perm[i]]+ori[i])%base;
      t[v*18+m]=w;
    }
  }
  return t;
}
function permTable(n,which,offset=0) {
  const size=fact[n],t=new Uint16Array(size*10);
  for(let v=0;v<size;v++) {
    const p=unrank(v,n),q=new Uint8Array(n);
    for(let m=0;m<10;m++) {
      const perm=turns[phase2[m]][which];
      for(let i=0;i<n;i++)q[i]=p[perm[i+offset]-offset];
      t[v*10+m]=rank(q);
    }
  }
  return t;
}
// Breadth-first exact distances on a Cartesian-product abstraction.
function distances(a,na,b,nb,width) {
  const d=new Uint8Array(na*nb).fill(255),q=new Uint32Array(na*nb);
  let take=0,put=1;q[0]=0;d[0]=0;
  while(take<put) {
    const state=q[take++],x=((state/nb)|0)*width,y=(state%nb)*width,depth=d[state]+1;
    for(let m=0;m<width;m++) {
      const next=a[x+m]*nb+b[y+m];
      if(d[next]===255){d[next]=depth;q[put++]=next;}
    }
  }
  return d;
}
export function buildTables() {
  const tw=orientationTable(2187,3,8,'co'),fl=orientationTable(2048,2,12,'eo');
  const sl=new Uint16Array(495*18);
  for(let s=0;s<495;s++)for(let m=0;m<18;m++) {
    let mask=0;for(let i=0;i<12;i++)if(masks[s]&(1<<turns[m].ep[i]))mask|=1<<i;
    sl[s*18+m]=maskIndex[mask];
  }
  const cp=permTable(8,'cp'),ep=permTable(8,'ep'),sp=permTable(4,'ep',8);
  const cmasks=[15];
  for(let m=0;m<256;m++)if(m!==15&&m.toString(2).replaceAll('0','').length===4)cmasks.push(m);
  const ci=new Int16Array(256);cmasks.forEach((m,i)=>ci[m]=i);
  const comb=new Uint16Array(70*10),ecomb=new Uint8Array(40320);
  for(let i=0;i<70;i++)for(let k=0;k<10;k++) {
    let m=0;for(let j=0;j<8;j++)if(cmasks[i]&(1<<turns[phase2[k]].ep[j]))m|=1<<j;
    comb[i*10+k]=ci[m];
  }
  for(let i=0;i<40320;i++) {
    const p=unrank(i,8);let m=0;for(let j=0;j<8;j++)if(p[j]<4)m|=1<<j;ecomb[i]=ci[m];
  }
  return {tw,fl,sl,cp,ep,sp,ecomb,
    ce:distances(cp,40320,comb,70,10),
    ts:distances(tw,2187,sl,495,18),fs:distances(fl,2048,sl,495,18),
    tf:distances(tw,2187,fl,2048,18),
    cs:distances(cp,40320,sp,24,10),es:distances(ep,40320,sp,24,10)};
}
