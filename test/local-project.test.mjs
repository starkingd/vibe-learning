import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseCliArgs } from '../config.mjs';
import { projectPath, projectSource, projectContext, sameFolder } from '../local-project.mjs';

test('project selection requires a specific local folder', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'vl-project-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const file = path.join(dir,'note.md');
  fs.writeFileSync(file,'test');
  for (const value of [file,'.','',os.homedir(),path.parse(dir).root,'//remote/share',dir+'\0']) {
    assert.equal(projectPath(value),null);
  }
  assert.equal(projectPath('"'+dir+'"'),fs.realpathSync.native(dir));
  assert.ok(sameFolder(dir,dir+path.sep));
  assert.equal(sameFolder('.',process.cwd()),false);
  assert.equal(parseCliArgs(['--project','.']).project,'.');
  assert.equal(parseCliArgs(['--project='+dir]).project,dir);
});

test('only explicit project links supply a fresh, bounded overview', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'vl-context-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  for (const name of ['.env','token.txt','secret.key','main.js']) fs.writeFileSync(path.join(dir,name),'excluded contents');
  fs.mkdirSync(path.join(dir,'src'));
  fs.writeFileSync(path.join(dir,'src','nested.js'),'excluded contents');
  const file=path.join(dir,'README.md');
  fs.writeFileSync(file,'项目入口'+'x'.repeat(3000)+'end-of-file');
  assert.equal(projectContext({sources:[{path:dir}]}),'');
  const topic={sources:[projectSource(projectPath(dir))]};
  const context=projectContext(topic);
  for (const text of ['main.js','src/','项目入口']) assert.ok(context.includes(text));
  assert.doesNotMatch(context,/excluded contents|nested|\.env|secret|token|end-of-file/);
  fs.writeFileSync(file,'updated');
  assert.match(projectContext(topic),/updated/);
});
