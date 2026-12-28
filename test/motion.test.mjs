import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readFileSync} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import {catalog,types,loadSkills,publicSkills,motionBrief} from '../motion/skills.mjs';
import {renderTopic} from '../render.mjs';
const sources=catalog.map(s=>({...s,ready:true,instructions:'rule-'+s.id}));
const ctx=vm.createContext({});
const run=f=>vm.runInContext(readFileSync(new URL('../'+f,import.meta.url),'utf8'),ctx);
run('motion/ink.js');
run('motion/lab.js');
run('motion/core.js');
const M=ctx.VLMotion;
M.types=types;
run('motion/paper.js');
run('vendor/factory-des.js');
const view=motion=>({t:'view',kind:'draw',svg:'<svg viewBox="0 0 200 100"/>',motion});
function temp(t){
  const dir=mkdtempSync(path.join(os.tmpdir(),'vl-motion-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return dir;
}

test('basic sends no animation text and strips model overrides without changing SVG',()=>{
  assert.equal(motionBrief(undefined,sources),'');
  assert.equal(motionBrief('basic',sources),'');
  const original=view({skill:'anima'}),b=M.finish([original],'basic')[0];
  assert.equal(b.motion,undefined);assert.equal(b.motionFallback,undefined);
  assert.equal(b.svg,'<svg viewBox="0 0 200 100"/>');
});

test('only verified local skills can be selected and only names are exposed',t=>{
  const dir=temp(t);mkdirSync(path.join(dir,'anima'));
  writeFileSync(path.join(dir,'anima','SKILL.md'),'changed source');
  const missing=loadSkills(dir);
  assert.ok(missing.every(x=>!x.ready));
  for(const x of [null,false,'unknown','../../tmp','__proto__','anima','paper:nope','paper:'])assert.equal(motionBrief(x,missing),null);
  assert.ok(motionBrief('auto',missing).includes('trace'));
  const data=publicSkills(sources);
  assert.equal(data.catalog.length,11);
  assert.ok(!JSON.stringify(data).includes('rule-'));
  writeFileSync(path.join(dir,'topic.json'),JSON.stringify({title:'test'}));
  const html=renderTopic(dir,null,data);
  assert.ok(html.includes('motion-picker')&&!html.includes('__MOTION_JSON__'));
  assert.ok(html.indexOf('/motion/core.js')<html.indexOf('/motion/picker.js'));
});

test('auto leaves the decision to the answering agent for each view. Manual is scoped',()=>{
  const all=motionBrief('auto',sources);
  assert.equal(sources.length,7);
  for(const s of sources){
    const only=motionBrief(s.id,sources);
    assert.ok(!all.includes(s.guide)&&only.includes(s.guide));
    assert.ok(sources.every(o=>o===s||!only.includes(o.guide)));
    assert.equal(M.finish([view({skill:s.id})],s.id)[0].motion.skill,s.id);
  }
  const kinds=['trace','stack','flow'];
  const blocks=M.finish(kinds.map(k=>view(ctx.VibeInk.styles[k].sample)),'auto');
  assert.deepEqual(blocks.map(b=>b.motion.skill),kinds);
  assert.ok(M.finish([view({skill:'tinycharts'})],'auto')[0].motionFallback);
  assert.ok(M.finish([view({skill:'anima'})],'seecode')[0].motionFallback);
  assert.equal(M.finish([view({skill:'auto'})],'auto')[0].motion,undefined);
  assert.equal(M.finish([view({skill:'seecode'})],'auto',[])[0].motion,undefined);
});

test('declarative animation vocabulary and scene sizes are bounded',()=>{
  assert.equal(M.effect('move:999:-480').dx,360);
  for(const x of ['url(x)','inline','scale(2)','move:1:Infinity','constructor','rotate:3'])assert.equal(M.effect(x),null);
  const part=['wheel','wheel',1,2,3,4,5,6,'#a47734',1,-2];
  const m=M.normalize({skill:'teardown',parts:[part,part,['bad','script'],[...part.slice(0,8),'url(https://bad)',4000]],onclick:'bad'});
  assert.equal(m.parts.length,3);
  assert.equal(m.parts[2][9],6);assert.ok(!JSON.stringify(m).includes('bad'));
  assert.ok(!M.scene(M.normalize({skill:'teardown',parts:[part]})));
  const a=M.normalize({skill:'factory-skill',stations:[['A',1,99],['B',16],['C',-1]]});
  assert.equal(a.stations.length,2);assert.equal(a.stations[0][2],4);assert.equal(a.stations[1][1],10);
});

test('factory throughput comes from the event engine and responds to adding capacity',()=>{
  const F=ctx.FactorySkill;
  const p=F.plan({stations:[2,6,3].map((ct,i)=>({id:'s'+i,ct,servers:1,cv:0,buffer:4}))});
  const sim=new F.Sim(p,{release:'capacity'});
  sim.runUntil(120);
  const first=sim.shipped;
  assert.ok(first>0&&sim.list[1].inputs.s0.length>0);
  sim.setServers('s1',2);sim.runUntil(240);
  assert.ok(sim.shipped-first>first);
});

test('all 28 chart families render, update and round-trip as editable data',()=>{
  const p=M.paper,unique=new Set();
  assert.equal(types.length,28);
  for(const [id] of types){
    const m=p.sample(id);
    assert.equal(p.normalize(JSON.parse(JSON.stringify(m))).chart,id);
    assert.ok(motionBrief('paper:'+id,sources).includes(id+'='));
    const a=p.svg(m,0),b=p.svg(m,1);
    assert.notEqual(a,b);
    assert.ok(a.includes('viewBox="0 0 720 338"')&&a.includes('data-vm-index='));
    assert.doesNotMatch(a,/NaN|Infinity|undefined|<script|onerror=|href=/);
    unique.add(a);
  }
  assert.equal(unique.size,28);
  const data=p.sample('flow');data.items[0][0]='<script>x</script>';
  assert.ok(!p.svg(data,0).includes('<script>'));
  for(const m of [{chart:'flow',items:[['a']]},{chart:'funnel',items:[['a',1],['b',2]]},{chart:'sankey',items:[['a',0],['b',0]]}])assert.equal(p.normalize(m),null);
  assert.equal(M.finish([view(data)],'paper:clock')[0].motion,undefined);
});

test('Sankey counts a source once, rejects inconsistent quantities and preserves splits',()=>{
  const spec={skill:'paper',chart:'sankey',unit:'件',items:[['合计',100],['直销',60],['门店',30],['网购',10]],links:[[0,1],[0,2],[0,3]]};
  const m=M.normalize(spec);
  assert.equal(m.items.length,3);
  assert.equal(m.items.reduce((n,row)=>n+row[1],0),100);
  assert.match(M.paper.svg(m,1),/>100件</);
  spec.items[0][1]=150;
  assert.equal(M.normalize(spec),null);
});
