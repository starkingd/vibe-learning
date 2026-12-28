import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src=fs.readFileSync(new URL('../theme.js',import.meta.url),'utf8');
const palette=vm.runInNewContext(src.split('(()=>{')[0]+'\nvlPalette');
const luminance=color=>color.slice(1).match(/../g).map(s=>Number.parseInt(s,16)/255)
  .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0);
function contrast(a,b){
  const [lo,hi]=[luminance(a),luminance(b)].sort((x,y)=>x-y);
  return (hi+.05)/(lo+.05);
}
for(const dark of [false,true]){
  test('custom color is preserved and text stays readable in '+(dark?'dark':'light')+' mode',()=>{
    for(const value of ['#000000','#ffffff','#ffff00','#00ffff','#ff00ff','#ff0000','#00ff00','#0000ff',
      '#757575','#777777','#087b69','#7951c6','#c23b64','#cc5b12','#495361']){
      const colors=palette(value,dark);
      assert.equal(colors.action,value);
      for(const [a,b] of [['action','action-ink'],['accent','accent-ink'],['accent','accent-soft'],
        ['accent','paper'],['accent','sheet'],['ink','paper'],['ink-2','sheet'],['ink-3','paper']]){
        assert.ok(contrast(colors[a],colors[b])>=4.5,value+' '+a+' / '+b);
      }
    }
  });
}
