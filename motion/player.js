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
  function watchButton(fig,versions){
    const opener=button('看动画',()=>openViewer(opener,versions),'vm-watch');
    opener.setAttribute('aria-haspopup','dialog');
    opener.title='查看升级动画 · '+display(versions[0].m);
    opener.dataset.vlExtra='';
    let head=fig.querySelector(':scope > .step-head');
    if(!head){
      head=element('div','vm-fig-head');
      const title=fig.querySelector(':scope > .vt');
      fig.prepend(head);
      if(title)head.append(title);
    }
    head.insertBefore(opener,head.querySelector('[data-step-ask]'));
  }
  function openViewer(opener,versions){
    const dialog=element('dialog','vm-dialog vm-viewer');
    dialog.id='vm-viewer';
    dialog.setAttribute('aria-labelledby','vm-viewer-title');
    const header=element('header'),title=element('h2');
    title.id='vm-viewer-title';
    const stage=element('div','vm-body vm-watch-body');
    const close=button('关闭',()=>dialog.close(),'vm-close');
    const replay=button('重播',()=>show(current),'vm-plain');
    let current=0;
    header.append(title);
    if(versions.length>1){
      const select=element('select');
      select.setAttribute('aria-label','切换动画版本');
      versions.forEach(({m},i)=>select.add(new Option((i===0?'最新':'版本 '+(versions.length-i))+' · '+display(m),String(i))));
      select.onchange=()=>show(Number(select.value));
      header.append(select);
    }
    header.append(replay,close);
    dialog.append(header,stage);
    const remove=()=>{
      if(dialog.open)return;
      dialog.remove();
      if(opener.isConnected)opener.focus({preventScroll:true});
    };
    dialog.addEventListener('close',remove,{once:true});
    dialog.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();dialog.close()}
    });
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    });
    function show(index){
      current=index;
      const {block,m}=versions[index];
      title.textContent=block.title||display(m)||'升级动画';
      title.title=title.textContent;
      stage.replaceChildren();
      stage.scrollTop=0;
      stage.classList.toggle('vm-cinema',!!m.artifact);
      if(m.artifact)showScene(stage,m.skill,m.artifact,title.textContent,true);
      else if(M.native(m.skill))globalThis.VibeInk.mount(stage,m);
      else player(stage,block);
    }
    document.body.append(dialog);
    dialog.showModal();
    close.focus({preventScroll:true});
    show(0);
  }
  function player(fig,b,upgrade=null,compact=false,versions=[]){
    if(!fig || fig.querySelector(':scope > .vm-player'))return;
    const m=M.normalize(b?.motion);
    if(!m&&!upgrade)return;
    const root=element('div','vm-player');root.dataset.vlExtra='';
    const bar=element('div','vm-controls vm-top');
    if(versions.length)watchButton(fig,versions);
    const change=upgrade&&button(m||versions.length?'换个 Skill':'升级动画',upgrade,'vm-change');
    if(!m){
      if(b.motionFallback&&!versions.length)bar.append(element('span','vm-muted','已保留基础图，可再次升级'));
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
      if(M.native(m.skill)){
        root.append(box);globalThis.VibeInk.mount(box,m);
      }else if(m.artifact){
        root.append(box);showScene(box,m.skill,m.artifact,b.title||display(m));
      }else if(m.failed){
        bar.append(element('span','vm-muted',m.failed==='author'?'动画创作未完成，保留图解':'原版动画构建失败，保留图解'));
      }else if(m.skill==='paper'){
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
          swap.textContent=showOriginal?(m.artifact||M.native(m.skill)?'看动画':m.skill==='paper'?'看图表':'看三维'):'看原图';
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
    if(!M.native(m.skill)&&!m.artifact&&!m.failed&&!fx.length&&!draw&&m.skill!=='paper'&&!M.expectsScene(m)&&!compact)bar.append(element('span','vm-muted','静态图解'));
    if(change)bar.append(change);
    fig.append(root);
  }
  // One origin-isolated document per exhibit. Keep native kit controls and
  // the authored camera. Only the outer bounds scale to fit a narrow column.
  function showScene(el,id,key,caption,viewer=false) {
    const stage=element('section','vm-film');
    const tools=element('div','vm-film-tools');
    const label=element('span','',caption||'互动作品');
    const box=element('div','vm-screen');
    const frame=element('iframe');
    frame.title=caption||id;
    frame.setAttribute('sandbox','allow-scripts');
    frame.referrerPolicy='no-referrer';
    frame.loading=key&&!viewer?'lazy':'eager';
    const src=key?'api/animation/'+id+'/'+key:'/motion/example/'+id;
    const message=element('p','vm-frame-message','正在载入…');
    const modal=el.closest('dialog');
    let failed=false;
    frame.onload=()=>{if(!failed)message.hidden=true};
    const replay=button('重新播放',()=>{failed=false;message.textContent='正在载入…';message.hidden=false;frame.src=src},'vm-plain');
    const zoom=button('放大',()=>expand(!stage.classList.contains('is-expanded')),'vm-plain');
    function expand(wide) {
      stage.classList.toggle('is-expanded',wide);
      stage.closest('dialog')?.classList.toggle('vm-wide',wide);
      zoom.textContent=wide?'还原':'放大';
      zoom.setAttribute('aria-pressed',String(wide));
      zoom.focus({preventScroll:true});
    }
    stage.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&stage.classList.contains('is-expanded')){e.preventDefault();e.stopPropagation();expand(false)}
    });
    tools.append(label,replay,zoom);
    box.append(frame,message);
    if(!viewer)stage.append(tools);
    stage.append(box);el.append(stage);
    const resize=()=>{
      const w=box.clientWidth,h=box.clientHeight;
      if(!w||!h)return;
      const nativeWidth=['teardown','factory-skill','machine-skill'].includes(id)?1090:740;
      const nativeHeight=key?640:({anatomy:975,anima:708,seecode:815}[id]||650);
      const ratio=Math.min(1,w/nativeWidth,h/nativeHeight);
      frame.style.width=Math.round(w/ratio)+'px';
      frame.style.height=Math.round(h/ratio)+'px';
      frame.style.transform='scale('+ratio+')';
    };
    const observer=new ResizeObserver(resize);
    const monitor=e=>{
      if(e.source!==frame.contentWindow||e.data?.vlScene!=='error')return;
      failed=true;message.hidden=false;
      message.textContent=e.data.webgl?'浏览器未能启动 WebGL 2，无法播放这个三维场景。':'场景运行出错，试试重新播放或换个 Skill。';
    };
    window.addEventListener('message',monitor);
    const cleanup=new MutationObserver(()=>{
      if(stage.isConnected)return;
      observer.disconnect();window.removeEventListener('message',monitor);cleanup.disconnect();
      if(modal&&!modal.querySelector('.is-expanded'))modal.classList.remove('vm-wide');
    });
    cleanup.observe(document.body,{childList:true,subtree:true});
    observer.observe(box);
    frame.src=src;
    resize();
  }
  function preview(el,id){
    el.replaceChildren();
    const pkg=M.catalog.find(x=>x.id===id&&x.ready);
    if(pkg)showScene(el,id,null,pkg.example||pkg.name);
  }
  Object.assign(M,{element,button,player,display,preview});
})();
