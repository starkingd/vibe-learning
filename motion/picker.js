(() => {
  'use strict';
  const M=globalThis.VLMotion,{element,button}=M;
  const $=id=>document.getElementById(id);
  const trigger=$('motion-picker'), key='vl:motion:v1';
  const available=M.catalog.filter(o=>o.ready).map(o=>o.id);
  const valid=v=>['basic','auto',...available].includes(v)||M.types.some(([id])=>v==='paper:'+id);
  let current='basic';
  try{current=sessionStorage.getItem(key)||current}catch{}
  const via=new URLSearchParams(location.search).get('animation');
  if(valid(via))current=via;
  if(!valid(current))current='basic';
  const title=v=>v==='basic'?'基础版':v==='auto'?'Agent 自动':v.startsWith('paper:')?M.paper.byId.get(v.slice(6))[1]:M.catalog.find(s=>s.id===v)?.name;
  const reflect=()=>{
    const slow=M.catalog.some(item=>item.id===current&&!item.local&&item.id!=='paper');
    trigger.textContent='动画 · '+title(current)+(slow?' · 逐图制作':'');
    trigger.title=trigger.textContent;
    trigger.dataset.level=current==='basic'?'basic':'plus';
    trigger.setAttribute('aria-label','动画效果，'+(current==='basic'?'基础版':'升级版，'+title(current)));
  };
  function set(v){
    if(!valid(v))return;
    current=v;
    try{sessionStorage.setItem(key,v)}catch{}
    reflect();
  }
  const dialog=element('dialog','vm-dialog');
  dialog.id='motion-dialog';
  dialog.setAttribute('aria-labelledby','vm-heading');
  document.body.append(dialog);
  trigger.hidden=false;trigger.setAttribute('aria-controls',dialog.id);
  const stop=e=>e.stopPropagation();
  dialog.addEventListener('keydown',stop);
  dialog.addEventListener('click',stop);
  const descriptions={
    auto:'按问题选追因果、拆结构或看流量。下方是可操作的追因果样例。',
    trace:'改变一个条件，对照每一步，找到结果不同的原因。',
    stack:'展开部件、观察位置和作用。图形按结构示意绘制。',
    flow:'改变投入量，观察每道工序的负荷和新增积压。',
    tinycharts:'手绘场景与状态变化。官方免费版，个人学习使用。',
    teardown:'旋转视角，沿装配轴拆开外壳和内部零件。',
    'factory-skill':'观察机架装配、电子测试和整机装配的合流，改变工位节拍查看瓶颈。',
    'machine-skill':'观察同一输入怎样驱动多个部件。',
    seecode:'从物件分层到系统调用，使用原版 SeeCode 排版和动效。',
    anatomy:'用等距视图和分层运动看清物件结构。',
    anima:'用局部放大、剖面和信号轨迹解释微观机制。',
    paper:'Vibe Learning 独立绘制。点选数据、查看规则或导出 SVG。'
  };
  let request;
  dialog.onclose=()=>{dialog.classList.remove('vm-wide');request?.abort();request=null;dialog.replaceChildren()};
  function open(one=null,initial=current){
    if(dialog.open)return;
    let value=one&&initial==='basic'?'auto':initial, last=value==='basic'?'auto':value;
    const header=element('header'),h=element('h2','',one?'升级这一幅图':'动画效果');
    h.id='vm-heading';
    header.append(h,button('关闭',()=>dialog.close(),'vm-plain'));
    const body=element('div','vm-body'),row=element('div','vm-tabs');
    const basic=button('基础版',()=>choose('basic')),plus=button('升级版',()=>choose(last));
    if(!one)row.append(basic,plus);
    const help=element('p','vm-help','沿用原来的 SVG 图解和分步淡入。');
    const grid=element('div','vm-grid'),list=element('div','vm-list'),right=element('div','vm-right');
    const info=element('p','vm-help'),example=element('div','vm-example');
    const select=element('select','vm-types');select.setAttribute('aria-label','Vibe 图表类型');
    select.add(new Option('让 Agent 选择图表','paper'));
    for(const [id,name] of M.types)select.add(new Option(name,'paper:'+id));
    select.onchange=()=>choose(select.value);
    const buttons=new Map();
    const extras=element('details','vm-extras');
    extras.append(element('summary','','其他工具与图表'));
    const details=element('div','vm-list');
    extras.append(details);
    for(const item of [{id:'auto',name:'Agent 自动选择',label:'逐图判断',ready:true},...M.catalog]){
      const b=button('',()=>choose(item.id));
      b.dataset.skill=item.id;b.disabled=!item.ready;
      b.append(element('strong','',item.name),element('span','',item.ready?item.label:'未安装'));
      buttons.set(item.id,b);
      (item.id==='auto'||item.local?list:details).append(b);
    }
    list.append(extras);
    if(M.catalog.some(o=>!o.ready))details.append(element('small','','原版工具需单独安装，授权范围见动画说明。'));
    const cost=element('p','vm-cost','第三方动画会在讲解完成后逐图调用模型，可能需要几分钟。想先看结构，可直接选「拆结构」。');
    cost.hidden=true;
    const status=element('p','vm-help'),footer=element('footer'),result=element('div','vm-result');
    status.setAttribute('role','status');
    const confirm=button(one?'生成预览':'应用',async()=>{
      if(!one){set(value);dialog.close();return}
      if(request)return;
      const ctl=new AbortController();request=ctl;
      const began=Date.now();
      const tick=setInterval(()=>{
        if(ctl.signal.aborted){clearInterval(tick);return}
        status.textContent='正在生成 · '+title(value)+' · '+Math.floor((Date.now()-began)/1000)+' 秒';
      },1000);
      example.replaceChildren();grid.hidden=true;result.hidden=false;result.replaceChildren();confirm.disabled=true;
      back.hidden=false;back.textContent='取消生成';status.textContent='正在生成 · '+title(value);
      try{
        const add=await one(value,result,ctl.signal);
        if(ctl.signal.aborted)return;
        status.textContent='预览不会改动原回答';
        confirm.textContent='保存动画';confirm.disabled=false;
        confirm.onclick=async()=>{
          confirm.disabled=true;back.disabled=true;
          try{if(await add())dialog.close();else status.textContent='未能保存，原图不受影响。'}
          catch{status.textContent='保存失败，请重试。'}
          finally{confirm.disabled=false;back.disabled=false}
        };
      }catch(e){
        if(!ctl.signal.aborted){
          status.textContent=e.message||'未生成完整动画，请换一种试试。';confirm.hidden=true;
        }
      }finally{clearInterval(tick);if(request===ctl){request=null;back.textContent='重新选择'}}
    },'vm-primary');
    const generate=confirm.onclick;
    const back=button('重新选择',()=>{
      request?.abort();request=null;confirm.onclick=generate;confirm.textContent='生成预览';confirm.hidden=false;
      confirm.disabled=false;result.hidden=true;result.replaceChildren();grid.hidden=false;back.hidden=true;choose(value);
    },'vm-plain');
    result.hidden=back.hidden=true;
    footer.append(status,back,confirm);right.append(select,info,cost,example);grid.append(list,right);
    body.append(row,help,grid,result);dialog.append(header,body,footer);
    function choose(v){
      dialog.classList.remove('vm-wide');
      value=v;if(v!=='basic')last=v;
      const [id,chart]=v.split(':'),isBasic=id==='basic';
      basic.setAttribute('aria-pressed',String(isBasic));plus.setAttribute('aria-pressed',String(!isBasic));
      help.hidden=!isBasic;grid.hidden=isBasic;
      const local=id==='auto'||M.native(id);
      if(!isBasic&&!local)extras.open=true;
      cost.hidden=isBasic||local||id==='paper';
      confirm.textContent=one?'生成预览':!cost.hidden?'应用逐图制作':'应用';
      status.textContent=isBasic?'仅影响本标签页之后的问题':local?'随讲解生成 · 无需再次调用模型':id==='paper'?'自研图表 · 数据保留在本次预览':'每幅图另调模型 · 可能需数分钟';
      for(const [name,b] of buttons)b.setAttribute('aria-pressed',String(name===id));
      example.replaceChildren();select.hidden=id!=='paper';
      if(isBasic)return;
      info.textContent=descriptions[id];
      if(local){
        const {styles,mount}=globalThis.VibeInk;
        mount(example,styles[id==='auto'?'trace':id].sample);
      }else if(id==='paper'){
        select.value=v;
        const kind=chart||'sankey';
        info.textContent=(chart?M.paper.byId.get(kind)[2]+'。':'以桑基图为例。')+descriptions.paper;
        M.paper.mount(example,M.paper.sample(kind),M);
      }else M.preview(example,id);
    }
    choose(value);dialog.showModal();body.scrollTop=0;
  }
  trigger.onclick=()=>open();
  set(current);
  Object.assign(M,{available,current:()=>current,set,open,title});
  const demo=new URLSearchParams(location.search).get('demo');
  if($('new') && ['animation','charts'].includes(demo)){
    const exhibit=new URLSearchParams(location.search).get('preview');
    open(null,demo==='charts'?'paper:sankey':exhibit&&available.includes(exhibit)?exhibit:'auto');
  }
})();
