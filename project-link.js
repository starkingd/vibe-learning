// 首页和学习页共用。浏览器只提交用户确认的路径，不上传目录。
(() => {
  'use strict';
  const button=document.getElementById('project-link');
  if (!button) return;
  const home=button.hasAttribute('data-home');
  const dialog=document.createElement('dialog');
  dialog.id='project-dialog';
  dialog.setAttribute('aria-labelledby','link-title');
  dialog.innerHTML='<form><header><strong id="link-title">连接本地项目</strong><button type="button" class="dismiss" aria-label="关闭">×</button></header>'+
    '<div class="linked"></div><label for="folder-path">项目文件夹</label>'+
    '<div class="path-row"><input id="folder-path" required autocomplete="off" spellcheck="false" placeholder="粘贴文件夹的完整路径"><button type="button" class="pick">选择文件夹</button></div>'+
    '<p>连接时只保存路径。提问时，项目文件名和内容片段可能发给当前模型。请选择适合分享的目录。</p>'+
    '<div class="result" role="status"></div><footer><button type="button" class="cancel">取消</button><button type="submit" class="confirm">'+(home?'连接并打开':'连接到本页')+'</button></footer></form>';
  document.body.append(dialog);
  const css=document.createElement('style');
  css.textContent=[
    '#project-link{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--rule);background:var(--sheet);border-radius:10px;color:var(--ink-2);padding:7px 11px;line-height:1.4;font-size:13px;cursor:pointer;max-width:210px}',
    '#project-link svg{flex:none}#project-link:hover,#project-link.connected{background:color-mix(in srgb,var(--accent) 7%,var(--sheet));border-color:color-mix(in srgb,var(--accent) 24%,var(--rule));color:var(--accent)}',
    '#project-link span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#project-link.connected:before{content:"";width:7px;height:7px;background:var(--ok);border-radius:50%;flex:none}',
    '.mast #project-link{margin-left:auto}.course-view .mast #project-link{display:none}',
    '#project-dialog{padding:0;width:min(520px,94vw);color:var(--ink);background:var(--sheet);border:1px solid var(--rule);border-radius:20px;box-shadow:0 24px 84px #12244a33}',
    '#project-dialog::backdrop{background:#1424415c;backdrop-filter:blur(3px)}',
    '#project-dialog form{padding:22px;font-size:14px;line-height:1.6}#project-dialog header,#project-dialog footer,#project-dialog .path-row,#project-dialog .source{display:flex;align-items:center;gap:10px}',
    '#project-dialog header{justify-content:space-between;font-size:19px;margin-bottom:18px}#project-dialog button{border:1px solid var(--rule);border-radius:9px;background:var(--sheet);font:inherit;font-size:14px;padding:9px 13px;color:var(--ink);cursor:pointer;flex:none}',
    '#project-dialog .dismiss,#project-dialog .unlink{padding:3px 6px;border:0;font-size:22px;line-height:1.2;color:var(--ink-2)}#project-dialog .unlink{font-size:13px;color:var(--accent)}',
    '#project-dialog button:hover{border-color:var(--accent);color:var(--accent)}#project-dialog .confirm{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}#project-dialog button:disabled{opacity:.5;cursor:wait}',
    '#project-dialog input{font:inherit;background:var(--paper);color:var(--ink);min-width:0;flex:1;padding:10px;border:1px solid var(--rule);border-radius:9px}#project-dialog label{display:block;font-weight:600;margin-bottom:7px}',
    '#project-dialog .linked{max-height:30vh;overflow:auto;margin-bottom:14px}#project-dialog .linked:empty{display:none}#project-dialog .source{padding:8px 0;border-bottom:1px solid var(--rule)}#project-dialog .source span{flex:1;overflow-wrap:anywhere}',
    '#project-dialog p,#project-dialog .source{font-size:13px;color:var(--ink-2)}#project-dialog p{margin:12px 0}#project-dialog .result{color:var(--accent);overflow-wrap:anywhere;font-size:13px}#project-dialog footer{justify-content:flex-end;margin-top:20px}',
    '@media(max-width:760px){.top #project-link span{display:none}.top #project-link{padding:7px;gap:3px}#project-dialog form{padding:16px}}',
    '@media(max-width:560px){.mast{flex-wrap:wrap}.mast .rt-note{display:none}.mast #project-link{padding:6px 8px}}',
    '@media(max-width:360px){.mast #project-link span{display:none}#project-dialog .path-row{align-items:stretch;flex-direction:column}}'
  ].join('');
  document.head.append(css);
  const $=s=>dialog.querySelector(s), field=$('input'), result=$('.result');
  const errors={folder:'请填写可读的本地文件夹绝对路径，不能选择磁盘根目录或用户主目录。',picker:'无法打开系统选择器，请直接粘贴文件夹路径。',busy:'已有选择窗口打开。',limit:'最多可关联 8 个本地路径。',changed:'来源有变化，请重新打开。'};
  let busy=false;
  const update=topic=>{
    const sources=(topic?.sources || []).filter(s=>s.path);
    const dir=sources[0]?.path;
    const label=dir ? dir.split(/[\\/]/).filter(Boolean).pop()+(sources.length>1?' +'+(sources.length-1):'') : '连接本地项目';
    button.querySelector('span').textContent=label;
    button.title=dir?'本地资料 · '+sources.map(s=>s.path).join('\n'):'连接本地项目';
    button.setAttribute('aria-label',dir?'管理本地项目 '+label:'连接本地项目');
    button.classList.toggle('connected',!!dir);
    const list=$('.linked');
    list.replaceChildren();
    for (const s of sources) {
      const row=document.createElement('div'), name=document.createElement('span');
      row.className='source';
      name.textContent=s.path;
      row.append(name);
      if (s.local) {
        const remove=document.createElement('button');
        remove.type='button';remove.className='unlink';remove.textContent='断开';
        remove.onclick=()=>request('disconnect',s.path);
        row.append(remove);
      }
      list.append(row);
    }
  };
  if (!home) {
    update(JSON.parse(document.getElementById('topic-data').textContent));
    document.addEventListener('vl-topic',e=>update(e.detail));
  }
  async function request(action,path) {
    if (busy) return;
    busy=true;
    const pick=action==='pick';
    result.textContent=pick?'请在系统窗口中选择文件夹…':'正在更新连接…';
    dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
    try {
      const response=await fetch(pick?'/api/pick-folder':home?'/api/connect':'api/connect',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path,remove:action==='disconnect'})
      });
      const data=await response.json();
      if (!response.ok || data.error) {result.textContent=errors[data.error] || '连接失败，请检查文件夹后重试。';return;}
      result.textContent='';
      if (pick) {
        if (data.path) field.value=data.path;
        field.focus();
      } else if (home) {
        const q=document.getElementById('q').value;
        if (q.trim()) { try { sessionStorage.setItem('vl-draft:'+data.slug,q); } catch { /* 无会话存储 */ } }
        location.href='/'+encodeURIComponent(data.slug)+'/';
      } else {
        update(data.topic);
        document.dispatchEvent(new CustomEvent('vl-connected',{detail:{...data,removed:action==='disconnect'}}));
        if (action==='disconnect') result.textContent='已断开，原文件和学习记录保留。';
        else dialog.close();
      }
    } catch {result.textContent='连接本机服务失败，请稍后重试。';}
    finally {busy=false;dialog.querySelectorAll('button').forEach(b=>b.disabled=false);}
  }
  button.onclick=()=>{field.value='';result.textContent='';dialog.showModal();field.focus();};
  $('.pick').onclick=()=>request('pick');
  $('.cancel').onclick=$('.dismiss').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(busy)e.preventDefault();};
  $('form').onsubmit=e=>{e.preventDefault();request('connect',field.value.trim());};
})();
