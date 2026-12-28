import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {motionBrief} from '../motion/skills.mjs';
import {produce} from '../motion/studio.mjs';
const ctx=vm.createContext({});
for (const script of ['ink','lab','core']) vm.runInContext(readFileSync(new URL('../motion/'+script+'.js',import.meta.url),'utf8'),ctx);
const {styles,normalize}=ctx.VibeInk;
const ui={btn:()=>'',figure:svg=>svg};
function draw(m,state={}){return styles[m.skill].draw(m,{i:0,alt:0,spread:72,demand:100,...state},ui)}
test('the three native choices use only the answer, even without the upstream packages',async()=>{
  let calls=0;
  for(const [kind,{sample}] of Object.entries(styles)){
    const spec=normalize(sample);
    assert.equal(spec.skill,kind);
    assert.ok(motionBrief(kind,[]).includes(kind));
    assert.ok(motionBrief('auto',[]).includes(kind));
    assert.deepEqual(normalize(spec),spec);
    const b={t:'view',kind:'draw',motion:spec};
    const text=JSON.stringify(b);
    for (const mode of [kind,'auto']){
      const reply=await produce({text,mode,skills:[],ask:()=>calls++,builder:()=>calls++});
      const result=ctx.VLMotion.finish([JSON.parse(reply)],mode);
      assert.deepEqual(structuredClone(result[0].motion),structuredClone(spec));
    }
    assert.ok(draw(spec).includes('<path'));
  }
  assert.equal(calls,0);
});
test('untrusted input stays literal in SVG or text. malformed comparisons and parts fall back',()=>{
  const bad='</text><script>alert(1)</script>';
  for(const {sample} of Object.values(styles)){
    const m=structuredClone(sample);
    m.items[0][0]=bad;
    m.items[0][m.skill==='trace'?1:2]=bad;
    const html=draw(normalize(m));
    assert.doesNotMatch(html,/<script|onerror=/);
    assert.match(html,/&lt;script&gt;/);
  }
  assert.equal(normalize({...styles.trace.sample,items:[['One','A'],['Two','B']]}),null);
  assert.equal(normalize({...styles.stack.sample,items:[['One','other','abc'],['Two','disk','abc']]}),null);
  assert.equal(normalize({...styles.flow.sample,input:Infinity}),null);
  assert.equal(normalize({...styles.flow.sample,input:0}),null);
});
test('trace only cuts an explicitly interrupted path and stack changes its separation',()=>{
  const {trace,stack}=styles;
  const alternate=draw(trace.sample,{alt:1});
  assert.notEqual(draw(trace.sample),alternate);
  assert.ok(!alternate.includes('vi-run'));
  assert.ok(draw({...trace.sample,cut:null},{alt:1}).includes('vi-run'));
  assert.notEqual(draw(stack.sample,{spread:0}),draw(stack.sample,{spread:100}));
});
test('throughput conserves units and attributes queues to the limiting stations',()=>{
  const m=styles.flow.sample;
  for(const [demand,out,waiting] of [[50,45,0],[100,60,30],[150,60,75]]){
    const got=styles.flow.compute(m,demand);
    assert.equal(got.out,out);
    assert.equal(got.waiting,waiting);
    assert.equal(got.rows.reduce((total,r)=>total+r.queue,got.out),got.incoming);
  }
});
test('manual scene creation attaches only the requested question and the selected guide',async t=>{
  const ac=new AbortController();
  let prompt='';
  const pkg={id:'tinycharts',name:'kit',ready:true,read:name=>name,instructions:'all instructions'};
  const text=JSON.stringify({t:'view',kind:'draw',title:'signal',motion:{type:'timeline'}});
  await assert.rejects(produce({text,question:'Which stage takes longer?',mode:'tinycharts',skills:[pkg],signal:ac.signal,
    ask:async p=>{prompt=p;ac.abort();return {text:'cancel'}}}));
  assert.ok(prompt.includes('Which stage takes longer?'));
  assert.ok(prompt.includes('references/timeline.md'));
  assert.ok(prompt.includes('assets/examples/coffeeTime.js'));
  assert.ok(!prompt.includes('references/clock.md'));
});


test('saved animations stay on their own source figure, even across repeated upgrades',()=>{
  const page=answers=>ctx.VLMotion.upgradePage(answers,m=>m.skill);
  const fig=()=>({t:'view',kind:'draw',title:'同名示意图'});
  const source={id:'source',blocks:[fig(),fig()]};
  const first={id:'first',upgradeOf:{qa:'source',block:1},blocks:[{...fig(),motion:styles.stack.sample}]};
  const second={id:'second',upgradeOf:{qa:'first',block:0},blocks:[{...fig(),motion:styles.trace.sample}]};
  const {upgrades:links,visible,redirects}=page([source,first,second]);
  assert.equal(visible.length,1);
  assert.equal(visible[0],source);
  assert.equal(redirects.get(second.id).qa,source.id);
  assert.equal(redirects.get(second.id).block,1);
  assert.equal(page([source,{...first,marks:[{}]}]).visible.length,2);
  assert.equal(ctx.VLMotion.upgradePage([source,first],m=>m.skill,()=>true).visible.length,2);
  assert.equal(links.has(source.blocks[0]),false);
  assert.equal(links.get(source.blocks[1]).length,2);
  assert.equal(links.get(source.blocks[1])[0].m.skill,'trace');
  assert.equal(links.get(source.blocks[1])[1].m.skill,'stack');
  assert.equal(page([source,second]).visible.length,2);
  assert.equal(page([source,second]).upgrades.has(source.blocks[1]),false);
});

test('legacy upgrades require an unambiguous source and a usable player',()=>{
  const page=answers=>ctx.VLMotion.upgradePage(answers,m=>m.skill);
  const index=answers=>page(answers).upgrades;
  const original={t:'view',kind:'steps',title:'分层图'};
  const item={id:'old',q:'图解 · 分层图 · teardown',blocks:[{...original,motion:{skill:'teardown',artifact:'a'.repeat(64)}}]};
  const qa={id:'q',blocks:[original]};
  assert.equal(page([qa,item]).visible.length,1);
  assert.equal(page([qa,{id:'other',blocks:[{...original}]},item]).visible.length,3);
  assert.equal(index([qa,item]).get(original)[0].m.artifact,'a'.repeat(64));
  assert.equal(index([qa,{id:'other',blocks:[{...original}]},item]).has(original),false);
  assert.equal(index([qa,{...item,upgradeOf:{qa:'gone',block:0}}]).has(original),false);
  item.blocks[0].motion={skill:'teardown',failed:'build'};
  assert.equal(index([qa,item]).has(original),false);
  item.blocks[0].motion={skill:'teardown',brief:'Not built yet'};
  assert.equal(index([qa,item]).has(original),false);
});
