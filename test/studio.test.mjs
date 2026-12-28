import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {loadSkills,catalog} from '../motion/package.mjs';
import {authorPrompt} from '../motion/author.mjs';
import {produce,sendScene,sceneCSP,buildScene} from '../motion/studio.mjs';

function fixture(){
  return catalog.map(p=>({...p,ready:true,instructions:p.id+' first\nfull guide\n'+p.id+' last',
    read:name=>'reference:'+name,files:new Map([['references/kit.md',1]])}));
}
const block=skill=>({t:'view',title:'Test',kind:'draw',alt:'a {curve} with "a label"',svg:'<svg/>',motion:{skill,brief:'question'}});
const setup=async t=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'vibe-studio-'));
  t.after(()=>rm(dir,{recursive:true,force:true,maxRetries:4,retryDelay:100}));
  return {dir,skills:fixture(),mode:'tinycharts',ask:async ()=>({text:'original source'}),builder:async(id,src)=>id+':'+src};
};
test('each original instructions file reaches only its own scene author, intact',()=>{
  const skills=fixture();
  for(const p of skills){
    const prompt=authorPrompt(p,block(p.id));
    assert.ok(prompt.includes(p.instructions));
    assert.ok(!skills.some(x=>x!==p&&prompt.includes(x.instructions)));
    assert.match(prompt,/reference:/);
    assert.ok(!('lines' in p));
  }
});
test('a mixed answer is compiled per view and only validated keys enter lesson JSON',async t=>{
  const opts=await setup(t), seen=[];
  const parts=[JSON.stringify({t:'text',md:'{1}'}),JSON.stringify(block('seecode'),null,2),JSON.stringify(block('teardown'))];
  const text=await produce({...opts,mode:'seecode',text:parts.join('\n'),ask:async prompt=>{seen.push(prompt);return {text:'original source'+seen.length}}});
  const out=text.split('\n').map(s=>JSON.parse(s));
  assert.equal(seen.length,2);
  assert.equal(out[0].md,'{1}');
  assert.equal(out[1].svg,'<svg/>');
  assert.equal(out[1].motion.skill,'seecode');
  assert.match(out[1].motion.artifact,/^[a-f0-9]{64}$/);
  assert.notEqual(out[1].motion.artifact,out[2].motion.artifact);
  assert.ok(!text.includes('original source'));
  const {skill,artifact}=out[1].motion;
  const file=path.join(opts.dir,'data/animations',skill+'-'+artifact+'.html');
  assert.equal(await readFile(file,'utf8'),'seecode:original source1');
  const reply={writeHead(code,headers){this.code=code;this.headers=headers},end(){}};
  await sendScene(reply,skill,opts.dir,artifact);
  assert.equal(reply.code,200);
  assert.equal(reply.headers['Content-Security-Policy'],sceneCSP);
  assert.ok(!sceneCSP.includes('allow-same-origin'));
  await sendScene(reply,skill,opts.dir,'../other');
  assert.equal(reply.code,404);
  await writeFile(file,'unexpected change');
  await sendScene(reply,skill,opts.dir,artifact);
  assert.equal(reply.code,404);
});
test('basic, paper and text never invoke a scene author. Manual choice wins. No exhibit fallback',async t=>{
  const opts=await setup(t);
  const text=JSON.stringify(block('teardown'));
  let calls=0;
  opts.ask=async()=>{calls++;return {text:'data'}};
  for(const mode of [undefined,'basic','paper','paper:sankey','trace','stack','flow','auto'])assert.equal(await produce({...opts,mode,text}),text);
  await produce({...opts,text:'{"t":"text","md":"ABC"}'});
  assert.equal(calls,0);
  const out=JSON.parse(await produce({...opts,mode:'anima',text,builder:async()=>{throw Error('invalid document')}}));
  assert.equal(calls,2);
  assert.deepEqual(out.motion,{skill:'anima',why:'',failed:'build'});
  const signal=AbortSignal.abort();
  await assert.rejects(produce({...opts,text,signal}));
  assert.equal(calls,2);
});
test('failed build can be repaired once using the actual compiler diagnostic',async t=>{
  const opts=await setup(t);
  const text=JSON.stringify(block('tinycharts'));
  const out=await produce({...opts,text,ask:async s=>({text:s.includes('missing draw function')?'fixed':'bad'}),
    builder:async(_,src)=>{if(src==='bad')throw Error('missing draw function');return 'final HTML'}});
  assert.ok(JSON.parse(out).motion.artifact);
});
const sources={
  tinycharts:p=>p.read('assets/examples/coffee.js'),
  teardown:p=>p.read('sims/v8-live/main.js'),
  'factory-skill':p=>p.read('examples/drone-line/spec.js'),
  'machine-skill':p=>p.read('examples/turbofan.html').split('<script type="module">').pop().split('</script>')[0],
  seecode:()=>JSON.stringify({type:'sankey',title:'分流',links:[['A','B',60],['A','C',40]]}),
  anatomy:p=>p.read('examples/push-button/build.mjs'),
  anima:p=>p.read('examples/neuron/build.mjs')
};
const installed=loadSkills();
for(const pkg of installed){
  test('local original build · '+pkg.id,{skip:!pkg.ready},async()=>{
    const prompt=authorPrompt(pkg,block(pkg.id));
    assert.ok(prompt.includes(pkg.read('SKILL.md')));
    const html=await buildScene(pkg.id,sources[pkg.id](pkg));
    assert.match(html,/<script\b/i);
    assert.ok(html.length>35000);
    assert.doesNotMatch(html,/<script[^>]+src="https?:/);
    assert.notEqual(html.indexOf('<'),-1);
  });
}
test('the virtual compiler does not resolve local files or data paths',{skip:!installed.every(x=>x.ready)},async()=>{
  await assert.rejects(buildScene('teardown','import "node:child_process";'),/Unsupported import/);
  await assert.rejects(buildScene('anatomy','import fs from "node:fs";fs.readFileSync("C:/local.json")'),/Missing virtual file/);
  await assert.rejects(buildScene('seecode','{"type":"sankey","links":"outside.csv"}'),/inline/);
});
