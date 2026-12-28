// A small offline SVG player. Lesson data is text and numbers only.
(() => {
  'use strict';
  const str=(s,n=110)=>typeof s==='string'?s.trim().slice(0,n):'';
  const e=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  const range=(a,b)=>Array.from({length:a},(_,i)=>b(i)).join('');
  const styles = {
    trace:{
      sample:{skill:'trace',title:'断电后，电磁铁为什么会松开回形针？',a:'闭合电路',b:'断开电路',
        items:[['开关','导线接通，形成闭合回路。','开关把电路断开了。','switch'],['线圈','电流通过线圈，产生磁场。','短暂过渡后，电流降至零。','wave'],['铁芯','铁芯被磁化，线圈的磁场增强。','磁场减弱，软铁芯的剩磁通常很小。','magnet'],['回形针','磁力足够大，回形针被吸住。','吸力不足以抵抗重力，回形针掉下。','clip']],cut:1},
      parse(m){
        const a=str(m.a,36),b=str(m.b,36);
        if(!a||!m.items.every(x=>str(x[1])&&(!b||str(x[2]))))return null;
        return {a,b,cut:b&&Number.isInteger(m.cut)&&m.cut>=0&&m.cut<m.items.length?m.cut:null,
          items:m.items.map(x=>[str(x[0],22),str(x[1],240),str(x[2],240),str(x[3],16)])};
      },
      draw(m,s,ui){
        const n=m.items.length,step=+s.i,alt=!!s.alt,off=i=>alt&&m.cut!==null&&i>=m.cut;
        const ink='#184f58',teal='#087669',rust='#ae4b29',mute='#73858a';
        const hop=608/(n-1), at=i=>56+i*hop;
        function glyph(id,x){
          const g={
            switch:'M-22 6h8m27 0h9M-14 6L13 '+(off(x)||m.cut===x+1&&alt?'-13':'6')+'M-18 3v6m36-6v6',
            wave:'M-25 0q6-28 12 0t12 0t12 0t12 0',
            magnet:'M-18-15v13a18 18 0 0 0 36 0v-13h-10v13a8 8 0 0 1-16 0v-13ZM-18-6h10M8-6h10',
            clip:'M-10 11L6-10a5 5 0 1 1 8 6L-3 16a10 10 0 1 1-15-13L1-19a14 14 0 0 1 21 17L5 18',
            eye:'M-24 0Q0-29 24 0Q0 29-24 0ZM-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0',
            cell:'M-22 0Q-22-20 3-20T21 5T-9 18Q-22 15-22 0ZM-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0M14-7l1 1M-4 14l1-1',
            drop:'M0-22C-8-10-18-3-16 7A16 16 0 0 0 16 7C18-3 8-10 0-22ZM-9 5q0 7 7 8',
            heat:'M-13 17q-8-7 0-16t0-16M0 17q-8-7 0-16t0-16M13 17q-8-7 0-16t0-16',
            timer:'M-18 2a18 18 0 1 0 36 0a18 18 0 1 0-36 0M0-8V2l8 5M-5-21H5',
            chip:'M-15-15h30v30h-30ZM-6-6h12V6H-6ZM-8-21v6m16-6v6m0 30v6m-16-6v6m-13-13h6m-6-16h6m30 0h6m-6 16h6',
            packet:'M-21-14h42v28h-42ZM-21-14L0 3l21-17M-21 14l14-16M21 14L7-2',
            filter:'M-22-17h44L6 2v12l-12 5V2Z',
            chart:'M-20-18V18H21M-13 8V2M-2 8v-22M9 8V-4',
            power:'M3-22L-16 2H-2L-6 22L17-5H3Z'
          };
          const move=id==='clip'&&off(x)?'translate(0 10) rotate(20)':'';
          return Object.hasOwn(g,id)?'<path'+(move?' class="vi-drop"':'')+' transform="'+move+'" d="'+g[id]+'" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>':
            '<text y="10" text-anchor="middle" font-size="30" fill="currentColor">'+String(x+1).padStart(2,'0')+'</text>';
        }
        let svg=range(n-1,i=>{
          const x=at(i)+40,end=at(i+1)-40,lost=off(i+1);
          return '<path d="M'+x+' 70H'+end+'" stroke="'+(lost?'#b3bdba':'#8bc4b6')+'" stroke-width="3" />'+
            (lost?'<path d="M-6-7L6 7M6-7L-6 7" transform="translate('+((x+end)/2)+' 70)" stroke="'+rust+'" stroke-width="4"/>':
            '<path class="vi-run" d="M'+x+' 70H'+end+'" stroke="'+teal+'" stroke-linecap="round" stroke-width="6" stroke-dasharray="2 22"/><path d="M'+(end-10)+' 62l11 8-11 8" fill="none" stroke="'+teal+'" stroke-width="3"/>');
        });
        svg+=range(n,i=>{
          const c=off(i)?mute:i===step?rust:ink;
          return '<g data-slot="'+i+'" transform="translate('+at(i)+' 70)" color="'+c+'">'+(i===step?'<circle class="vi-glow" r="46" fill="'+c+'" opacity=".15"/>':'')+
           '<circle r="36" fill="#fffef7" stroke="'+c+'" stroke-width="'+(step===i?4:2)+'"/>'+glyph(m.items[i][3],i)+
           '<text fill="'+c+'" y="77" text-anchor="middle" font-size="20" font-weight="700">'+String(i+1).padStart(2,'0')+'</text></g>';
        });
        return (m.b?'<div class="vi-toggle">'+ui.btn(m.a,'alt',0,!alt)+ui.btn(m.b,'alt',1,alt)+'</div>':'')+
          ui.figure(svg,177,m.items.map(x=>x[0]).join(' → '))+
          '<div class="vi-list">'+m.items.map((x,i)=>ui.btn((i+1)+' · '+x[0],'i',i,i===step)).join('')+'</div>'+
          '<div class="vi-compare">'+[m.a,m.b].map((name,j)=>!name?'':'<div class="'+(alt===!!j?'is-focus':'')+'"><small>'+e(name)+'</small>'+e(m.items[step][j+1])+'</div>').join('')+'</div>'+
          '<div class="vi-pager">'+ui.btn('←','i',(step+n-1)%n,false,ui.en?'Previous':'上一步')+'<strong>'+(step+1)+' / '+n+'</strong>'+ui.btn('→','i',(step+1)%n,false,ui.en?'Next':'下一步')+'</div>';
      }
    }
  };
  function normalize(m){
    if(!m||typeof m.skill!=='string'||!Object.hasOwn(styles,m.skill)||!Array.isArray(m.items)||m.items.length<2||m.items.length>6||
       !m.items.every(v=>Array.isArray(v)&&str(v[0],22))||!str(m.title))return null;
    const parsed=styles[m.skill].parse(m);
    return parsed?{skill:m.skill,title:str(m.title),why:str(m.why,145),...parsed}:null;
  }
  function mount(node,input,lang='zh'){
    const m=normalize(input);
    if(!m)return false;
    const el=document.createElement('div');
    const en=lang==='en',state={i:0,alt:0,spread:72,demand:100,pause:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
    const ui={en,btn:(name,action,value,on,label='')=>'<button type="button" data-action="'+action+'" data-v="'+value+'"'+(on?' class="vi-on"':'')+(label?' aria-label="'+e(label)+'"':' aria-pressed="'+!!on+'"')+'>'+e(name)+'</button>',
      figure:(inner,height,title)=>'<svg viewBox="0 0 720 '+height+'" role="img" aria-label="'+e(title)+'">'+inner+'</svg>'};
    const style=styles[m.skill];
    const playText=()=>state.pause?(en?'Play':'播放'):(en?'Pause':'暂停');
    const render=(prev)=>{
      // Retain the rotor angle when switching parts or changing their separation.
      const angle=el.querySelector('.vi-turn')?.getAnimations?.()[0]?.currentTime;
      el.className='vi vi-'+m.skill+(state.pause?' vi-paused':'');
      el.innerHTML='<div class="vi-top"><b>'+e(m.title)+'</b>'+ui.btn(playText(),'pause',+!state.pause,false,playText())+'</div>'+
       style.draw(m,state,ui);
      el.querySelectorAll('[data-period]').forEach(path=>path.style.animationDuration=path.dataset.period+'s');
      if(angle!=null)el.querySelectorAll('.vi-turn').forEach(part=>{
        const spin=part.getAnimations?.()[0];
        if(spin)spin.currentTime=angle;
      });
      if(prev&&!state.pause){
        style.transition?.(el,m,prev,state);
        if(prev.alt!==state.alt)el.querySelector('.vi-drop')?.animate?.(
          [{transform:'translateY(-9px)'},{transform:'translateY(10px) rotate(20deg)'}],
          {duration:460,easing:'ease-in'}
        );
      }
    };
    el.addEventListener('click',ev=>{
      const b=ev.target.closest('button[data-action],svg [data-slot]');
      if(!b)return;
      const {action='i',v=b.dataset.slot}=b.dataset;
      if(!Object.hasOwn(state,action)||!Number.isFinite(+v))return;
      if(action==='pause'){
        state.pause=!state.pause;
        el.classList.toggle('vi-paused',state.pause);
        b.textContent=playText();
        b.setAttribute('aria-label',playText());
        b.dataset.v=String(+!state.pause);
        return;
      }
      if(+v===state[action])return;
      const previous={...state},navigation=b.closest('.vi-pager')&&b.getAttribute('aria-label');
      state[action]=+v;
      render(previous);
      const target=navigation?el.querySelector('.vi-pager [aria-label="'+navigation+'"]'):
        el.querySelector('[data-action="'+action+'"][data-v="'+v+'"]');
      target?.focus({preventScroll:true});
    });
    render();node.replaceChildren(el);
    return true;
  }
  globalThis.VibeInk={styles,e,str,range,normalize,mount};
})();
