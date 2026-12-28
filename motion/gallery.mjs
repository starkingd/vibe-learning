// Only shipped, pinned sources are passed to upstream command-line builds.
import {catalog,readPackage,runtime,gallery,hash} from './package.mjs';
import {compile} from './compile.mjs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import path from 'node:path';
const run=promisify(execFile);
const phone={
  type:'exploded',title:'手机里的四层结构',motion:'reveal',
  parts:[{label:'底壳',kind:'housing',w:150,d:300,t:16,r:26},
    {label:'电池',kind:'battery',w:118,d:140,t:8,y:50},
    {label:'主板',kind:'board',w:118,d:110,t:4,y:-80,focal:true},
    {label:'屏幕',kind:'display',w:150,d:300,t:8,r:26}]
};
async function example(p){
  const cli=async (...args)=>run(process.execPath,args,{cwd:p.root,windowsHide:true,timeout:90000,
    env:{...process.env,TEARDOWN_DEPS:path.join(runtime,'node_modules'),TEARDOWN_OUT:path.join(gallery,'bundles')}});
  switch(p.id){
    case 'teardown':
      await cli('sims/build.mjs','v8-live');
      return readFile(path.join(gallery,'bundles/dist/v8-live.html'),'utf8');
    case 'tinycharts': return compile(p,p.read('assets/examples/coffee.js'));
    case 'machine-skill': return compile(p,p.read('examples/turbofan.html'));
    case 'factory-skill': return compile(p,p.read('examples/drone-line/spec.js'));
    case 'seecode':return compile(p,JSON.stringify(phone));
    case 'anima':
    case 'anatomy':{
      const dir=p.id==='anima'?'neuron':'arcade-cabinet';
      const prefix='examples/'+dir+'/';
      // Use the audited upstream build directly on an isolated copy. No user source here.
      const dirOut=path.join(gallery,'bundles',p.id);
      for(const name of p.files.keys()){
        if(!(name.startsWith('kit/')||name.startsWith(prefix)||name==='scripts/inline-kit.mjs')||!/[.](?:m?js|css|ts)$/.test(name))continue;
        const dest=path.join(dirOut,name);
        await mkdir(path.dirname(dest),{recursive:true});
        await writeFile(dest,p.read(name));
      }
      await cli(path.join(dirOut,prefix,'build.mjs'),'--light');
      return readFile(path.join(dirOut,prefix,dir+'-light.html'),'utf8');
    }
  }
}
await mkdir(gallery,{recursive:true});
for(const item of catalog){
  if(!process.argv[2]&&item.id==='tinycharts')continue;
  if(process.argv[2]&&!process.argv.slice(2).includes(item.id))continue;
  try{
    const p=readPackage(item);
    for(const name of p.files.keys())p.read(name);
    const html=await example(p);
    const out=path.join(gallery,p.id+'.html');
    await writeFile(out+'.new',html);
    await rename(out+'.new',out);
    console.log(p.id,Buffer.byteLength(html),hash(html).slice(0,12));
  }catch(e){
    console.error(item.id,e.stack?.slice(0,750));
    process.exitCode=1;
  }
}
