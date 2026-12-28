import {createHash} from 'node:crypto';
import {readFileSync, realpathSync, existsSync, lstatSync} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';

export const catalog = JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url),'utf8'));
export const skillHome = path.resolve(process.env.VIBE_LEARNING_MOTION_HOME || path.join(os.homedir(),'.vibe-learning','animation-skills'));
export const runtime = path.join(skillHome,'_build');
export const fromBuild = createRequire(path.join(runtime,'package.json'));
export const gallery = path.join(skillHome,'_gallery');
export const hash = data=>createHash('sha256').update(data).digest('hex');
export function readPackage(item,dir=skillHome) {
  const root = path.join(dir,item.id);
  const manifest=readFileSync(path.join(root,'.vl-manifest'),'utf8');
  if(hash(manifest)!==item.tree) throw Error(item.id+' · 请先安装完整的原版包');
  const files=new Map();
  for (const row of manifest.trimEnd().split('\n')) {
    const name=row.slice(0,-65);
    files.set(name,row.slice(-64));
  }
  const real=realpathSync(root);
  function read(name){
    const file=path.join(root,name);
    if (!files.has(name)||lstatSync(file).isSymbolicLink()||!realpathSync(file).startsWith(real+path.sep)) throw Error('Unknown package resource: '+name);
    const buf=readFileSync(file);
    if(hash(buf)!==files.get(name)) throw Error('Changed package resource: '+name);
    return buf.toString('utf8');
  }
  const instructions=read('SKILL.md');
  return {...item,root,files,read,instructions,ready:true};
}
export function loadSkills(dir=skillHome){
  return catalog.map(item=>{
    try{
      const pkg=readPackage(item,dir);
      const available=existsSync(path.join(dir,'_build','node_modules','esbuild','package.json')) &&
        existsSync(path.join(dir,'_gallery',item.id+'.html'));
      return {...pkg,ready:available};
    }catch{return {...item,ready:false}}
  });
}
