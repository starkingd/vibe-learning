import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { gptOptions, selectGpt } from '../gpt-options.mjs';

const runtime={info:{id:'codex',model:'',effort:''},agentCfg:{bin:'custom',model:'',effort:''}};
const item=(slug,visibility='list',supported=['low','high'])=>({
  slug,visibility,default_reasoning_level:'low',
  supported_reasoning_levels:supported.map(effort=>({effort}))
});
function setup(t) {
  const home=fs.mkdtempSync(path.join(os.tmpdir(),'vl-gpt-'));
  t.after(()=>fs.rmSync(home,{recursive:true,force:true}));
  fs.writeFileSync(path.join(home,'config.toml'),'model = "gpt-demo"\nmodel_reasoning_effort = "high"\n[profiles.alt]\nmodel="gpt-other"\n');
  fs.writeFileSync(path.join(home,'models_cache.json'),JSON.stringify({models:[
    item('gpt-demo'),item('gpt-other','list',['low','medium']),item('gpt-hidden','hide'),item('another-provider'),item('gpt-invalid;')
  ]}));
  return home;
}

test('show GPT options only on Codex GPT and respect explicit startup preferences', t=>{
  const home=setup(t);
  assert.equal(gptOptions({info:{id:'claude',model:'gpt-demo'}},home),null);
  assert.equal(gptOptions({info:{id:'codex',model:'other'}},home),null);
  const options=gptOptions(runtime,home);
  assert.deepEqual(options.models.map(m=>m.id),['gpt-demo','gpt-other']);
  assert.equal(options.model,'gpt-demo');
  assert.equal(options.effort,'high');
  const launch=gptOptions({info:{id:'codex',model:'gpt-other',effort:'medium'}},home);
  assert.equal(launch.model,'gpt-other');
  assert.equal(launch.effort,'medium');
});

test('per-request selections are validated together and never mutate the launcher', t=>{
  const options=gptOptions(runtime,setup(t));
  assert.equal(selectGpt(runtime,options,undefined),runtime);
  for (const model of ['gpt-other','gpt-hidden','other','gpt-invalid;']) {
    assert.equal(selectGpt(runtime,options,{model,effort:'high'}),null);
  }
  assert.equal(selectGpt(runtime,null,{model:'gpt-demo',effort:'low'}),null);
  assert.equal(selectGpt(runtime,options,{model:'gpt-demo',effort:'high"'}),null);
  const chosen=selectGpt(runtime,options,{model:'gpt-other',effort:'medium',bin:'other'});
  assert.deepEqual(chosen.agentCfg,{bin:'custom',model:'gpt-other',effort:'medium'});
  assert.equal(runtime.agentCfg.effort,'');
});
