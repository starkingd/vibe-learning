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
    trigger.textContent='动画 · '+title(current);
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
    auto:'由当前 Agent 逐图选择。比如解释一条生产线时用工位仿真，接着讲齿轮时用机械运转。',
    tinycharts:'手绘场景与状态变化。官方免费版，个人学习使用。',
    teardown:'旋转视角，沿装配轴拆开外壳和内部零件。',
    'factory-skill':'模拟工位节拍、排队和出件。示例采用串行工位。',
    'machine-skill':'观察同一输入怎样驱动多个部件。',
    seecode:'沿着主路径看调用、请求和数据的流向。',
    anatomy:'用等距视图和分层运动看清物件结构。',
    anima:'用局部放大、剖面和信号轨迹解释微观机制。',
    paper:'Vibe Learning 独立绘制。点选数据、查看规则或导出 SVG。'
  };
  let request;
  dialog.onclose=()=>{request?.abort();request=null;dialog.replaceChildren()};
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
    for(const item of [{id:'auto',name:'Agent 自动选择',label:'逐图判断',ready:true},...M.catalog]){
      const b=button('',()=>choose(item.id));
      b.dataset.skill=item.id;b.disabled=!item.ready;
      b.append(element('strong','',item.name),element('span','',item.ready?item.label:'未安装'));
      buttons.set(item.id,b);list.append(b);
    }
    if(M.catalog.some(o=>!o.ready))list.append(element('small','','补装后重启服务 · python motion/install.py'));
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
      grid.hidden=true;result.hidden=false;result.replaceChildren();confirm.disabled=true;
      back.hidden=false;back.textContent='取消生成';status.textContent='正在生成 · '+title(value);
      try{
        const add=await one(value,result,ctl.signal);
        if(ctl.signal.aborted)return;
        status.textContent='预览不会改动原回答';
        confirm.textContent='加入本页';confirm.disabled=false;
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
    footer.append(status,back,confirm);right.append(select,info,example);grid.append(list,right);
    body.append(row,help,grid,result);dialog.append(header,body,footer);
    function choose(v){
      value=v;if(v!=='basic')last=v;
      const [id,chart]=v.split(':'),isBasic=id==='basic';
      basic.setAttribute('aria-pressed',String(isBasic));plus.setAttribute('aria-pressed',String(!isBasic));
      help.hidden=!isBasic;grid.hidden=isBasic;
      status.textContent=one?'只生成这一幅图':'仅影响本标签页之后的问题';
      for(const [name,b] of buttons)b.setAttribute('aria-pressed',String(name===id));
      example.replaceChildren();select.hidden=id!=='paper';
      if(isBasic)return;
      info.textContent=descriptions[id];
      if(id==='auto'){
        const hints=element('div','vm-auto');
        for(const [q,a] of [['一条请求经过哪些服务？','SeeCode'],['空气怎样推动风扇转动？','machine-skill'],['哪些环节决定产量？','factory-skill']]){
          if(!available.includes(a.toLowerCase()))continue;
          const hint=element('div');hint.append(element('span','',q),element('strong','',a));hints.append(hint);
        }
        example.append(hints);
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
  if($('new') && ['animation','charts'].includes(demo))open(null,demo==='charts'?'paper:sankey':'auto');
})();
