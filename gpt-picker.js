// 首页、学习页共用。默认不覆盖启动参数或 Codex 自身的配置。
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const button=$('gpt-picker');
  const data=$('gpt-data') ? JSON.parse($('gpt-data').textContent) : JSON.parse($('home-data').textContent).gpt;
  if (!button || !data?.models?.length) return;
  const labels={none:'关闭',minimal:'最低',low:'低',medium:'中',high:'高',xhigh:'超高',max:'最大',ultra:'极高',persistent:'持续'};
  const title=id=>id ? id.replace(/^gpt-/i,'GPT-') : '跟随 Codex';
  const key='vl:gpt:'+data.model+':'+data.effort;
  const lookup=id=>data.models.find(m=>m.id===id);
  let selected;
  try {
    const saved=JSON.parse(sessionStorage.getItem(key));
    if (saved && lookup(saved.model)?.levels.includes(saved.effort)) selected=saved;
  } catch { /* 未启用会话存储 */ }
  window.vlGpt=()=>selected;
  const css=document.createElement('style');
  css.textContent=[
    '#gpt-picker{min-width:0;max-width:56%;height:33px;border:1px solid transparent;border-radius:10px;background:var(--paper);color:var(--ink-2);padding:0 9px;display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer;font-weight:550;line-height:1.3}',
    '#gpt-picker[hidden],#gpt-picker:not([hidden]) + .keyhint{display:none}#gpt-picker:hover{color:var(--accent);border-color:var(--rule)}',
    '#gpt-picker span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gpt-picker b{white-space:nowrap;color:var(--accent);font-weight:600}#gpt-picker svg{flex:none}',
    '#ask-form #gpt-picker{flex:0 0 auto;max-width:40%}#ask-form #ask-input{min-width:0}',
    '#gpt-dialog{width:min(410px,92vw);border:1px solid var(--rule);border-radius:19px;box-shadow:0 20px 80px #13265030;background:var(--sheet);color:var(--ink);padding:0}',
    '#gpt-dialog::backdrop{background:#14244155;backdrop-filter:blur(3px)}#gpt-dialog form{padding:22px;font-size:14px;line-height:1.55}',
    '#gpt-dialog header,#gpt-dialog footer{display:flex;align-items:center;justify-content:space-between;gap:6px}#gpt-dialog header{font-size:18px}',
    '#gpt-dialog label{display:block;margin:15px 0 6px;font-weight:600}#gpt-dialog select{width:100%;padding:10px 12px;border:1px solid var(--rule);border-radius:10px;color:var(--ink);background:var(--paper);font:inherit;cursor:pointer}',
    '#gpt-dialog button{cursor:pointer;font:inherit;border:0;background:none;color:var(--ink-2);padding:7px 0}#gpt-dialog button:hover{color:var(--accent)}#gpt-dialog header button{font-size:24px;line-height:1;padding:0 5px}',
    '#gpt-dialog p{font-size:13px;color:var(--ink-2);margin:12px 0 18px}#gpt-dialog [type=submit]{background:var(--accent);color:var(--accent-ink);border-radius:10px;padding:9px 19px;font-weight:600}',
    '@media(max-width:580px){#ask-form #gpt-picker{padding:0 6px;gap:4px}#ask-form #gpt-picker span{display:none}#gpt-picker{font-size:12px;gap:4px;padding:0 6px}}'
  ].join('');
  document.head.append(css);
  const dialog=document.createElement('dialog');
  dialog.id='gpt-dialog';
  dialog.setAttribute('aria-labelledby','gpt-heading');
  dialog.innerHTML='<form><header><strong id="gpt-heading">GPT 模型与推理强度</strong><button type="button" aria-label="关闭">×</button></header>'+
    '<label for="gpt-model">模型</label><select id="gpt-model"></select>'+
    '<label for="gpt-effort">推理强度</label><select id="gpt-effort"></select>'+
    '<p>从下一次生成开始生效，仅用于当前标签页。强度越高，通常需要的时间越长。</p>'+
    '<footer><button type="button" data-default>恢复默认</button><button type="submit">应用</button></footer></form>';
  document.body.append(dialog);
  const model=$('gpt-model'), effort=$('gpt-effort');
  for (const item of data.models) model.add(new Option(title(item.id),item.id));
  function fill(preferred) {
    const item=lookup(model.value);
    effort.replaceChildren();
    for (const level of item.levels) effort.add(new Option(labels[level]+' · '+level,level));
    const level=[preferred,item.defaultEffort,'medium',item.levels[0]].find(x=>item.levels.includes(x));
    effort.value=level;
  }
  model.onchange=()=>fill(model.value===data.model ? data.effort : '');
  function render() {
    const value=selected || data;
    const level=labels[value.effort] || '默认';
    button.innerHTML='<span></span><b></b><svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    button.querySelector('span').textContent=title(value.model);
    button.querySelector('b').textContent=level;
    button.title=title(value.model)+' · 推理强度 '+level+(selected?'':'（跟随默认设置）');
    button.setAttribute('aria-label','选择 GPT 模型和推理强度，当前 '+button.title);
    button.hidden=false;
  }
  function apply(value) {
    selected=value;
    try {
      if (selected) sessionStorage.setItem(key,JSON.stringify(selected));
      else sessionStorage.removeItem(key);
    } catch { /* 仅当前页面生效 */ }
    render();
    dialog.close();
  }
  button.onclick=()=>{
    const value=selected || data;
    model.value=lookup(value.model)?.id || data.models[0].id;
    fill(value.effort);
    dialog.showModal();
  };
  dialog.querySelector('header button').onclick=()=>dialog.close();
  dialog.querySelector('[data-default]').onclick=()=>apply(undefined);
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();apply({model:model.value,effort:effort.value});};
  render();
})();
