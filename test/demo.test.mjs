import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {demoFiles} from '../docs/build-demo.mjs';

test('Pages serves the local player and both lessons from a project subdirectory', async()=>{
  const files=await demoFiles();
  assert.deepEqual([...files.keys()].sort(),[
    '.nojekyll','fan.png','icon.svg','index.html','lesson.css','lesson.js','moon.html',
    'motion/ink.css','motion/ink.js','motion/lab.js','social.png','workbench.css','workbench.js'
  ]);
  for(const name of ['index.html','moon.html']){
    const html=files.get(name).toString();
    assert.match(html,/connect-src 'none'/);
    assert.doesNotMatch(html,/localhost|127\.0\.0\.1|\/api\/|\.\.\//);
    for(const [,link] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
      if(link.startsWith('#')||link.startsWith('https://'))continue;
      const key=link.replace(/^\.\//,'').split('?')[0];
      assert.ok(files.has(key),name+' points to '+link);
    }
  }
  for(const asset of ['motion/ink.css','motion/ink.js','motion/lab.js']){
    assert.deepEqual(files.get(asset),await readFile(new URL('../'+asset,import.meta.url)));
    assert.ok(files.get('index.html').toString().includes(asset+'?v='));
  }
});

test('demo routes mount the live SVG components, including back navigation and an unknown hash',async()=>{
  const files=await demoFiles();
  const tabLinks=[...files.get('index.html').toString().matchAll(/href="(#\w+)"/g)].map(([,hash])=>({
    hash,setAttribute(){this.active=true},removeAttribute(){this.active=false}
  }));
  let selected,change;
  const location={hash:''};
  const player={querySelector:()=>({setAttribute(){}}),replaceChildren:el=>{selected=el.innerHTML}};
  const scope={location,window:{addEventListener:(name,listener)=>{if(name==='hashchange')change=listener}},
    document:{getElementById:()=>player,querySelectorAll:()=>tabLinks,
      createElement:()=>({querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}})}};
  for(const key of ['motion/ink.js','motion/lab.js','workbench.js']){
    runInNewContext(files.get(key).toString(),scope);
  }
  const readme=await readFile(new URL('../README.md',import.meta.url),'utf8');
  for(const [hash,needle] of [['#stack','vi-turn'],['#trace','断开电路'],['#flow','90 → 60'],['#trace','回形针'],['#invalid','前护网']]){
    location.hash=hash;
    change();
    assert.match(selected,/<svg viewBox=/);
    assert.ok(selected.includes(needle));
    const expected=hash==='#invalid'?'#stack':hash;
    assert.deepEqual(tabLinks.filter(t=>t.active).map(t=>t.hash),[expected]);
    assert.ok(readme.includes('https://starkingd.github.io/vibe-learning/'+expected));
  }
});
