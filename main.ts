// SPDX-License-Identifier: MIT
import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parse,apply,isSolved,moveName} from './cube.mjs';
import {buildTables} from './tables.mjs';
import {portfolio} from './portfolio.mjs';
const input=process.env.MAKEFUN_INPUT_DIR??'/input';
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const tables=buildTables();
for(const id of readdirSync(input).sort()) {
  const cube=parse(readFileSync(join(input,id,'cube.txt'),'utf8'));
  const result=portfolio(cube,tables);
  if(!isSolved(apply(cube,result.moves)))throw Error('Internal replay failed: '+id);
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(join(output,id,'solution.txt'),result.moves.map(moveName).join(' ')+'\n');
  console.error(id,result.moves.length,result.nodes);
}
