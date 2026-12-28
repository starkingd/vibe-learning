// New scenes pass only their skill and a local content hash to the player.
// Legacy scenes still use a bounded numeric and movement vocabulary.
(() => {
  'use strict';
  const number = (n,min,max,fallback) => typeof n==='number' && Number.isFinite(n) ? Math.max(min,Math.min(max,n)) : fallback;
  const label = (s,len=20) => typeof s==='string' ? s.trim().slice(0,len) : '';
  const own=['trace','stack','flow'];
  const native=id=>own.includes(id);
  const skills = [...own,'tinycharts','teardown','factory-skill','machine-skill','seecode','anatomy','anima','paper'];
  const shapes = ['box','cylinder','gear','wheel','ring','fan','ball'];
  function normalize(m) {
    if(native(m?.skill))return globalThis.VibeInk?.normalize(m)||null;
    if (m?.skill==='paper') return globalThis.VLMotion.paper?.normalize(m) || null;
    if (!skills.includes(m?.skill)) return null;
    const clean = {skill:m.skill, why:label(m.why,100)};
    if(typeof m.artifact==='string'&&/^[a-f0-9]{64}$/.test(m.artifact))return {...clean,artifact:m.artifact};
    if(m.failed==='author'||m.failed==='build')return {...clean,failed:m.failed};
    // Earlier lessons can still play their local part/line data.
    if (m.skill==='factory-skill' && Array.isArray(m.stations)) {
      const rows=m.stations.slice(0,6).filter(a=>Array.isArray(a) && label(a[0]) && Number.isFinite(a[1]) && a[1]>0);
      if (rows.length>=2) clean.stations = rows.map(([name,ct,n])=>[label(name),number(ct,1,10,2),Math.round(number(n,1,4,1))]);
    }
    if (['teardown','machine-skill'].includes(m.skill) && Array.isArray(m.parts)) {
      const rows=m.parts.slice(0,22).filter(a=> Array.isArray(a) && label(a[0]) && shapes.includes(a[1]) &&
        a.length>=8 && a.slice(2,8).every(Number.isFinite) && a.slice(5,8).every(x=>x>0));
      if (rows.length>=2) clean.parts=rows.map(([name,kind,x,y,z,w,h,d,c,spin,slide])=>[
        label(name),kind,...[x,y,z].map(v=>number(v,-500,500,0)),...[w,h,d].map(v=>number(v,.01,500,1)),
        typeof c==='string' && /^#[0-9a-f]{6}$/i.test(c)?c:'#628bb1',number(spin,-6,6,0),number(slide,-150,150,0)
      ]);
    }
    return clean;
  }
  function finish(blocks,mode,available=skills) {
    const [skill,chart]=String(mode).split(':');
    for (const b of blocks) {
      if (b?.t!=='view') continue;
      const m=normalize(b.motion);
      delete b.motionFallback;
      if (!m || (skill==='auto'&&!native(m.skill)) || !available.includes(m.skill) || !['steps','draw'].includes(b.kind) || (skill!=='auto' && skill!==m.skill) || (chart && m.chart!==chart)) {
        if (mode && mode!=='basic' && ['draw','steps'].includes(b.kind)) b.motionFallback=true;
        delete b.motion;
        continue;
      }
      b.motion=m;
    }
    return blocks;
  }
  const scene = m=>!!(m?.stations || m?.parts);
  const expectsScene = m=>['teardown','factory-skill','machine-skill'].includes(m?.skill);
  function effect(name) {
    const move=/^move:(-?\d{1,3}(?:\.\d+)?):(-?\d{1,3}(?:\.\d+)?)$/.exec(name);
    if (move) return {type:'move',dx:number(+move[1],-360,360,0),dy:number(+move[2],-360,360,0)};
    if (['spin','reverse','flow','pulse','lift','trace'].includes(name)) return {type:name};
    return null;
  }
  // A saved upgrade is a separate answer. A title is only a fallback for older
  // copies with a unique source on this page, never for a broken explicit link.
  const isUpgrade=a=>a.upgradeOf||(/^图解 · .+ · .+$/.test(a.q)&&a.blocks?.length===1&&a.blocks[0]?.motion);
  function upgradePage(answers,name,hasNotes=()=>false){
    const byId=new Map(answers.map(a=>[a.id,a]));
    const linked=new Map(), sources=new Map(), parents=new Map();
    const valid=b=>b?.t==='view'&&['steps','draw'].includes(b.kind);
    const roots=new Map(), redirects=new Map();
    const blocks=a=>(Array.isArray(a.blocks)?a.blocks:[]).concat(...(Array.isArray(a.extra)?a.extra:[]).map(x=>x?.blocks||[]));
    for(const a of answers){
      if(isUpgrade(a))continue;
      for(const [block,b] of blocks(a).entries()){
        if(!valid(b))continue;
        roots.set(b,{qa:a.id,block});
        const key=b.title||a.q;
        if(key)sources.set(key,sources.has(key)?null:b);
      }
    }
    for(const a of answers){
      if(!isUpgrade(a))continue;
      const ref=a.upgradeOf,b=a.blocks?.[0];
      if(!valid(b))continue;
      let parent;
      if(ref){
        const origin=byId.get(ref.qa);
        if(origin&&Number.isInteger(ref.block)&&ref.block>=0)parent=blocks(origin)[ref.block];
      }else{
        const m=normalize(b.motion),suffix=m&&name(m);
        const end=' · '+suffix;
        if(suffix&&a.q.endsWith(end))parent=sources.get(a.q.slice('图解 · '.length,-end.length));
      }
      if(valid(parent)&&parent!==b)parents.set(b,parent);
    }
    // Answers are ordered by creation time. Keep the newest version first.
    for(const a of [...answers].reverse()){
      for(const b of blocks(a)){
        if(!valid(b)||!b.motion)continue;
        const m=normalize(b.motion);
        if(!m||m.failed||!(m.artifact||native(m.skill)||m.skill==='paper'||scene(m)))continue;
        const entry={block:b,m};
        const seen=new Set();
        for(let src=b;src&&!seen.has(src);src=parents.get(src)){
          seen.add(src);
          if(!linked.has(src))linked.set(src,[]);
          linked.get(src).push(entry);
          // Only fold a standalone, playable copy once it reaches a real source.
          // Keep annotated copies and broken chains accessible in the stream.
          if(src!==b&&roots.has(src)&&a.blocks?.length===1&&!a.extra?.length&&
             !a.marks?.length&&!a.qmarks?.length&&!a.versions?.length&&!b.kept&&
             !a.anchor&&!a.retell&&!a.lesson&&!a.synthesis&&!hasNotes(a.id)){
            redirects.set(a.id,roots.get(src));
          }
        }
      }
    }
    return {upgrades:linked,redirects,visible:answers.filter(a=>!redirects.has(a.id))};
  }
  const data=globalThis.document?.getElementById('motion-data');
  const info=data ? JSON.parse(data.textContent) : {catalog:[],types:[]};
  globalThis.VLMotion={...info,normalize,finish,upgradePage,isUpgrade,scene,expectsScene,effect,skills,native};
})();
