(() => {
  'use strict';
  const M=globalThis.VLMotion;
  const element=(tag,cls='',text='')=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text)el.textContent=text;
    return el;
  };
  const button=(label,click,cls='')=>{
    const b=element('button',cls,label);
    b.type='button';
    b.onclick=e=>{e.stopPropagation();click(e)};
    return b;
  };
  const helpers={element,button};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function effects(svg) {
    if(!svg)return [];
    return [...svg.querySelectorAll('[data-motion]')].slice(0,48).flatMap(el=>{
      const fx=M.effect(el.getAttribute('data-motion'));
      if(!fx||!['g','circle','rect','line','polyline','polygon','path','ellipse'].includes(el.localName))return [];
      const d=fx.type;
      let from={},to={},ms=2400,direction='alternate',easing='ease-in-out';
      if(d==='flow'||d==='trace'){
        if(typeof el.getTotalLength!=='function')return [];
        let len;
        try {len=el.getTotalLength()} catch{return []}
        if(!(len>0&&len<20000))return [];
        const flow=d==='flow';
        el.style.strokeDasharray=flow?'10 8':len+' '+len;
        from={strokeDashoffset:flow?'0':String(len)};to={strokeDashoffset:flow?'-54':'0'};
        ms=flow?1400:2400;
        if(flow){direction='normal';easing='linear'}
      } else {
        if(el.hasAttribute('transform')||el.style.transform)return [];
        el.style.transformBox='fill-box';el.style.transformOrigin='center';
        if(d==='pulse'){from={transform:'scale(.94)'};to={transform:'scale(1.08)'};ms=900}
        else if(d==='spin'||d==='reverse'){
          from={transform:'rotate(0deg)'};to={transform:'rotate('+(d==='spin'?360:-360)+'deg)'};
          direction='normal';easing='linear';ms=4500;
        } else {
          const dx=fx.dx||0,dy=fx.dy??-14;
          from={transform:'translate(0,0)'};to={transform:'translate('+dx+'px,'+dy+'px)'};ms=1800;
        }
      }
      try {
        const a=el.animate([from,to],{duration:ms,direction,easing,iterations:Infinity});
        a.pause();a.currentTime=d==='trace'?ms:0;
        return [a];
      } catch{return []}
    });
  }
  // Shared lifecycle. A rerender, page change or closed dialog releases the old clocks.
  const live=new Map();
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)live.get(e.target)?.visible(e.isIntersecting);
  });
  function prune(){
    for(const [el,clock] of live) if(!el.isConnected){
      clock.stop();observer.unobserve(el);live.delete(el);
    }
  }
  new MutationObserver(prune).observe(document.body,{childList:true,subtree:true});
  function clock(root,bar,draw,fx) {
    let running=!reduce.matches, visible=false, raf=0, last=0,t=0, rate=1;
    const toggle=button('',()=>{running=!running;sync()});
    const select=element('select');select.setAttribute('aria-label','播放速度');
    for(const f of [.5,1,1.5,2])select.add(new Option(f+'×',String(f),false,f===1));
    select.onchange=()=>{rate=Number(select.value);sync()};
    const tick=now=>{
      if(now-last>=32){
        if(last)t+=Math.min(.1,(now-last)/1000)*rate;
        if(!root.querySelector('.vm-visual[hidden]'))draw(t);
        last=now;
      }
      raf=requestAnimationFrame(tick);
    };
    function sync(){
      toggle.textContent=running?'暂停':'播放';
      toggle.setAttribute('aria-label',running?'暂停动画':'播放动画');
      const play=visible&&running;
      cancelAnimationFrame(raf);last=0;
      if(draw && play) raf=requestAnimationFrame(tick);
      fx.forEach(a=>{a.playbackRate=rate;play?a.play():a.pause()});
    }
    const restart=button('重播',()=>{t=0;draw?.(0);fx.forEach(a=>a.currentTime=0);running=true;sync()});
    for(const el of [toggle,restart,select])el.dataset.vmPlay='';
    bar.append(toggle,restart,select);
    live.set(root,{visible(v){visible=v;sync()},stop(){cancelAnimationFrame(raf);fx.forEach(a=>a.cancel())}});
    observer.observe(root);sync();
  }
  const display=m=>m.skill==='paper'?'Vibe 图表 · '+M.paper.byId.get(m.chart)[1]:M.catalog.find(x=>x.id===m.skill)?.name||m.skill;
  function player(fig,b,upgrade=null,compact=false){
    if(!fig || fig.querySelector(':scope > .vm-player'))return;
    const m=M.normalize(b?.motion);
    if(!m&&!upgrade)return;
    const root=element('div','vm-player');root.dataset.vlExtra='';
    const bar=element('div','vm-controls vm-top');
    const change=upgrade&&button(m?'换个 Skill':'升级动画',upgrade,'vm-change');
    if(!m){
      if(b.motionFallback)bar.append(element('span','vm-muted','升级数据不完整，已保留基础图'));
      bar.append(change);root.append(bar);fig.append(root);return;
    }
    const label=element('strong','vm-name',display(m));
    root.dataset.engine=m.skill;
    label.title=m.why;
    bar.append(label);
    root.append(bar);
    const svg=fig.querySelector('.dw svg');
    const fx=effects(svg);
    let draw=null;
    if(!compact){
      const box=element('div','vm-visual');
      if(m.skill==='paper'){
        M.paper.mount(box,m,helpers);root.append(box);
      } else if(M.scene(m)){
        try{draw=M.stage(box,m,helpers);root.append(box)}
        catch{bar.append(element('span','vm-muted','三维预览不可用，已保留图解'))}
      } else if(M.expectsScene(m))bar.append(element('span','vm-muted','三维数据不完整，显示图解'));
      // A single diagram needs only one surface. Keep the original SVG in the DOM
      // for text anchoring. A stepped figure always keeps its narration visible.
      const original=fig.querySelector(':scope > .dw');
      if(original && b.kind==='draw' && box.parentElement===root){
        let showOriginal=!!original.querySelector('.hl,.cm');
        const swap=button('',()=>{showOriginal=!showOriginal;sync()});
        function sync(){
          original.classList.toggle('vm-off',!showOriginal);
          box.hidden=showOriginal;
          swap.textContent=showOriginal?(m.skill==='paper'?'看图表':'看三维'):'看原图';
          swap.setAttribute('aria-pressed',String(showOriginal));
          for(const el of bar.querySelectorAll('[data-vm-play]'))el.hidden=showOriginal?!fx.length:!draw;
        }
        bar.append(swap);sync();
        if(fx.length||draw)clock(root,bar,draw,fx);
        sync();
      }
      if(m.why)root.append(element('div','vm-why',m.why));
    }
    if((fx.length||draw)&&!live.has(root))clock(root,bar,draw,fx);
    if(!fx.length&&!draw&&m.skill!=='paper'&&!M.expectsScene(m)&&!compact)bar.append(element('span','vm-muted','静态图解'));
    if(change)bar.append(change);
    fig.append(root);
  }
  function preview(el,id){
    el.replaceChildren();
    const m={skill:id};
    if(id==='factory-skill')m.stations=[['裁切',2,1],['冲压',3,1],['装配',6,2],['质检',2,1]];
    else if(id==='teardown')m.parts=[
      ['底壳','cylinder',0,0,-.8,4,4,.4,'#698299'],['密封圈','ring',0,0,-.45,3.8,3.8,.16,'#c87143'],
      ['转轴','cylinder',0,0,0,.5,.5,2.2,'#657889',1],['叶轮','fan',0,0,.14,3.6,3.6,.36,'#8cabb6',1],
      ['面盖','ring',0,0,.67,4,4,.3,'#344d66'],['紧固帽','cylinder',0,0,1.1,.74,.74,.25,'#d69447']];
    else if(id==='machine-skill')m.parts=[
      ['基座','box',0,-.1,-.6,5.6,3.1,.28,'#b8cbd5'],['输入轴','cylinder',-1.14,0,-.2,.6,.6,.9,'#53667d',1],
      ['主齿轮','gear',-1.14,0,.2,2.48,2.48,.54,'#db8046',1],['从齿轮','gear',1.14,0,.2,2.48,2.48,.54,'#678699',-1]];
    const diagrams={
      seecode:'<path d="M124 151H585" stroke="#146d94" stroke-width="5" data-motion="flow"/>'+['浏览器','缓存','服务'].map((s,i)=>'<rect x="'+(55+i*220)+'" y="113" width="163" height="75" rx="10" fill="'+(i===1?'#dcefe8':'white')+'" stroke="#398080"/><text x="'+(136+i*220)+'" y="158">'+s+'</text>').join(''),
      anatomy:['#436f82','#73b5a7','#f0c487'].map((c,i)=>'<g transform="translate(0 '+(-i*47)+')"><g data-motion="move:0:'+(-i*17)+'"><path d="M170 201l200 -64 180 64 -200 64Z" fill="'+c+'" stroke="#294b59"/><path d="M170 201v18l180 64 200 -64v-18l-200 64Z" fill="#576f7e" stroke="#294b59"/></g></g>').join(''),
      tinycharts:'<path d="M146 199L356 95 578 190 360 287Z" fill="#b4d3a0" stroke="#536c45"/><path d="M256 188v-77l96 32v87Z" fill="#f9ecc6"/><path d="M352 230v-87l97-46v87Z" fill="#d1ad7c"/><path d="M239 120l59-66 92 35-37 72Z" fill="#c56d4e" stroke="#673925"/><path d="M353 161l37-72 83 16-27-46-148-5 92 35Z" fill="#995d44"/><path d="M446 182l61 26-106 54-74-25Z" fill="#f2d59a"/><g data-motion="move:30:-13"><circle cx="392" cy="198" r="14" fill="#c57640"/><path d="M392 214v21" stroke="#294b59" stroke-width="17"/></g>',
      anima:'<path d="M127 54Q168 103 127 150T127 256M48 90l79 60-83 65M124 150Q197 79 279 151T452 150L539 150 625 78M539 150l83 82" stroke="#356b72" stroke-width="7" fill="none"/><circle cx="127" cy="150" r="41" fill="#add4bf" stroke="#315c63" data-motion="pulse"/><path d="M155 129 Q204 91 279 151T452 150L539 150 625 78" stroke="#f09848" stroke-width="8" fill="none" data-motion="trace"/><circle cx="127" cy="150" r="13" fill="#256467"/>'
    };
    if(diagrams[id]){
      const node=element('div','dw');
      node.innerHTML='<svg viewBox="0 0 720 300" font-size="22" text-anchor="middle" fill="#244558">'+diagrams[id]+'</svg>';
      el.append(node);
    }
    player(el,{motion:m});
  }
  Object.assign(M,{element,button,player,display,preview});
})();
