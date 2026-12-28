// Build only the public, self-contained lesson. No installation or learner data is read.
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = ['.nojekyll','index.html','moon.html','icon.svg','lesson.js','lesson.css','social.png','fan.png',
  'workbench.css','workbench.js','motion/ink.js','motion/lab.js','motion/ink.css'];

export async function demoFiles() {
  const bundle = new Map();
  for (const name of files) {
    const path = name.startsWith('motion/') ? name : 'docs/demo/'+name;
    bundle.set(name,await readFile(join(root,path)));
  }
  // Source HTML opens directly from a checkout. Pages is mounted under /vibe-learning/.
  const html = bundle.get('index.html').toString().replaceAll('../../motion/', 'motion/')
    .replace(/(href|src)="([^"]+\.(?:css|js))"/g, (_,attr,name) => {
      const revision = createHash('sha256').update(bundle.get(name)).digest('hex').slice(0,10);
      return attr+'="'+name+'?v='+revision+'"';
    });
  bundle.set('index.html', Buffer.from(html));
  return bundle;
}

export async function buildDemo(directory) {
  const base=resolve(directory);
  if ([resolve(root),resolve(root,'docs/demo')].includes(base)) throw Error('Choose a separate demo output folder.');
  for (const [name,bytes] of await demoFiles()) {
    const target = join(base,name);
    await mkdir(dirname(target),{recursive:true});
    await writeFile(target,bytes);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw Error('Usage: node docs/build-demo.mjs <output-directory>');
  await buildDemo(process.argv[2]);
}
