// One browser preference for the project list, courses and all learning pages.
function vlPalette(hex,dark){
  const rgb=s=>s.slice(1).match(/../g).map(x=>parseInt(x,16));
  const mix=(a,b,t)=>{
    const to=rgb(b);
    return '#'+rgb(a).map((x,i)=>Math.round(x+(to[i]-x)*t).toString(16).padStart(2,'0')).join('');
  };
  const light=s=>rgb(s).reduce((sum,c,i)=>{
    const x=c/255;
    return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  },0);
  const ratio=(x,y)=>(Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  const white='#ffffff',black='#000000',fg=dark?white:black;
  const tint=(base,amount)=>mix(base,hex,amount);
  const sheet=dark?tint('#1a1a1a',.065):white;
  const paper=dark?tint('#101010',.046):tint('#fafafa',.045);
  const soft=tint(sheet,dark ? .14 : .105);
  // Preserve the exact swatch on actions. Adapt link text for tinted surfaces.
  const surface=(dark?Math.max:Math.min)(light(soft),light(sheet),light(paper));
  function text(color,min){
    for(let i=0;i<100;i+=2){
      const candidate=mix(color,fg,i/100);
      if(ratio(light(candidate),surface)>=min)return candidate;
    }
    return fg;
  }
  const accent=text(hex,4.6);
  return {
    accent,'accent-soft':soft,'accent-ink':dark?black:white,
    action:hex,'action-ink':light(hex)>.179?black:white,
    paper,sheet,ink:text(tint(dark?'#f7f7f7':'#191919',.16),9),
    'ink-2':text(tint(dark?'#cacaca':'#505050',.21),5),
    'ink-3':text(tint(dark?'#b5b5b5':'#696969',.18),4.5),
    rule:tint(dark?'#343434':'#dddddd',.105),
    'code-bg':tint(dark?'#242424':'#f2f2f2',.06),
    'r-contains':accent,focus:accent,line:accent,dot:mix(sheet,accent,.44),
    sel:accent+(dark?'52':'2e'),shadow:'0 6px 24px '+(dark?'#00000040':accent+'12'),
    brand:mix(hex,black,Math.max(0,light(hex)-.23)*.72),
  };
}

(()=>{
  'use strict';
  const presets=[['经典蓝','#304acb'],['松石绿','#087b69'],['紫罗兰','#7951c6'],
    ['玫瑰红','#c23b64'],['琥珀橙','#cc5b12'],['石墨灰','#495361']];
  const key='vl-theme-v1',base=presets[0][1],root=document.documentElement;
  const valid=s=>/^#[0-9a-f]{6}$/i.test(s);
  const dark=matchMedia('(prefers-color-scheme: dark)');
  function read(){
    try{const value=localStorage.getItem(key);if(valid(value))return value.toLowerCase()}catch{}
    return base;
  }
  let saved=read(),current=saved,properties=[];
  function paint(value){
    current=value;
    const colors=value===base?{}:vlPalette(value,dark.matches);
    for(const k of properties)if(!(k in colors))root.style.removeProperty('--'+k);
    properties=Object.keys(colors);
    for(const k of properties)root.style.setProperty('--'+k,colors[k]);
    root.toggleAttribute('data-vl-theme',value!==base);
  }
  paint(saved);
  dark.addEventListener('change',()=>paint(current));
  const button=document.getElementById('theme-button');
  const dialog=document.createElement('dialog');
  dialog.id='theme-panel';
  dialog.setAttribute('aria-labelledby','theme-title');
  dialog.innerHTML=`
    <form>
      <header><h2 id="theme-title">主题配色</h2><button type="button" class="reset">恢复默认</button></header>
      <div class="palette" role="group" aria-label="预设颜色"></div>
      <div class="custom">
        <label for="theme-color">自定义</label>
        <div class="field">
          <input type="color" id="theme-color" aria-label="自定义颜色">
          <input type="text" id="theme-hex" aria-label="十六进制色号" autocomplete="off" spellcheck="false" maxlength="7">
        </div>
      </div>
      <p role="status" hidden></p>
      <footer><button type="button" class="cancel">取消</button><button type="submit">应用配色</button></footer>
    </form>`;
  document.body.append(dialog);
  const get=selector=>dialog.querySelector(selector);
  const picker=get('#theme-color'),hex=get('#theme-hex'),apply=get('[type=submit]'),note=get('p');
  const swatches=presets.map(([label,value])=>{
    const swatch=document.createElement('button');
    swatch.type='button';
    swatch.style.setProperty('--swatch',value);
    swatch.innerHTML='<span aria-hidden="true"></span>'+label;
    swatch.onclick=()=>choose(value);
    get('.palette').append(swatch);
    return swatch;
  });
  function choose(value,typing=false){
    paint(value);
    picker.value=value;
    if(!typing)hex.value=value.toUpperCase();
    swatches.forEach((el,i)=>el.setAttribute('aria-pressed',String(presets[i][1]===value)));
    note.hidden=true;
    apply.disabled=false;
    hex.removeAttribute('aria-invalid');
  }
  button.onclick=()=>{
    choose(saved);
    dialog.showModal();
    (get('[aria-pressed=true]')||hex).focus({preventScroll:true});
  };
  const dismiss=()=>{paint(saved);dialog.close()};
  get('.cancel').onclick=dismiss;
  get('.reset').onclick=()=>choose(base);
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  };
  picker.oninput=()=>choose(picker.value);
  hex.oninput=()=>{
    const value='#'+hex.value.trim().replace(/^#/,'').toLowerCase();
    if(valid(value)){choose(value,true);return}
    hex.setAttribute('aria-invalid','true');
    apply.disabled=true;
    note.textContent='请输入 6 位色号，例如 #087B69';
    note.hidden=false;
  };
  get('form').onsubmit=e=>{
    e.preventDefault();
    if(apply.disabled)return;
    try{localStorage.setItem(key,current)}catch{
      note.textContent='当前浏览器无法保存配色。';
      note.hidden=false;
      return;
    }
    saved=current;
    dialog.close();
  };
  function sync(){
    saved=read();
    if(!dialog.open)paint(saved);
  }
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()});
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
})();
