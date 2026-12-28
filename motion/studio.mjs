import path from 'node:path';
import {readFile,mkdir,writeFile,realpath} from 'node:fs/promises';
import {Worker} from 'node:worker_threads';
import {gallery,hash,catalog} from './package.mjs';
import {authorPrompt} from './author.mjs';

export function buildScene(id,source,signal){
  return new Promise((resolve,reject)=>{
    signal?.throwIfAborted();
    const worker=new Worker(new URL('./build-worker.mjs',import.meta.url),{workerData:{id,source},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:384}});
    const abort=()=>finish({error:'cancelled'});
    const timer=setTimeout(()=>finish({error:'Build timed out'}),75000);
    let ended=false;
    function finish({html,error}){
      if(ended)return;
      ended=true;
      clearTimeout(timer);signal?.removeEventListener('abort',abort);
      worker.terminate().catch(()=>{});
      if(html)resolve(html);else reject(Error(error||'Build failed'));
    }
    worker.once('message',finish);
    worker.once('error',e=>finish({error:e.message}));
    worker.once('exit',()=>finish({error:'Builder stopped'}));
    signal?.addEventListener('abort',abort,{once:true});
  });
}

// Align with the streaming QA parser, preserving prose and code fences outside each object.
function* objects(text){
  let start=0,level=0,quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='\\')i++;else if(c==='"')quoted=false;continue}
    if(level&&c==='"')quoted=true;
    else if(c==='{'){if(!level)start=i;level++}
    else if(c==='}'&&level&&!--level){
      let b;
      try{b=JSON.parse(text.slice(start,i+1))}catch{continue}
      if(b?.t==='view'&&['steps','draw'].includes(b.kind))yield {b,start,end:i+1};
    }
  }
}

async function storeScene(dir,id,html){
  const key=hash(html);
  const dest=path.join(dir,'data','animations');
  await mkdir(dest,{recursive:true});
  if(!((await realpath(dest)).startsWith((await realpath(dir))+path.sep)))throw Error('Invalid project destination');
  const target=path.join(dest,id+'-'+key+'.html');
  try{await writeFile(target,html,{flag:'wx'})}
  catch(e){if(e.code!=='EEXIST'||hash(await readFile(target))!==key)throw e}
  return key;
}
export async function produce({text,mode,skills,dir,ask,signal,question='',status=()=>{},builder=buildScene}){
  if(!mode||['basic','auto','trace','stack','flow','paper'].includes(mode.split(':')[0]))return text;
  const views=[...objects(text)];
  let out='',at=0,index=0;
  for(const {b,start,end} of views){
    signal?.throwIfAborted();
    const m=b.motion||{};
    const id=mode;
    const pkg=skills.find(x=>x.id===id&&x.ready);
    index++;
    if(!pkg){
      if(id!=='paper')delete b.motion;
    }else{
      const info={skill:id,why:typeof m.why==='string'?m.why.slice(0,140):''};
      let repair=null;
      try{
        for(let round=0;round<2;round++){
          status(pkg.name+' · '+(round?'正在修复构建':'正在制作动画')+' '+index+'/'+views.length);
          const reply=await ask(authorPrompt(pkg,b,repair,question));
          signal?.throwIfAborted();
          if(!reply||reply.error)throw Error('author');
          const source=reply.text.trim().replace(/^\x60\x60\x60[^\n]*\n/,'').replace(/\s*\x60\x60\x60\s*$/,'');
          status(pkg.name+' · 正在构建互动场景');
          let html;
          try{html=await builder(id,source,signal)}
          catch(e){
            if(round||signal?.aborted)throw e;
            repair={source,error:String(e.message).slice(0,600)};
            continue;
          }
          signal?.throwIfAborted();
          info.artifact=await storeScene(dir,id,html);
          break;
        }
      }catch(e){
        signal?.throwIfAborted();
        info.failed=e.message==='author'?'author':'build';
      }
      b.motion=info;
    }
    out+=text.slice(at,start)+JSON.stringify(b);
    at=end;
  }
  return out+text.slice(at);
}

export const sceneCSP="sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'none'";
// No message goes from the lesson into an exhibit. Only report load state out.
const monitor='<script>(()=>{const fail=e=>parent.postMessage({vlScene:"error",webgl:/webgl.*context|context.*webgl/i.test(String(e?.message||e?.reason||""))},"*");addEventListener("error",fail);addEventListener("unhandledrejection",fail)})();</script>';
export async function sendScene(res,id,dir=null,key=null){
  try{
    if(!catalog.some(p=>p.id===id)||dir&&!/^[a-f0-9]{64}$/.test(key))throw Error();
    const root=dir?path.join(dir,'data','animations'):gallery;
    const file=path.join(root,(dir?id+'-'+key:id)+'.html');
    if(!((await realpath(file)).startsWith((await realpath(dir||root))+path.sep)))throw Error();
    const buf=await readFile(file);
    if(dir&&hash(buf)!==key)throw Error();
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store',
      'Content-Security-Policy':sceneCSP,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
      'Permissions-Policy':'camera=(),microphone=(),geolocation=(),payment=(),usb=()'});
    // Insert after the doctype so the upstream page stays in standards mode.
    res.end(buf.toString('utf8').replace(/^(\s*<!doctype[^>]*>)?/i,lead=>lead+monitor));
  }catch{
    res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});
    res.end('这份动画暂时无法打开，请重新生成。');
  }
}
