// Generate the repository art directly from the player's sample, including its real layer geometry.
import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
const scope={};
for(const name of ['ink','lab']){
  runInNewContext(readFileSync(new URL('../motion/'+name+'.js',import.meta.url),'utf8'),scope);
}
const {stack}=scope.VibeInk.styles;
let drawing='';
stack.draw(stack.sample,{i:1,spread:92},{btn:()=>'',figure:svg=>{drawing=svg;return ''}});
drawing=drawing.replace(/ data-(?:slot|layer|lead)="\d+"/g,'').replaceAll('font-size="24"','font-size="26"');
const fonts='system-ui, -apple-system, Segoe UI, Microsoft YaHei, PingFang SC, sans-serif';
const title='风扇里，哪一层在推动空气？';
const wordmark='<g fill="none" stroke="#155957" stroke-width="4" stroke-linejoin="round"><path d="M2 10 22 1 42 10 22 19ZM2 20 22 29 42 20M2 30 22 39 42 30"/></g>';

export function artwork(layout){
  const small=layout==='mobile',share=layout==='share';
  const w=small?720:share?1280:1200,h=small?804:share?640:406;
  const label=small?'translate(46 48)':share?'translate(64 151)':'translate(56 75)';
  const figure=small?'translate(22 265) scale(1.05)':share?'translate(606 68) scale(1.04)':'translate(592 12) scale(.79)';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc">
  <title id="title">Vibe Learning · ${title}</title>
  <desc id="desc">风扇从前到后分为护网、扇叶、转子、定子线圈和底座，扇叶在旋转。点开后可以拆合风扇，逐层查看作用。</desc>
  <defs>
    <pattern id="dots" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.15" fill="#bed2c9"/></pattern>
  </defs>
  <style>@media(prefers-reduced-motion:no-preference){.vi-turn{animation:spin 7s linear infinite}}@keyframes spin{to{transform:rotate(360deg)}}</style>
  <rect width="100%" height="100%" rx="16" fill="#faf9f2"/>
  <rect x="${small?12:576}" y="${small?263:12}" width="${small?696:w-588}" height="${small?530:h-24}" fill="url(#dots)"/>
  <g font-family="${fonts}" fill="#123f43">
    <g transform="${label}">
      <g transform="translate(0 1) scale(${small?1.05:.84})">${wordmark}</g>
      <text x="${small?60:48}" y="${small?36:29}" font-size="${small?41:33}" font-weight="760" letter-spacing="-1">Vibe Learning</text>
      <text y="${small?116:127}" font-size="${small?45:39}" font-weight="750" letter-spacing="-1">${title}</text>
      <g transform="translate(0 ${small?187:212})" fill="#a6441f">
        <text font-size="${small?32:26}" font-weight="650">打开互动拆解</text>
        <path d="M${small?208:174} -10h44m-13-13 13 13-13 13" fill="none" stroke="#a6441f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>
    <g transform="${figure}">${drawing}</g>
  </g>
</svg>\n`;
}
for(const [layout,name] of [['desktop','cover'],['mobile','cover-mobile']]){
  writeFileSync(new URL('images/'+name+'.svg',import.meta.url),artwork(layout));
}
// Optional social PNG regeneration uses a separately installed copy of Sharp.
if(process.argv.includes('--social')){
  const {createRequire}=await import('node:module');
  const sharp=createRequire(import.meta.url)('sharp');
  await sharp(Buffer.from(artwork('share'))).png().toFile(fileURLToPath(new URL('demo/fan.png',import.meta.url)));
}
