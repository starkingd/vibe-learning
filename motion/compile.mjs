// The only input received from the answering model is source text. It never
// becomes a host script, an import path on disk or an executable argument.
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import os from 'node:os';
import {fromBuild, gallery, runtime} from './package.mjs';

const run=promisify(execFile);
const js=s=>s.replace(/<\/script/gi,'<\\/script');
const limit=16*1024*1024;
const posix=path.posix;
const modules=new Set(['node:fs','node:path','node:url','fs','path','url']);
const shims={
  fs:'export const {readFileSync,writeFileSync,existsSync,mkdirSync}=globalThis.disk;export default globalThis.disk;',
  path:'export const {join,dirname,resolve,basename}=globalThis.paths;export default globalThis.paths;',
  url:'export const fileURLToPath=s=>String(s).replace(/^file:\\/\\//,"");'
};

// All imports in the author bundle resolve inside a virtual tree. Only the
// trusted, pinned Three.js packages go through the local dependency resolver.
async function bundle(files,entry,three=''){
  const esbuild=fromBuild('esbuild');
  const plugin={name:'studio-sources',setup(b){
    b.onResolve({filter:/.*/},args=>{
      if(args.namespace==='file'&&args.importer){
        if(three==='three170'&&args.path==='three')return {path:path.join(runtime,'node_modules','three170','build','three.module.js')};
        return;
      }
      const id=args.path;
      if (three && /^three(?:\/addons\/[a-zA-Z0-9_/-]+\.js)?$/.test(id)){
        const rel=id==='three'?'build/three.module.js':'examples/jsm/'+id.slice(13);
        return {path:path.join(runtime,'node_modules',three,rel)};
      }
      const name=modules.has(id)?id:id.startsWith('teardown-kit/')?'/sims/kit/'+id.slice(13):posix.resolve('/',posix.dirname(args.importer||'/'),id);
      if(!files.has(name)&&!modules.has(name))throw Error('Unsupported import '+id);
      return {path:name,namespace:'studio'};
    });
    b.onLoad({filter:/.*/,namespace:'studio'},({path:p})=>{
      const text=modules.has(p)?shims[p.replace('node:','')]:files.get(p);
      const loader=p.endsWith('.json')?'json':p.endsWith('.ts')?'ts':'js';
      return {contents:text.replaceAll('import.meta.url',()=>JSON.stringify('file://'+p)),loader};
    });
  }};
  const r=await esbuild.build({entryPoints:[entry],plugins:[plugin],write:false,bundle:true,target:'es2022',
    platform:'browser',format:three?'esm':'iife',legalComments:'none',minify:!!three,
    logLevel:'silent'});
  return r.outputFiles[0].text;
}

function authorFiles(source,entry) {
  const files=new Map();
  const blocks=source.split(/^\/\/ *@file +([a-zA-Z0-9_-]+\.(?:m?js|ts|css|json)) *\r?$/gm);
  if(blocks[0].trim())files.set(entry,blocks[0]);
  for(let i=1;i<blocks.length;i+=2)files.set(posix.join(posix.dirname(entry),blocks[i]),blocks[i+1]);
  if(!files.has(entry))throw Error('Missing '+posix.basename(entry));
  return files;
}

// Original build programs that normally use node:fs run inside QuickJS/WASM.
// No host functions, network, environment variables or real filesystem are linked.
async function virtualBuild(pkg,source){
  const factory=pkg.id==='factory-skill';
  const entry=factory?'/scripts/build.mjs':'/examples/lesson/build.mjs';
  const files=authorFiles(source,factory?'/spec.js':entry);
  for(const name of pkg.files.keys()){
    if(/^(?:kit|runtime|vendor)\/.*\.(?:[mt]?js|ts|css)$/.test(name)||name==='scripts/inline-kit.mjs')files.set('/'+name,pkg.read(name));
  }
  if(factory){
    files.set(entry,pkg.read('scripts/build.mjs'));
    // The original host uses Node vm to collect define(). Here the DES engine
    // and authored spec already share one isolated QuickJS instance.
    files.set('/scripts/lib.mjs',[
      'export function loadSpecFile(){let spec;',
      'const engine=globalThis.FactorySkill;engine.define=s=>{spec=s};',
      'globalThis.loadScene();',
      'if (!spec) throw Error("Call FactorySkill.define once with a spec");',
      'return {spec,plan:engine.plan(spec)}}'
    ].join('\n'));
  }
  const boot=[
    'globalThis.files=Object.assign(Object.create(null),'+JSON.stringify(Object.fromEntries(files))+');',
    'globalThis.process={argv:["node",'+JSON.stringify(entry)+',"/spec.js","/out.html"],cwd:()=>"/examples/lesson",env:{}};',
    'globalThis.console={log(){},info(){},warn(){},error(){},time(){},timeEnd(){}};',
    'function join(...parts){const r=[];for(const p of parts.join("/").split("/")){if(p==="..")r.pop();else if(p&&p!==".")r.push(p)}return "/"+r.join("/")} ',
    'globalThis.paths={join,dirname:s=>s.slice(0,s.lastIndexOf("/"))||"/",resolve:join,basename:s=>s.split("/").pop()};',
    'globalThis.disk={readFileSync(p){if(files[join(p)]==null)throw Error("Missing virtual file: "+p);return files[join(p)]},existsSync:p=>files[join(p)]!=null,mkdirSync(){},writeFileSync(p,s){if(String(p).endsWith(".html"))globalThis.result=String(s)}};',
    factory?files.get('/runtime/des.js')+'\n;globalThis.loadScene=()=>{\n'+source+'\n};':'',
    (await bundle(files,entry)).replace(/^#![^\n]*/,''),
    'globalThis.result;'
  ].join('\n');
  const {getQuickJS,shouldInterruptAfterDeadline}=fromBuild('quickjs-emscripten');
  const vm=(await getQuickJS()).newContext();
  try{
    vm.runtime.setMemoryLimit(192*1024*1024);
    vm.runtime.setMaxStackSize(2*1024*1024);
    vm.runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now()+45000));
    const r=vm.evalCode(boot,'lesson.js');
    if(r.error){
      const err=vm.dump(r.error);r.error.dispose();
      throw Error(String(err?.message||err).slice(0,400));
    }
    try {
      if(vm.typeof(r.value)!=='string')throw Error('No HTML written by build.mjs');
      return vm.getString(r.value);
    } finally {r.value.dispose()}
  }finally{vm.dispose()}
}

