import {parentPort,workerData} from 'node:worker_threads';
import {readPackage,catalog} from './package.mjs';
import {compile} from './compile.mjs';
try{
  const pkg=readPackage(catalog.find(x=>x.id===workerData.id));
  const html=await compile(pkg,workerData.source);
  parentPort.postMessage({html});
}catch(e){
  parentPort.postMessage({error:String(e.message||e).slice(0,640)});
}
