import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createReader,readExcerpt} from '../source-access.mjs';

const dir=fs.mkdtempSync(path.resolve('vl-reader-'));
const project=path.join(dir,'project'), file=path.join(project,'demo.py');
const external=path.join(dir,'other.md');
fs.mkdirSync(project);
fs.writeFileSync(file,'# hello\npassword = "omit"\nvalue = 42\n'+'X'.repeat(12000));
fs.writeFileSync(external,'outside');
test.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
const scope={mode:'project',roots:[project]};
const read=(p,args={},access=scope)=>readExcerpt({path:p,...args},access).text;

test('source reader: numbered, filtered, bounded, redacted excerpts',()=>{
  assert.equal(read(file,{start:3,lines:1}),'3 | value = 42\n');
  assert.equal(read(file,{find:'VALUE'}),'3 | value = 42\n');
  assert.doesNotMatch(read(file),/omit/);
  assert.match(read(project),/demo\.py/);
  assert.ok(read(file).length<=4000);
});

test('source reader: permissions and path boundaries',()=>{
  const full={mode:'full'};
  assert.throws(()=>read(external));
  assert.throws(()=>read(file,{},{mode:'off'}));
  assert.throws(()=>read(path.join(project,'..','other.md')));
  assert.match(read(external,{},full),/outside/);
  for (const name of ['.env','.env.local','credentials.json','key.pem','binary.txt','unknown.bin']) {
    const f=path.join(project,name);
    fs.writeFileSync(f,name==='binary.txt'?'\0':'private');
    assert.throws(()=>read(f,{},full));
  }
  assert.doesNotMatch(read(project),/credentials|\.env|key\.pem/);
  const link=path.join(project,'alias');
  fs.symlinkSync(dir,link,'junction');
  assert.throws(()=>read(path.join(link,'other.md')));
  assert.throws(()=>read(path.join(link,'other.md'),{},full));
  fs.unlinkSync(link);
  const hard=path.join(project,'hard.md');
  fs.linkSync(external,hard);
  assert.throws(()=>read(hard));
  fs.unlinkSync(hard);
});

test('source reader: isolated grants, revocation and history without contents',()=>{
  const reader=createReader();
  const a=reader.grant('topic','project',[project]), b=reader.grant('topic','full',[]), c=reader.grant('other','full',[]);
  const call=(g,path)=>reader.rpc(g.token,{method:'tools/call',id:2,params:{name:'read_source',arguments:{path}}});
  assert.equal(call(a,external).result.isError,true);
  assert.match(call(b,external).result.content[0].text,/outside/);
  assert.equal(reader.history('topic').length,2);
  assert.doesNotMatch(JSON.stringify(reader.history('topic')),/outside/);
  assert.deepEqual(reader.history('other'),[]);
  a.close();
  assert.equal(call(a,file),null);
  assert.equal(reader.valid(b.token),true);
  reader.revoke('topic');
  assert.equal(call(b,file),null);
  assert.equal(reader.valid(c.token),true);
});