async function withTemp(fn){
  const dir=await mkdtemp(path.join(os.tmpdir(),'vl-build-'));
  try{return await fn(dir)}
  finally{await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100})}
}
async function tiny(pkg,source){
  pkg.read('assets/build.py');
  const py=process.env.VL_PYTHON||(process.platform==='win32'?path.join(os.homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','python','python.exe'):'python3');
  return withTemp(async dir=>{
    const out=path.join(dir,'out.html');
    const standalone=source.includes('@@KIT@@');
    const input=path.join(dir,standalone?'lesson.html':'lesson.js');
    if(!standalone)await fromBuild('esbuild').transform(source,{loader:'js',logLevel:'silent'});
    await writeFile(input,source);
    const args=['-I',path.join(pkg.root,'assets/build.py'),input,'-o',out,'--names','TinyCharts',...(standalone?['--standalone']:[])];
    const opts={cwd:dir,windowsHide:true,timeout:20000,env:{...process.env,PYTHONUTF8:'1'}};
    try{await run(py,args,opts)}catch(e){
      if(e.code!=='ENOENT')throw e;
      await run('python',args,opts);
    }
    return readFile(out,'utf8');
  });
}

async function machine(pkg,source){
  const base=pkg.read('kit/template.html');
  const html=source.includes('<!-- lab-kit:start -->')?source:base.replace(/<script type="module">\s*const \{ THREE,[\s\S]*?<\/script>/,()=>'<script type="module">\n'+js(source)+'\n</script>');
  const blocks=Array.from(html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g));
  const body=blocks.at(-1)?.[1];
  if(!body||!body.includes('.start('))throw Error('The machine module must call lab.start()');
  const files=new Map([['/lab-kit.js',pkg.read('kit/lab-kit.js')],['/main.js',"import './lab-kit.js';\n"+body]]);
  const compiled=await bundle(files,'/main.js','three170');
  return html.slice(0,html.indexOf('<script type="importmap">'))+'</head><body><script type="module">'+js(compiled)+'</script></body></html>';
}
async function teardown(pkg,source){
  const files=authorFiles(source,'/sims/lesson/main.js');
  for(const name of pkg.files.keys())if(/^sims\/(?:kit|[\w-]+-shared)\/.*\.js$/.test(name))files.set('/'+name,pkg.read(name));
  const compiled=await bundle(files,'/sims/lesson/main.js','three');
  const shell=await readFile(path.join(gallery,'teardown.html'),'utf8');
  return shell.replace(/<title>.*?<\/title>/,'<title>teardown</title>').replace(/<script type="module">[\s\S]*?<\/script>/,()=>'<style>'+(files.get('/sims/lesson/style.css')||'')+'</style><script type="module">'+js(compiled)+'</script>');
}
async function see(pkg,source){
  const spec=JSON.parse(source);
  if(typeof spec?.type!=='string'||!/^[a-z0-9-]+$/.test(spec.type)||['data','links'].some(k=>typeof spec[k]==='string'))throw Error('Use an inline JSON spec, no data file paths');
  pkg.read('scripts/lib/render.mjs');
  const {renderSpec}=await import(pathToFileURL(path.join(pkg.root,'scripts/lib/render.mjs')).href);
  const r=renderSpec(spec);
  if(!r.ok)throw Error(JSON.stringify(r).slice(0,600));
  return r.html;
}
export async function compile(pkg,source){
  if(typeof source!=='string'||source.length>600000||!source.trim())throw Error('Invalid animation source');
  const build=({tinycharts:tiny,teardown,'factory-skill':virtualBuild,'machine-skill':machine,seecode:see,anatomy:virtualBuild,anima:virtualBuild})[pkg.id];
  const html=await build(pkg,source);
  if(typeof html!=='string'||html.length<500||html.length>limit||!/<script\b/i.test(html))throw Error('Builder produced no interactive page');
  return html.replace(/<link\b[^>]*\bhref=["']https?:[^>]*>/gi,'').replace(/@import\s+(?:url\()?['"]https?:[^;]+;/gi,'');
}
